// audit-axis-drift: one row of a list that starts at another x, or has another height, than the clear majority.
import { bottom, isMedia, isTablePart, px, right, type Entry, type PageModel } from './model.ts';
import type { RawAuditFinding } from './types.ts';

const MIN_AGREE = 3;
const MAJORITY = 0.75;
/** From this offset on, a shifted row may be a nested one, so the rule leaves it alone. */
const INDENT = 12;
const TOLERANCE = 1;

const classSet = (n: Entry): Set<string> => new Set(n.cls.split(/\s+/).filter(Boolean));
/** Share of classes two rows have in common; rows without classes are alike. */
function likeness(a: Entry, b: Entry): number {
  const x = classSet(a);
  const y = classSet(b);
  const union = new Set([...x, ...y]).size;
  return union === 0 ? 1 : [...x].filter((c) => y.has(c)).length / union;
}

type Majority = { value: number; agree: Entry[]; odd: { row: Entry; value: number }[] };

/** The value most rows share, when it is a clear majority; undefined when nothing can be decided. */
function majority(rows: readonly { row: Entry; value: number }[]): Majority | undefined {
  let best: { row: Entry; value: number }[] = [];
  for (const { value } of rows) {
    const same = rows.filter((r) => Math.abs(r.value - value) <= 0.5);
    if (same.length > best.length) best = same;
  }
  const value = best[0]?.value;
  if (value === undefined || best.length < MIN_AGREE || best.length / rows.length < MAJORITY)
    return undefined;
  const odd = rows.filter((r) => Math.abs(r.value - value) > TOLERANCE);
  return { value, agree: best.map((r) => r.row), odd };
}

const START_TEXT = new Set(['start', 'left', 'justify', '-webkit-auto', 'auto']);
const START_JUSTIFY = new Set([
  'normal',
  'flex-start',
  'start',
  'left',
  'space-between',
  'stretch',
]);
const CENTRED_ITEMS = /^(?:center|flex-end|end|right|safe center)$/;

type Start = { x: number; path: Entry[] };

/** Where the content of a row begins, following its first child down; undefined when the content is not start-aligned. */
function contentStart(model: PageModel, row: Entry): Start | undefined {
  const path: Entry[] = [];
  let at = row;
  for (;;) {
    path.push(at);
    const inner = at.box.x + at.border[3] + at.padding[3];
    const kids = model.children(at).filter((c) => c.inFlow && c.rendered);
    if (at.lines > 0) return START_TEXT.has(at.textAlign) ? { x: inner, path } : undefined;
    const first = kids.reduce<Entry | undefined>(
      (a, c) => (a && a.box.x <= c.box.x ? a : c),
      undefined,
    );
    if (!first) return { x: at === row || isMedia(at) ? at.box.x : at.box.x + at.border[3], path };
    const flex = at.display.includes('flex');
    if (flex && at.flexDirection.startsWith('column') && CENTRED_ITEMS.test(at.alignItems))
      return undefined;
    if (flex && at.flexDirection === 'row' && !START_JUSTIFY.has(at.justify)) return undefined;
    if (at.flexDirection === 'row-reverse') return undefined;
    // A block centred with auto margins has the same space on both sides.
    const before = first.box.x - inner;
    const after = right(at.box) - at.border[1] - at.padding[1] - right(first.box);
    if (kids.length === 1 && before > 1 && after <= before + 1) return undefined;
    at = first;
  }
}

/** The parts of a row in order, so only rows built alike are compared by height. */
const shape = (model: PageModel, row: Entry): string =>
  [row, ...model.descendants(row)]
    .filter((d) => d.rendered && d.inFlow)
    .map((d) => `${d.tag}:${d.slot}:${d.lines}`)
    .join(' ');

const INDENT_STYLE = /indent|depth|level|padding|margin|inset/i;

/** Rows of one parent that may be compared: same element, role and slot, one under the other. */
function rowGroups(model: PageModel, parent: Entry): Entry[][] {
  const groups = new Map<string, Entry[]>();
  for (const c of model.children(parent)) {
    if (!c.visible || !c.inFlow || isMedia(c) || isTablePart(c)) continue;
    const kind = `${c.tag}|${c.role}|${c.slot}`;
    groups.set(kind, [...(groups.get(kind) ?? []), c]);
  }
  return [...groups.values()].filter(
    (rows) =>
      rows.length > MIN_AGREE &&
      rows.every((r, i) => {
        const before = rows[i - 1];
        return !before || r.box.y >= bottom(before.box) - 1;
      }) &&
      !rows.some((r) => r.level || r.virtual || r.role === 'treeitem'),
  );
}

/** Whether a row looks like the majority: same classes for the most part. Another kind of row is not a drifted row. */
const alike = (row: Entry, agree: readonly Entry[]): boolean =>
  agree.some((a) => likeness(row, a) >= 0.5);

function startFindings(model: PageModel, rows: Entry[]): RawAuditFinding[] {
  const starts = rows.map((row) => ({ row, start: contentStart(model, row) }));
  const known = starts.flatMap(({ row, start }) =>
    start ? [{ row, value: start.x, path: start.path }] : [],
  );
  if (known.length !== rows.length) return [];
  const m = majority(known);
  // One odd row is a drift. Several with one offset may be a group of their own.
  const [odd, ...more] = m?.odd ?? [];
  if (!m || !odd || more.length > 0) return [];
  const by = odd.value - m.value;
  const path = known.find((k) => k.row === odd.row)?.path ?? [];
  if (Math.abs(by) >= INDENT || !alike(odd.row, m.agree)) return [];
  if (path.some((p) => p.level || INDENT_STYLE.test(p.style))) return [];
  return [
    {
      rule: 'audit-axis-drift',
      node: odd.row.index,
      message: `Its content starts at x ${px(odd.value)}; ${m.agree.length} of ${rows.length} rows in this list start at ${px(m.value)}, so it sits ${px(Math.abs(by))} to the ${by > 0 ? 'right' : 'left'}.`,
      fix: 'Give this row the same start padding (and border width) as the other rows.',
      measured: {
        start: odd.value,
        expected: m.value,
        difference: Math.round(by * 100) / 100,
        rows: rows.length,
      },
    },
  ];
}

const HOLDS_MEDIA = /^(?:img|picture|video|canvas|textarea|iframe|object)$/;

function heightFindings(model: PageModel, rows: Entry[]): RawAuditFinding[] {
  const m = majority(rows.map((row) => ({ row, value: row.box.h })));
  const model0 = m?.agree[0];
  if (!m || !model0 || m.odd.length === 0) return [];
  // Rows without text are bars, swatches or controls shown in several sizes, not rows of a list.
  if (![model0, ...model.descendants(model0)].some((d) => d.lines > 0)) return [];
  const like = shape(model, model0);
  if ([model0, ...model.descendants(model0)].some((d) => d.lines > 1 || HOLDS_MEDIA.test(d.tag)))
    return [];
  return m.odd.flatMap(({ row, value }): RawAuditFinding[] => {
    const edge = row === rows[0] || row === rows.at(-1);
    // A first or last row often drops its outer padding on purpose.
    if (edge && (row.padding[0] !== row.padding[2] || model0.padding[0] !== model0.padding[2]))
      return [];
    if (row.expanded === 'true' || !alike(row, m.agree) || shape(model, row) !== like) return [];
    return [
      {
        rule: 'audit-axis-drift',
        node: row.index,
        message: `It is ${px(value)} high; ${m.agree.length} of ${rows.length} rows in this list with the same parts are ${px(m.value)}.`,
        fix: 'Give this row the same height and block padding as the other rows (one row size for the whole list).',
        measured: {
          height: value,
          expected: m.value,
          difference: Math.round((value - m.value) * 100) / 100,
          rows: rows.length,
        },
      },
    ];
  });
}

export function axisDrift(model: PageModel): RawAuditFinding[] {
  const out: RawAuditFinding[] = [];
  for (const parent of model.nodes) {
    if (!parent.visible || parent.direction === 'rtl' || isTablePart(parent)) continue;
    if (
      parent.role === 'tree' ||
      [...model.ancestors(parent)].some((a) => a.role === 'tree' || a.role === 'treegrid')
    )
      continue;
    if (parent.display.includes('flex') && CENTRED_ITEMS.test(parent.alignItems)) continue;
    for (const rows of rowGroups(model, parent)) {
      const starts = startFindings(model, rows);
      out.push(...starts);
      // A row with both faults is reported once, by its start.
      const named = new Set(starts.map((f) => f.node));
      out.push(...heightFindings(model, rows).filter((f) => !named.has(f.node)));
    }
  }
  return out;
}

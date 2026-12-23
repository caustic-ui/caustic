// audit-nested-outline: an outlined container whose nearest box around it is outlined too.
import {
  bottom,
  isControl,
  isMedia,
  isTablePart,
  outlined,
  right,
  type Entry,
  type PageModel,
} from './model.ts';
import type { RawAuditFinding } from './types.ts';

/** Smaller boxes are badges, keys, swatches and avatars, not containers. */
const MIN_WIDTH = 96;
const MIN_HEIGHT = 48;

const inside = (inner: Entry, outer: Entry): boolean =>
  inner.box.x >= outer.box.x - 1 &&
  inner.box.y >= outer.box.y - 1 &&
  right(inner.box) <= right(outer.box) + 1 &&
  bottom(inner.box) <= bottom(outer.box) + 1;

/** The box of a text field: an outlined wrapper around one input. Its line belongs to the control. */
function isFieldBox(model: PageModel, n: Entry): boolean {
  const fields = [...model.descendants(n)].filter(
    (d) =>
      d.visible &&
      (/^(?:input|textarea|select)$/.test(d.tag) || d.role === 'textbox' || d.role === 'combobox'),
  );
  return (
    fields.length === 1 && fields.some((f) => f.box.w >= n.box.w * 0.5 && f.box.h >= n.box.h * 0.3)
  );
}

/** The frame of an AppShell (the shell, its stage, sidebar, rail, aside): the edge of the app, not a box around content. */
const isShellFrame = (n: Entry): boolean => /^app-shell(?:-|$)/.test(n.slot);

const isContainer = (model: PageModel, n: Entry): boolean =>
  n.visible &&
  !isShellFrame(n) &&
  n.box.w >= MIN_WIDTH &&
  n.box.h >= MIN_HEIGHT &&
  !isMedia(n) &&
  !isTablePart(n) &&
  (n.lines > 0 || model.children(n).some((c) => c.visible));

/** The nearest ancestor that is a box of its own: outlined, filled or floating. */
function boxAround(model: PageModel, n: Entry): Entry | undefined {
  for (const a of model.ancestors(n)) {
    if (a.position === 'fixed') return a;
    if (outlined(model, a)) return a;
    const under = model.backdrop(a);
    const own = model.backdrop(a, true);
    const fills = [0, 1, 2].some((i) => Math.abs((under[i] ?? 0) - (own[i] ?? 0)) >= 3);
    if (fills || a.shadow) return a;
  }
  return undefined;
}

export function nestedOutline(model: PageModel): RawAuditFinding[] {
  const byParent = new Map<number, Entry[]>();
  for (const n of model.nodes) {
    if (!isContainer(model, n) || isControl(n) || n.position === 'fixed' || !outlined(model, n))
      continue;
    if ([...model.ancestors(n)].some((a) => isControl(a) && a.tag !== 'a')) continue;
    if (isFieldBox(model, n)) continue;
    const outer = boxAround(model, n);
    if (!outer || !isContainer(model, outer) || !outlined(model, outer) || !inside(n, outer))
      continue;
    // An absolutely placed layer with a shadow floats over the box; it is not inside it.
    if (n.position === 'absolute' && n.shadow) continue;
    byParent.set(outer.index, [...(byParent.get(outer.index) ?? []), n]);
  }
  // The same pair of boxes repeated down a page is one fault in one component, so it is one finding.
  const kinds = new Map<string, { outer: Entry; first: Entry; boxes: number; places: number }>();
  for (const [index, boxes] of byParent) {
    const outer = model.at(index);
    const first = boxes[0];
    if (!outer || !first) continue;
    const kind = [outer, first].map((n) => `${n.tag}|${n.slot}|${n.cls}`).join('\n');
    const hit = kinds.get(kind);
    if (hit) {
      hit.boxes += boxes.length;
      hit.places += 1;
    } else kinds.set(kind, { outer, first, boxes: boxes.length, places: 1 });
  }
  return [...kinds.values()].map(({ outer, first, boxes, places }): RawAuditFinding => {
    const inset = Math.round(first.box.x - outer.box.x);
    const more =
      boxes > 1
        ? ` The page has ${boxes} boxes like this${places > 1 ? ` in ${places} outer boxes` : ''}.`
        : '';
    return {
      rule: 'audit-nested-outline',
      node: first.index,
      message: `This box has a line on all four sides, ${inset}px inside ${model.describe(outer)}, which has one too (${model.selector(outer)}).${more}`,
      fix: 'Keep the outer line and separate the inner box with space or a fill, or drop the outer line.',
      measured: { boxes, inset, outer: model.selector(outer) },
    };
  });
}

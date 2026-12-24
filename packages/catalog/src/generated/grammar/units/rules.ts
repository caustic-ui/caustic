// Generated from @caustic-ui/ir — do not edit by hand.
// What the types cannot say about a set of archetypes, and what can stand in each slot.
import {
  SPACE_DENSITIES,
  SPACE_ROLE_SCALE,
  type SpaceDensity,
} from '../../foundation/token-scales.generated.ts';
import { componentNameProblems, wordingProblems } from '../../rules/wording-linter.ts';
import type { ArchetypeMixRule } from '../archetypes/_schema.ts';
import { grammarNumberProblems, type SpaceRoleOrNone } from '../grammar-values.ts';
import {
  boxClashes,
  boxesOf,
  boxRung,
  hasOwnFill,
  placementProblems,
  type PlacementStep,
  type SeenBox,
} from './boxes.ts';
import type {
  AnyFill,
  UnitArchetype,
  UnitBox,
  ComponentJob,
  FrameArchetype,
  FrameFill,
  JobsByComponent,
  UnitLayout,
  ModuleArchetype,
  ModuleFill,
  SectionArchetype,
  SectionFill,
  SlotCount,
  UnitSlot,
} from './types.ts';

export const MAX_UNIT_DEPTH = 4;

export interface UnitLibrary {
  archetypes: readonly UnitArchetype[];
  jobs: JobsByComponent;
  /** Exported component names, which archetype text may not use. Unset, they are made from the ids in `jobs`. */
  componentNames?: readonly string[];
}

const px = (role: SpaceRoleOrNone, density: SpaceDensity): number =>
  role === 'none' ? 0 : SPACE_ROLE_SCALE[role][density];
const isModule = (a: UnitArchetype): a is ModuleArchetype => a.unit === 'module';
const isFrame = (a: UnitArchetype): a is FrameArchetype => a.unit === 'frame';
const isSection = (a: UnitArchetype): a is SectionArchetype => a.unit === 'section';

type ArchetypeFill = FrameFill | SectionFill | ModuleFill;
/** The fill asks for an archetype, not for a component or text. */
export const asksForArchetype = (fill: AnyFill): fill is ArchetypeFill =>
  fill.take !== 'text' && fill.take !== 'component';

const fits = (a: UnitArchetype, fill: ArchetypeFill): boolean =>
  fill.id !== undefined
    ? a.id === fill.id
    : !fill.families ||
      fill.families.includes(a.family) ||
      Boolean(a.secondaryFamilies?.some((f) => fill.families?.includes(f)));

const holds = (a: UnitArchetype, unit: 'frame' | 'module'): boolean =>
  slotsOf(a.layout).some(({ slot }) => slot.takes.some((f) => f.take === unit));

/** Nothing holds itself. A frame inside a frame holds no third one, and neither does a module inside a module. */
const mayHold = (host: UnitArchetype | undefined, a: UnitArchetype): boolean =>
  !host ||
  (a.id !== host.id && !(a.unit === host.unit && a.unit !== 'section' && holds(a, a.unit)));

/**
 * Everything in the library that can stand in a slot, in the order the slot prefers. With the archetype the slot belongs
 * to, what that archetype may not hold is left out.
 */
export function slotCandidates(lib: UnitLibrary, fill: AnyFill, host?: UnitArchetype): string[] {
  if (fill.take === 'text') return [`text:${fill.job}`];
  if (fill.take === 'component') return componentsFor(lib.jobs, fill.job);
  if (fill.take === 'module')
    return lib.archetypes
      .filter(isModule)
      .filter((a) => fits(a, fill) && mayHold(host, a))
      .map((a) => a.id);
  if (fill.take === 'frame')
    return lib.archetypes
      .filter(isFrame)
      .filter((a) => fits(a, fill) && mayHold(host, a))
      .map((a) => a.id);
  return lib.archetypes
    .filter(isSection)
    .filter((a) => a.places.includes(fill.place) && fits(a, fill))
    .map((a) => a.id);
}

export function componentsFor(jobs: JobsByComponent, job: ComponentJob): string[] {
  return Object.entries(jobs)
    .filter(([, does]) => does.includes(job))
    .toSorted(([, a], [, b]) => a.indexOf(job) - b.indexOf(job))
    .map(([id]) => id);
}

export interface SeenSlot {
  slot: UnitSlot<AnyFill>;
  depth: number;
}
/** Every slot of a layout with its depth. */
export function slotsOf(layout: UnitLayout<AnyFill>, depth = 0): SeenSlot[] {
  return layout.kind === 'slot'
    ? [{ slot: layout, depth }]
    : layout.children.flatMap((c) => slotsOf(c, depth + 1));
}

/** What is wrong with the numbers of a count, or undefined. */
export const slotCountProblem = (c: SlotCount): string | undefined =>
  c.min <= c.typical && c.typical <= (c.max ?? c.typical)
    ? undefined
    : `count is min ${c.min}, typical ${c.typical}, max ${c.max ?? 'open'}; order them min <= typical <= max`;

const orList = (names: readonly string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1) ?? ''}`;

// ---- space: the role follows from the relationship (SL3), never from an equal size ----

/** Insets of a box or a region. The inset of a control or a mark (`chip`, `tooltip`, `option`) fits no region. */
const REGION_INSETS: readonly SpaceRoleOrNone[] = [
  'none',
  'card',
  'card-sm',
  'dialog',
  'panel',
  'section',
  'page',
];

/** The insets a box may take: `tray` hugs what an edge encloses, `bar` and `cell` belong to a ruled band. */
function boxInsets(border: UnitBox['border']): readonly SpaceRoleOrNone[] {
  if (border === 'concentric-tray') return ['tray'];
  if (border === 'hairline') return [...REGION_INSETS, 'tray'];
  if (border === 'divider-top' || border === 'divider-bottom')
    return [...REGION_INSETS, 'bar', 'cell'];
  return REGION_INSETS;
}

/** Relationships between things on one line. */
const ROW_GAPS: readonly SpaceRoleOrNone[] = [
  'none',
  'icon-text',
  'icon-text-sm',
  'media-text',
  'label-value',
  'label-field-side',
  'chips',
  'buttons',
  'buttons-sm',
  'button-groups',
  'icon-buttons',
  'header-items',
  'footer-items',
  'fields',
  'tiles',
  'cards',
  'columns',
];
/** Relationships between things one under the other. */
const STACK_GAPS: readonly SpaceRoleOrNone[] = [
  'none',
  'title-desc',
  'display-desc',
  'display-desc-sm',
  'label-field',
  'field-help',
  'rows',
  'text-rows',
  'options',
  'row-groups',
  'fields',
  'fieldsets',
  'header-body',
  'blocks',
  'body-footer',
  'heading-content',
  'tiles',
  'cards',
  'sections',
  'divider',
  'turns',
  'turn-items',
  'tool-rows',
];

type GroupNode = Exclude<UnitLayout<AnyFill>, { kind: 'slot' }>;
function groupGaps(
  node: GroupNode,
  inTray: boolean,
  unit: UnitArchetype['unit'],
): readonly SpaceRoleOrNone[] {
  if (inTray && (node.kind === 'grid' || node.border === 'concentric-tray')) return ['bento-tiles'];
  if (node.kind === 'split') return ['columns', 'none'];
  if (node.kind === 'grid')
    return node.flow === 'bento' ? ['bento-tiles'] : ['cards', 'tiles', 'columns'];
  const down = unit === 'frame' ? [...STACK_GAPS, 'page-sections' as const] : STACK_GAPS;
  const roles = node.kind === 'row' ? ROW_GAPS : down;
  return inTray ? [...roles, 'bento-tiles'] : roles;
}

function mixGaps(mix: ArchetypeMixRule): readonly SpaceRoleOrNone[] {
  if (mix.boundary === 'pane-hairline') return ['none'];
  if (mix.boundary === 'symmetric-hairline') return ['divider'];
  if (mix.relation === 'stack-band') return ['page-sections'];
  if (mix.relation === 'companion-pane') return ['columns'];
  return ['sections', 'bento-tiles'];
}

function boxSpaceProblems(a: UnitArchetype, { node, around }: SeenBox): string[] {
  const out: string[] = [];
  const insets = boxInsets(node.border);
  const pad = node.pad ?? 'none';
  if (!insets.includes(pad))
    out.push(
      `pad is ${pad}, but ${node.border && node.border !== 'none' ? `a box with border ${node.border}` : 'a box without a border'} takes ${orList(insets)}; pick the one that names this box`,
    );
  if (node.kind === 'slot') return out;

  const isTray = node.border === 'concentric-tray';
  const gaps = groupGaps(node, isTray || (around.tray && !hasOwnFill(node)), a.unit);
  if (!gaps.includes(node.gap))
    out.push(
      `gap is ${node.gap}, but a ${node.kind} here takes ${orList(gaps)}; pick the one that names what the children are to each other`,
    );
  // A surface groups what is in it, so its inner gap is not measured against the space outside.
  const outer = around.gap;
  if (node.kind === 'stack' && outer && !hasOwnFill(node) && !isTray) {
    const wider = SPACE_DENSITIES.filter((d) => px(node.gap, d) > px(outer, d));
    if (wider.length > 0)
      out.push(
        `gap ${node.gap} is wider than the gap ${outer} around it (${wider.join(', ')} density); parts that belong together stand closer, so narrow this gap or widen the outer one`,
      );
  }
  return out;
}

/** Emphasis (EL1): a soft box has a fill of its own, and the fill is its boundary. */
function rungProblems(node: UnitBox): string[] {
  if (boxRung(node) !== 'soft') return [];
  if (!hasOwnFill(node))
    return [
      `rung is soft on ${node.surface ?? 'no surface'}, which has no fill of its own; write rung ghost, or pick a surface`,
    ];
  return node.border === 'hairline'
    ? ['has a fill and a hairline; drop the border, because the fill is the boundary']
    : [];
}

// ---- text ----

const componentName = (id: string): string =>
  id.replace(/(?:^|-)([a-z0-9])/g, (_, c: string) => c.toUpperCase());

function textProblems(a: UnitArchetype, componentNames: readonly string[]): string[] {
  const { name, ...rest } = a;
  // The name is in title case, so `Plan Card` is plain words there and only a joined name (`AppShell`) is a component.
  const joined = componentNames.filter((n) => /[a-z0-9][A-Z]/.test(n));
  // The type has numbers only in counts, spans and invariants, which no theme changes. Sizes can only hide in text.
  const words: unknown = JSON.parse(
    JSON.stringify(a, (_, v: unknown) => (typeof v === 'number' ? undefined : v)),
  );
  return [
    ...wordingProblems(a.id, a).map(
      (p) => `${p}; rewrite it for a reader who only knows the library`,
    ),
    ...componentNameProblems(a.id, rest, componentNames),
    ...componentNameProblems(a.id, { name }, joined),
    ...grammarNumberProblems(words).map((p) => `${a.id}.${p}`),
  ];
}

const repeated = (items: readonly string[]): string[] => [
  ...new Set(items.filter((item, i) => items.indexOf(item) !== i)),
];

// ---- mixes ----

const hasSlot = (a: UnitArchetype, id: string): boolean =>
  slotsOf(a.layout).some(({ slot }) => slot.id === id);
const slotIds = (a: UnitArchetype): string => orList(slotsOf(a.layout).map(({ slot }) => slot.id));

/** What a slot takes, in the words of its fills: `section at page (analytics)`, `module choice-offer`, `main-action`. */
const fillText = (fill: AnyFill): string => {
  if (!asksForArchetype(fill)) return fill.job;
  const unit = fill.take === 'section' ? `section at ${fill.place}` : fill.take;
  if (fill.id !== undefined) return `${unit} ${fill.id}`;
  return fill.families ? `${unit} (${fill.families.join(', ')})` : `any ${unit}`;
};

/** A mix that puts one archetype in a slot of another only holds when that slot takes it. */
function notTaken(
  lib: UnitLibrary,
  host: UnitArchetype,
  slotId: string,
  child: UnitArchetype,
): string | undefined {
  const slot = slotsOf(host.layout).find((s) => s.slot.id === slotId)?.slot;
  if (!slot || slot.takes.some((f) => slotCandidates(lib, f, host).includes(child.id)))
    return undefined;
  return `"${host.id}.${slotId}" does not take "${child.id}"; it takes ${orList(slot.takes.map(fillText))}, so add a fill for it or drop the mix`;
}

function mixProblems(
  lib: UnitLibrary,
  a: UnitArchetype,
  mix: ArchetypeMixRule,
  byId: ReadonlyMap<string, UnitArchetype>,
): string[] {
  const out: string[] = [];
  const target = mix.with === undefined ? undefined : byId.get(mix.with);
  if (mix.with !== undefined && !target)
    out.push(`no archetype "${mix.with}"; name one that exists, or use withFamily`);
  if (mix.with === a.id) out.push('an archetype cannot mix with itself; name another one');
  if (mix.relation === 'stack-band')
    for (const frame of [a, target])
      if (frame?.unit === 'frame')
        out.push(
          `"${frame.id}" is a frame, which fills the window and stacks with nothing; name a section, or drop the mix`,
        );
  if (mix.gap !== undefined && !mixGaps(mix).includes(mix.gap))
    out.push(
      `gap is ${mix.gap}, but ${mix.relation} with ${mix.boundary} takes ${orList(mixGaps(mix))}`,
    );

  const { slot } = mix;
  if (slot === undefined) return out;
  if (mix.relation === 'contains') {
    if (!hasSlot(a, slot))
      out.push(`"${a.id}" has no slot "${slot}" to contain it; use ${slotIds(a)}`);
    const problem = target && target.id !== a.id ? notTaken(lib, a, slot, target) : undefined;
    if (problem) out.push(problem);
  } else if (mix.relation === 'nest-inside') {
    const { withFamily } = mix;
    if (target && !hasSlot(target, slot))
      out.push(`"${target.id}" has no slot "${slot}" to stand in; use ${slotIds(target)}`);
    const problem = target && target.id !== a.id ? notTaken(lib, target, slot, a) : undefined;
    if (problem) out.push(problem);
    if (
      withFamily !== undefined &&
      ![...byId.values()].some(
        (b) =>
          b.id !== a.id &&
          (b.family === withFamily || b.secondaryFamilies?.includes(withFamily)) &&
          hasSlot(b, slot),
      )
    )
      out.push(`no ${withFamily} archetype has a slot "${slot}"; name one that exists`);
  } else if (!hasSlot(a, slot) && !(target && hasSlot(target, slot)))
    out.push(`neither side has a slot "${slot}"; use one of ${slotIds(a)}, or drop slot`);
  return out;
}

// ---- the whole set ----

/** The archetypes a slot asks for by id, when they exist and are of the unit it asks for. */
const namedIn = (
  slot: UnitSlot<AnyFill>,
  byId: ReadonlyMap<string, UnitArchetype>,
): UnitArchetype[] =>
  slot.takes.flatMap((fill) => {
    if (!asksForArchetype(fill) || fill.id === undefined) return [];
    const target = byId.get(fill.id);
    return target?.unit === fill.take ? [target] : [];
  });

/**
 * Clashes between the boxes of `a` and the archetypes that stand in it by id, at any depth. What a slot takes by family is
 * not known here, so that a new archetype cannot break an old one; placementProblems and slotFits show those.
 */
function namedClashes(a: UnitArchetype, byId: ReadonlyMap<string, UnitArchetype>): string[] {
  const out = new Set<string>();
  const follow = (path: readonly PlacementStep[], host: UnitArchetype): void => {
    for (const { slot } of slotsOf(host.layout))
      for (const child of namedIn(slot, byId)) {
        if (child.id === host.id || path.some((step) => step.host.id === child.id)) continue;
        const next = [...path, { host, slot: slot.id }];
        for (const clash of placementProblems(next, child))
          if (clash.archetypes[0] === a.id)
            out.add(`${next[0]?.slot ?? 'layout'}: ${clash.message}`);
        follow(next, child);
      }
  };
  follow([], a);
  return [...out];
}

function slotProblems(
  lib: UnitLibrary,
  a: UnitArchetype,
  slot: UnitSlot<AnyFill>,
  byId: ReadonlyMap<string, UnitArchetype>,
): string[] {
  const out: string[] = [];
  const order = slot.count && slotCountProblem(slot.count);
  if (order) out.push(order);
  let wrongId = false;
  for (const fill of slot.takes) {
    if (!asksForArchetype(fill) || fill.id === undefined) continue;
    const target = byId.get(fill.id);
    const problem = !target
      ? `no archetype "${fill.id}"; name one that exists, or take a family`
      : target.unit !== fill.take
        ? `"${fill.id}" is a ${target.unit}, not a ${fill.take}; name a ${fill.take}`
        : target.id === a.id
          ? 'an archetype cannot hold itself; name another one'
          : mayHold(a, target)
            ? undefined
            : `"${fill.id}" holds a ${fill.take} itself, and a ${fill.take} inside a ${fill.take} holds no third one; take what stands in it here instead`;
    if (!problem) continue;
    wrongId = true;
    out.push(problem);
  }
  if (!wrongId && slot.takes.every((f) => slotCandidates(lib, f, a).length === 0))
    out.push(
      `nothing can stand here (${slot.takes.map((f) => (f.take === 'component' ? f.job : f.take)).join(', ')}); add a fill that something in the library can do`,
    );
  return out;
}

/** Everything wrong with a set of archetypes, one message per problem. Each says where it is and what to change. */
export function unitProblems(lib: UnitLibrary): string[] {
  const out: string[] = [];
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  for (const id of repeated(lib.archetypes.map((a) => a.id)))
    out.push(`${id}: two archetypes share this id; rename one`);
  const componentNames = lib.componentNames ?? Object.keys(lib.jobs).map(componentName);

  for (const a of lib.archetypes) {
    const at = (where: string, problems: readonly string[]): void => {
      for (const p of problems) out.push(`${a.id}.${where}: ${p}`);
    };

    for (const box of boxesOf(a)) {
      const { node, depth } = box;
      const where = node.id ?? node.kind;
      if (depth === MAX_UNIT_DEPTH + 1)
        at(where, [`deeper than ${MAX_UNIT_DEPTH}; move the inner part to a module`]);
      at(
        where,
        boxClashes(a.id, box).map((c) => c.message),
      );
      at(where, boxSpaceProblems(a, box));
      at(where, rungProblems(node));
    }
    out.push(...namedClashes(a, byId).map((p) => `${a.id}.${p}`));

    const slots = slotsOf(a.layout).map(({ slot }) => slot);
    for (const id of repeated(slots.map((s) => s.id)))
      at(id, ['two slots share this id; rename one']);
    const focal = slots.filter((s) => s.emphasis === 'focal');
    if (focal.length !== 1)
      at('layout', [
        `${focal.length} focal slots${focal.length ? ` (${focal.map((s) => s.id).join(', ')})` : ''}; exactly one leads, so make one focal and the rest primary or supporting`,
      ]);
    for (const slot of slots) at(slot.id, slotProblems(lib, a, slot, byId));

    for (const f of repeated([a.family, ...(a.secondaryFamilies ?? [])]))
      at('secondaryFamilies', [`"${f}" is listed twice or is the main family; remove it`]);
    for (const k of repeated(a.keywords.map((word) => word.trim().toLowerCase())))
      at('keywords', [`"${k}" is listed twice; remove one`]);
    for (const [i, mix] of a.mixes.entries()) at(`mixes[${i}]`, mixProblems(lib, a, mix, byId));
    const mixKeys = a.mixes.map(
      (m) => `${m.with ?? m.withFamily ?? ''} (${[m.relation, m.slot].filter(Boolean).join(', ')})`,
    );
    for (const key of repeated(mixKeys)) at('mixes', [`${key} is listed twice; remove one`]);

    out.push(...textProblems(a, componentNames));
  }
  return out;
}

export interface SlotPick {
  slot: string;
  count: string;
  first: string;
  also: string[];
  inside: SlotPick[];
}
/** What `plan` would print for one archetype: a pick for every slot, with the insides of the modules it uses. */
export function slotPicks(lib: UnitLibrary, a: UnitArchetype): SlotPick[] {
  return slotsOf(a.layout).map(({ slot }) => {
    const all = [...new Set(slot.takes.flatMap((f) => slotCandidates(lib, f, a)))];
    const first = all[0] ?? '(none)';
    const inner = lib.archetypes.find((x) => x.id === first);
    const c = slot.count;
    return {
      slot: slot.id,
      count: c
        ? `${c.max === undefined ? `${c.min} or more` : `${c.min}-${c.max}`}, usually ${c.typical}${c.lead ? `, ${c.lead} leads` : ''}`
        : '1',
      first,
      also: all.slice(1, 4),
      inside: inner ? slotPicks(lib, inner) : [],
    };
  });
}

// The layout of a frame, a section or a module as something to build: every group with its spacing, and for every slot what
// to put there, why, what else fits, and what stays when it is empty. `plan`, `compose` and `show` print the same tree.
import {
  JOB_WITHOUT_COMPONENT,
  componentChoices,
  componentsFor,
  fillsForRequest,
  givesUpScroll,
  holdsPageTitle,
  layoutAround,
  isPublicPage,
  layoutComponent,
  layoutComponentHow,
  placementProblems,
  publicPageHeading,
  slotCandidates,
  slotsOf,
  standsInPageContainer,
  tokenizeWords,
  type AnyFill,
  type ArchetypeGraph,
  type Catalog,
  type ComponentJob,
  type ComposeDiagnostic,
  type ComposeTransition,
  type PlacementStep,
  type SlotCount,
  type Unit,
  type UnitArchetype,
  type UnitLayout,
  type UnitLibrary,
  type UnitSlot,
} from '@caustic-ui/catalog';
import { namesPart, type AskedCount } from './match.ts';
import { CORE_ARCHETYPE_ORIGIN, originLabel, type ArchetypeOrigins } from './origin.ts';

/** Everything the archetype commands answer from: the catalog with the packs merged in, and what is computed from it. */
export interface ArchetypeSet {
  catalog: Catalog;
  lib: UnitLibrary;
  graph: ArchetypeGraph;
  origin: ArchetypeOrigins;
}

export interface SlotPick {
  /** A component or archetype id, or the job of a text such as `title`. */
  id: string;
  unit: Unit | 'text';
  why?: string;
  /** What clashes when it stands here. Such a pick comes after the ones that do not clash. */
  clash?: string;
}

export interface BlueprintSlot {
  slot: string;
  role: string;
  /** The one slot that leads. */
  leads?: true;
  /** With the number the request asks for as the typical one, when the slot can hold that many. */
  count?: SlotCount;
  /** The request asks for a number the slot does not hold, and what its archetype does then. */
  asked?: { n: number; instead: string };
  optional?: true;
  whenEmpty?: NonNullable<UnitSlot<AnyFill>['whenEmpty']>;
  /** Utility classes of the box around the slot. */
  classes: string;
  notes: string[];
  /** The layout component that builds the box. */
  use?: string;
  /** What to put here, the first to try first. More than one only where `compose` or `plan` placed several. */
  put: SlotPick[];
  /** Other things that fit, up to five. */
  or: SlotPick[];
  /** How many more fit beyond `or`. */
  more?: number;
  /** The slot around it that already does this for the whole, as `<archetype>.<slot>`: this one is left out. */
  doneBy?: string;
  /** A job no component can do yet, and what to do instead. */
  missing?: { job: string; instead: string };
  /** The insides of the first module in `put`. */
  inside?: BlueprintNode;
}
export interface BlueprintGroup {
  layout: 'stack' | 'row' | 'split' | 'grid';
  id?: string;
  classes: string;
  notes: string[];
  use?: string;
  children: BlueprintNode[];
}
export type BlueprintNode = BlueprintSlot | BlueprintGroup;

export interface Blueprint {
  id: string;
  name: string;
  unit: UnitArchetype['unit'];
  origin: string;
  /** Where it stands: `<archetype>.<slot>`. */
  in?: string;
  summary: string;
  density: string;
  surfaceMode: string;
  typography: string[];
  pageWidth?: string;
  scroll?: string;
  /** The layout component around the whole of it. */
  use?: string;
  avoid: string[];
  /** What may change, to what, and when. With `expand` only: `show` prints the whole method. */
  vary?: UnitArchetype['method']['vary'];
  layout: BlueprintNode;
}

/** What a request says about the things that could stand in a slot. */
export interface RequestHint {
  /** The stems of its words in its order, with the word as written. A component whose whole name is in them goes first. */
  stems: ReadonlyMap<string, string>;
  /** Scores of the archetypes, to order what a slot takes by family. */
  score: ReadonlyMap<string, number>;
  /** How many of what it asks for. */
  counts: readonly AskedCount[];
}

export interface BlueprintOptions {
  /** `<archetype>.<slot>` -> ids that stand there, in order. */
  placed?: ReadonlyMap<string, readonly string[]>;
  hint?: RequestHint;
  /** Everything needed to build from it: the insides of modules, and what may vary. */
  expand?: boolean;
}

const MAX_OTHER = 5;

// ---- how a box looks ----

const ALIGN = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
};
const SPREAD = { between: 'justify-between', center: 'justify-center', end: 'justify-end' };
const BORDER = {
  hairline: 'border border-border-subtle',
  'divider-top': 'border-t border-border-subtle',
  'divider-bottom': 'border-b border-border-subtle',
};

/** What stands around a node inside its archetype. */
interface Within {
  /** The outermost box of the archetype. */
  outer?: boolean;
  /** The layout component around it. */
  use?: string | undefined;
  /** The gap of the stack it stands in. */
  gap?: NonNullable<UnitLayout<AnyFill>['pad']>;
  /** Side by side with something else. */
  beside?: boolean;
  /** A frame with panes of its own stands here: the panes scroll and run to the edges, so this box does neither. */
  panes?: boolean;
}

function boxLook(
  node: UnitLayout<AnyFill>,
  use: string | undefined,
  { gap, panes }: Within,
): { classes: string[]; notes: string[] } {
  const { surface, border } = node;
  const repeats = node.kind === 'slot' && node.count !== undefined && node.count.typical > 1;
  const ruled = border === 'divider-top' || border === 'divider-bottom';
  // A line has no inside: the divider space stands on both sides of it (BL3), also in a stack with a narrower gap.
  const spaced = border === 'divider-top' && !repeats && gap !== undefined && !node.pad;
  // A page container brings its own inset. Only a bar keeps its height, which is lower than the space around a page.
  const inPage = use === 'page-container';
  const inset = panes || (inPage && node.pad !== 'bar') ? 'none' : (node.pad ?? 'none');
  return {
    classes: [
      ...(surface && surface !== 'bg-bg' && node.rung !== 'ghost' ? [surface] : []),
      ...(inset === 'none' ? [] : [`${inPage ? 'py' : 'p'}-${inset}`]),
      ...(node.radius ? [`rounded-${node.radius}`] : []),
      ...(border && border !== 'none' && border !== 'concentric-tray' && !(ruled && repeats)
        ? [BORDER[border]]
        : []),
      ...(spaced ? ['pt-divider'] : []),
      ...(node.measure && node.measure !== 'none' ? [`max-w-${node.measure}`] : []),
      ...(node.grow ? ['flex-1'] : []),
      ...(node.sticky ? ['sticky'] : []),
      ...(node.kind === 'slot' && node.span ? [`col-span-${node.span}`] : []),
      ...(node.kind === 'slot' && node.atEnd ? ['mt-auto'] : []),
    ],
    notes: [
      ...(ruled && repeats ? ['a hairline between the items'] : []),
      ...(spaced && gap !== 'divider' ? ['the same divider space above its hairline'] : []),
      ...(border === 'concentric-tray' ? ['a tray that hugs its tiles'] : []),
      ...(inPage && node.border && node.border !== 'none'
        ? [
            'its hairline runs to both edges of the window, and its content is as wide as the widest section',
          ]
        : []),
      ...(panes
        ? ['no inset and no scroll: the panes in it run to its edges and scroll by themselves']
        : node.ownScroll
          ? ['scrolls by itself']
          : []),
      ...(node.typography ? [`type ${node.typography}`] : []),
    ],
  };
}

function groupLook(
  host: UnitArchetype,
  node: Exclude<UnitLayout<AnyFill>, { kind: 'slot' }>,
  use: string | undefined,
  within: Within,
  heading: ReturnType<typeof publicPageHeading>,
) {
  const how = use === undefined ? undefined : layoutComponentHow(host, use);
  const box = boxLook(node, use, within);
  const collapse = node.kind === 'split' || node.kind === 'grid' ? node.collapseBelow : undefined;
  const narrow =
    node.kind === 'split' && node.whenNarrow
      ? {
          stack: 'one under the other',
          'stack-reversed': 'one under the other, the last one first',
          'keep-focal': 'only the leading part stays',
        }[node.whenNarrow]
      : 'one column';
  return {
    classes: [
      `gap-${heading?.gap ?? (node.gap === 'none' ? '0' : node.gap)}`,
      ...(node.align && node.align !== 'stretch' ? [ALIGN[node.align]] : []),
      ...(node.kind === 'row' && node.spread && node.spread !== 'start'
        ? [SPREAD[node.spread]]
        : []),
      ...(node.kind === 'row' && node.wrap ? ['flex-wrap'] : []),
      ...box.classes,
    ],
    notes: [
      ...(node.kind === 'split' ? [`columns ${node.tracks}`] : []),
      // What the component is told replaces the widths of the columns, which it does not take.
      ...(how ? [how] : []),
      ...(heading ? [heading.how] : []),
      ...(node.kind === 'grid' && !how
        ? [
            'count' in node.columns
              ? `${node.columns.count} columns`
              : `columns at least ${node.columns.minWidth}`,
          ]
        : []),
      ...(collapse ? [`below ${collapse.value}${collapse.unit} ${narrow}`] : []),
      ...box.notes,
    ],
  };
}

// ---- what to put in a slot ----

/** A component whose every word is in the request, such as `data table` for `table`. */
const isNamed = (id: string, hint: RequestHint | undefined): boolean => {
  const own = tokenizeWords(id);
  return hint !== undefined && own.length > 0 && own.every((w) => hint.stems.has(w));
};

/** The components for a job. `says`: the words of the request that ask for this job before the others of the slot. */
function componentPicks(
  lib: UnitLibrary,
  job: ComponentJob,
  repeats: boolean,
  hint: RequestHint | undefined,
  says: string | undefined,
): SlotPick[] {
  const choices = componentChoices(job, componentsFor(lib.jobs, job), { repeats }).map(
    ({ id, when }, i): SlotPick => {
      const why = says && i === 0 ? `the request says "${says}"` : when;
      return why === undefined ? { id, unit: 'component' } : { id, unit: 'component', why };
    },
  );
  const named = choices.filter((c) => isNamed(c.id, hint));
  return [
    ...named.flatMap((c): SlotPick[] =>
      c === choices[0] ? [c] : [{ id: c.id, unit: c.unit, why: 'the request names it' }],
    ),
    ...choices.filter((c) => !named.includes(c)),
  ];
}

function picksFor(
  set: ArchetypeSet,
  host: UnitArchetype,
  slot: UnitSlot<AnyFill>,
  path: readonly PlacementStep[],
  hint: RequestHint | undefined,
): SlotPick[] {
  const { lib } = set;
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  const steps = [...path, { host, slot: slot.id }];
  const seen = new Set<string>();
  const fills = fillsForRequest(slot.takes, hint?.stems ?? new Map<string, string>());
  const picks = fills.flatMap(({ fill, says }): SlotPick[] => {
    if (fill.take === 'text') return [{ id: fill.job, unit: 'text' }];
    if (fill.take === 'component')
      return componentPicks(lib, fill.job, (slot.count?.typical ?? 1) > 1, hint, says);
    const why = (id: string) =>
      hint?.score.get(id)
        ? 'closest to the request'
        : fill.id === undefined
          ? `fits by family: ${byId.get(id)?.family ?? ''}`
          : 'made for this place';
    return slotCandidates(lib, fill, host)
      .toSorted((a, b) => (hint?.score.get(b) ?? 0) - (hint?.score.get(a) ?? 0))
      .flatMap((id) => {
        const child = byId.get(id);
        if (!child) return [];
        const [clash] = path.some((s) => s.host.id === id) ? [] : placementProblems(steps, child);
        return [{ id, unit: child.unit, why: why(id), ...(clash ? { clash: clash.message } : {}) }];
      });
  });
  const unique = picks.filter((p) => {
    const key = `${p.unit}:${p.id}`;
    if (seen.has(key) || path.some((s) => s.host.id === p.id)) return false;
    seen.add(key);
    return true;
  });
  // What clashes still fits by its kind, so it stays in the list, after everything that fits as it is.
  return [...unique.filter((p) => !p.clash), ...unique.filter((p) => p.clash)];
}

/** Controls that change what other slots show. Two of one kind with the same reach leave a person to guess which one counts. */
const VIEW_JOBS: ReadonlySet<ComponentJob> = new Set<ComponentJob>([
  'pick-view',
  'pick-date',
  'filter',
  'search',
]);
/** Roles that share this many words speak of the same change, such as "changes the period". */
const SAME_CHANGE = 2;

const viewJob = (slot: UnitSlot<AnyFill>): ComponentJob | undefined => {
  const [first] = slot.takes;
  return first.take === 'component' && VIEW_JOBS.has(first.job) ? first.job : undefined;
};

/** The slot of an archetype around this one that does the same for all of it. Only a slot that may be left out gives way. */
function doneOutside(slot: UnitSlot<AnyFill>, path: readonly PlacementStep[]): string | undefined {
  const job = viewJob(slot);
  if (!job || !slot.optional) return undefined;
  const own = new Set(tokenizeWords(slot.role));
  for (const { host, slot: around } of path)
    for (const { slot: outer } of slotsOf(host.layout)) {
      const shared = new Set(tokenizeWords(outer.role).filter((w) => own.has(w)));
      if (outer.id !== around && viewJob(outer) === job && shared.size >= SAME_CHANGE)
        return `${host.id}.${outer.id}`;
    }
  return undefined;
}

/** The number a request asks for of what stands in a slot: by the name of the slot, or of the module in it. */
function askedFor(
  slot: UnitSlot<AnyFill>,
  module: UnitArchetype | undefined,
  hint: RequestHint | undefined,
): number | undefined {
  const id = tokenizeWords(slot.id);
  return hint?.counts.find(
    ({ stems }) =>
      (id.length > 0 && id.every((w) => stems.includes(w))) ||
      (module && namesPart(module, { stems })),
  )?.n;
}

function countFor(
  host: UnitArchetype,
  count: SlotCount,
  n: number | undefined,
): Pick<BlueprintSlot, 'count' | 'asked'> {
  if (n === undefined || count.max === undefined) return { count };
  const typical = Math.min(Math.max(n, count.min), count.max);
  const { few, many } = host.method.cases;
  return {
    count: { ...count, typical },
    ...(n === typical ? {} : { asked: { n, instead: n > typical ? many : few } }),
  };
}

function buildNode(
  set: ArchetypeSet,
  host: UnitArchetype,
  node: UnitLayout<AnyFill>,
  path: readonly PlacementStep[],
  opts: BlueprintOptions,
  within: Within,
): BlueprintNode {
  const known = (id: string | undefined) => (id && set.catalog.components[id] ? id : undefined);
  // What stands directly on the page, not in a section of it.
  const place = path.at(-1);
  const onPage = place !== undefined && isPublicPage(place.host);
  const use = known(
    layoutComponent(host, node, { outer: within.outer ?? false, inside: within.use, onPage }),
  );
  if (node.kind !== 'slot') {
    const heading = onPage
      ? publicPageHeading(node, {
          beside: within.beside ?? false,
          first: holdsPageTitle(place.host, place.slot, host, node),
        })
      : undefined;
    const [only, ...more] = node.children;
    const [child, ...rest] =
      only.kind === 'slot' && !more.length
        ? (opts.placed?.get(`${host.id}.${only.id}`) ?? []).flatMap(
            (id) => set.lib.archetypes.find((a) => a.id === id) ?? [],
          )
        : [];
    const panes =
      node.ownScroll === true &&
      only.kind === 'slot' &&
      child !== undefined &&
      !rest.length &&
      givesUpScroll({ host, slot: only.id }, child);
    const look = groupLook(host, node, use, { ...within, panes }, heading);
    const inside: Within = {
      use: layoutAround(use, within.use),
      ...(node.kind === 'stack' ? { gap: node.gap } : {}),
      beside: within.beside || node.kind === 'split',
    };
    return {
      layout: node.kind,
      ...(node.id === undefined ? {} : { id: node.id }),
      classes: look.classes.join(' '),
      notes: look.notes,
      ...(use ? { use } : {}),
      children: node.children.map((c) => buildNode(set, host, c, path, opts, inside)),
    };
  }

  const all = picksFor(set, host, node, path, opts.hint);
  const placed = opts.placed?.get(`${host.id}.${node.id}`) ?? [];
  const put = placed.length
    ? placed.map((id): SlotPick => {
        const pick = all.find((p) => p.id === id && p.unit !== 'text');
        const unit = set.lib.archetypes.find((a) => a.id === id)?.unit ?? 'component';
        return pick ?? { id, unit };
      })
    : all.slice(0, 1);
  const others = all.filter((p) => !put.includes(p));
  const missing = node.takes.flatMap((f) =>
    f.take === 'component' && componentsFor(set.lib.jobs, f.job).length === 0
      ? [{ job: f.job, instead: JOB_WITHOUT_COMPONENT[f.job] ?? 'build it yourself' }]
      : [],
  )[0];
  const module = put.find((p) => p.unit === 'module');
  const child = module && set.lib.archetypes.find((a) => a.id === module.id);
  const look = boxLook(node, use, within);
  const doneBy = placed.length ? undefined : doneOutside(node, path);
  return {
    slot: node.id,
    role: node.role,
    ...(node.emphasis === 'focal' ? { leads: true } : {}),
    ...(node.count ? countFor(host, node.count, askedFor(node, child, opts.hint)) : {}),
    ...(node.optional ? { optional: true } : {}),
    ...(node.whenEmpty ? { whenEmpty: node.whenEmpty } : {}),
    classes: look.classes.join(' '),
    notes: look.notes,
    ...(use ? { use } : {}),
    put,
    or: others.slice(0, MAX_OTHER),
    ...(others.length > MAX_OTHER ? { more: others.length - MAX_OTHER } : {}),
    ...(doneBy ? { doneBy } : {}),
    ...(missing && !placed.length ? { missing } : {}),
    ...(child && opts.expand
      ? {
          inside: buildNode(set, child, child.layout, [...path, { host, slot: node.id }], opts, {
            outer: true,
          }),
        }
      : {}),
  };
}

/** The blueprint of one archetype. `path`: where it stands, the outermost slot first. */
export function blueprintOf(
  set: ArchetypeSet,
  a: UnitArchetype,
  path: readonly PlacementStep[] = [],
  opts: BlueprintOptions = {},
): Blueprint {
  const last = path.at(-1);
  const pageWidth = a.unit === 'module' ? undefined : a.pageWidth;
  const layout = buildNode(set, a, a.layout, path, opts, { outer: true });
  const inPage =
    !last && standsInPageContainer(a) && set.catalog.components['page-container'] !== undefined;
  return {
    id: a.id,
    name: a.name,
    unit: a.unit,
    origin: set.origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
    ...(last ? { in: `${last.host.id}.${last.slot}` } : {}),
    summary: a.summary,
    density: a.density,
    surfaceMode: a.surfaceMode,
    typography: [...a.typographyPairings],
    ...(pageWidth ? { pageWidth } : {}),
    ...(a.unit === 'frame' ? { scroll: a.scrollModel } : {}),
    ...(inPage ? { use: 'page-container' } : {}),
    avoid: [...a.avoid],
    ...(opts.expand ? { vary: a.method.vary } : {}),
    layout,
  };
}

/** The archetypes that stand in the slots of a layout, the insides of modules too. */
export function archetypesIn(node: BlueprintNode): string[] {
  if ('layout' in node) return node.children.flatMap(archetypesIn);
  return [
    ...node.put.flatMap((p) => (p.unit === 'text' || p.unit === 'component' ? [] : [p.id])),
    ...(node.inside ? archetypesIn(node.inside) : []),
  ];
}

/** The components a set of blueprints puts to use: the first pick of each slot and the layout components, no repeats. */
export function componentsIn(blueprints: readonly Blueprint[]): string[] {
  const ids = new Set<string>();
  const walk = (node: BlueprintNode): void => {
    if ('layout' in node) {
      if (node.use) ids.add(node.use);
      node.children.forEach(walk);
      return;
    }
    if (node.doneBy) return;
    for (const p of node.put) if (p.unit === 'component') ids.add(p.id);
    if (node.use) ids.add(node.use);
    if (node.inside) walk(node.inside);
  };
  for (const b of blueprints) {
    if (b.use) ids.add(b.use);
    walk(b.layout);
  }
  return [...ids];
}

// ---- text ----

const LEAD = {
  first: 'the first one leads',
  center: 'the middle one leads',
  chosen: 'the chosen one leads',
};
const WHEN_EMPTY = {
  hide: 'hide when empty',
  message: 'a message when empty',
  'keep-space': 'keep the space when empty',
};

/** `3 (2 to 4, the middle one leads)`; empty for a slot that holds one thing. */
export function countText(c: SlotCount | undefined): string {
  if (!c) return '';
  const range =
    c.max === undefined ? `${c.min} or more` : c.min === c.max ? '' : `${c.min} to ${c.max}`;
  // Of two or four no one stands in the middle.
  const lead =
    c.lead === 'center' && c.typical % 2 === 0 ? 'the second one leads' : c.lead && LEAD[c.lead];
  const facts = [range, lead, c.gap ? `gap-${c.gap}` : ''].filter(Boolean);
  return `${c.typical}${facts.length ? ` (${facts.join(', ')})` : ''}`;
}

const pickText = (p: SlotPick): string => (p.unit === 'text' ? `${p.id} text` : p.id);

function slotLine(s: BlueprintSlot): string {
  if (s.doneBy)
    return `- ${s.slot}: leave it out, ${s.doneBy.split('.')[1] ?? s.doneBy} does this for all of it.`;
  const [first] = s.put;
  const count = countText(s.count);
  const archetype = first !== undefined && first.unit !== 'text' && first.unit !== 'component';
  const main =
    first === undefined
      ? ''
      : `${count ? `${count} ` : ''}${archetype ? `${first.unit} ` : ''}${s.put.map(pickText).join(', then ')}${first.why && s.put.length === 1 ? ` (${first.why})` : ''}`;
  const fine = s.or.filter((p) => !p.clash).slice(0, 3);
  const clashing = [...s.put, ...s.or].filter((p) => p.clash).slice(0, 1);
  const what = s.missing
    ? `no component for ${s.missing.job} yet: ${s.missing.instead}${main ? `; until then ${main}` : ''}`
    : main || 'nothing fits yet: build it yourself';
  const facts = [
    s.optional ? 'optional' : '',
    s.whenEmpty ? WHEN_EMPTY[s.whenEmpty] : '',
    s.classes && s.count && s.count.typical > 1 ? `each ${s.classes}` : s.classes,
    ...s.notes,
    s.use ? `[${s.use}]` : '',
  ].filter(Boolean);
  return [
    `- ${s.slot}${s.leads ? ' (leads)' : ''}: ${what}${fine.length ? `, or ${fine.map(pickText).join(', ')}` : ''}.`,
    s.role,
    ...(s.asked ? [`The request asks for ${s.asked.n}: ${s.asked.instead}`] : []),
    ...(facts.length ? [`{${facts.join('; ')}}`] : []),
    ...clashing.map((p) => `Last choice ${p.id}: ${p.clash ?? ''}.`),
  ].join(' ');
}

function groupLine(g: BlueprintGroup): string {
  const facts = [g.classes, ...g.notes].filter(Boolean).join('; ');
  return `${g.layout}${g.id ? ` ${g.id}` : ''}: ${facts}${g.use ? ` [${g.use}]` : ''}`;
}

/** The lines of a layout. `laidOut`: modules printed before, which are only named the second time. */
export function layoutLines(node: BlueprintNode, indent: string, laidOut: Set<string>): string[] {
  if ('layout' in node)
    return [
      `${indent}${groupLine(node)}`,
      ...node.children.flatMap((c) => layoutLines(c, `${indent}  `, laidOut)),
    ];
  const module = node.put.find((p) => p.unit === 'module');
  const line = `${indent}${slotLine(node)}`;
  if (!node.inside || !module) return [line];
  if (laidOut.has(module.id)) return [`${line} Laid out above.`];
  laidOut.add(module.id);
  return [line, ...layoutLines(node.inside, `${indent}    `, laidOut)];
}

export const varyLines = (vary: UnitArchetype['method']['vary'], indent: string): string[] =>
  vary.map((v) => `${indent}- ${v.what}: ${v.options.join(' | ')}. ${v.when}`);

/** What the page width may change to, and when. It stands beside the width, where the choice is made. */
const widthVary = (b: Blueprint) =>
  b.vary?.find((v) => b.pageWidth !== undefined && v.options.includes(b.pageWidth));

/** One line on what it is, one on how it sits, then the layout. */
export function blueprintLines(b: Blueprint, laidOut: Set<string>): string[] {
  const width = widthVary(b);
  const wider = width?.options.filter((o) => o !== b.pageWidth).join(' or ');
  const vary = b.vary?.filter((v) => v !== width) ?? [];
  const facts = [
    b.pageWidth
      ? `width ${b.pageWidth}${width && wider ? `, or ${wider} (${width.when})` : ''}${b.use ? ` [${b.use}]` : ''}`
      : '',
    b.scroll ? `scroll ${b.scroll}` : '',
    `density ${b.density}`,
    `surface ${b.surfaceMode}`,
    `type ${b.typography.join(', ')}`,
  ].filter(Boolean);
  return [
    `${b.unit} ${b.id}${b.in ? ` in ${b.in}` : ''}${originLabel(', ', b.origin)}: ${b.summary}`,
    `  ${facts.join('; ')}`,
    ...layoutLines(b.layout, '  ', laidOut),
    `  avoid: ${b.avoid.join('; ')}`,
    ...(vary.length ? ['  may vary:', ...varyLines(vary, '    ')] : []),
  ];
}

const BOUNDARY = {
  'space-only': 'space alone',
  'surface-shift': 'the change of surface',
  'symmetric-hairline': 'a hairline (border-t border-border-subtle pt-divider)',
  'pane-hairline': 'one hairline at the pane edge',
};
export const transitionLine = (t: ComposeTransition): string =>
  `${t.from} -> ${t.to}: ${t.gap && t.gap !== 'none' ? `gap-${t.gap}, ` : ''}parted by ${BOUNDARY[t.boundary]}. ${t.note}`;

export const diagnosticLines = (diagnostics: readonly ComposeDiagnostic[]): string[] => [
  'diagnostics:',
  ...diagnostics.map((d) => `  [${d.severity.toUpperCase()}] ${d.code}: ${d.message}`),
];

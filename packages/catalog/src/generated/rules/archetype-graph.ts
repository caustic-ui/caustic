// Generated from @caustic-ui/ir — do not edit by hand.
// Queries over the archetype graph, and composing: what stands where, how neighbours part, and what is wrong with it.
// Shared by the CLI (`discover`, `archetypes`, `compose`, `plan`) and the MCP server.
import type {
  ArchetypeDensity,
  ArchetypeFamily,
  MixBoundary,
  MixRelation,
  ScrollModel,
  SurfaceMode,
} from '../grammar/archetypes/_schema.ts';
import { placementProblems, type PlacementStep } from '../grammar/units/boxes.ts';
import {
  asksForArchetype,
  slotCandidates,
  slotsOf,
  type UnitLibrary,
} from '../grammar/units/rules.ts';
import type {
  AnyFill,
  SectionPlace,
  Unit,
  UnitArchetype,
  UnitLayout,
  UnitSlot,
} from '../grammar/units/types.ts';
import {
  fillLabel,
  type ArchetypeFamilyNode,
  type ArchetypeGraph,
  type ArchetypeGraphEdge,
  type ArchetypeGraphNode,
  type ArchetypeUnit,
} from './archetype-graph-builder.ts';
import { stemWord } from './archetype-routing.ts';

export interface ArchetypeMacroMap {
  totalArchetypes: number;
  unitCounts: Record<ArchetypeUnit, number>;
  families: ArchetypeFamilyNode[];
}

export function getMacroMap(graph: ArchetypeGraph): ArchetypeMacroMap {
  const unitCounts: Record<ArchetypeUnit, number> = { frame: 0, section: 0, module: 0 };
  for (const node of Object.values(graph.nodes)) unitCounts[node.unit] += 1;
  return { totalArchetypes: graph.totalArchetypes, unitCounts, families: graph.families };
}

// ---- query ----

export interface ArchetypeQueryOptions {
  unit?: ArchetypeUnit | undefined;
  /** Sections that may stand at this place. */
  place?: SectionPlace | undefined;
  family?: ArchetypeFamily | undefined;
  surface?: SurfaceMode | undefined;
  density?: ArchetypeDensity | undefined;
  scroll?: ScrollModel | undefined;
  after?: string | undefined;
  before?: string | undefined;
  inside?: string | undefined;
  slot?: string | undefined;
  q?: string | undefined;
  limit?: number | undefined;
}

export interface ArchetypeQueryHit {
  node: ArchetypeGraphNode;
  edge?: ArchetypeGraphEdge | undefined;
  /** With `inside`: the slots of the host it can stand in. */
  slots?: string[] | undefined;
  /** With `inside`: what clashes in the first of those slots. Such a match comes after the ones that do not clash. */
  clash?: string | undefined;
}

export interface ArchetypeQueryResult {
  total: number;
  returned: number;
  limit: number;
  hasMore: boolean;
  matches: ArchetypeQueryHit[];
}

const termsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const wordsOf = (...texts: readonly string[]): Set<string> =>
  new Set(texts.flatMap(termsOf).flatMap((w) => [w, stemWord(w)]));

/** How well an archetype answers every term, or 0 when one of them is nowhere in its text. */
function textScore(node: ArchetypeGraphNode, terms: readonly string[]): number {
  const high = wordsOf(
    node.id,
    node.unit,
    node.family,
    ...node.secondaryFamilies,
    ...node.places,
    ...node.keywords,
  );
  const mid = wordsOf(node.name, ...node.slots);
  const body = wordsOf(node.summary, node.bestFor);
  let score = 0;
  for (const term of terms) {
    const has = (words: ReadonlySet<string>) => words.has(term) || words.has(stemWord(term));
    const points = has(high) ? 4 : has(mid) ? 2.5 : has(body) ? 1.5 : 0;
    if (points === 0) return 0;
    score += points;
  }
  return score;
}

const edgePriority = (edge: ArchetypeGraphEdge | undefined): number =>
  edge ? (edge.source === 'curated' ? 2 : 1) : 0;

/** The edges to what stands before, after or beside an archetype. */
const neighbours = (edges: readonly ArchetypeGraphEdge[] | undefined): ArchetypeGraphEdge[] =>
  (edges ?? []).filter((e) => e.kind === 'follows' || e.kind === 'companion');

export function queryArchetypes(
  graph: ArchetypeGraph,
  opts: ArchetypeQueryOptions = {},
): ArchetypeQueryResult {
  const { unit, place, family, surface, density, scroll, after, before, inside, slot } = opts;
  const afterEdges = after === undefined ? undefined : neighbours(graph.adj.out[after]);
  const beforeEdges = before === undefined ? undefined : neighbours(graph.adj.in[before]);
  const hosts = inside === undefined ? Object.keys(graph.slots) : [inside];
  const terms = opts.q === undefined ? undefined : termsOf(opts.q);

  const slotsFor = (id: string): string[] =>
    hosts.flatMap((host) =>
      Object.entries(graph.slots[host] ?? {})
        .filter(([name, entry]) => (slot ?? name) === name && entry.fits.some((f) => f.id === id))
        .map(([name]) => name),
    );
  const hits: (ArchetypeQueryHit & { score: number })[] = [];
  for (const node of Object.values(graph.nodes)) {
    if (unit !== undefined && node.unit !== unit) continue;
    if (place !== undefined && !node.places.includes(place)) continue;
    if (family !== undefined && node.family !== family && !node.secondaryFamilies.includes(family))
      continue;
    if (surface !== undefined && node.surfaceMode !== surface) continue;
    if (density !== undefined && node.density !== density) continue;
    if (scroll !== undefined && node.scrollModel !== scroll) continue;
    const next = afterEdges?.find((e) => e.target === node.id);
    const previous = beforeEdges?.find((e) => e.target === node.id);
    if ((afterEdges && !next) || (beforeEdges && !previous)) continue;
    const slots = inside !== undefined || slot !== undefined ? slotsFor(node.id) : undefined;
    if (slots?.length === 0) continue;
    const held =
      inside === undefined
        ? undefined
        : graph.adj.out[inside]?.find(
            (e) =>
              e.kind === 'contains' &&
              e.target === node.id &&
              (slot === undefined || e.slot === undefined || e.slot === slot),
          );
    const score = terms === undefined ? 0 : terms.length === 0 ? 0 : textScore(node, terms);
    if (terms !== undefined && score === 0) continue;
    const edge = next ?? previous ?? held;
    const [clash] =
      (inside === undefined ? undefined : graph.slots[inside]?.[slots?.[0] ?? '']?.fits)?.find(
        (f) => f.id === node.id,
      )?.clashes ?? [];
    hits.push({
      node,
      score,
      ...(edge ? { edge } : {}),
      ...(inside !== undefined && slots ? { slots } : {}),
      ...(clash ? { clash } : {}),
    });
  }
  hits.sort(
    (a, b) =>
      b.score - a.score ||
      Number(a.clash !== undefined) - Number(b.clash !== undefined) ||
      edgePriority(b.edge) - edgePriority(a.edge) ||
      a.node.id.localeCompare(b.node.id),
  );
  const limit = opts.limit && opts.limit > 0 ? opts.limit : 20;
  const matches = hits.slice(0, limit).map(({ score: _score, ...hit }) => hit);
  return {
    total: hits.length,
    returned: matches.length,
    limit,
    hasMore: hits.length > matches.length,
    matches,
  };
}

// ---- compose ----

export interface ComposeInput {
  /** Archetypes in reading order. When the first is a frame, the others go to the slots of it that take them. */
  ids?: readonly string[] | undefined;
  root?: string | undefined;
  /** `<slot>` or `<archetype>.<slot>` -> archetype and component ids. */
  slots?: Readonly<Record<string, readonly string[]>> | undefined;
  sequence?: readonly string[] | undefined;
}

export interface ComposeTransition {
  from: string;
  to: string;
  relation: MixRelation;
  boundary: MixBoundary;
  gap?: string | undefined;
  source: 'curated' | 'family-rule' | 'grammar-derived';
  note: string;
}

export type ComposeCode =
  | 'compose-ids-sequence-conflict'
  | 'compose-frame-in-sequence'
  | 'compose-module-in-sequence'
  | 'compose-unplaced'
  | 'compose-unknown-slot'
  | 'compose-unknown-slot-host'
  | 'compose-slot-cycle'
  | 'compose-slot-incompatible'
  | 'compose-slot-count'
  | 'compose-m2-in-m2'
  | 'compose-sunken-in-sunken'
  | 'compose-nested-scroll-panes'
  | 'compose-surface-fatigue'
  | 'compose-grid-fatigue'
  | 'compose-duplicate-archetype'
  | 'compose-width-necking';

export interface ComposeDiagnostic {
  severity: 'error' | 'warning';
  code: ComposeCode;
  message: string;
  /** The archetypes and components it is about, the outer one first. */
  ids: string[];
}

export interface ComposePlacedItem {
  id: string;
  unit: Unit;
}
export interface ComposePlacement {
  host: string;
  slot: string;
  items: ComposePlacedItem[];
  transitions: ComposeTransition[];
}

export interface ComposeResult {
  ok: boolean;
  root?: string | undefined;
  sequence: string[];
  slots: ComposePlacement[];
  transitions: ComposeTransition[];
  diagnostics: ComposeDiagnostic[];
}

const recessed = (a: UnitArchetype): boolean => a.surfaceMode === 'M3' || a.surfaceMode === 'M2/M3';

/** How two archetypes that follow each other part: as a mix says, else as their surfaces ask. `compact`: in a pane. */
function transitionBetween(
  graph: ArchetypeGraph,
  from: UnitArchetype,
  to: UnitArchetype,
  compact: boolean,
): ComposeTransition {
  const ends = { from: from.id, to: to.id };
  const direct = (graph.adj.out[from.id] ?? []).find(
    (e) => e.target === to.id && (e.kind === 'follows' || e.kind === 'companion'),
  );
  if (direct)
    return {
      ...ends,
      relation: direct.relation,
      boundary: direct.boundary,
      ...(direct.gap ? { gap: direct.gap } : {}),
      source: direct.source,
      note: direct.note,
    };
  const derived = { ...ends, relation: 'stack-band', source: 'grammar-derived' } as const;
  const gap = compact ? 'sections' : 'page-sections';
  if (recessed(from) || recessed(to))
    return {
      ...derived,
      boundary: 'surface-shift',
      gap,
      note: 'The change of surface parts them, so no line is needed.',
    };
  if (from.surfaceMode === 'M1' && to.surfaceMode === 'M1')
    return {
      ...derived,
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'Neither has a surface, so a hairline with the same space on both sides parts them.',
    };
  return { ...derived, boundary: 'space-only', gap, note: 'Space alone parts them.' };
}

const WIDTH_RANK: Readonly<Record<string, number>> = {
  'page-narrow': 1,
  'page-md': 2,
  'page-lg': 3,
  'page-xl': 4,
  full: 5,
};
const widthOf = (a: UnitArchetype): number =>
  a.unit === 'section' ? (WIDTH_RANK[a.pageWidth] ?? 0) : 0;

/** Its leading slot repeats in a grid of equal cells. */
function isEvenGrid(a: UnitArchetype): boolean {
  const walk = (node: UnitLayout<AnyFill>, inGrid: boolean): boolean =>
    node.kind === 'slot'
      ? inGrid && node.emphasis === 'focal' && node.count !== undefined
      : node.children.some((c) => walk(c, node.kind === 'grid' && node.flow === 'even'));
  return walk(a.layout, false);
}

/** Runs of neighbours that pass `test`, as long as `min` or longer. */
function runs(items: readonly UnitArchetype[], min: number, test: (a: UnitArchetype) => boolean) {
  const found: string[][] = [];
  let run: string[] = [];
  for (const a of [...items, undefined]) {
    if (a && test(a)) {
      run.push(a.id);
      continue;
    }
    if (run.length >= min) found.push(run);
    run = [];
  }
  return found;
}

/** What tires or trips the eye when archetypes follow each other. `compact`: in a pane, where all are narrow. */
function sequenceDiagnostics(
  items: readonly UnitArchetype[],
  compact: boolean,
): ComposeDiagnostic[] {
  const out: ComposeDiagnostic[] = [];
  const warn = (code: ComposeCode, message: string, ids: string[]) =>
    out.push({ severity: 'warning', code, message, ids });
  for (const id of new Set(items.map((a) => a.id)))
    for (const run of runs(items, 2, (a) => a.id === id))
      warn(
        'compose-duplicate-archetype',
        `"${id}" follows itself ${run.length} times; put the content in one, or change what stands between`,
        [id],
      );
  const sections = items.filter((a) => a.unit === 'section');
  if (!compact)
    for (const run of runs(sections, 3, (a) => a.surfaceMode === 'M2'))
      warn(
        'compose-surface-fatigue',
        `${run.length} sections of cards in a row look the same; put one without surfaces (M1) or in a recessed tray (M3) between them`,
        run,
      );
  for (const run of runs(sections, 3, isEvenGrid))
    warn(
      'compose-grid-fatigue',
      `${run.length} grids of equal cells in a row give no order of importance; let one lead with a larger cell, a split or one column`,
      run,
    );
  for (const [i, a] of sections.entries()) {
    const before = sections[i - 1];
    const next = sections[i + 1];
    if (
      !compact &&
      before &&
      next &&
      widthOf(a) === 1 &&
      widthOf(before) >= 3 &&
      widthOf(next) >= 3
    )
      warn(
        'compose-width-necking',
        `"${a.id}" is narrow between two wide sections, so the edges jump in and out; move it to the end, or keep its text at the start edge of the wide column`,
        [before.id, a.id, next.id],
      );
  }
  return out;
}

const slotOf = (host: UnitArchetype, id: string): UnitSlot<AnyFill> | undefined =>
  slotsOf(host.layout).find(({ slot }) => slot.id === id)?.slot;

const quoted = (ids: readonly string[]): string => ids.map((id) => `"${id}"`).join(', ');

/** The slot of `host` that suits an archetype best: named in a mix, asked for by id, then the first that takes it. */
export function bestSlot(graph: ArchetypeGraph, host: string, id: string): string | undefined {
  const mixed = graph.adj.out[host]?.find(
    (e) => e.kind === 'contains' && e.target === id && e.slot,
  );
  if (mixed) return mixed.slot;
  const ranked = Object.entries(graph.slots[host] ?? {}).flatMap(([slot, { fits }]) => {
    const at = fits.findIndex((f) => f.id === id);
    const fit = fits[at];
    return fit ? [{ slot, clash: fit.clashes ? 1 : 0, named: fit.named ? 0 : 1, at }] : [];
  });
  return ranked.toSorted((a, b) => a.clash - b.clash || a.named - b.named || a.at - b.at)[0]?.slot;
}

/**
 * Puts archetypes and components where the input says. Ids that exist nowhere throw: the caller checks them first and
 * suggests the closest. Everything else that is wrong comes back as a diagnostic, with what to do about it.
 */
export function composeArchetypes(
  lib: UnitLibrary,
  graph: ArchetypeGraph,
  input: ComposeInput,
): ComposeResult {
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  const lookup = (id: string): UnitArchetype => {
    const found = byId.get(id);
    if (!found) throw new Error(`unknown archetype "${id}"`);
    return found;
  };
  const diagnostics: ComposeDiagnostic[] = [];
  const report = (
    severity: ComposeDiagnostic['severity'],
    code: ComposeCode,
    message: string,
    ids: string[],
  ) => diagnostics.push({ severity, code, message, ids });

  const pending = Object.entries(input.slots ?? {}).map(([key, ids]) => ({ key, ids: [...ids] }));
  const listed = input.sequence?.length ? input.sequence : (input.ids ?? []);
  if (input.ids?.length && input.sequence?.length)
    report(
      'warning',
      'compose-ids-sequence-conflict',
      'both ids and sequence were given; only sequence is used',
      [...new Set([...input.ids, ...input.sequence])],
    );

  // `--slot shell.stage=x` alone mounts the shell: a host nobody holds is where the screen starts.
  const held = new Set(pending.flatMap((p) => p.ids));
  const mounted = listed.length
    ? listed.map(lookup)
    : input.root === undefined
      ? [
          ...new Set(
            pending.flatMap(({ key }) => (key.includes('.') ? [key.split('.', 1)[0] ?? ''] : [])),
          ),
        ]
          .filter((id) => byId.has(id) && !held.has(id))
          .map(lookup)
      : [];
  const first = mounted[0];
  const root =
    input.root === undefined ? (first?.unit === 'frame' ? first : undefined) : lookup(input.root);
  let sequence = root && root === first ? mounted.slice(1) : mounted;
  if (root) {
    const left: UnitArchetype[] = [];
    for (const a of sequence) {
      const slot = bestSlot(graph, root.id, a.id);
      if (slot === undefined) {
        left.push(a);
        report(
          'error',
          'compose-unplaced',
          `no slot of "${root.id}" takes "${a.id}", a ${a.unit}${a.unit === 'section' ? ` for ${a.places.join(' or ')}` : ''}; leave it out or pick another frame`,
          [root.id, a.id],
        );
        continue;
      }
      const key = `${root.id}.${slot}`;
      const same = pending.find((p) => p.key === key || p.key === slot);
      if (same) same.ids.push(a.id);
      else pending.push({ key, ids: [a.id] });
    }
    sequence = left;
  }
  for (const a of sequence) {
    if (a.unit === 'frame')
      report(
        'error',
        'compose-frame-in-sequence',
        `"${a.id}" is a frame: it fills the window and stacks with nothing; pass it with --root and put the others in its slots`,
        [a.id],
      );
    if (a.unit === 'module' && sequence.length > 1)
      report(
        'warning',
        'compose-module-in-sequence',
        `"${a.id}" is a module, one item of a section; put it in a slot: ${(graph.standsIn[a.id] ?? []).slice(0, 3).join(', ') || 'none takes it'}`,
        [a.id],
      );
  }

  /** Where each placed archetype stands, the outermost slot first. */
  const paths = new Map<string, readonly PlacementStep[]>();
  for (const a of root ? [root, ...sequence] : sequence) paths.set(a.id, []);
  const hostOf = (key: string): { host?: UnitArchetype; slot: string } => {
    const dot = key.indexOf('.');
    if (dot >= 0) {
      const id = key.slice(0, dot);
      const host = paths.has(id) ? byId.get(id) : undefined;
      return { ...(host ? { host } : {}), slot: key.slice(dot + 1) };
    }
    const id = [...paths.keys()].find((p) => slotOf(lookup(p), key));
    return { ...(id === undefined ? {} : { host: lookup(id) }), slot: key };
  };

  const placements = new Map<string, ComposePlacement>();
  let waiting = pending;
  for (let moved = true; waiting.length > 0 && moved;) {
    moved = false;
    const later: typeof waiting = [];
    for (const entry of waiting) {
      const { host, slot: slotId } = hostOf(entry.key);
      if (!host) {
        later.push(entry);
        continue;
      }
      moved = true;
      const slot = slotOf(host, slotId);
      if (!slot) {
        report(
          'error',
          'compose-unknown-slot',
          `"${host.id}" has no slot "${slotId}"; use ${slotsOf(host.layout)
            .map((s) => s.slot.id)
            .join(', ')}`,
          [host.id],
        );
        continue;
      }
      const at = `${host.id}.${slotId}`;
      const placement = placements.get(at) ?? {
        host: host.id,
        slot: slotId,
        items: [],
        transitions: [],
      };
      placements.set(at, placement);
      const path = [...(paths.get(host.id) ?? []), { host, slot: slotId }];
      for (const id of entry.ids) {
        const child = byId.get(id);
        if (placement.items.some((i) => i.id === id) && !child) continue;
        if (path.some((step) => step.host.id === id)) {
          report(
            'error',
            'compose-slot-cycle',
            `"${id}" already stands around "${at}", so it cannot stand in it`,
            [host.id, id],
          );
          continue;
        }
        placement.items.push({ id, unit: child?.unit ?? 'component' });
        if (!slot.takes.some((f) => slotCandidates(lib, f, host).includes(id))) {
          const can = [...new Set(slot.takes.flatMap((f) => slotCandidates(lib, f, host)))].slice(
            0,
            5,
          );
          report(
            'error',
            'compose-slot-incompatible',
            `"${at}" does not take "${id}"${child ? `, a ${child.unit}${child.unit === 'section' ? ` for ${child.places.join(' or ')}` : ''}` : ''}; it takes ${slot.takes.map(fillLabel).join(', ')}, such as ${quoted(can)}`,
            [host.id, id],
          );
          if (!child) continue;
        }
        if (!child) continue;
        for (const clash of placementProblems(path, child))
          report('warning', clash.code, clash.message, clash.archetypes);
        if (!paths.has(id)) paths.set(id, path);
      }
      const max = slot.count ? slot.count.max : 1;
      if (max !== undefined && placement.items.length > max)
        report(
          'warning',
          'compose-slot-count',
          `"${at}" holds ${max === 1 ? 'one thing' : `at most ${max}`}, and ${placement.items.length} were given; keep the first ${max}, or move the others to another slot`,
          [host.id, ...placement.items.map((i) => i.id)],
        );
    }
    waiting = later;
  }
  for (const { key } of waiting) {
    const { slot } = hostOf(key);
    const dotted = key.includes('.') ? key.slice(0, key.indexOf('.')) : undefined;
    const owner = dotted ?? lib.archetypes.find((a) => slotOf(a, slot))?.id;
    const place =
      owner === undefined
        ? undefined
        : graph.standsIn[owner]?.find((s) => paths.has(s.split('.', 1)[0] ?? ''));
    const mountedIds = [...paths.keys()];
    report(
      'error',
      dotted ? 'compose-unknown-slot-host' : 'compose-unknown-slot',
      owner === undefined
        ? `no archetype here has a slot "${slot}"; the slots of ${quoted(mountedIds) || 'an archetype'} are in "show <id>"`
        : `"${slot}" is a slot of "${owner}", which does not stand here yet; add ${place ? `--slot ${place}=${owner}` : `"${owner}" first`}`,
      owner === undefined ? [] : [owner],
    );
  }

  const slots = [...placements.values()].filter((p) => p.items.length > 0);
  for (const placement of slots) {
    const items = placement.items.flatMap((i) => byId.get(i.id) ?? []);
    const compact = (slotOf(lookup(placement.host), placement.slot)?.takes ?? []).every(
      (f) => !asksForArchetype(f) || (f.take === 'section' && f.place !== 'page'),
    );
    placement.transitions = items
      .filter((a) => a.unit !== 'module')
      .flatMap((a, i, all) => {
        const next = all[i + 1];
        return next ? [transitionBetween(graph, a, next, compact)] : [];
      });
    diagnostics.push(
      ...sequenceDiagnostics(
        items.filter((a) => a.unit !== 'module'),
        compact,
      ),
    );
  }
  diagnostics.push(...sequenceDiagnostics(sequence, false));

  return {
    ok: diagnostics.every((d) => d.severity !== 'error'),
    ...(root ? { root: root.id } : {}),
    sequence: sequence.map((a) => a.id),
    slots,
    transitions: sequence.flatMap((a, i) => {
      const next = sequence[i + 1];
      return next ? [transitionBetween(graph, a, next, false)] : [];
    }),
    diagnostics,
  };
}

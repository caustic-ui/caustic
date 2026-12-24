// Generated from @caustic-ui/ir — do not edit by hand.
// Pure in-memory 3-Hop Archetype Knowledge Graph query & composition engine.
// Shared between CLI (`discover`, `archetypes`, `compose`) and MCP (`list_archetypes`, `compose_archetypes`).
import type {
  ArchetypeGraph,
  ArchetypeGraphEdge,
  ArchetypeGraphNode,
} from './archetype-graph-builder.ts';
import type {
  ArchetypeDensity,
  ArchetypeFamily,
  ArchetypeTier,
  CompositionArchetypeGrammar,
  MixBoundary,
  MixRelation,
  ScrollModel,
  SurfaceMode,
  TopologyKind,
} from '../grammar/archetypes/_schema.ts';

export interface ArchetypeCatalogSource {
  readonly archetypes: readonly CompositionArchetypeGrammar[];
}

export type CatalogArchetype = CompositionArchetypeGrammar;

export interface MacroFamilyEntry {
  family: ArchetypeFamily;
  count: number;
  totalMatches: number;
  primaryTiers: ArchetypeTier[];
  follows: ArchetypeFamily[];
  contains: ArchetypeFamily[];
  companions: ArchetypeFamily[];
}

export interface ArchetypeMacroMap {
  totalArchetypes: number;
  tierCounts: Record<ArchetypeTier, number>;
  families: MacroFamilyEntry[];
}

export interface ArchetypeQueryOptions {
  tier?: ArchetypeTier | undefined;
  family?: ArchetypeFamily | undefined;
  topology?: TopologyKind | undefined;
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
}

export interface ArchetypeQueryResult {
  total: number;
  returned: number;
  limit: number;
  hasMore: boolean;
  matches: ArchetypeQueryHit[];
}

export interface ComposeInput {
  ids?: string[] | undefined;
  root?: string | undefined;
  slots?: Record<string, string[]> | undefined;
  sequence?: string[] | undefined;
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

export interface ComposeDiagnostic {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  archetypes: string[];
}

export interface ComposeSlotPlacement {
  slot: string;
  host?: string | undefined;
  archetypes: CatalogArchetype[];
  transitions: ComposeTransition[];
}

export interface ComposeResult {
  ok: boolean;
  root?: CatalogArchetype | undefined;
  sequence: CatalogArchetype[];
  slots: ComposeSlotPlacement[];
  transitions: ComposeTransition[];
  diagnostics: ComposeDiagnostic[];
  layoutPrimitives: string[];
  avoid: string[];
}

function emptyTierCounts(): Record<ArchetypeTier, number> {
  return {
    'app-frame': 0,
    'solo-screen': 0,
    section: 0,
    panel: 0,
  };
}

export function getMacroMap(graph: ArchetypeGraph): ArchetypeMacroMap {
  const tierCounts = emptyTierCounts();
  for (const node of Object.values(graph.nodes)) {
    tierCounts[node.tier] += 1;
  }
  const families: MacroFamilyEntry[] = [];
  for (const entry of Object.values(graph.superGraph)) {
    if (entry.count === 0 && entry.totalMatches === 0) continue;
    families.push({
      family: entry.family,
      count: entry.count,
      totalMatches: entry.totalMatches,
      primaryTiers: [...entry.primaryTiers],
      follows: [...entry.follows],
      contains: [...entry.contains],
      companions: [...entry.companions],
    });
  }
  families.sort((a, b) => b.count - a.count || a.family.localeCompare(b.family));
  return {
    totalArchetypes: graph.totalArchetypes,
    tierCounts,
    families,
  };
}

function edgePriority(edge: ArchetypeGraphEdge | undefined): number {
  if (!edge) return 0;
  return edge.source === 'curated' ? 2 : 1;
}

function stemWord(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  return w.length > 4 && w.endsWith('e') ? w.slice(0, -1) : w;
}

function tokenizeWords(texts: readonly string[]): Set<string> {
  const tokens = new Set<string>();
  for (const text of texts) {
    for (const part of text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean)) {
      tokens.add(part);
      tokens.add(stemWord(part));
    }
  }
  return tokens;
}

function scoreNodeQuery(node: ArchetypeGraphNode, terms: readonly string[]): number {
  const highFields = tokenizeWords([
    node.id,
    node.family,
    ...node.secondaryFamilies,
    node.tier,
    ...node.alsoFitsTiers,
    node.topologyKind,
    ...(node.keywords ?? []),
  ]);
  const midFields = tokenizeWords([node.name, ...node.zoneSlots]);
  const bodyFields = tokenizeWords([node.summary, node.bestFor]);
  const rawHay = [
    node.id,
    node.name,
    node.tier,
    ...node.alsoFitsTiers,
    node.family,
    ...node.secondaryFamilies,
    node.topologyKind,
    ...node.zoneSlots,
    ...(node.keywords ?? []),
    node.summary,
    node.bestFor,
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;
  for (const term of terms) {
    const stemmed = stemWord(term);
    if (highFields.has(term) || highFields.has(stemmed)) {
      score += 4;
    } else if (midFields.has(term) || midFields.has(stemmed)) {
      score += 2.5;
    } else if (bodyFields.has(term) || bodyFields.has(stemmed)) {
      score += 1.5;
    } else if (rawHay.includes(term)) {
      score += 1;
    } else {
      return 0;
    }
  }
  return score;
}

export function queryArchetypes(
  graph: ArchetypeGraph,
  opts: ArchetypeQueryOptions = {},
): ArchetypeQueryResult {
  let candidateIds = new Set<string>(Object.keys(graph.nodes));
  const edgeById = new Map<string, ArchetypeGraphEdge>();
  const queryScores = new Map<string, number>();

  const intersect = (allowed: Set<string>) => {
    candidateIds = new Set([...candidateIds].filter((id) => allowed.has(id)));
  };

  if (opts.tier) intersect(new Set(graph.facets.byTier[opts.tier] ?? []));
  if (opts.family) intersect(new Set(graph.facets.byFamily[opts.family] ?? []));
  if (opts.topology) intersect(new Set(graph.facets.byTopology[opts.topology] ?? []));
  if (opts.surface) intersect(new Set(graph.facets.bySurface[opts.surface] ?? []));
  if (opts.scroll) intersect(new Set(graph.facets.byScroll[opts.scroll] ?? []));
  if (opts.density) {
    intersect(new Set(graph.facets.byDensity?.[opts.density] ?? []));
  }

  if (opts.after) {
    const edges = (graph.adj.out[opts.after] ?? []).filter(
      (e) => e.kind === 'follows' || e.kind === 'companion',
    );
    const allowed = new Set<string>();
    for (const e of edges) {
      allowed.add(e.target);
      if (!edgeById.has(e.target) || e.source === 'curated') edgeById.set(e.target, e);
    }
    intersect(allowed);
  }

  if (opts.before) {
    const edges = (graph.adj.in[opts.before] ?? []).filter(
      (e) => e.kind === 'follows' || e.kind === 'companion',
    );
    const allowed = new Set<string>();
    for (const e of edges) {
      allowed.add(e.target);
      if (!edgeById.has(e.target) || e.source === 'curated') edgeById.set(e.target, e);
    }
    intersect(allowed);
  }

  if (opts.inside) {
    const hostEdges = (graph.adj.out[opts.inside] ?? []).filter((e) => e.kind === 'contains');
    const hostCompat = graph.slotCompat[opts.inside];
    const allowed = new Set<string>();

    if (opts.slot) {
      const slotEntry = hostCompat?.[opts.slot];
      if (slotEntry) {
        const compatSet = new Set(slotEntry.compatibleIds);
        for (const id of slotEntry.compatibleIds) allowed.add(id);
        for (const e of hostEdges) {
          if (e.slot === opts.slot || (!e.slot && compatSet.has(e.target))) {
            if (!edgeById.has(e.target) || e.source === 'curated') edgeById.set(e.target, e);
          }
        }
      } else {
        for (const e of hostEdges) {
          if (e.slot === opts.slot) {
            allowed.add(e.target);
            if (!edgeById.has(e.target) || e.source === 'curated') edgeById.set(e.target, e);
          }
        }
      }
    } else {
      for (const e of hostEdges) {
        allowed.add(e.target);
        if (!edgeById.has(e.target) || e.source === 'curated') edgeById.set(e.target, e);
      }
      if (hostCompat) {
        for (const slotEntry of Object.values(hostCompat)) {
          for (const id of slotEntry.compatibleIds) allowed.add(id);
        }
      }
    }
    intersect(allowed);
  } else if (opts.slot) {
    const allowed = new Set<string>();
    for (const hostSlots of Object.values(graph.slotCompat)) {
      const slotEntry = hostSlots[opts.slot];
      if (slotEntry) {
        for (const id of slotEntry.compatibleIds) allowed.add(id);
      }
    }
    for (const edges of Object.values(graph.adj.out)) {
      for (const e of edges) {
        if (e.kind === 'contains' && e.slot === opts.slot) allowed.add(e.target);
      }
    }
    intersect(allowed);
  }

  if (opts.q) {
    const terms = opts.q
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (terms.length === 0) {
      intersect(new Set<string>());
    } else {
      const allowed = new Set<string>();
      for (const id of candidateIds) {
        const node = graph.nodes[id];
        if (!node) continue;
        const score = scoreNodeQuery(node, terms);
        if (score > 0) {
          allowed.add(id);
          queryScores.set(id, score);
        }
      }
      intersect(allowed);
    }
  }

  const allHits: ArchetypeQueryHit[] = [];
  for (const id of candidateIds) {
    const node = graph.nodes[id];
    if (!node) continue;
    const edge = edgeById.get(id);
    allHits.push(edge ? { node, edge } : { node });
  }

  allHits.sort((a, b) => {
    const qDiff = (queryScores.get(b.node.id) ?? 0) - (queryScores.get(a.node.id) ?? 0);
    if (qDiff !== 0) return qDiff;
    const diff = edgePriority(b.edge) - edgePriority(a.edge);
    if (diff !== 0) return diff;
    return a.node.id.localeCompare(b.node.id);
  });

  const limit = opts.limit && opts.limit > 0 ? opts.limit : 20;
  const matches = allHits.slice(0, limit);
  return {
    total: allHits.length,
    returned: matches.length,
    limit,
    hasMore: allHits.length > matches.length,
    matches,
  };
}

function transitionBetween(
  graph: ArchetypeGraph,
  from: CatalogArchetype,
  to: CatalogArchetype,
  compact = false,
): ComposeTransition {
  const direct = (graph.adj.out[from.id] ?? []).find(
    (e) => e.target === to.id && (e.kind === 'follows' || e.kind === 'companion'),
  );
  if (direct) {
    return {
      from: from.id,
      to: to.id,
      relation: direct.relation,
      boundary: direct.boundary,
      ...(direct.gap ? { gap: direct.gap } : {}),
      source: direct.source,
      note: direct.note,
    };
  }

  const fromM3 = from.surfaceMode === 'M3' || from.surfaceMode === 'M2/M3';
  const toM3 = to.surfaceMode === 'M3' || to.surfaceMode === 'M2/M3';
  if (fromM3 !== toM3 || (fromM3 && toM3)) {
    return {
      from: from.id,
      to: to.id,
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: compact ? 'sections' : 'page-sections',
      source: 'grammar-derived',
      note: compact
        ? 'Separate recessed M3 surfaces stacked in one compact pane with gap-sections.'
        : 'Separate recessed M3 surfaces from neighboring M1/M2 bands via gap-page-sections surface contrast without adding redundant borders.',
    };
  }
  if (from.surfaceMode === 'M1' && to.surfaceMode === 'M1') {
    return {
      from: from.id,
      to: to.id,
      relation: 'stack-band',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      source: 'grammar-derived',
      note: 'Separate sibling unframed M1 bands with symmetric hairlines (gap-divider + border-t border-border-subtle pt-divider).',
    };
  }
  return {
    from: from.id,
    to: to.id,
    relation: 'stack-band',
    boundary: 'space-only',
    gap: compact ? 'sections' : 'page-sections',
    source: 'grammar-derived',
    note: compact
      ? 'Separate inspector or rail panels stacked in one compact pane with gap-sections.'
      : 'Separate adjacent top-level M1/M2 page sections with generous gap-page-sections breathing room.',
  };
}

function pushPrimitive(list: string[], id: string): void {
  if (!list.includes(id)) list.push(id);
}

function deriveLayoutPrimitives(archetypes: readonly CatalogArchetype[]): string[] {
  const out: string[] = [];
  for (const a of archetypes) {
    if (a.tier === 'app-frame') {
      pushPrimitive(out, 'app-shell');
      if (a.topology.kind === 'dual-weighted' || a.topology.kind === 'dual-even') {
        pushPrimitive(out, 'split-layout');
      } else if (a.topology.kind === 'tri-pane') {
        pushPrimitive(out, 'side-panel');
      }
      pushPrimitive(out, 'scroll-area');
    } else if (
      a.pageWidth !== 'full' &&
      a.tier !== 'panel' &&
      a.topology.kind !== 'centered-focus'
    ) {
      pushPrimitive(out, 'page-container');
    }

    switch (a.topology.kind) {
      case 'dual-weighted':
      case 'dual-even':
      case 'sticky-sidebar':
        pushPrimitive(out, 'split-layout');
        break;
      case 'bento-grid':
        pushPrimitive(out, 'bento-grid');
        break;
      case 'uniform-grid':
        pushPrimitive(out, 'auto-grid');
        break;
      case 'masonry':
        pushPrimitive(out, 'masonry-grid');
        break;
      case 'horizontal-strip':
        pushPrimitive(out, 'scroll-rail');
        break;
      case 'centered-focus':
        pushPrimitive(out, 'cover');
        break;
      case 'horizontal-columns':
        pushPrimitive(out, 'scroll-area');
        break;
      default:
        break;
    }

    if (a.rhythm.dividerRule !== 'none') pushPrimitive(out, 'separator');
    if (a.tier === 'section') pushPrimitive(out, 'section-header');
  }
  return out;
}

const WIDTH_RANK: Record<string, number> = {
  'page-narrow': 1,
  'page-md': 2,
  'page-lg': 3,
  'page-xl': 4,
  full: 5,
};

function diagnoseSequence(
  items: readonly CatalogArchetype[],
  diagnostics: ComposeDiagnostic[],
  inCompactSlot = false,
  emitSoloAdapted = true,
  rootFrame?: CatalogArchetype,
): void {
  const seqAndRoot = rootFrame ? [rootFrame, ...items] : items;
  if (seqAndRoot.length === 0) return;

  const pureFrames = seqAndRoot.filter(
    (a) => a.tier === 'app-frame' && !a.alsoFitsTiers?.includes('section'),
  );
  if (pureFrames.length > 1) {
    diagnostics.push({
      severity: 'error',
      code: 'compose-multiple-app-frames',
      message:
        'Cannot stack multiple pure app-frame archetypes in one sequence; use at most one root frame.',
      archetypes: pureFrames.map((a) => a.id),
    });
  }
  for (const a of items) {
    if (a.tier === 'app-frame' && !a.alsoFitsTiers?.includes('section')) {
      diagnostics.push({
        severity: 'warning',
        code: 'compose-app-frame-in-sequence',
        message: `"${a.id}" is an app-frame shell; pass it as root with --root/--slot rather than inside a band sequence.`,
        archetypes: [a.id],
      });
    }
  }

  const pureSolos = items.filter(
    (a) => a.tier === 'solo-screen' && !a.alsoFitsTiers?.includes('section'),
  );
  if (pureSolos.length > 0 && items.length > 1) {
    diagnostics.push({
      severity: 'error',
      code: 'compose-solo-screen-mixed',
      message:
        'A solo-screen archetype isolates an entire viewport stage and cannot stack with other bands.',
      archetypes: pureSolos.map((a) => a.id),
    });
  }

  if (emitSoloAdapted && items.length > 1) {
    for (const a of items) {
      if (a.tier === 'solo-screen' && a.alsoFitsTiers?.includes('section')) {
        diagnostics.push({
          severity: 'warning',
          code: 'compose-solo-stage-adapted',
          message: `"${a.id}" is primarily a solo-screen stage; adapt it as an inline document section rather than taking over viewport scroll.`,
          archetypes: [a.id],
        });
      }
    }
  }

  let m2Streak: string[] = [];
  let gridStreak: string[] = [];
  const flushM2 = (): void => {
    if (m2Streak.length >= 3) {
      diagnostics.push({
        severity: 'warning',
        code: 'compose-surface-fatigue',
        message:
          'Three or more consecutive M2 standalone matte sections risk uniform card monotony; alternate with M1 unframed or M3 recessed bands.',
        archetypes: [...m2Streak],
      });
    }
    m2Streak = [];
  };
  const flushGrid = (): void => {
    if (gridStreak.length >= 3) {
      diagnostics.push({
        severity: 'warning',
        code: 'compose-topology-fatigue',
        message:
          'Three or more consecutive uniform-grid bands reduce hierarchy contrast; break rhythm with bento-grid, dual-weighted, or vertical-stack.',
        archetypes: [...gridStreak],
      });
    }
    gridStreak = [];
  };

  let dupId = '';
  let dupCount = 0;
  const flushDup = (): void => {
    if (dupId && dupCount >= 2) {
      diagnostics.push({
        severity: 'warning',
        code: 'compose-duplicate-archetype',
        message: `Consecutive duplicate archetype "${dupId}" (${dupCount}x) in sequence; vary rhythm or consolidate into one band.`,
        archetypes: [dupId],
      });
    }
    dupId = '';
    dupCount = 0;
  };

  for (const a of items) {
    if (a.id === dupId) {
      dupCount += 1;
    } else {
      flushDup();
      dupId = a.id;
      dupCount = 1;
    }

    if (!inCompactSlot && a.surfaceMode === 'M2') {
      m2Streak.push(a.id);
    } else {
      flushM2();
    }

    if (a.topology.kind === 'uniform-grid') {
      gridStreak.push(a.id);
    } else {
      flushGrid();
    }
  }
  flushDup();
  flushM2();
  flushGrid();

  for (let i = 1; i + 1 < items.length; i++) {
    const prev = items[i - 1];
    const curr = items[i];
    const next = items[i + 1];
    if (!prev || !curr || !next) continue;
    const wPrev = WIDTH_RANK[prev.pageWidth] ?? 0;
    const wCurr = WIDTH_RANK[curr.pageWidth] ?? 0;
    const wNext = WIDTH_RANK[next.pageWidth] ?? 0;
    if (
      curr.pageWidth === 'page-narrow' &&
      wPrev >= 3 &&
      wNext >= 3 &&
      wCurr < wPrev &&
      wCurr < wNext
    ) {
      diagnostics.push({
        severity: 'warning',
        code: 'compose-width-necking',
        message: `"${curr.id}" (${curr.pageWidth}) is sandwiched between wider ${prev.pageWidth} and ${next.pageWidth} bands; check visual scan alignment.`,
        archetypes: [prev.id, curr.id, next.id],
      });
    }
  }
}

function createsContainmentCycle(
  parentsOf: Map<string, Set<string>>,
  hostId: string,
  childId: string,
): boolean {
  if (hostId === childId) return true;
  const visited = new Set<string>([hostId]);
  const queue: string[] = [hostId];
  while (queue.length > 0) {
    const curr = queue.shift();
    if (!curr) continue;
    for (const parent of parentsOf.get(curr) ?? []) {
      if (parent === childId) return true;
      if (!visited.has(parent)) {
        visited.add(parent);
        queue.push(parent);
      }
    }
  }
  return false;
}

function findSlotHost(
  slotKey: string,
  candidates: readonly CatalogArchetype[],
): { host: CatalogArchetype | undefined; slotName: string; malformed?: boolean } {
  const firstDot = slotKey.indexOf('.');
  if (firstDot >= 0) {
    const secondDot = slotKey.indexOf('.', firstDot + 1);
    if (firstDot === 0 || firstDot === slotKey.length - 1 || secondDot !== -1) {
      return { host: undefined, slotName: slotKey, malformed: true };
    }
    const hostId = slotKey.slice(0, firstDot);
    const slotName = slotKey.slice(firstDot + 1);
    return { host: candidates.find((c) => c.id === hostId), slotName };
  }
  const owner = candidates.find((c) => c.zones.some((z) => z.slot === slotKey));
  return { host: owner, slotName: slotKey };
}

export function composeArchetypes(
  catalog: ArchetypeCatalogSource,
  graph: ArchetypeGraph,
  input: ComposeInput,
): ComposeResult {
  const byId = new Map<string, CatalogArchetype>(catalog.archetypes.map((a) => [a.id, a]));
  const lookup = (id: string): CatalogArchetype => {
    const found = byId.get(id);
    if (!found) {
      throw new Error(`unknown archetype "${id}"`);
    }
    return found;
  };

  const diagnostics: ComposeDiagnostic[] = [];
  const hasSeq = (input.sequence?.length ?? 0) > 0;
  if (input.ids?.length && hasSeq) {
    diagnostics.push({
      severity: 'warning',
      code: 'compose-ids-sequence-conflict',
      message:
        'Both "ids" and "sequence" were provided; pass one or the other (preferring "sequence").',
      archetypes: [...new Set([...input.ids, ...(input.sequence ?? [])])],
    });
  }

  let root: CatalogArchetype | undefined;
  let sequence: CatalogArchetype[] = [];
  const rawSlots: Record<string, string[]> = { ...input.slots };
  const hasExplicitSlots = Object.keys(rawSlots).length > 0;
  const rawIds = hasSeq ? (input.sequence ?? []) : (input.ids ?? []);

  if (input.root) {
    root = lookup(input.root);
    if (rawIds.length) sequence = rawIds.map(lookup);
  } else {
    if (rawIds.length > 0) {
      const resolved = rawIds.map(lookup);
      const first = resolved[0];
      if (first && first.tier === 'app-frame') {
        root = first;
        if (resolved.length > 1) {
          const hostSlot =
            first.zones.find((z) => z.accepts?.tiers?.includes('section'))?.slot ??
            first.zones.find((z) => z.accepts)?.slot ??
            first.zones[0]?.slot ??
            'main';
          const dottedHostSlot = `${first.id}.${hostSlot}`;
          if (!hasExplicitSlots || (!(hostSlot in rawSlots) && !(dottedHostSlot in rawSlots))) {
            rawSlots[hostSlot] = rawIds.slice(1);
          } else {
            sequence = resolved.slice(1);
          }
        }
      } else {
        sequence = resolved;
      }
    } else if (hasExplicitSlots) {
      const dottedHosts: string[] = [];
      for (const key of Object.keys(rawSlots)) {
        const dot = key.indexOf('.');
        if (dot > 0) {
          const hostId = key.slice(0, dot);
          if (!dottedHosts.includes(hostId)) dottedHosts.push(hostId);
        }
      }
      if (dottedHosts.length > 0) {
        const childIdSet = new Set(Object.values(rawSlots).flat());
        const topHosts = dottedHosts.filter((h) => !childIdSet.has(h));
        const mounts = (topHosts.length > 0 ? topHosts : [dottedHosts[0]]).filter(
          (id): id is string => Boolean(id),
        );
        for (const hostId of mounts) {
          const hostObj = lookup(hostId);
          if (!root && hostObj.tier === 'app-frame') root = hostObj;
          else sequence.push(hostObj);
        }
      }
    }
  }

  const seqTransitions: ComposeTransition[] = [];
  for (let i = 0; i + 1 < sequence.length; i++) {
    const from = sequence[i];
    const to = sequence[i + 1];
    if (from && to) seqTransitions.push(transitionBetween(graph, from, to));
  }
  diagnoseSequence(sequence, diagnostics, false, true, root);

  const slots: ComposeSlotPlacement[] = [];
  const slotByHostAndName = new Map<
    string,
    { placement: ComposeSlotPlacement; host: CatalogArchetype }
  >();
  const availableHosts: CatalogArchetype[] = [...(root ? [root] : []), ...sequence];
  const parentsOf = new Map<string, Set<string>>();
  let pendingEntries = Object.entries(rawSlots).map(([slotKey, childIds]) => ({
    slotKey,
    children: childIds.map(lookup),
  }));

  let madeProgress = true;
  while (pendingEntries.length > 0 && madeProgress) {
    madeProgress = false;
    const nextPending: typeof pendingEntries = [];
    for (const entry of pendingEntries) {
      const { slotKey, children } = entry;
      const { host, slotName, malformed } = findSlotHost(slotKey, availableHosts);
      if (malformed) {
        diagnostics.push({
          severity: 'error',
          code: 'compose-unknown-slot',
          message: `Malformed slot target "${slotKey}"; expected "<slot>" or "<hostId>.<slot>".`,
          archetypes: [],
        });
        continue;
      }
      if (!host) {
        nextPending.push(entry);
        continue;
      }
      madeProgress = true;
      const slotDef = host.zones.find((z) => z.slot === slotName);
      if (!slotDef) {
        diagnostics.push({
          severity: 'error',
          code: 'compose-unknown-slot',
          message: `Slot "${slotName}" does not exist on archetype "${host.id}".`,
          archetypes: [host.id],
        });
        continue;
      }

      const placementKey = `${host.id}.${slotName}`;
      const existing = slotByHostAndName.get(placementKey);
      const effectiveChildren = existing
        ? children.filter((c) => !existing.placement.archetypes.some((e) => e.id === c.id))
        : children;

      for (const child of effectiveChildren) {
        if (createsContainmentCycle(parentsOf, host.id, child.id)) {
          diagnostics.push({
            severity: 'error',
            code: 'compose-slot-cycle',
            message: `Containment cycle or self-nesting detected placing "${child.id}" inside "${host.id}.${slotName}".`,
            archetypes: [host.id, child.id],
          });
        } else {
          const pSet = parentsOf.get(child.id) ?? new Set<string>();
          pSet.add(host.id);
          parentsOf.set(child.id, pSet);
        }

        const childTiers = new Set([child.tier, ...(child.alsoFitsTiers ?? [])]);
        const childFamilies = new Set([child.family, ...(child.secondaryFamilies ?? [])]);
        if (slotDef.accepts) {
          const acceptsTiers = slotDef.accepts.tiers ?? [];
          const acceptsFamilies = slotDef.accepts.families ?? [];
          const tierOk = acceptsTiers.length === 0 || acceptsTiers.some((t) => childTiers.has(t));
          const famOk =
            acceptsFamilies.length === 0 || acceptsFamilies.some((f) => childFamilies.has(f));
          if (!tierOk || !famOk) {
            diagnostics.push({
              severity: 'error',
              code: 'compose-slot-incompatible',
              message: `Archetype "${child.id}" (${child.tier}/${child.family}) violates slot "${host.id}.${slotName}" contract.`,
              archetypes: [host.id, child.id],
            });
          }
        } else if (
          (child.tier === 'app-frame' && !child.alsoFitsTiers?.includes('section')) ||
          (child.tier === 'solo-screen' &&
            !child.alsoFitsTiers?.includes('section') &&
            !child.alsoFitsTiers?.includes('panel'))
        ) {
          diagnostics.push({
            severity: 'error',
            code: 'compose-slot-incompatible',
            message: `Full-screen ${child.tier} "${child.id}" cannot nest inside unannotated slot "${host.id}.${slotName}".`,
            archetypes: [host.id, child.id],
          });
        }

        if (child.tier === 'solo-screen') {
          diagnostics.push({
            severity: 'warning',
            code: 'compose-solo-stage-adapted',
            message: `"${child.id}" is primarily a solo-screen stage; adapt it cleanly inside slot "${host.id}.${slotName}".`,
            archetypes: [host.id, child.id],
          });
        }

        const primaryZones = child.zones.filter(
          (z) => z.emphasis === 'focal' || z.emphasis === 'chrome',
        );
        const childZones = primaryZones.length > 0 ? primaryZones : child.zones.slice(0, 1);
        const sunkenChildZone = childZones.find((z) => z.surface === 'bg-bg-sunken');
        if (slotDef.surface === 'bg-bg-sunken' && sunkenChildZone) {
          diagnostics.push({
            severity: 'warning',
            code: 'compose-sunken-in-sunken',
            message: `Slot "${host.id}.${slotName}" is bg-bg-sunken and child "${child.id}" mounts a bg-bg-sunken zone ("${sunkenChildZone.slot}"); drop inner recessed wrapper or shift stage to bg-bg.`,
            archetypes: [host.id, child.id],
          });
        }
        const m2ChildZone = childZones.find((z) => z.surface === 'bg-surface');
        if (slotDef.surface === 'bg-surface' && m2ChildZone) {
          diagnostics.push({
            severity: 'warning',
            code: 'compose-m2-in-m2',
            message: `Slot "${host.id}.${slotName}" is bg-surface and child "${child.id}" mounts a bg-surface zone ("${m2ChildZone.slot}"); strip inner matte surface wrapper or shift host slot to bg-bg.`,
            archetypes: [host.id, child.id],
          });
        }

        if (host.scrollModel === 'independent-panes' && child.scrollModel === 'independent-panes') {
          diagnostics.push({
            severity: 'warning',
            code: 'compose-nested-scroll-panes',
            message: `Nesting independent-panes "${child.id}" inside "${host.id}.${slotName}" risks conflicting scroll owners (PL4).`,
            archetypes: [host.id, child.id],
          });
        }

        if (!availableHosts.some((h) => h.id === child.id)) {
          availableHosts.push(child);
        }
      }

      if (existing) {
        existing.placement.archetypes.push(...effectiveChildren);
      } else {
        const placement: ComposeSlotPlacement = {
          slot: slotKey,
          host: host.id,
          archetypes: [...effectiveChildren],
          transitions: [],
        };
        slotByHostAndName.set(placementKey, { placement, host });
        slots.push(placement);
      }
    }
    pendingEntries = nextPending;
  }

  for (const { placement, host } of slotByHostAndName.values()) {
    const inCompactSlot =
      host.density === 'compact' &&
      placement.archetypes.every(
        (c) => c.tier === 'panel' || Boolean(c.alsoFitsTiers?.includes('panel')),
      );
    for (let i = 0; i + 1 < placement.archetypes.length; i++) {
      const from = placement.archetypes[i];
      const to = placement.archetypes[i + 1];
      if (from && to) placement.transitions.push(transitionBetween(graph, from, to, inCompactSlot));
    }
    diagnoseSequence(placement.archetypes, diagnostics, inCompactSlot, false);
  }

  for (const unresolved of pendingEntries) {
    const dot = unresolved.slotKey.indexOf('.');
    const requestedHost = dot > 0 ? unresolved.slotKey.slice(0, dot) : undefined;
    diagnostics.push({
      severity: 'error',
      code:
        requestedHost || availableHosts.length === 0
          ? 'compose-unknown-slot-host'
          : 'compose-unknown-slot',
      message: requestedHost
        ? `Host archetype "${requestedHost}" for slot "${unresolved.slotKey}" is not in root, sequence, or valid parent slots.`
        : availableHosts.length === 0
          ? `No host archetype is mounted for slot "${unresolved.slotKey}".`
          : `Slot "${unresolved.slotKey}" does not exist on mounted archetypes (${availableHosts.map((h) => h.id).join(', ')}).`,
      archetypes: requestedHost ? [requestedHost] : [],
    });
  }

  const allSelected: CatalogArchetype[] = [
    ...(root ? [root] : []),
    ...sequence,
    ...slots.flatMap((s) => s.archetypes),
  ];

  const avoid: string[] = [];
  for (const a of allSelected) {
    for (const rule of a.avoid) {
      if (!avoid.includes(rule)) avoid.push(rule);
    }
  }

  return {
    ok: !diagnostics.some((d) => d.severity === 'error'),
    ...(root ? { root } : {}),
    sequence,
    slots,
    transitions: seqTransitions,
    diagnostics,
    layoutPrimitives: deriveLayoutPrimitives(allSelected),
    avoid,
  };
}

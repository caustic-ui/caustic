// Compiles specs/archetypes/*.ts into generated/bundles/archetype-graph.json:
// lightweight node projections, facet inverted indexes, family Super-Graph, normalized bidirectional adjacency lists,
// per-slot nesting compatibility, and structural duplicate signature detection.
import {
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  TOPOLOGY_KINDS,
  type ArchetypeDensity,
  type ArchetypeFamily,
  type ArchetypeFlowAxis,
  type ArchetypeTier,
  type CompositionArchetypeGrammar,
  type MixBoundary,
  type MixRelation,
  type ScrollModel,
  type SurfaceMode,
  type TopologyKind,
} from '../../specs/archetypes/_schema.ts';

export type ArchetypeEdgeKind = 'follows' | 'contains' | 'nested-in' | 'companion';
export type ArchetypeEdgeSource = 'curated' | 'family-rule';

export interface ArchetypeGraphNode {
  id: string;
  name: string;
  tier: ArchetypeTier;
  alsoFitsTiers: ArchetypeTier[];
  family: ArchetypeFamily;
  secondaryFamilies: ArchetypeFamily[];
  flowAxis: ArchetypeFlowAxis;
  surfaceMode: SurfaceMode;
  density: ArchetypeDensity;
  pageWidth: string;
  measure: string;
  scrollModel: ScrollModel;
  topologyKind: TopologyKind;
  tracks: string;
  zoneSlots: string[];
  typographyPairings: string[];
  keywords: string[];
  summary: string;
  bestFor: string;
  signature: string;
}

export interface ArchetypeGraphEdge {
  target: string;
  kind: ArchetypeEdgeKind;
  relation: MixRelation;
  boundary: MixBoundary;
  gap?: string | undefined;
  slot?: string | undefined;
  source: ArchetypeEdgeSource;
  note: string;
}

export interface ArchetypeFamilySuperNode {
  family: ArchetypeFamily;
  count: number;
  totalMatches: number;
  archetypeIds: string[];
  primaryTiers: ArchetypeTier[];
  follows: ArchetypeFamily[];
  contains: ArchetypeFamily[];
  companions: ArchetypeFamily[];
}

export interface ArchetypeSlotCompat {
  slot: string;
  acceptsTiers: ArchetypeTier[];
  acceptsFamilies: ArchetypeFamily[];
  compatibleIds: string[];
}

export interface ArchetypeDuplicateGroup {
  signature: string;
  ids: string[];
}

export interface ArchetypeGraph {
  version: string;
  generatedFrom: string;
  totalArchetypes: number;
  nodes: Record<string, ArchetypeGraphNode>;
  facets: {
    byTier: Record<ArchetypeTier, string[]>;
    byFamily: Record<ArchetypeFamily, string[]>;
    byTopology: Record<TopologyKind, string[]>;
    bySurface: Record<SurfaceMode, string[]>;
    byScroll: Record<ScrollModel, string[]>;
    byDensity: Record<ArchetypeDensity, string[]>;
  };
  superGraph: Record<ArchetypeFamily, ArchetypeFamilySuperNode>;
  adj: {
    out: Record<string, ArchetypeGraphEdge[]>;
    in: Record<string, ArchetypeGraphEdge[]>;
  };
  slotCompat: Record<string, Record<string, ArchetypeSlotCompat>>;
  duplicateSignatures: ArchetypeDuplicateGroup[];
}

const TIER_RANK: Record<ArchetypeTier, number> = {
  'app-frame': 3,
  'solo-screen': 3,
  section: 2,
  panel: 1,
};

function pushUnique(bucket: string[], id: string): void {
  if (!bucket.includes(id)) bucket.push(id);
}

function addEdge(
  map: Record<string, ArchetypeGraphEdge[]>,
  fromId: string,
  edge: ArchetypeGraphEdge,
): void {
  const list = map[fromId] ?? [];
  const existingIdx = list.findIndex(
    (e) => e.target === edge.target && e.kind === edge.kind && (e.slot ?? '') === (edge.slot ?? ''),
  );
  if (existingIdx >= 0) {
    const existing = list[existingIdx];
    if (existing && existing.source === 'family-rule' && edge.source === 'curated') {
      list[existingIdx] = edge;
    }
    return;
  }
  list.push(edge);
  map[fromId] = list;
}

function computeSignature(a: CompositionArchetypeGrammar): string {
  const zoneKey = a.zones
    .map((z) => z.slot)
    .toSorted()
    .join(',');
  return [a.tier, a.family, a.topology.kind, a.surfaceMode, a.scrollModel, zoneKey].join('|');
}

function nodeFamilies(
  node: Pick<ArchetypeGraphNode, 'family' | 'secondaryFamilies'>,
): ArchetypeFamily[] {
  return [node.family, ...node.secondaryFamilies];
}

function nodeTiers(node: Pick<ArchetypeGraphNode, 'tier' | 'alsoFitsTiers'>): ArchetypeTier[] {
  return [node.tier, ...node.alsoFitsTiers];
}

function makeSuper(family: ArchetypeFamily): ArchetypeFamilySuperNode {
  return {
    family,
    count: 0,
    totalMatches: 0,
    archetypeIds: [],
    primaryTiers: [],
    follows: [],
    contains: [],
    companions: [],
  };
}

export function buildArchetypeGraph(
  archetypes: readonly CompositionArchetypeGrammar[],
  version: string,
  generatedFrom: string,
): ArchetypeGraph {
  const sorted = archetypes.toSorted((a, b) => a.id.localeCompare(b.id));
  const nodes: Record<string, ArchetypeGraphNode> = {};
  const byId = new Map<string, CompositionArchetypeGrammar>();
  const sigMap = new Map<string, string[]>();

  const byTier: Record<ArchetypeTier, string[]> = {
    'app-frame': [],
    'solo-screen': [],
    section: [],
    panel: [],
  };
  const byFamily: Record<ArchetypeFamily, string[]> = {
    'navigation-frame': [],
    messaging: [],
    authoring: [],
    collection: [],
    pipeline: [],
    'record-detail': [],
    'review-triage': [],
    ledger: [],
    analytics: [],
    configuration: [],
    'reading-viewer': [],
    narrative: [],
    showcase: [],
    comparison: [],
  };
  const byTopology: Record<TopologyKind, string[]> = {
    'vertical-stack': [],
    'horizontal-columns': [],
    'dual-even': [],
    'dual-weighted': [],
    'sticky-sidebar': [],
    'tri-pane': [],
    'header-canvas-footer': [],
    'gutter-track': [],
    'uniform-grid': [],
    'bento-grid': [],
    masonry: [],
    'horizontal-strip': [],
    'centered-focus': [],
  };
  const bySurface: Record<SurfaceMode, string[]> = {
    M1: [],
    M2: [],
    M3: [],
    'M1/M2': [],
    'M2/M3': [],
  };
  const byScroll: Record<ScrollModel, string[]> = {
    document: [],
    'independent-panes': [],
    'sticky-companion': [],
    'viewport-stage': [],
  };
  const byDensity: Record<ArchetypeDensity, string[]> = {
    default: [],
    spacious: [],
    compact: [],
  };

  for (const a of sorted) {
    byId.set(a.id, a);
    const defaultFlowAxis: ArchetypeFlowAxis =
      a.tier === 'app-frame' || a.tier === 'solo-screen'
        ? 'fixed'
        : a.topology.kind === 'horizontal-columns' || a.topology.kind === 'horizontal-strip'
          ? 'horizontal'
          : 'vertical';
    const sig = computeSignature(a);
    const node: ArchetypeGraphNode = {
      id: a.id,
      name: a.name,
      tier: a.tier,
      alsoFitsTiers: [...(a.alsoFitsTiers ?? [])],
      family: a.family,
      secondaryFamilies: [...(a.secondaryFamilies ?? [])],
      flowAxis: a.flowAxis ?? defaultFlowAxis,
      surfaceMode: a.surfaceMode,
      density: a.density,
      pageWidth: a.pageWidth,
      measure: a.measure,
      scrollModel: a.scrollModel,
      topologyKind: a.topology.kind,
      tracks: a.topology.tracks,
      zoneSlots: a.zones.map((z) => z.slot),
      typographyPairings: [...a.typographyPairings],
      keywords: [...a.keywords],
      summary: a.summary,
      bestFor: a.bestFor,
      signature: sig,
    };
    nodes[a.id] = node;

    for (const t of ARCHETYPE_TIERS) {
      if (nodeTiers(node).includes(t)) pushUnique(byTier[t], a.id);
    }
    for (const fam of ARCHETYPE_FAMILIES) {
      if (nodeFamilies(node).includes(fam)) pushUnique(byFamily[fam], a.id);
    }
    for (const top of TOPOLOGY_KINDS) {
      if (node.topologyKind === top) pushUnique(byTopology[top], a.id);
    }
    pushUnique(bySurface[node.surfaceMode], a.id);
    pushUnique(byScroll[node.scrollModel], a.id);
    pushUnique(byDensity[node.density], a.id);

    const sigBucket = sigMap.get(sig) ?? [];
    sigBucket.push(a.id);
    sigMap.set(sig, sigBucket);
  }

  const outAdj: Record<string, ArchetypeGraphEdge[]> = Object.fromEntries(
    sorted.map((a) => [a.id, []]),
  );
  const inAdj: Record<string, ArchetypeGraphEdge[]> = Object.fromEntries(
    sorted.map((a) => [a.id, []]),
  );

  for (const a of sorted) {
    const sourceNode = nodes[a.id];
    if (!sourceNode) continue;
    for (const mix of a.mixes) {
      const targets: { arch: CompositionArchetypeGrammar; source: ArchetypeEdgeSource }[] = [];
      if (mix.with) {
        const direct = byId.get(mix.with);
        if (direct) targets.push({ arch: direct, source: 'curated' });
      } else if (mix.withFamily) {
        const slotAccepts = mix.slot
          ? a.zones.find((z) => z.slot === mix.slot)?.accepts
          : undefined;
        for (const candidate of sorted) {
          if (candidate.id === a.id) continue;
          const candNode = nodes[candidate.id];
          if (!candNode || !nodeFamilies(candNode).includes(mix.withFamily)) continue;
          if (mix.relation === 'contains' && slotAccepts) {
            const tierOk =
              !slotAccepts.tiers?.length ||
              slotAccepts.tiers.some((t) => nodeTiers(candNode).includes(t));
            const famOk =
              !slotAccepts.families?.length ||
              slotAccepts.families.some((f) => nodeFamilies(candNode).includes(f));
            if (!tierOk || !famOk) continue;
          }
          targets.push({ arch: candidate, source: 'family-rule' });
        }
      }

      for (const { arch: targetArch, source: edgeSource } of targets) {
        if (mix.relation === 'stack-band') {
          addEdge(outAdj, a.id, {
            target: targetArch.id,
            kind: 'follows',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(inAdj, targetArch.id, {
            target: a.id,
            kind: 'follows',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
        } else if (mix.relation === 'companion-pane') {
          addEdge(outAdj, a.id, {
            target: targetArch.id,
            kind: 'companion',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(outAdj, targetArch.id, {
            target: a.id,
            kind: 'companion',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(inAdj, targetArch.id, {
            target: a.id,
            kind: 'companion',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(inAdj, a.id, {
            target: targetArch.id,
            kind: 'companion',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
        } else if (mix.relation === 'contains') {
          addEdge(outAdj, a.id, {
            target: targetArch.id,
            kind: 'contains',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(inAdj, targetArch.id, {
            target: a.id,
            kind: 'nested-in',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
        } else {
          const ownSlots = new Set(a.zones.map((z) => z.slot));
          const targetSlots = new Set(targetArch.zones.map((z) => z.slot));
          const slotInTarget = Boolean(
            mix.slot && targetSlots.has(mix.slot) && !ownSlots.has(mix.slot),
          );
          const slotInOwn = Boolean(
            mix.slot && ownSlots.has(mix.slot) && !targetSlots.has(mix.slot),
          );
          const srcRank = TIER_RANK[a.tier];
          const dstRank = TIER_RANK[targetArch.tier];
          const hostIsA = slotInTarget ? false : slotInOwn ? true : srcRank > dstRank;
          const host = hostIsA ? a : targetArch;
          const child = hostIsA ? targetArch : a;
          addEdge(outAdj, host.id, {
            target: child.id,
            kind: 'contains',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
          addEdge(inAdj, child.id, {
            target: host.id,
            kind: 'nested-in',
            relation: mix.relation,
            boundary: mix.boundary,
            ...(mix.gap ? { gap: mix.gap } : {}),
            ...(mix.slot ? { slot: mix.slot } : {}),
            source: edgeSource,
            note: mix.note,
          });
        }
      }
    }
  }

  for (const list of [...Object.values(outAdj), ...Object.values(inAdj)]) {
    list.sort((x, y) => {
      if (x.source !== y.source) return x.source === 'curated' ? -1 : 1;
      return x.target.localeCompare(y.target) || x.kind.localeCompare(y.kind);
    });
  }

  // Build slot compatibility index
  const slotCompat: Record<string, Record<string, ArchetypeSlotCompat>> = {};
  for (const host of sorted) {
    const hostSlots: Record<string, ArchetypeSlotCompat> = {};
    for (const z of host.zones) {
      if (!z.accepts) continue;
      const acceptsTiers = z.accepts.tiers ? [...z.accepts.tiers] : [];
      const acceptsFamilies = z.accepts.families ? [...z.accepts.families] : [];
      const compatibleIds: string[] = [];
      for (const cand of sorted) {
        if (cand.id === host.id) continue;
        const candNode = nodes[cand.id];
        if (!candNode) continue;
        const tierOk =
          acceptsTiers.length === 0 || acceptsTiers.some((t) => nodeTiers(candNode).includes(t));
        const famOk =
          acceptsFamilies.length === 0 ||
          acceptsFamilies.some((f) => nodeFamilies(candNode).includes(f));
        if (tierOk && famOk) compatibleIds.push(cand.id);
      }
      hostSlots[z.slot] = {
        slot: z.slot,
        acceptsTiers,
        acceptsFamilies,
        compatibleIds,
      };
    }
    if (Object.keys(hostSlots).length > 0) slotCompat[host.id] = hostSlots;
  }

  // Build Super-Graph (family-to-family adjacency)
  const superGraph: Record<ArchetypeFamily, ArchetypeFamilySuperNode> = {
    'navigation-frame': makeSuper('navigation-frame'),
    messaging: makeSuper('messaging'),
    authoring: makeSuper('authoring'),
    collection: makeSuper('collection'),
    pipeline: makeSuper('pipeline'),
    'record-detail': makeSuper('record-detail'),
    'review-triage': makeSuper('review-triage'),
    ledger: makeSuper('ledger'),
    analytics: makeSuper('analytics'),
    configuration: makeSuper('configuration'),
    'reading-viewer': makeSuper('reading-viewer'),
    narrative: makeSuper('narrative'),
    showcase: makeSuper('showcase'),
    comparison: makeSuper('comparison'),
  };

  for (const a of sorted) {
    const s = superGraph[a.family];
    s.archetypeIds.push(a.id);
    s.count = s.archetypeIds.length;
    if (!s.primaryTiers.includes(a.tier)) s.primaryTiers.push(a.tier);

    for (const e of outAdj[a.id] ?? []) {
      const targetNode = nodes[e.target];
      if (!targetNode) continue;
      if (targetNode.family === a.family) continue;
      if (e.kind === 'follows' && !s.follows.includes(targetNode.family)) {
        s.follows.push(targetNode.family);
      } else if (e.kind === 'contains' && !s.contains.includes(targetNode.family)) {
        s.contains.push(targetNode.family);
      } else if (e.kind === 'companion' && !s.companions.includes(targetNode.family)) {
        s.companions.push(targetNode.family);
      }
    }
    const compat = slotCompat[a.id];
    if (compat) {
      for (const slotEntry of Object.values(compat)) {
        for (const f of slotEntry.acceptsFamilies) {
          if (f !== a.family && !s.contains.includes(f)) s.contains.push(f);
        }
      }
    }
  }

  for (const entry of Object.values(superGraph)) {
    entry.totalMatches = byFamily[entry.family].length;
    entry.follows.sort();
    entry.contains.sort();
    entry.companions.sort();
  }

  const duplicateSignatures: ArchetypeDuplicateGroup[] = [...sigMap.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([signature, ids]) => ({ signature, ids: ids.toSorted() }));

  return {
    version,
    generatedFrom,
    totalArchetypes: sorted.length,
    nodes,
    facets: {
      byTier,
      byFamily,
      byTopology,
      bySurface,
      byScroll,
      byDensity,
    },
    superGraph,
    adj: {
      out: outAdj,
      in: inAdj,
    },
    slotCompat,
    duplicateSignatures,
  };
}

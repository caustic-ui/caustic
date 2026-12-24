// `caustic plan "<requirement>"`: recipe-free compositional screen planner.
// Routes a requirement in plain words to primary/complementary vendorless Zone Blueprints + category-grouped components.
// Deterministic: IDF lexical matching over the catalog, no network, no fixed TSX templates.
import {
  scoreArchetypes as scoreCatalogArchetypes,
  type ArchetypeGraph,
  type Catalog,
  type CatalogArchetype,
  type CatalogComponent,
  type Scope,
  zoneRung,
} from '@caustic-ui/catalog';
import { UsageError } from './args.ts';
import { find, isStudioQuery } from './find.ts';
import { graphForCatalog } from './info.ts';
import { requestWords } from './match.ts';
import { CORE_ARCHETYPE_ORIGIN, originLabel, type ArchetypeOrigins } from './origin.ts';
import { run } from './run.ts';

export type PlanComponent = {
  id: string;
  name: string;
  scope: Scope;
  category: string;
  intent: string;
  consider: { id: string; when: string }[];
  pairs: string[];
  source: 'find';
};

export type PlannedArchetype = {
  id: string;
  name: string;
  tier: CatalogArchetype['tier'];
  alsoFitsTiers?: CatalogArchetype['alsoFitsTiers'] | undefined;
  family: CatalogArchetype['family'];
  secondaryFamilies?: CatalogArchetype['secondaryFamilies'] | undefined;
  flowAxis?: CatalogArchetype['flowAxis'] | undefined;
  surfaceMode: CatalogArchetype['surfaceMode'];
  density: CatalogArchetype['density'];
  pageWidth: CatalogArchetype['pageWidth'];
  measure: CatalogArchetype['measure'];
  scrollModel: CatalogArchetype['scrollModel'];
  rhythm: CatalogArchetype['rhythm'];
  typographyPairings: CatalogArchetype['typographyPairings'];
  topology: CatalogArchetype['topology'];
  zones: CatalogArchetype['zones'];
  summary: string;
  spatialSignature: string;
  mixes: CatalogArchetype['mixes'];
  avoid: string[];
  score: number;
  /** `core`, or the name of the pack the archetype comes from. */
  origin: string;
};

/** An archetype that shares words with a request it does not cover. */
export type NearArchetype = {
  id: string;
  name: string;
  summary: string;
  origin: string;
  /** The words of the request it mentions, and the ones it does not. */
  mentions: string[];
  lacks: string[];
};

export type PlanTransition = {
  from: string;
  to: string;
  relation: CatalogArchetype['mixes'][number]['relation'];
  boundary: CatalogArchetype['mixes'][number]['boundary'];
  gap?: string | undefined;
  note: string;
};

export type PlanCategoryGroup = {
  category: string;
  components: PlanComponent[];
};

export type Plan = {
  requirement: string;
  /** Empty when no archetype covers the requirement; `near` then lists up to three that share words with it. */
  archetypes: PlannedArchetype[];
  near: NearArchetype[];
  transitions: PlanTransition[];
  byCategory: PlanCategoryGroup[];
  notes: string[];
  install: { npm: string; add: string };
  prompts: string[];
  next: string[];
};

const MAX_PROMPTS = 6;
const MAX_NEAR = 3;

function toPlannedArchetype(a: CatalogArchetype, score: number, origin: string): PlannedArchetype {
  return {
    id: a.id,
    name: a.name,
    tier: a.tier,
    ...(a.alsoFitsTiers ? { alsoFitsTiers: [...a.alsoFitsTiers] } : {}),
    family: a.family,
    ...(a.secondaryFamilies ? { secondaryFamilies: [...a.secondaryFamilies] } : {}),
    ...(a.flowAxis ? { flowAxis: a.flowAxis } : {}),
    surfaceMode: a.surfaceMode,
    density: a.density,
    pageWidth: a.pageWidth,
    measure: a.measure,
    scrollModel: a.scrollModel,
    rhythm: { ...a.rhythm },
    typographyPairings: [...a.typographyPairings],
    topology: { ...a.topology },
    zones: a.zones.map((z) => ({ ...z })),
    summary: a.summary,
    spatialSignature: a.spatialSignature,
    mixes: a.mixes.map((m) => ({ ...m })),
    avoid: [...a.avoid],
    score,
    origin,
  };
}

function scoreArchetypes(
  catalog: Catalog,
  query: string,
  origin: ArchetypeOrigins,
): PlannedArchetype[] {
  return scoreCatalogArchetypes(catalog.archetypes ?? [], query).map(({ archetype, score }) =>
    toPlannedArchetype(archetype, score, origin[archetype.id] ?? CORE_ARCHETYPE_ORIGIN),
  );
}

/** A frame gives a window its places. Its keywords name what people put in it, not what it is. */
const isFrame = (a: PlannedArchetype): boolean => a.tier === 'app-frame';

function toPlanComponent(c: CatalogComponent, category: string): PlanComponent {
  return {
    id: c.id,
    name: c.name,
    scope: c.scope,
    category,
    intent: c.intent,
    consider: [...c.consider],
    pairs: [...c.pairs],
    source: 'find',
  };
}

function mixMatchesTarget(
  source: PlannedArchetype,
  candidate: PlannedArchetype,
  graph?: ArchetypeGraph,
): PlanTransition | undefined {
  if (graph) {
    const edges = (graph.adj.out[source.id] ?? []).filter((e) => e.target === candidate.id);
    const edge =
      source.tier === 'app-frame'
        ? (edges.find((e) => e.kind === 'contains') ?? edges[0])
        : edges[0];
    if (edge) {
      return {
        from: source.id,
        to: candidate.id,
        relation: edge.relation,
        boundary: edge.boundary,
        ...(edge.gap ? { gap: edge.gap } : {}),
        note: edge.note,
      };
    }
  }
  const candFams = new Set<string>([candidate.family, ...(candidate.secondaryFamilies ?? [])]);
  const matches = source.mixes.filter(
    (m) => m.with === candidate.id || (m.withFamily !== undefined && candFams.has(m.withFamily)),
  );
  const direct =
    source.tier === 'app-frame'
      ? (matches.find((m) => m.relation === 'contains') ?? matches[0])
      : matches[0];
  if (!direct) return undefined;
  return {
    from: source.id,
    to: candidate.id,
    relation: direct.relation,
    boundary: direct.boundary,
    ...(direct.gap ? { gap: direct.gap } : {}),
    note: direct.note,
  };
}

function fitsZone(
  z: CatalogArchetype['zones'][number],
  a: PlannedArchetype,
  requirePrimaryTier: boolean,
): boolean {
  if (!z.accepts) return false;
  const aTiers = requirePrimaryTier ? [a.tier] : [a.tier, ...(a.alsoFitsTiers ?? [])];
  const aFams = new Set([a.family, ...(a.secondaryFamilies ?? [])]);
  const tierOk = !z.accepts.tiers?.length || z.accepts.tiers.some((t) => aTiers.includes(t));
  const famOk = !z.accepts.families?.length || z.accepts.families.some((f) => aFams.has(f));
  return tierOk && famOk;
}

function assignFrameSlots(
  frame: PlannedArchetype,
  children: readonly PlannedArchetype[],
  graph: ArchetypeGraph,
): {
  slotMap: Record<string, string[]>;
  slotGroups: { slot: string; items: PlannedArchetype[] }[];
  unslotted: PlannedArchetype[];
} {
  const bySlot = new Map<string, PlannedArchetype[]>();
  const unslotted: PlannedArchetype[] = [];
  const outEdges = graph.adj.out[frame.id] ?? [];
  for (const child of children) {
    let bestZone: CatalogArchetype['zones'][number] | undefined;
    let bestRank = -1;
    for (const z of frame.zones) {
      if (!fitsZone(z, child, false)) continue;
      const hasCuratedContains = outEdges.some(
        (e) =>
          e.target === child.id &&
          e.kind === 'contains' &&
          e.source === 'curated' &&
          e.slot === z.slot,
      );
      const hasFamilyConstraint = Boolean(z.accepts?.families?.length);
      const matchesPrimaryTier = fitsZone(z, child, true);
      const rank =
        (hasCuratedContains ? 4 : 0) + (hasFamilyConstraint ? 2 : 0) + (matchesPrimaryTier ? 1 : 0);
      if (rank > bestRank) {
        bestRank = rank;
        bestZone = z;
      }
    }
    if (bestZone) {
      const list = bySlot.get(bestZone.slot) ?? [];
      list.push(child);
      bySlot.set(bestZone.slot, list);
    } else {
      unslotted.push(child);
    }
  }
  const slotMap: Record<string, string[]> = {};
  const slotGroups: { slot: string; items: PlannedArchetype[] }[] = [];
  for (const z of frame.zones) {
    const items = bySlot.get(z.slot);
    if (items && items.length > 0) {
      const ordered = orderByFollows(items, graph);
      slotMap[z.slot] = ordered.map((a) => a.id);
      slotGroups.push({ slot: z.slot, items: ordered });
    }
  }
  return { slotMap, slotGroups, unslotted: orderByFollows(unslotted, graph) };
}

/** Orders archetypes by directed `follows` edges, breaking mutual cycles and ties by score. */
function orderByFollows(
  items: readonly PlannedArchetype[],
  graph: ArchetypeGraph,
): PlannedArchetype[] {
  if (items.length <= 1) return [...items];
  const indexById = new Map(items.map((a, i) => [a.id, i]));
  const hasRawFollows = (fromId: string, toId: string): boolean =>
    (graph.adj.out[fromId] ?? []).some((e) => e.target === toId && e.kind === 'follows');
  const comparePriority = (a: PlannedArchetype, b: PlannedArchetype): number =>
    b.score - a.score || (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0);

  const adj = new Map<string, string[]>(items.map((a) => [a.id, []]));
  const inDegree = new Map<string, number>(items.map((a) => [a.id, 0]));
  for (const u of items) {
    for (const v of items) {
      if (u.id === v.id || !hasRawFollows(u.id, v.id)) continue;
      // Break symmetric 2-cycles in favor of the higher-priority item coming first.
      if (hasRawFollows(v.id, u.id) && comparePriority(u, v) > 0) continue;
      adj.get(u.id)?.push(v.id);
      inDegree.set(v.id, (inDegree.get(v.id) ?? 0) + 1);
    }
  }

  const remaining = new Map(items.map((a) => [a.id, a]));
  const ordered: PlannedArchetype[] = [];
  while (remaining.size > 0) {
    const ready = [...remaining.values()]
      .filter((a) => (inDegree.get(a.id) ?? 0) === 0)
      .toSorted(comparePriority);
    const next = ready[0] ?? [...remaining.values()].toSorted(comparePriority)[0];
    if (!next) break;
    remaining.delete(next.id);
    ordered.push(next);
    for (const targetId of adj.get(next.id) ?? []) {
      inDegree.set(targetId, Math.max(0, (inDegree.get(targetId) ?? 0) - 1));
    }
  }
  return ordered;
}

export function planFor(
  catalog: Catalog,
  requirement: string,
  opts: { mode?: 'cli' | 'mcp'; graph?: ArchetypeGraph; origin?: ArchetypeOrigins } = {},
): Plan {
  const requirementText = requirement.trim();
  if (!requirementText)
    throw new UsageError(
      `plan needs a requirement in words: ${run('plan "a settings screen with sections and a save bar"')}`,
    );

  const resolvedGraph = opts.graph ?? graphForCatalog(catalog);

  const words = requestWords(catalog.archetypes ?? [], requirementText);
  const scored = scoreArchetypes(catalog, requirementText, opts.origin ?? {}).filter(
    (a) => a.score > 0,
  );
  const rankedArchetypes = scored.filter((a) => !isFrame(a) || words.describedBy(a.id).length > 0);
  let picked: PlannedArchetype[] = [];
  const transitions: PlanTransition[] = [];
  const primary = rankedArchetypes[0];
  if (primary) {
    picked.push(primary);
    const minSecondaryScore = Math.max(1.5, primary.score * 0.4);
    for (const candidate of rankedArchetypes) {
      if (picked.length >= 4) break;
      if (picked.some((p) => p.id === candidate.id)) continue;
      if (candidate.score < minSecondaryScore) continue;
      if (candidate.tier === 'app-frame' && picked.some((p) => p.tier === 'app-frame')) continue;
      const connected = picked.some(
        (p) =>
          Boolean(mixMatchesTarget(p, candidate, resolvedGraph)) ||
          Boolean(mixMatchesTarget(candidate, p, resolvedGraph)),
      );
      if (connected || (candidate.score >= primary.score * 0.65 && picked.length < 3)) {
        picked.push(candidate);
      }
    }
  }
  let near: NearArchetype[] = [];
  if (
    !words.answeredBy(
      picked.map((a) => a.id),
      primary?.score ?? 0,
    )
  ) {
    picked = [];
    near = scored
      .map((a) => {
        const mentions = words.mentionedBy(a.id);
        return {
          id: a.id,
          name: a.name,
          summary: a.summary,
          origin: a.origin,
          mentions,
          lacks: words.all.filter((w) => !mentions.includes(w)),
        };
      })
      .filter((a) => a.mentions.length > 0)
      .slice(0, MAX_NEAR);
  }

  const pickedFrame = picked.find((a) => a.tier === 'app-frame');
  const pickedNonFrames = picked.filter((a) => a.id !== pickedFrame?.id);
  const slotted = pickedFrame
    ? assignFrameSlots(pickedFrame, pickedNonFrames, resolvedGraph)
    : undefined;
  const orderedArchetypes = pickedFrame ? picked : orderByFollows(picked, resolvedGraph);
  if (pickedFrame && slotted) {
    for (const group of slotted.slotGroups) {
      for (const child of group.items) {
        const edge = mixMatchesTarget(pickedFrame, child, resolvedGraph);
        if (edge) transitions.push(edge);
      }
      for (let i = 0; i + 1 < group.items.length; i++) {
        const from = group.items[i];
        const to = group.items[i + 1];
        if (!from || !to) continue;
        const edge = mixMatchesTarget(from, to, resolvedGraph);
        if (edge) transitions.push(edge);
      }
    }
    for (let i = 0; i + 1 < slotted.unslotted.length; i++) {
      const from = slotted.unslotted[i];
      const to = slotted.unslotted[i + 1];
      if (!from || !to) continue;
      const edge = mixMatchesTarget(from, to, resolvedGraph);
      if (edge) transitions.push(edge);
    }
  } else {
    for (let i = 0; i + 1 < orderedArchetypes.length; i++) {
      const from = orderedArchetypes[i];
      const to = orderedArchetypes[i + 1];
      if (!from || !to) continue;
      const edge = mixMatchesTarget(from, to, resolvedGraph);
      if (edge) transitions.push(edge);
    }
  }

  const found = find(catalog, requirementText, {
    scope: isStudioQuery(requirementText, catalog) ? 'all' : 'core',
    limit: 8,
  });
  const chosen = new Map<string, PlanComponent>();
  for (const r of found.results) {
    const c = catalog.components[r.id];
    if (!c || chosen.has(r.id)) continue;
    chosen.set(r.id, toPlanComponent(c, c.category));
  }

  const categoryGroups = new Map<string, PlanComponent[]>();
  for (const item of chosen.values()) {
    const list = categoryGroups.get(item.category) ?? [];
    list.push(item);
    categoryGroups.set(item.category, list);
  }
  const byCategory: PlanCategoryGroup[] = [...categoryGroups.entries()].map(
    ([category, components]) => ({
      category,
      components,
    }),
  );

  const ids = [...chosen.keys()];
  const avoidNotes = picked.flatMap((a) => a.avoid);
  const notes = [
    ...new Set([
      picked.length
        ? 'Compose freely from vendorless Zone Blueprints (topology + zones + transitions) instead of fixed recipes.'
        : words.all.length
          ? `No archetype covers this requirement: build the screen from components and the spatial grammar.${near.length ? ' If a similar one is what you mean, compose it by id.' : ''}`
          : 'The requirement has no English words to match; the catalog text is English.',
      ...avoidNotes,
    ]),
  ];
  const isMcp = opts.mode === 'mcp';
  const prompts = ids
    .slice(0, MAX_PROMPTS)
    .map((id) => (isMcp ? `prompt({ id: "${id}" })` : run(`prompt ${id}`)));
  const pickedIds = orderedArchetypes.map((a) => a.id);
  const slotEntries = slotted ? Object.entries(slotted.slotMap) : [];
  const unslottedIds = slotted ? slotted.unslotted.map((a) => a.id) : [];
  const composeNext = pickedFrame
    ? slotEntries.length > 0
      ? isMcp
        ? `compose_archetypes({ root: "${pickedFrame.id}", slots: ${JSON.stringify(slotted?.slotMap)}${unslottedIds.length ? `, sequence: ${JSON.stringify(unslottedIds)}` : ''} })`
        : run(
            `compose --root ${pickedFrame.id} ${slotEntries.map(([s, sIds]) => `--slot ${s}=${sIds.join(',')}`).join(' ')}${unslottedIds.length ? ` ${unslottedIds.join(' ')}` : ''}`,
          )
      : isMcp
        ? `compose_archetypes({ root: "${pickedFrame.id}"${unslottedIds.length ? `, sequence: ${JSON.stringify(unslottedIds)}` : ''} })`
        : run(
            `compose --root ${pickedFrame.id}${unslottedIds.length ? ` ${unslottedIds.join(' ')}` : ''}`,
          )
    : pickedIds.length > 0
      ? isMcp
        ? `compose_archetypes({ ids: ${JSON.stringify(pickedIds)} })`
        : run(`compose ${pickedIds.join(' ')}`)
      : undefined;
  const next = isMcp
    ? [
        'discover_components({})',
        ...(composeNext ? [composeNext] : []),
        ...(ids.length ? [`component_info({ id: "${ids[0]}", depth: "api" })`] : []),
        'grammar({ domain: "spatial" })',
        'check({ files: [...] })',
      ]
    : [
        run('discover'),
        ...(composeNext ? [composeNext] : []),
        ...(ids.length ? [run(`show ${ids.slice(0, 5).join(' ')} --depth api`)] : []),
        run('grammar spatial'),
        run('check <files>'),
      ];

  return {
    requirement: requirementText,
    archetypes: orderedArchetypes,
    near,
    transitions,
    byCategory,
    notes,
    install: {
      npm: `npm install @caustic-ui/react${catalog.version.includes('-') ? '@next' : ''}`,
      add: ids.length ? run(`add ${ids.join(' ')} --install`) : '',
    },
    prompts,
    next,
  };
}

export function planLines(plan: Plan): string[] {
  const L = [`plan for "${plan.requirement}"`];
  if (plan.archetypes.length) {
    L.push('', 'archetypes (compose and mix per region):');
    for (const a of plan.archetypes) {
      L.push(
        `  - ${a.id} (${a.name}, ${a.tier}/${a.family}, ${a.surfaceMode}, density: ${a.density}, pageWidth: ${a.pageWidth}, measure: ${a.measure}, scroll: ${a.scrollModel}, score ${a.score}${originLabel(', ', a.origin)}): ${a.summary}`,
        `      rhythm: section=${a.rhythm.sectionGap}, block=${a.rhythm.blockGap}, lockup=${a.rhythm.lockupGap}, pad=${a.rhythm.containerPad}, divider=${a.rhythm.dividerRule}`,
        `      topology: ${a.topology.kind} [${a.topology.tracks}] ${a.topology.gap} ${a.topology.align}${a.topology.collapseBelow ? ` (collapse <${a.topology.collapseBelow.value}px)` : ''}${a.topology.stickyOffset ? ` (sticky ${a.topology.stickyOffset})` : ''}`,
        `      typography: ${a.typographyPairings.join(', ')}`,
        `      spatial: ${a.spatialSignature}`,
        `      zones: ${a.zones.map((z) => `${z.slot}(${z.surface}/${z.emphasis}, rung=${zoneRung(z)}, pad=${z.pad}${z.measure ? `, ${z.measure}` : ''})`).join(' | ')}`,
      );
    }
  }
  if (!plan.archetypes.length) {
    L.push('', 'archetypes: none covers this requirement');
    if (plan.near.length) {
      L.push('', 'similar, but does not cover this requirement:');
      for (const a of plan.near)
        L.push(
          `  - ${a.id} (mentions: ${a.mentions.join(', ')}; not: ${a.lacks.join(', ')}${originLabel('; ', a.origin)}): ${a.summary}`,
        );
    }
  }
  if (plan.transitions.length) {
    L.push('', 'transitions:');
    for (const t of plan.transitions) {
      L.push(
        `  - ${t.from} -> ${t.to} [${t.relation}, boundary: ${t.boundary}${t.gap ? `, gap: ${t.gap}` : ''}]: ${t.note}`,
      );
    }
  }
  if (plan.byCategory.length) {
    L.push('', 'components by category:');
    for (const g of plan.byCategory) {
      L.push(`  ${g.category}`);
      for (const c of g.components) {
        L.push(`    - ${c.id} (${c.name}, ${c.scope}): ${c.intent}`);
      }
    }
  }
  if (plan.notes.length) {
    L.push('', 'notes:', ...plan.notes.map((n) => `  - ${n}`));
  }
  L.push(
    '',
    'install:',
    `  ${plan.install.npm}`,
    ...(plan.install.add ? [`  or copy source: ${plan.install.add}`] : []),
    '',
    'prompts to run:',
    ...plan.prompts.map((p) => `  ${p}`),
    '',
    `next: ${plan.next.join('; ')}`,
  );
  return L;
}

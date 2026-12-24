// `caustic discover`: ultra-compact category-grouped directory of components + Hop 0 Archetype Knowledge Graph map
// so agents start from a zero-blindspot map without paying full API token costs upfront.
import {
  scopes,
  type ArchetypeGraph,
  type ArchetypeMacroMap,
  type Catalog,
  type Scope,
} from '@caustic-ui/catalog';
import { getMacroMap, macroMapLines } from './archetypes.ts';
import { tryReadIconsBundle } from './icons.ts';
import { graphForCatalog } from './info.ts';
import {
  CORE_ARCHETYPE_ORIGIN,
  archetypeSources,
  originLabel,
  sourcesText,
  type ArchetypeOrigins,
  type ArchetypeSource,
} from './origin.ts';
import { run } from './run.ts';

export const SCOPES: readonly (Scope | 'all')[] = [...scopes, 'all'];
export type ScopeFilter = (typeof SCOPES)[number];

export type DiscoverOptions = {
  scope?: ScopeFilter;
  category?: string;
};

export type DiscoverGroup = {
  category: string;
  components: {
    id: string;
    name: string;
    scope: Scope;
    intent: string;
  }[];
};

export type DiscoverResult = {
  scope: ScopeFilter;
  total: number;
  hiddenStudio: number;
  groups: DiscoverGroup[];
  totalArchetypes: number;
  /** Where the archetypes come from, when packs are merged over the core ones. */
  archetypeSources?: ArchetypeSource[];
  archetypeMap?: ArchetypeMacroMap | undefined;
  archetypes?: {
    id: string;
    name: string;
    tier: string;
    family: string;
    surfaceMode: string;
    pageWidth: string;
    scrollModel: string;
    topologyKind: string;
    zones: string[];
    bestFor: string;
    origin: string;
  }[];
  icons?: {
    count: number;
    solidCount: number;
    importPath: string;
    categories: number;
    domains: number;
    command: string;
    mcpTool: string;
  };
};

export function discover(
  catalog: Catalog,
  opts: DiscoverOptions = {},
  graph?: ArchetypeGraph,
  origin: ArchetypeOrigins = {},
): DiscoverResult {
  const scope: ScopeFilter = opts.scope ?? 'core';
  const all = Object.values(catalog.components);
  const filtered = all.filter(
    (c) =>
      (scope === 'all' || c.scope === scope) && (!opts.category || c.category === opts.category),
  );
  const hiddenStudio =
    scope === 'core'
      ? all.filter((c) => c.scope === 'studio' && (!opts.category || c.category === opts.category))
          .length
      : 0;

  const byCat = new Map<string, DiscoverGroup['components']>();
  for (const c of filtered.toSorted((a, b) => a.id.localeCompare(b.id))) {
    const bucket = byCat.get(c.category) ?? [];
    bucket.push({
      id: c.id,
      name: c.name,
      scope: c.scope,
      intent: c.intent,
    });
    byCat.set(c.category, bucket);
  }

  const groups: DiscoverGroup[] = [...byCat.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([category, components]) => ({ category, components }));

  const resolvedGraph = graph ?? graphForCatalog(catalog);
  const archetypeMap = resolvedGraph.totalArchetypes > 0 ? getMacroMap(resolvedGraph) : undefined;

  const rawArchetypes = catalog.archetypes ?? [];
  const totalArchetypes = rawArchetypes.length || (resolvedGraph?.totalArchetypes ?? 0);
  const archetypes =
    rawArchetypes.length <= 20
      ? rawArchetypes.map((a) => ({
          id: a.id,
          name: a.name,
          tier: a.tier,
          family: a.family,
          surfaceMode: a.surfaceMode,
          pageWidth: a.pageWidth,
          scrollModel: a.scrollModel,
          topologyKind: a.topology.kind,
          zones: a.zones.map((z) => z.slot),
          bestFor: a.bestFor,
          origin: origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
        }))
      : undefined;

  const sources = archetypeSources(origin);

  const iconsBundle = tryReadIconsBundle();
  const icons = iconsBundle
    ? {
        count: iconsBundle.count,
        solidCount: iconsBundle.icons.filter((i) => i.hasSolid).length,
        importPath: iconsBundle.importPath,
        categories: iconsBundle.categories.length,
        domains: iconsBundle.domains.length,
        command: run('icons <query>'),
        mcpTool: 'find_icons',
      }
    : undefined;

  return {
    scope,
    total: filtered.length,
    hiddenStudio,
    groups,
    totalArchetypes,
    ...(sources.length > 1 ? { archetypeSources: sources } : {}),
    ...(archetypeMap ? { archetypeMap } : {}),
    ...(archetypes ? { archetypes } : {}),
    ...(icons ? { icons } : {}),
  };
}

export function discoverLines(res: DiscoverResult): string[] {
  const lines = [
    `${res.total} components (scope: ${res.scope}${res.hiddenStudio ? `; +${res.hiddenStudio} studio/inspector via --scope studio` : ''})`,
  ];
  for (const g of res.groups) {
    lines.push('', `${g.category} (${g.components.length}):`);
    const w = Math.max(0, ...g.components.map((c) => c.id.length));
    for (const c of g.components) {
      lines.push(`  ${c.id.padEnd(w)}  ${c.intent}`);
    }
  }
  if (res.archetypeMap) {
    lines.push('', ...macroMapLines(res.archetypeMap));
    if (res.archetypeSources) lines.push(`  from: ${sourcesText(res.archetypeSources)}`);
  }
  if (res.archetypes?.length && res.archetypes.length <= 20) {
    lines.push(
      '',
      'Composition Archetypes (inline index — use archetypes/compose as library grows):',
    );
    const aw = Math.max(0, ...res.archetypes.map((a) => a.id.length));
    for (const a of res.archetypes) {
      lines.push(
        `  ${a.id.padEnd(aw)}  [${a.tier} | ${a.family} | ${a.topologyKind} | ${a.surfaceMode} | ${a.pageWidth}${originLabel(' | ', a.origin)}]  zones: ${a.zones.join(' + ')}`,
      );
    }
  }
  if (res.icons) {
    lines.push(
      '',
      `Icons (${res.icons.count} MIT icons — never hand-code inline <svg>):`,
      `  import { IconName } from '${res.icons.importPath}'   (${res.icons.solidCount} Optical Solid, ${res.icons.categories} categories, ${res.icons.domains} domains; search with \`${res.icons.command}\`)`,
    );
  }
  lines.push(
    '',
    `next: ${run('archetypes --family <f>')}; ${run('compose <ids...>')}; ${run('plan "<requirement>"')}; ${run('show <ids...> --depth api')}; ${run('icons <query>')}`,
  );
  return lines;
}

// `caustic discover`: the frames, sections and modules by unit, and the components by category, one line each, so an agent
// starts from the whole map without the cost of every API.
import {
  getMacroMap,
  scopes,
  type ArchetypeGraphNode,
  type ArchetypeMacroMap,
  type Scope,
} from '@caustic-ui/catalog';
import { ARCHETYPE_UNITS, macroMapLines } from './archetypes.ts';
import type { ArchetypeSet } from './blueprint.ts';
import { tryReadIconsBundle } from './icons.ts';
import {
  CORE_ARCHETYPE_ORIGIN,
  archetypeSources,
  originLabel,
  sourcesText,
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
  /** How many frames, sections and modules there are, and the families they belong to. */
  archetypeMap: ArchetypeMacroMap;
  /** Every archetype in one line. Left out of a library too large to print; the map stays. */
  archetypes?: (Pick<
    ArchetypeGraphNode,
    'id' | 'name' | 'unit' | 'family' | 'places' | 'bestFor'
  > & {
    origin: string;
  })[];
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

/** The largest library `discover` prints line by line. */
const MAX_INLINE_ARCHETYPES = 60;

export function discover(
  { catalog, graph, origin }: ArchetypeSet,
  opts: DiscoverOptions = {},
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

  const { totalArchetypes } = graph;
  const archetypes =
    totalArchetypes <= MAX_INLINE_ARCHETYPES
      ? Object.values(graph.nodes).map(({ id, name, unit, family, places, bestFor }) => ({
          id,
          name,
          unit,
          family,
          places,
          bestFor,
          origin: origin[id] ?? CORE_ARCHETYPE_ORIGIN,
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
    archetypeMap: getMacroMap(graph),
    ...(archetypes ? { archetypes } : {}),
    ...(icons ? { icons } : {}),
  };
}

const UNIT_USE = {
  frame: 'divides the window; take one when the request is about a whole app or window',
  section: 'finishes one purpose of a screen',
  module: 'one item inside a section',
} as const;

export function discoverLines(res: DiscoverResult): string[] {
  const { unitCounts } = res.archetypeMap;
  const lines = [
    `${res.totalArchetypes} archetypes${res.archetypeSources ? ` (${sourcesText(res.archetypeSources)})` : ''} and ${res.total} components (scope: ${res.scope}${res.hiddenStudio ? `; +${res.hiddenStudio} studio/inspector via --scope studio` : ''})`,
  ];
  for (const unit of ARCHETYPE_UNITS) {
    const own = res.archetypes?.filter((a) => a.unit === unit);
    lines.push('', `${unit}s (${unitCounts[unit]}): ${UNIT_USE[unit]}`);
    const w = Math.max(0, ...(own ?? []).map((a) => a.id.length));
    for (const a of own ?? []) {
      const places =
        a.places.length && a.places.join() !== 'page' ? ` [${a.places.join(', ')}]` : '';
      lines.push(`  ${a.id.padEnd(w)}  ${a.bestFor}${places}${originLabel(' ', a.origin)}`);
    }
  }
  if (!res.archetypes) lines.push('', 'archetypes by family:', ...macroMapLines(res.archetypeMap));
  for (const g of res.groups) {
    lines.push('', `${g.category} (${g.components.length}):`);
    const w = Math.max(0, ...g.components.map((c) => c.id.length));
    for (const c of g.components) {
      lines.push(`  ${c.id.padEnd(w)}  ${c.intent}`);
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
    `next: ${run('plan "<requirement>"')}; ${run('show <ids...> --depth api')}; ${run('icons <query>')}`,
  );
  return lines;
}

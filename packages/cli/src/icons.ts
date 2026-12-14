// `caustic icons`: search and summarize the 330 MIT icons exported from `@caustic-ui/react/icons`.
import { loadIcons, type IconMetaEntry, type IconsBundle } from '@caustic-ui/catalog';
import { closest, UsageError } from './args.ts';
import { bundleFile } from './info.ts';
import { run } from './run.ts';

export const DEFAULT_ICON_LIMIT = 24;
const MAX_IMPORT_PREVIEW = 6;

export class IconsError extends Error {}

export type IconsFacetCount = {
  name: string;
  count: number;
};

export type IconsSummaryResult = {
  mode: 'summary';
  count: number;
  solidCount: number;
  importPath: string;
  categories: IconsFacetCount[];
  domains: IconsFacetCount[];
  usage: string[];
};

export type IconMatch = {
  name: string;
  kebab: string;
  category: string;
  domain: string;
  tags: readonly string[];
  hasSolid: boolean;
  score: number;
};

export type IconsSearchResult = {
  mode: 'search';
  query: string | null;
  filters: {
    category: string | null;
    domain: string | null;
    solid: boolean;
  };
  importPath: string;
  importStatement: string | null;
  totalMatches: number;
  returned: number;
  limit: number;
  hasMore: boolean;
  results: IconMatch[];
};

export type IconsResult = IconsSummaryResult | IconsSearchResult;

export type IconsQueryOptions = {
  query?: string | undefined;
  category?: string | undefined;
  domain?: string | undefined;
  solid?: boolean | undefined;
  limit?: number | undefined;
};

/** Reads and validates `icons.json`, returning `undefined` when unavailable (for optional status/discover hints). */
export function tryReadIconsBundle(): IconsBundle | undefined {
  const path = bundleFile('icons.json');
  if (!path) return undefined;
  try {
    return loadIcons(path);
  } catch {
    return undefined;
  }
}

/** Reads and validates `icons.json` via `bundleFile('icons.json')`; throws `IconsError` when missing or unreadable. */
export function readIconsBundle(): IconsBundle {
  const path = bundleFile('icons.json');
  if (!path) {
    throw new IconsError(
      'icons.json is missing from the installed @caustic-ui/catalog; in the Caustic repo run `pnpm catalog`, otherwise reinstall @caustic-ui/cli.',
    );
  }
  try {
    return loadIcons(path);
  } catch (e) {
    throw new IconsError(
      `icons bundle unreadable (${path}): ${e instanceof Error ? e.message : String(e)}. In the Caustic repo run \`pnpm catalog\`; otherwise reinstall @caustic-ui/cli.`,
    );
  }
}

/** Returns valid category and domain enum lists from `icons.json` for MCP schema generation. */
export function iconsBundleFacetEnums(): { categories: string[]; domains: string[] } {
  const bundle = tryReadIconsBundle();
  if (!bundle) return { categories: [], domains: [] };
  return {
    categories: [...bundle.categories],
    domains: [...bundle.domains],
  };
}

export function parseIconsLimit(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) {
    throw new UsageError(`--limit must be a positive integer, got "${raw}"`);
  }
  return n;
}

function splitWords(value: string): string[] {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d)/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

type IndexedIcon = {
  icon: IconMetaEntry;
  nameLower: string;
  kebabLower: string;
  kebabCompact: string;
  nameWords: Set<string>;
  tagsLower: string[];
  tagCompacts: string[];
  tagWords: Set<string>;
  catLower: string;
  domLower: string;
  catWords: Set<string>;
  domWords: Set<string>;
};

function indexIcon(icon: IconMetaEntry): IndexedIcon {
  const nameLower = icon.name.toLowerCase();
  const kebabLower = icon.kebab.toLowerCase();
  const tagsLower = icon.tags.map((t) => t.toLowerCase());
  const catLower = icon.category.toLowerCase();
  const domLower = icon.domain.toLowerCase();
  return {
    icon,
    nameLower,
    kebabLower,
    kebabCompact: kebabLower.replaceAll('-', ''),
    nameWords: new Set(splitWords(icon.name)),
    tagsLower,
    tagCompacts: tagsLower.map((t) => t.replaceAll('-', '')),
    tagWords: new Set(tagsLower.flatMap((t) => t.split(/[^a-z0-9]+/).filter(Boolean))),
    catLower,
    domLower,
    catWords: new Set(catLower.split(/[^a-z0-9]+/).filter(Boolean)),
    domWords: new Set(domLower.split(/[^a-z0-9]+/).filter(Boolean)),
  };
}

function scoreSingleToken(entry: IndexedIcon, term: string): number {
  const compact = term.replace(/[^a-z0-9]/g, '');
  if (
    entry.nameLower === term ||
    entry.kebabLower === term ||
    (compact.length > 0 && entry.kebabCompact === compact)
  ) {
    return 100;
  }
  if (
    entry.tagsLower.includes(term) ||
    (compact.length > 0 && entry.tagCompacts.includes(compact))
  ) {
    return 60;
  }
  if (entry.nameWords.has(term)) return 45;
  if (term.length >= 2 && (entry.nameLower.startsWith(term) || entry.kebabLower.startsWith(term))) {
    return 35;
  }
  if (entry.tagWords.has(term)) return 30;
  if (term.length >= 3 && (entry.nameLower.includes(term) || entry.kebabLower.includes(term))) {
    return 24;
  }
  if (term.length >= 3 && entry.tagsLower.some((t) => t.startsWith(term))) return 18;
  if (term.length >= 3 && entry.tagsLower.some((t) => t.includes(term))) return 12;
  if (entry.catLower === term || entry.domLower === term) return 16;
  if (term.length >= 3 && (entry.catWords.has(term) || entry.domWords.has(term))) return 10;
  if (term.length >= 3 && (entry.catLower.includes(term) || entry.domLower.includes(term))) {
    return 6;
  }
  return 0;
}

function scoreTerm(entry: IndexedIcon, term: string): number {
  const direct = scoreSingleToken(entry, term);
  if (direct > 0) return direct;
  const subTokens = [...new Set(splitWords(term))];
  if (subTokens.length <= 1) return 0;
  let subScore = 0;
  for (const part of subTokens) {
    subScore += scoreSingleToken(entry, part) * 0.5;
  }
  return subScore;
}

function scoreIcon(entry: IndexedIcon, rawQuery: string): number {
  const trimmed = rawQuery.trim();
  if (!trimmed) return 0;
  const rawTerms = [...new Set(trimmed.toLowerCase().split(/\s+/).filter(Boolean))];
  const wholeHyphen = rawTerms.join('-');
  const wholeCompact = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '');

  let score = 0;
  if (
    (wholeCompact.length > 0 &&
      (entry.nameLower === wholeCompact || entry.kebabCompact === wholeCompact)) ||
    entry.kebabLower === wholeHyphen
  ) {
    score += 120;
  } else if (
    entry.tagsLower.includes(wholeHyphen) ||
    (wholeCompact.length > 0 && entry.tagCompacts.includes(wholeCompact))
  ) {
    score += 70;
  }

  let matchedTerms = 0;
  for (const term of rawTerms) {
    const termScore = scoreTerm(entry, term);
    if (termScore > 0) {
      matchedTerms += 1;
      score += termScore;
    }
  }

  if (rawTerms.length > 1 && matchedTerms > 1) {
    score += 20 * (matchedTerms - 1);
  }
  return Math.round(score * 10) / 10;
}

function countByFacet(
  icons: readonly IconMetaEntry[],
  names: readonly string[],
  pick: (icon: IconMetaEntry) => string,
): IconsFacetCount[] {
  const counts = new Map<string, number>();
  for (const icon of icons) {
    const key = pick(icon);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return names.map((name) => ({ name, count: counts.get(name) ?? 0 }));
}

export function queryIcons(bundle: IconsBundle, opts: IconsQueryOptions = {}): IconsResult {
  const query = opts.query?.trim() || undefined;
  const category = opts.category?.trim() || undefined;
  const domain = opts.domain?.trim() || undefined;
  const solid = opts.solid === true;
  const limit = opts.limit ?? DEFAULT_ICON_LIMIT;

  if (!Number.isInteger(limit) || limit < 1) {
    throw new UsageError(`limit must be a positive integer, got "${String(limit)}"`);
  }
  if (category && !bundle.categories.includes(category)) {
    throw new UsageError(
      `unknown icon category "${category}"`,
      closest(category, bundle.categories),
    );
  }
  if (domain && !bundle.domains.includes(domain)) {
    throw new UsageError(`unknown icon domain "${domain}"`, closest(domain, bundle.domains));
  }

  if (!query && !category && !domain && !solid) {
    const solidCount = bundle.icons.filter((i) => i.hasSolid).length;
    return {
      mode: 'summary',
      count: bundle.count,
      solidCount,
      importPath: bundle.importPath,
      categories: countByFacet(bundle.icons, bundle.categories, (i) => i.category),
      domains: countByFacet(bundle.icons, bundle.domains, (i) => i.domain),
      usage: [
        run('icons search'),
        run('icons logout copy'),
        run('icons --category status'),
        run('icons --solid --domain ai-agentic'),
      ],
    };
  }

  const filtered = bundle.icons.filter(
    (icon) =>
      (!category || icon.category === category) &&
      (!domain || icon.domain === domain) &&
      (!solid || icon.hasSolid),
  );

  let ranked: IconMatch[];
  if (query) {
    const scored = filtered
      .map((icon) => ({ icon, score: scoreIcon(indexIcon(icon), query) }))
      .filter((item) => item.score > 0)
      .toSorted((a, b) => b.score - a.score || a.icon.name.localeCompare(b.icon.name));
    ranked = scored.map(({ icon, score }) => ({
      name: icon.name,
      kebab: icon.kebab,
      category: icon.category,
      domain: icon.domain,
      tags: icon.tags,
      hasSolid: icon.hasSolid,
      score,
    }));
  } else {
    ranked = filtered
      .toSorted((a, b) => a.name.localeCompare(b.name))
      .map((icon) => ({
        name: icon.name,
        kebab: icon.kebab,
        category: icon.category,
        domain: icon.domain,
        tags: icon.tags,
        hasSolid: icon.hasSolid,
        score: 1,
      }));
  }

  const shown = ranked.slice(0, limit);
  const importNames = shown.slice(0, MAX_IMPORT_PREVIEW).map((r) => r.name);
  const importStatement =
    importNames.length > 0
      ? `import { ${importNames.join(', ')} } from '${bundle.importPath}';`
      : null;

  return {
    mode: 'search',
    query: query ?? null,
    filters: {
      category: category ?? null,
      domain: domain ?? null,
      solid,
    },
    importPath: bundle.importPath,
    importStatement,
    totalMatches: ranked.length,
    returned: shown.length,
    limit,
    hasMore: ranked.length > shown.length,
    results: shown,
  };
}

export function queryIconsFromBundle(opts: IconsQueryOptions = {}): IconsResult {
  return queryIcons(readIconsBundle(), opts);
}

export function formatIconsLines(res: IconsResult): string[] {
  if (res.mode === 'summary') {
    return [
      `${res.count} MIT icons (${res.solidCount} with Optical Solid emphasis)`,
      `import { IconName } from '${res.importPath}'`,
      '',
      `categories (${res.categories.length}):`,
      `  ${res.categories.map((c) => `${c.name} (${c.count})`).join(', ')}`,
      '',
      `domains (${res.domains.length}):`,
      `  ${res.domains.map((d) => `${d.name} (${d.count})`).join(', ')}`,
      '',
      'next:',
      ...res.usage.map((cmd) => `  ${cmd}`),
    ];
  }

  const filterLabels = [
    res.filters.category ? `category=${res.filters.category}` : null,
    res.filters.domain ? `domain=${res.filters.domain}` : null,
    res.filters.solid ? 'solid=true' : null,
  ].filter(Boolean);
  const queryLabel = res.query ? `"${res.query}" ` : '';
  const filterSuffix = filterLabels.length ? ` [${filterLabels.join(', ')}]` : '';
  const head = `icons ${queryLabel}(${res.totalMatches} ${res.totalMatches === 1 ? 'match' : 'matches'})${filterSuffix}`;

  if (res.results.length === 0) {
    return [
      head,
      `no matching icons. Try broader terms or browse categories with \`${run('icons')}\`.`,
    ];
  }

  const wName = Math.max(0, ...res.results.map((r) => r.name.length));
  const wKebab = Math.max(0, ...res.results.map((r) => r.kebab.length));
  const wTax = Math.max(0, ...res.results.map((r) => `${r.category}/${r.domain}`.length));

  const lines = [head];
  for (const r of res.results) {
    const tax = `${r.category}/${r.domain}`;
    const solidMark = r.hasSolid ? '  [solid]' : '';
    lines.push(
      `  ${r.name.padEnd(wName)}  ${r.kebab.padEnd(wKebab)}  ${tax.padEnd(wTax)}${solidMark}`,
    );
  }
  if (res.hasMore) {
    lines.push(
      '',
      `showing ${res.returned} of ${res.totalMatches} matches (pass --limit ${res.totalMatches} to see all)`,
    );
  }
  if (res.importStatement) {
    lines.push('', res.importStatement);
  }
  return lines;
}

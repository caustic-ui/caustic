// Weighted lexical routing: a need in plain words -> ranked components.
import {
  tokenizeWords,
  type Catalog,
  type CatalogComponent,
  type Scope,
} from '@caustic-ui/catalog';
import type { ScopeFilter } from './discover.ts';

export function words(text: string): string[] {
  return tokenizeWords(text);
}

const STUDIO_QUERY_RE =
  /\b(inspector|swatch|swatches|bezier|constraint|constraints|zoom|alias|gradient|studio)\b/i;
const STUDIO_TOKEN_RE =
  /\b(?:design|color|semantic)\s+tokens?\b|\btoken\s+(?:diff|alias|aliases|value|values|table)\b/i;

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const studioNameRegexesCache = new WeakMap<Catalog, RegExp[]>();

function studioNameRegexesFor(catalog: Catalog): RegExp[] {
  const cached = studioNameRegexesCache.get(catalog);
  if (cached) return cached;
  const patterns: RegExp[] = [];
  const seen = new Set<string>();
  for (const c of Object.values(catalog.components)) {
    if (c.scope !== 'studio') continue;
    for (const raw of [c.id.toLowerCase(), c.name.toLowerCase()]) {
      const pat = escapeRegExp(raw).replace(/-/g, '[-\\s]');
      if (seen.has(pat)) continue;
      seen.add(pat);
      patterns.push(new RegExp(`\\b${pat}\\b`, 'i'));
    }
  }
  studioNameRegexesCache.set(catalog, patterns);
  return patterns;
}

export function isStudioQuery(query: string, catalog?: Catalog): boolean {
  if (STUDIO_QUERY_RE.test(query) || STUDIO_TOKEN_RE.test(query)) return true;
  const withoutCommandPalette = query.replace(/\bcommand\s+palettes?\b/gi, '');
  if (/\bpalettes?\b/i.test(withoutCommandPalette)) return true;
  if (!catalog) return false;
  return studioNameRegexesFor(catalog).some((re) => re.test(query));
}

/** Tokenizes a user query into normalized lowercase English stems. */
export function queryWords(text: string): string[] {
  return words(text);
}

const set = (...texts: string[]) => new Set(texts.flatMap(words));
const idf = (df: number, n: number) => Math.log(1 + n / Math.max(df, 1));

type Fields = {
  name: Set<string>;
  strong: Set<string>;
  intent: Set<string>;
  soft: Set<string>;
  keywords: string[];
};
const fieldsOf = (c: CatalogComponent): Fields => ({
  name: set(c.id, c.name),
  strong: set(c.category, ...c.keywords),
  intent: set(c.intent),
  soft: set(...c.guidance),
  keywords: c.keywords.map((k) => words(k).join(' ')).filter((k) => k.includes(' ')),
});

export type FindOptions = { category?: string; scope?: ScopeFilter; limit: number };
export type FindResult = {
  query: string;
  results: {
    id: string;
    name: string;
    scope: Scope;
    category: string;
    score: number;
    intent: string;
  }[];
  alsoConsider: { id: string; when: string; from: string }[];
};

export function find(catalog: Catalog, query: string, opts: FindOptions): FindResult {
  const scopeFilter = opts.scope ?? 'all';
  const comps = Object.values(catalog.components).filter(
    (c) =>
      (scopeFilter === 'all' || c.scope === scopeFilter) &&
      (!opts.category || c.category === opts.category),
  );
  const preferCore = !opts.scope && !isStudioQuery(query, catalog);
  const expanded = queryWords(query);
  const q = [...new Set(expanded)];
  const qPhrase = ` ${expanded.join(' ')} `;
  const indexed = comps.map((c) => ({ c, f: fieldsOf(c) }));
  const whole = query.trim().toLowerCase();
  // A question of filler words only ("what is this") has no word to score, so it is compared with whole keywords.
  const asked = q.length ? undefined : whole.replace(/[?!.]+$/, '');

  const compRarity = q.map((word) => {
    const df = indexed.filter(
      ({ f }) => f.name.has(word) || f.strong.has(word) || f.intent.has(word) || f.soft.has(word),
    ).length;
    return { word, rarity: idf(df, comps.length) };
  });

  const scored = indexed.map(({ c, f }) => {
    let score = 0;
    for (const { word, rarity } of compRarity) {
      const weight = f.name.has(word)
        ? 5
        : f.strong.has(word)
          ? 3
          : f.intent.has(word)
            ? 2
            : f.soft.has(word)
              ? 1
              : 0;
      score += weight * rarity;
    }
    for (const k of f.keywords) if (qPhrase.includes(` ${k} `)) score += 3;
    if (asked && c.keywords.includes(asked)) score += 3;
    if (whole === c.id || whole === c.name.toLowerCase()) score += 10;
    if (opts.category && score > 0 && c.category === opts.category) score += 5;
    if (score > 0 && preferCore && c.scope === 'core') score += 1.5;
    return { c, score: Math.round(score * 10) / 10 };
  });

  const ranked = scored
    .filter((s) => s.score > 0)
    .toSorted((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id))
    .slice(0, opts.limit);
  const shown = new Set(ranked.map((r) => r.c.id));
  const alsoConsider: FindResult['alsoConsider'] = [];
  for (const { c } of ranked.slice(0, 3)) {
    for (const k of c.consider) {
      if (shown.has(k.id) || alsoConsider.some((a) => a.id === k.id)) continue;
      alsoConsider.push({ id: k.id, when: k.when, from: c.id });
    }
  }
  return {
    query,
    results: ranked.map(({ c, score }) => ({
      id: c.id,
      name: c.name,
      scope: c.scope,
      category: c.category,
      score,
      intent: c.intent,
    })),
    alsoConsider: alsoConsider.slice(0, 5),
  };
}

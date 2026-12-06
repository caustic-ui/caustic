// Weighted lexical routing: a need in plain words -> ranked components.
import type { Catalog, CatalogComponent, Scope } from '@caustic-ui/catalog';
import type { ScopeFilter } from './discover.ts';

const STOP = new Set([
  'a',
  'an',
  'the',
  'to',
  'of',
  'for',
  'and',
  'or',
  'in',
  'on',
  'at',
  'with',
  'that',
  'this',
  'is',
  'are',
  'be',
  'it',
  'its',
  'i',
  'me',
  'my',
  'we',
  'you',
  'your',
  'need',
  'want',
  'some',
  'something',
  'thing',
  'like',
  'use',
  'using',
  'can',
  'should',
  'after',
  'before',
  'which',
  'where',
  'when',
  'what',
  'how',
  'from',
  'into',
  'by',
  'as',
  'so',
  'let',
  'lets',
  'user',
  'users',
  'component',
  'show',
  'display',
  'make',
  'get',
  'add',
]);

export function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 6 && /(al|ion)$/.test(w)) w = w.replace(/(al|ion)$/, '');
  return w.length > 4 && w.endsWith('e') ? w.slice(0, -1) : w;
}

export function words(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .map(stem);
}

const STUDIO_QUERY_RE =
  /\b(inspector|swatch|swatches|bezier|constraint|constraints|zoom|token|alias|palette|gradient|studio)\b/i;

const studioNamesCache = new WeakMap<Catalog, string[]>();

function studioNamesFor(catalog: Catalog): string[] {
  const cached = studioNamesCache.get(catalog);
  if (cached) return cached;
  const names: string[] = [];
  for (const c of Object.values(catalog.components)) {
    if (c.scope !== 'studio') continue;
    names.push(c.id.toLowerCase(), c.name.toLowerCase());
  }
  studioNamesCache.set(catalog, names);
  return names;
}

export function isStudioQuery(query: string, catalog?: Catalog): boolean {
  if (STUDIO_QUERY_RE.test(query)) return true;
  if (!catalog) return false;
  const lower = query.toLowerCase();
  return studioNamesFor(catalog).some((name) => lower.includes(name));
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
    const whole = query.trim().toLowerCase();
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

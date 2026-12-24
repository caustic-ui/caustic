// Generated from @caustic-ui/ir — do not edit by hand.
// Word routing over the archetypes, shared by @caustic-ui/catalog and @caustic-ui/cli.
import { slotsOf } from '../grammar/units/rules.ts';
import type { UnitArchetype } from '../grammar/units/types.ts';

export const ROUTING_STOP_WORDS: ReadonlySet<string> = new Set([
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

export function stemWord(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 6 && /(al|ion)$/.test(w)) w = w.replace(/(al|ion)$/, '');
  return w.length > 4 && w.endsWith('e') ? w.slice(0, -1) : w;
}

export function tokenizeWords(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 0 && !ROUTING_STOP_WORDS.has(w))
    .map(stemWord);
}

const wordSet = (...texts: string[]): Set<string> => new Set(texts.flatMap(tokenizeWords));

export interface ScoredArchetypeEntry {
  readonly archetype: UnitArchetype;
  readonly score: number;
}

/** Scores every archetype for a request in plain words: rare words count more, and a name counts more than a sentence. */
export function scoreArchetypes(
  archetypes: readonly UnitArchetype[],
  query: string,
): ScoredArchetypeEntry[] {
  if (archetypes.length === 0) return [];
  const q = [...new Set(tokenizeWords(query))];
  const fields = archetypes.map((a) => {
    const slots = slotsOf(a.layout).map(({ slot }) => slot);
    return {
      a,
      head: wordSet(a.id, a.name),
      strong: wordSet(
        ...a.keywords,
        a.family,
        ...(a.secondaryFamilies ?? []),
        ...(a.unit === 'frame' ? [a.scrollModel] : []),
      ),
      body: wordSet(a.bestFor, a.summary, ...slots.map((s) => s.role)),
    };
  });
  const idf = new Map(
    q.map((w) => {
      const df = fields.filter((f) => f.head.has(w) || f.strong.has(w) || f.body.has(w)).length;
      return [w, Math.log(1 + archetypes.length / Math.max(df, 1))];
    }),
  );
  return fields
    .map((f): ScoredArchetypeEntry => {
      const total = q.reduce(
        (s, w) =>
          s +
          (f.head.has(w) ? 4 : f.strong.has(w) ? 3 : f.body.has(w) ? 1.5 : 0) * (idf.get(w) ?? 0),
        0,
      );
      return { archetype: f.a, score: Math.round(total * 10) / 10 };
    })
    .toSorted((a, b) => b.score - a.score || a.archetype.id.localeCompare(b.archetype.id));
}

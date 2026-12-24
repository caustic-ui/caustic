// Decides whether the archetypes picked for a request answer it, so that `plan` can say that nothing does.
// Reads only the text every archetype has (id, name, summary, bestFor, keywords), never its zones or topology.
import { tokenizeWords, type CatalogArchetype } from '@caustic-ui/catalog';

type ArchetypeText = Pick<CatalogArchetype, 'id' | 'name' | 'summary' | 'bestFor' | 'keywords'>;

/**
 * The share of the request, rare words counting more, that the picked archetypes have to mention together: one of three
 * equally rare words (0.33) is not enough, one of two (0.5) is.
 */
const MIN_COVERAGE = 0.4;
/**
 * Scores grow with the size of the library, so both limits are in units of ln(1 + archetypes): the rarity of a word that
 * one archetype has. A keyword only one archetype has scores 3 units.
 * Below MIN_SCORE the request has only words most archetypes share ("page", "section").
 */
const MIN_SCORE = 1;
/** Three such keywords. A long request that finds this much is answered even when most of its words are filler. */
const STRONG_SCORE = 9;

export type RequestWords = {
  /** The words of the request as written, without filler words and repeats. */
  readonly all: readonly string[];
  /** The words an archetype mentions in its text. */
  mentionedBy: (id: string) => string[];
  /** The words an archetype mentions in what it says it is (name, summary, bestFor), leaving out its keywords. */
  describedBy: (id: string) => string[];
  /** Whether archetypes that were picked for the request, the best of them with `score`, answer it. */
  answeredBy: (ids: readonly string[], score: number) => boolean;
};

const stemsOf = (...texts: string[]): Set<string> => new Set(texts.flatMap(tokenizeWords));

export function requestWords(archetypes: readonly ArchetypeText[], request: string): RequestWords {
  const written = new Map<string, string>();
  for (const word of request.toLowerCase().split(/[^a-z0-9]+/))
    for (const stem of tokenizeWords(word)) if (!written.has(stem)) written.set(stem, word);

  const text = new Map(
    archetypes.map((a) => {
      const described = stemsOf(a.id, a.name, a.summary, a.bestFor);
      return [a.id, { described, all: new Set([...described, ...stemsOf(...a.keywords)]) }];
    }),
  );
  const rarity = (stem: string) => {
    const having = [...text.values()].filter((t) => t.all.has(stem)).length;
    return Math.log(1 + archetypes.length / Math.max(having, 1));
  };
  const weight = (stems: readonly string[]) => stems.reduce((sum, s) => sum + rarity(s), 0);
  const stems = [...written.keys()];
  const words = (has: (stem: string) => boolean) =>
    [...written].flatMap(([stem, word]) => (has(stem) ? [word] : []));

  return {
    all: [...written.values()],
    mentionedBy: (id) => words((s) => text.get(id)?.all.has(s) ?? false),
    describedBy: (id) => words((s) => text.get(id)?.described.has(s) ?? false),
    answeredBy: (ids, score) => {
      if (!ids.length || !stems.length) return false;
      const units = score / Math.log(1 + archetypes.length);
      if (units < MIN_SCORE) return false;
      const mentioned = stems.filter((s) => ids.some((id) => text.get(id)?.all.has(s)));
      return units >= STRONG_SCORE || weight(mentioned) >= MIN_COVERAGE * weight(stems);
    },
  };
}

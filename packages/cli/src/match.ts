// Decides whether the archetypes picked for a request answer it, so that `plan` can say that nothing does.
// Reads the same text as the scores: id, name, summary, bestFor, keywords and what each slot is for.
import { slotsOf, tokenizeWords, type UnitArchetype } from '@caustic-ui/catalog';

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
  /** The words an archetype mentions in what it says it is (name, summary, bestFor), leaving out its keywords and slots. */
  describedBy: (id: string) => string[];
  /** The words that name an archetype: its id, its name and its keywords, without the ones that only name a layout. */
  namedBy: (id: string) => string[];
  /** Whether archetypes that were picked for the request, the best of them with `score`, answer it. */
  answeredBy: (ids: readonly string[], score: number) => boolean;
};

/** Words for how things are laid out. Many archetypes have them in their name, and they ask for none of them. */
const LAYOUT_WORDS =
  /^(app|page|screen|section|site|window|view|list|grid|index|flow|row|card|item|one)s?$/;

const stemsOf = (...texts: string[]): Set<string> => new Set(texts.flatMap(tokenizeWords));

/** The stems of a request in its order, each with the word as first written. Filler words are left out. */
export function writtenStems(request: string): Map<string, string> {
  const written = new Map<string, string>();
  for (const word of request.toLowerCase().split(/[^a-z0-9]+/))
    for (const stem of tokenizeWords(word)) if (!written.has(stem)) written.set(stem, word);
  return written;
}

export function requestWords(archetypes: readonly UnitArchetype[], request: string): RequestWords {
  const written = writtenStems(request);

  const text = new Map(
    archetypes.map((a) => {
      const described = stemsOf(a.id, a.name, a.summary, a.bestFor);
      const roles = slotsOf(a.layout).map(({ slot }) => slot.role);
      return [
        a.id,
        {
          described,
          named: stemsOf(a.id, a.name, ...a.keywords),
          all: new Set([...described, ...stemsOf(...a.keywords, ...roles)]),
        },
      ];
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
    namedBy: (id) =>
      words((s) => text.get(id)?.named.has(s) ?? false).filter((w) => !LAYOUT_WORDS.test(w)),
    answeredBy: (ids, score) => {
      if (!ids.length || !stems.length) return false;
      const units = score / Math.log(1 + archetypes.length);
      if (units < MIN_SCORE) return false;
      const mentioned = stems.filter((s) => ids.some((id) => text.get(id)?.all.has(s)));
      return units >= STRONG_SCORE || weight(mentioned) >= MIN_COVERAGE * weight(stems);
    },
  };
}

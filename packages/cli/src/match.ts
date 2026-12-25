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

/** One part of a page a request asks for, as written, without the article. */
export interface AskedPart {
  text: string;
  stems: string[];
}

export interface AskedPage {
  /** What kind of page it is: "pricing" of "a pricing page". */
  kind?: AskedPart;
  /** What the request lists as standing on it. */
  parts: AskedPart[];
  /** The stems that only say more about a listed part: "sign up" of "a button to sign up". */
  aside: ReadonlySet<string>;
}

const PAGE = /\b(?:(\w+)[ -])?(?:pages?|homepage|site|website|app|shell|screen|workspace)\b/i;
/**
 * Where a request starts to list what is on the page: "a landing page for a bakery with ...", "a page: ...", or a sentence of
 * its own, "Show ...".
 */
const LIST_START =
  /\b(with|including|includes|contains|showing|shows|lists|has|having)\b|(?<=[.;\n]\s{0,3})show\b|:/i;
const LIST_BREAK = /[,;.\n]|\b(?:and|then|plus|followed by)\b/i;
const LEAD_IN =
  /^(?:(?:shows?|lists?|has|with|(?:ends?|starts?|opens?|begins?|closes?) with)\s+)?(?:(?:an?|the|our|its|their|some)\s+)?/i;
/** A part is a thing: "what it does" is none, and what follows "of" or "to" says more about the thing. */
const CLAUSE = /^(?:what|who|how|when|where|why|if|that|it|they|people)\b/i;
const REST_OF_PART =
  /\s(?:of|to|for|from|with|in|on|at|by|about|behind|below|above|under|per|up|that|which|who|where)\s.*$/i;

/** What a colon may follow to list parts: the page, or a word for its parts. After any other thing it lists what that thing holds. */
const HOLDS_PARTS = new RegExp(`${PAGE.source}|\\b(?:sections?|parts?|blocks?)\\b`, 'i');
const BEFORE_COLON = new RegExp(`${LIST_BREAK.source}|${LIST_START.source}`, 'i');

/**
 * Takes out what only describes a thing the request names: "the price: Free ($0), Team ($24)" asks for prices, and neither
 * for a section called Free nor for one called Team.
 */
function withoutDetails(request: string): { text: string; details: string } {
  const details: string[] = [];
  const drop = (found: string): string => {
    details.push(found);
    return ' ';
  };
  const text = request
    .replace(/\([^()]*\)/g, drop)
    .replace(/:[^:.;\n]*/g, (found, at: number, all: string) => {
      const thing = all.slice(0, at).split(BEFORE_COLON).at(-1) ?? '';
      return HOLDS_PARTS.test(thing) ? found : drop(found);
    });
  return { text, details: details.join(' ') };
}

const partOf = (text: string): AskedPart => ({ text, stems: tokenizeWords(text) });

/**
 * What a request says about the page it asks for. Only a page has parts of its own: "a plan with its price" lists facts of the
 * plan. What the page is for asks for no part: a landing page for a pricing tool has no plans on it.
 */
export function askedPage(asked: string): AskedPage {
  const { text: request, details } = withoutDetails(asked);
  const start = LIST_START.exec(request);
  const subject = start ? request.slice(0, start.index) : request;
  const page = PAGE.exec(subject);
  if (!page) return { parts: [], aside: new Set() };
  const kind = partOf(page[1] ?? '');
  const listed = start ? request.slice(start.index + start[0].length).split(LIST_BREAK) : [];
  const parts = listed
    .map((text) =>
      text
        .replace(/^[^:]*:/, '')
        .trim()
        .replace(LEAD_IN, ''),
    )
    .filter((text) => !CLAUSE.test(text))
    .map((text) => partOf(text.replace(REST_OF_PART, '')))
    .filter((p) => p.stems.length > 0);
  const said = new Set([...tokenizeWords(subject), ...parts.flatMap((p) => p.stems)]);
  return {
    ...(kind.stems.length ? { kind } : {}),
    parts,
    aside: new Set([...listed, details].flatMap(tokenizeWords).filter((w) => !said.has(w))),
  };
}

/**
 * Whether an archetype is called what the part is called: a word of its id or name, or a whole keyword. Half a keyword names
 * something else: "code review" is not what a page with reviews asks for.
 */
export function namesPart(a: UnitArchetype, { stems }: Pick<AskedPart, 'stems'>): boolean {
  const words = [...a.id.split('-'), ...a.name.split(/[ -]/), ...a.keywords];
  return words
    .filter((w) => !LAYOUT_WORDS.test(w.toLowerCase()))
    .map(tokenizeWords)
    .some((own) => own.length > 0 && own.every((w) => stems.includes(w)));
}

/** Whether any text of an archetype mentions a part. */
export const mentionsPart = (a: UnitArchetype, { text }: AskedPart): boolean =>
  requestWords([a], text).mentionedBy(a.id).length > 0;

const NUMBERS = 'two three four five six seven eight nine ten eleven twelve'.split(' ');
const COUNTED_WORDS = 3;

/** How many of a thing a request asks for: "five pricing plans" is 5 with the stems of "pricing" and "plans". */
export interface AskedCount {
  n: number;
  stems: string[];
}

export function askedCounts(request: string): AskedCount[] {
  const written = request
    .toLowerCase()
    .replace(/([a-z])-(?=[a-z])/g, '$1 ')
    .split(/\s+/);
  return written.flatMap((word, i): AskedCount[] => {
    const n = /^\d{1,2}$/.test(word) ? Number(word) : NUMBERS.indexOf(word) + 2;
    if (n < 2) return [];
    const stems: string[] = [];
    // The thing ends at the first filler word or comma: "five plans with one for companies".
    for (const next of written.slice(i + 1, i + 1 + COUNTED_WORDS)) {
      const own = tokenizeWords(next);
      stems.push(...own);
      if (!own.length || /[^a-z0-9]$/.test(next)) break;
    }
    return stems.length ? [{ n, stems }] : [];
  });
}

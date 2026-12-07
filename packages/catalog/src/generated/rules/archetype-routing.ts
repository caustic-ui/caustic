// Generated from @caustic-ui/ir — do not edit by hand.
// Shared canonical routing, structural signature, and SL2 rhythm validation functions
// used across @caustic-ui/catalog, @caustic-ui/cli, and downstream caustic-lab consumers.
import { CANONICAL_GAP_TOKENS } from '../foundation/token-scales.generated.ts';
import type { CompositionArchetypeGrammar } from '../grammar/archetypes/_schema.ts';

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

export type ArchetypeRoutingInput = Pick<
  CompositionArchetypeGrammar,
  | 'id'
  | 'name'
  | 'tier'
  | 'alsoFitsTiers'
  | 'family'
  | 'secondaryFamilies'
  | 'flowAxis'
  | 'surfaceMode'
  | 'density'
  | 'pageWidth'
  | 'measure'
  | 'scrollModel'
  | 'rhythm'
  | 'typographyPairings'
  | 'topology'
  | 'zones'
  | 'bestFor'
  | 'summary'
  | 'spatialSignature'
  | 'keywords'
  | 'mixes'
  | 'avoid'
>;

export interface ScoredArchetypeEntry<T extends ArchetypeRoutingInput = ArchetypeRoutingInput> {
  readonly archetype: T;
  readonly score: number;
}

/** Deterministic IDF-weighted lexical router over vendorless Zone Blueprints. */
export function scoreArchetypes<T extends ArchetypeRoutingInput>(
  archetypes: readonly T[],
  query: string,
): ScoredArchetypeEntry<T>[] {
  if (archetypes.length === 0) return [];
  const q = [...new Set(tokenizeWords(query))];
  const fields = archetypes.map((a) => ({
    a,
    head: wordSet(a.id, a.name),
    strong: wordSet(
      ...a.keywords,
      a.tier,
      ...(a.alsoFitsTiers ?? []),
      a.family,
      ...(a.secondaryFamilies ?? []),
      ...(a.flowAxis ? [a.flowAxis] : []),
      a.topology.kind,
      a.scrollModel,
      ...a.zones.map((z) => z.slot),
    ),
    body: wordSet(a.bestFor, a.summary, ...a.zones.map((z) => z.role)),
  }));
  const idf = new Map(
    q.map((w) => {
      const df = fields.filter((f) => f.head.has(w) || f.strong.has(w) || f.body.has(w)).length;
      return [w, Math.log(1 + archetypes.length / Math.max(df, 1))];
    }),
  );
  return fields
    .map((f): ScoredArchetypeEntry<T> => {
      const score =
        Math.round(
          q.reduce(
            (s, w) =>
              s +
              (f.head.has(w) ? 4 : f.strong.has(w) ? 3 : f.body.has(w) ? 1.5 : 0) *
                (idf.get(w) ?? 0),
            0,
          ) * 10,
        ) / 10;
      return { archetype: f.a, score };
    })
    .toSorted((a, b) => b.score - a.score || a.archetype.id.localeCompare(b.archetype.id));
}

export type CanonicalSignatureInput = Pick<
  CompositionArchetypeGrammar,
  'tier' | 'family' | 'topology' | 'surfaceMode' | 'scrollModel' | 'zones'
>;

/** Normalized structural signature used for duplicate detection and cross-catalog hygiene. */
export function canonicalSignature(arch: CanonicalSignatureInput): string {
  const zoneKey = arch.zones
    .map((z) => z.slot)
    .toSorted()
    .join(',');
  return [
    arch.tier,
    arch.family,
    arch.topology.kind,
    arch.surfaceMode,
    arch.scrollModel,
    zoneKey,
  ].join('|');
}

const canonicalGapSet: ReadonlySet<string> = new Set(CANONICAL_GAP_TOKENS);

function rhythmGapPx(token: string): number {
  const num = Number(token.replace(/^gap-/, ''));
  return Number.isFinite(num) ? num : -1;
}

export type Sl2RhythmInput = Pick<CompositionArchetypeGrammar, 'id' | 'surfaceMode' | 'rhythm'>;

/** Validate SL2 spacing hierarchy (sectionGap >= blockGap >= lockupGap for non-M3) and canonical gap tokens. */
export function validateSl2Rhythm(arch: Sl2RhythmInput): string[] {
  const errors: string[] = [];
  if (!canonicalGapSet.has(arch.rhythm.sectionGap)) {
    errors.push(
      `archetype ${arch.id}: sectionGap (${arch.rhythm.sectionGap}) is not in CANONICAL_GAP_TOKENS`,
    );
  }
  if (!canonicalGapSet.has(arch.rhythm.blockGap)) {
    errors.push(
      `archetype ${arch.id}: blockGap (${arch.rhythm.blockGap}) is not in CANONICAL_GAP_TOKENS`,
    );
  }
  if (!canonicalGapSet.has(arch.rhythm.lockupGap)) {
    errors.push(
      `archetype ${arch.id}: lockupGap (${arch.rhythm.lockupGap}) is not in CANONICAL_GAP_TOKENS`,
    );
  }

  const secPx = rhythmGapPx(arch.rhythm.sectionGap);
  const blkPx = rhythmGapPx(arch.rhythm.blockGap);
  const lckPx = rhythmGapPx(arch.rhythm.lockupGap);
  if (secPx >= 0 && blkPx >= 0 && secPx < blkPx) {
    errors.push(
      `archetype ${arch.id}: SL2 hierarchy violated: sectionGap (${arch.rhythm.sectionGap}) must be >= blockGap (${arch.rhythm.blockGap})`,
    );
  }
  if (arch.surfaceMode !== 'M3' && blkPx >= 0 && lckPx >= 0 && blkPx < lckPx) {
    errors.push(
      `archetype ${arch.id}: SL2 hierarchy violated: blockGap (${arch.rhythm.blockGap}) must be >= lockupGap (${arch.rhythm.lockupGap})`,
    );
  }
  return errors;
}

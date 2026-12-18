// Generated from @caustic-ui/ir — do not edit by hand.
// Shared canonical routing, structural signature, and SL2 rhythm validation functions
// used across @caustic-ui/catalog, @caustic-ui/cli, and downstream catalog consumers.
import { SPACE_DENSITIES, SPACE_ROLE_SCALE } from '../foundation/token-scales.generated.ts';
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

export type Sl2RhythmInput = Pick<CompositionArchetypeGrammar, 'id' | 'surfaceMode' | 'rhythm'>;

/**
 * Validate the SL2 spacing hierarchy (sectionGap >= blockGap >= lockupGap, the last pair skipped for M3 trays) in every
 * density, reading the role sizes from the token scale so a theme density can never invert an archetype.
 */
export function validateSl2Rhythm(arch: Sl2RhythmInput): string[] {
  const errors: string[] = [];
  const { sectionGap, blockGap, lockupGap } = arch.rhythm;
  for (const density of SPACE_DENSITIES) {
    const px = (role: typeof sectionGap) => (role === 'none' ? 0 : SPACE_ROLE_SCALE[role][density]);
    if (px(sectionGap) < px(blockGap)) {
      errors.push(
        `archetype ${arch.id}: SL2 hierarchy violated (${density}): sectionGap (${sectionGap}) must be >= blockGap (${blockGap})`,
      );
    }
    if (arch.surfaceMode !== 'M3' && px(blockGap) < px(lockupGap)) {
      errors.push(
        `archetype ${arch.id}: SL2 hierarchy violated (${density}): blockGap (${blockGap}) must be >= lockupGap (${lockupGap})`,
      );
    }
  }
  return errors;
}

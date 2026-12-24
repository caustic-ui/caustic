// Generated from @caustic-ui/ir — do not edit by hand.
// Shared canonical routing, structural signature, and SL2 rhythm validation functions
// used across @caustic-ui/catalog, @caustic-ui/cli, and downstream catalog consumers.
import { SPACE_DENSITIES, SPACE_ROLE_SCALE } from '../foundation/token-scales.generated.ts';
import type {
  ArchetypeZone,
  CompositionArchetypeGrammar,
  ZoneRung,
} from '../grammar/archetypes/_schema.ts';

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

export type ArchetypeSpaceInput = Pick<
  CompositionArchetypeGrammar,
  'id' | 'surfaceMode' | 'rhythm' | 'topology' | 'mixes' | 'zones'
>;

/** Topology kinds whose tracks sit side by side, in a grid, or stacked in one column. */
const SIDE_BY_SIDE_TOPOLOGIES: ReadonlySet<string> = new Set([
  'horizontal-columns',
  'dual-even',
  'dual-weighted',
  'sticky-sidebar',
  'tri-pane',
]);
const GRID_TOPOLOGIES: ReadonlySet<string> = new Set([
  'uniform-grid',
  'masonry',
  'horizontal-strip',
]);

/** Insets of a box or a region of a page. The inset of a control or a mark (`chip`, `tooltip`, `option`) fits no region. */
const REGION_INSETS = ['none', 'card', 'card-sm', 'dialog', 'panel', 'section', 'page'];

/** The insets a zone may take: `tray` hugs what an edge encloses, `bar` and `cell` belong to a ruled band. */
function zoneInsets(border: ArchetypeZone['border']): readonly string[] {
  if (border === 'concentric-tray') return ['tray'];
  if (border === 'hairline') return [...REGION_INSETS, 'tray'];
  if (border === 'divider-top' || border === 'divider-bottom')
    return [...REGION_INSETS, 'bar', 'cell'];
  return REGION_INSETS;
}

/**
 * SL3 for archetypes (G-6): every spacing field names a relationship, and the role follows from the relationship, never from
 * an equal pixel value. Returns the role each field may take; `none` is listed where a pane hairline replaces space.
 */
export function archetypeSpaceRoleRules(arch: ArchetypeSpaceInput): {
  readonly field: string;
  readonly role: string;
  readonly allowed: readonly string[];
}[] {
  const { rhythm, topology } = arch;
  const topologyRoles = SIDE_BY_SIDE_TOPOLOGIES.has(topology.kind)
    ? ['columns', 'none']
    : GRID_TOPOLOGIES.has(topology.kind)
      ? ['cards']
      : topology.kind === 'bento-grid'
        ? ['bento-tiles']
        : topology.kind === 'header-canvas-footer' || topology.kind === 'centered-focus'
          ? ['blocks', 'cards']
          : ['sections', 'divider', 'cards', 'turns'];
  const rules = [
    {
      field: 'rhythm.sectionGap',
      role: rhythm.sectionGap,
      allowed: ['sections', 'divider', 'turns'],
    },
    {
      field: 'rhythm.blockGap',
      role: rhythm.blockGap,
      allowed: arch.surfaceMode === 'M3' ? ['bento-tiles'] : ['blocks'],
    },
    {
      field: 'rhythm.lockupGap',
      role: rhythm.lockupGap,
      allowed: ['none', 'title-desc', 'display-desc', 'display-desc-sm', 'turn-items'],
    },
    { field: 'topology.gap', role: topology.gap, allowed: topologyRoles },
    { field: 'rhythm.containerPad', role: rhythm.containerPad, allowed: REGION_INSETS },
    ...arch.zones.map((zone, i) => ({
      field: `zones[${i}].pad`,
      role: zone.pad,
      allowed: zoneInsets(zone.border),
    })),
  ];
  for (const [i, mix] of arch.mixes.entries()) {
    if (mix.gap === undefined) continue;
    const allowed =
      mix.boundary === 'pane-hairline'
        ? ['none']
        : mix.boundary === 'symmetric-hairline'
          ? ['divider']
          : mix.relation === 'stack-band'
            ? ['page-sections']
            : mix.relation === 'companion-pane'
              ? ['columns']
              : ['sections', 'bento-tiles'];
    rules.push({ field: `mixes[${i}].gap`, role: mix.gap, allowed });
  }
  return rules;
}

/** Fields whose role does not match their relationship (archetypeSpaceRoleRules). */
export function validateArchetypeSpaceRoles(arch: ArchetypeSpaceInput): string[] {
  return archetypeSpaceRoleRules(arch)
    .filter((r) => !r.allowed.includes(r.role))
    .map(
      (r) =>
        `archetype ${arch.id}: ${r.field} is ${r.role}, but its relationship takes ${r.allowed.join(' or ')} (SL3: choose the role by relationship)`,
    );
}

/** The rung of a zone: the one it states, else ghost on the page background and soft on any other surface. */
export function zoneRung(zone: Pick<ArchetypeZone, 'rung' | 'surface'>): ZoneRung {
  return zone.rung ?? (zone.surface === 'bg-bg' ? 'ghost' : 'soft');
}

/**
 * EL1 and EL2 for archetypes: a zone on the page background is ghost, and a soft zone draws no hairline around its fill
 * (the concentric tray of surface mode M3 keeps the one BL2 gives it). Core archetypes state the rung of every zone. A
 * pack zone without one takes the default of zoneRung and is not checked, so a pack written before the field still loads.
 */
export function validateArchetypeRungs(
  arch: Pick<CompositionArchetypeGrammar, 'id' | 'zones'>,
  { required }: { required: boolean },
): string[] {
  return arch.zones.flatMap((zone) => {
    const at = `archetype ${arch.id}: zone "${zone.slot}"`;
    if (zone.rung === undefined)
      return required
        ? [`${at} has no rung; write rung: '${zoneRung(zone)}' or the rung of its role (EL2)`]
        : [];
    if (zone.rung === 'soft' && zone.surface === 'bg-bg')
      return [
        `${at} is soft on bg-bg, which has no fill of its own; write rung: 'ghost' or pick a surface (EL1)`,
      ];
    if (zone.rung === 'soft' && zone.border === 'hairline')
      return [`${at} has a fill and a hairline; drop the border, the fill is the boundary (EL1)`];
    return [];
  });
}

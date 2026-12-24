// Generated from @caustic-ui/ir — do not edit by hand.
// Vendorless Level 2 Zone Blueprint schema for Design Grammar v2. Spacing is named by space role (gap-sections, p-card),
// never by pixel step, so a theme can resize every archetype without editing it. Each field names a relationship, and the
// role follows from it (validateArchetypeSpaceRoles in rules/archetype-routing.ts), never from an equal pixel value.
import { z } from 'zod';
import {
  MEASURE_TOKENS,
  PAGE_WIDTH_TOKENS,
  RADIUS_TOKENS,
  type MeasureToken,
  type PageWidthToken,
  type RadiusTokenId,
} from '../../foundation/token-scales.generated.ts';
import {
  GapRoleRef,
  InsetRoleRef,
  Invariant,
  type InvariantGrammar,
  type SpaceRoleOrNone,
} from '../grammar-values.ts';

export type ArchetypeId = string;
export type TypographyPairingCode = string;

export const ARCHETYPE_TIERS = ['app-frame', 'solo-screen', 'section', 'panel'] as const;
export type ArchetypeTier = (typeof ARCHETYPE_TIERS)[number];

export const ARCHETYPE_FAMILIES = [
  'navigation-frame',
  'messaging',
  'authoring',
  'collection',
  'pipeline',
  'record-detail',
  'review-triage',
  'ledger',
  'analytics',
  'configuration',
  'reading-viewer',
  'narrative',
  'showcase',
  'comparison',
  'proof',
  'conversion',
  'entry',
  'state',
] as const;
export type ArchetypeFamily = (typeof ARCHETYPE_FAMILIES)[number];

export const TOPOLOGY_KINDS = [
  'vertical-stack',
  'horizontal-columns',
  'dual-even',
  'dual-weighted',
  'sticky-sidebar',
  'tri-pane',
  'header-canvas-footer',
  'gutter-track',
  'uniform-grid',
  'bento-grid',
  'masonry',
  'horizontal-strip',
  'centered-focus',
] as const;
export type TopologyKind = (typeof TOPOLOGY_KINDS)[number];

export const FLOW_AXES = ['vertical', 'horizontal', 'both', 'fixed'] as const;
export type ArchetypeFlowAxis = (typeof FLOW_AXES)[number];

export const SURFACE_MODES = ['M1', 'M2', 'M3', 'M1/M2', 'M2/M3'] as const;
export type SurfaceMode = (typeof SURFACE_MODES)[number];

export const ARCHETYPE_DENSITIES = ['default', 'spacious', 'compact'] as const;
export type ArchetypeDensity = (typeof ARCHETYPE_DENSITIES)[number];

export const ARCHETYPE_DIVIDER_RULES = [
  'gap-divider + border-t border-border-subtle pt-divider',
  'none',
] as const;
export type ArchetypeDividerRule = (typeof ARCHETYPE_DIVIDER_RULES)[number];

export const SCROLL_MODELS = [
  'document',
  'independent-panes',
  'sticky-companion',
  'viewport-stage',
] as const;
export type ScrollModel = (typeof SCROLL_MODELS)[number];

export const ZONE_SURFACES = ['bg-bg', 'bg-bg-sunken', 'bg-surface', 'bg-surface-raised'] as const;
export type ZoneSurface = (typeof ZONE_SURFACES)[number];

export const ZONE_EMPHASES = ['focal', 'primary', 'supporting', 'chrome'] as const;
export type ZoneEmphasis = (typeof ZONE_EMPHASES)[number];

/** A zone rests on ghost (no fill of its own) or soft (a quiet fill). solid belongs to an action, never to a region. */
export const ZONE_RUNGS = ['ghost', 'soft'] as const;
export type ZoneRung = (typeof ZONE_RUNGS)[number];

export const ZONE_BORDERS = [
  'none',
  'hairline',
  'divider-top',
  'divider-bottom',
  'concentric-tray',
] as const;
export type ZoneBorder = (typeof ZONE_BORDERS)[number];

export const ZONE_ALIGNS = ['items-start', 'items-center', 'items-stretch'] as const;
export type ZoneAlign = (typeof ZONE_ALIGNS)[number];

export const MIX_RELATIONS = ['stack-band', 'contains', 'nest-inside', 'companion-pane'] as const;
export type MixRelation = (typeof MIX_RELATIONS)[number];

export const MIX_BOUNDARIES = [
  'space-only',
  'surface-shift',
  'symmetric-hairline',
  'pane-hairline',
] as const;
export type MixBoundary = (typeof MIX_BOUNDARIES)[number];

export interface ArchetypeRhythm {
  /** Between sections stacked in one column: sections, divider when every section is ruled, turns in a conversation. */
  sectionGap: SpaceRoleOrNone;
  /** Between content blocks inside a section or a surface body: blocks, bento-tiles in an M3 tray. */
  blockGap: SpaceRoleOrNone;
  /** Inside a title lockup (title-desc), or between the lines of one conversation turn (turn-items). */
  lockupGap: SpaceRoleOrNone;
  /** Inset of the archetype's containers. */
  containerPad: SpaceRoleOrNone;
  /** How a horizontal rule between sections is drawn: the divider role above and below it. */
  dividerRule: ArchetypeDividerRule;
}

export interface ArchetypeTopology {
  kind: TopologyKind;
  tracks: string;
  /** Between the tracks: columns side by side, cards or bento-tiles in a grid, sections or divider stacked. */
  gap: SpaceRoleOrNone;
  align: ZoneAlign;
  collapseBelow?: InvariantGrammar | undefined;
  stickyOffset?: string | undefined;
}

export interface ArchetypeZoneAccepts {
  tiers?: ArchetypeTier[] | undefined;
  families?: ArchetypeFamily[] | undefined;
}

export interface ArchetypeZone {
  slot: string;
  surface: ZoneSurface;
  emphasis: ZoneEmphasis;
  /** The rung of the emphasis ladder (EL1) the region takes. Unset, it follows from the surface (zoneRung). */
  rung?: ZoneRung | undefined;
  pad: SpaceRoleOrNone;
  measure?: MeasureToken | undefined;
  radius?: RadiusTokenId | undefined;
  typography?: TypographyPairingCode | undefined;
  border?: ZoneBorder | undefined;
  span?: string | undefined;
  accepts?: ArchetypeZoneAccepts | undefined;
  role: string;
}

export interface ArchetypeMixRule {
  with?: ArchetypeId | undefined;
  withFamily?: ArchetypeFamily | undefined;
  slot?: string | undefined;
  relation: MixRelation;
  boundary: MixBoundary;
  /** divider across a rule, page-sections between page bands, columns side by side, sections when nested. */
  gap?: SpaceRoleOrNone | undefined;
  note: string;
}

export interface CompositionArchetypeGrammar {
  id: ArchetypeId;
  name: string;
  tier: ArchetypeTier;
  alsoFitsTiers?: ArchetypeTier[] | undefined;
  family: ArchetypeFamily;
  secondaryFamilies?: ArchetypeFamily[] | undefined;
  flowAxis?: ArchetypeFlowAxis | undefined;
  surfaceMode: SurfaceMode;
  density: ArchetypeDensity;
  pageWidth: PageWidthToken;
  measure: MeasureToken;
  scrollModel: ScrollModel;
  rhythm: ArchetypeRhythm;
  typographyPairings: TypographyPairingCode[];
  topology: ArchetypeTopology;
  zones: ArchetypeZone[];
  summary: string;
  spatialSignature: string;
  bestFor: string;
  keywords: string[];
  mixes: ArchetypeMixRule[];
  avoid: string[];
  sampleQueries?: string[] | undefined;
}

const kebabId = z.string().regex(/^[a-z][a-z0-9-]*$/);
const pairingCode = z.string().regex(/^TL3-\d+$/);

const ArchetypeRhythmSchema: z.ZodType<ArchetypeRhythm> = z.object({
  sectionGap: GapRoleRef,
  blockGap: GapRoleRef,
  lockupGap: GapRoleRef,
  containerPad: InsetRoleRef,
  dividerRule: z.enum(ARCHETYPE_DIVIDER_RULES),
});

const ArchetypeTopologySchema: z.ZodType<ArchetypeTopology> = z.object({
  kind: z.enum(TOPOLOGY_KINDS),
  tracks: z.string().min(1),
  gap: GapRoleRef,
  align: z.enum(ZONE_ALIGNS),
  collapseBelow: Invariant.optional(),
  stickyOffset: z.string().optional(),
});

const ArchetypeZoneAcceptsSchema: z.ZodType<ArchetypeZoneAccepts> = z.object({
  tiers: z.array(z.enum(ARCHETYPE_TIERS)).min(1).optional(),
  families: z.array(z.enum(ARCHETYPE_FAMILIES)).min(1).optional(),
});

const ArchetypeZoneSchema: z.ZodType<ArchetypeZone> = z.object({
  slot: kebabId,
  surface: z.enum(ZONE_SURFACES),
  emphasis: z.enum(ZONE_EMPHASES),
  rung: z.enum(ZONE_RUNGS).optional(),
  pad: InsetRoleRef,
  measure: z.enum(MEASURE_TOKENS).optional(),
  radius: z.enum(RADIUS_TOKENS).optional(),
  typography: pairingCode.optional(),
  border: z.enum(ZONE_BORDERS).optional(),
  span: z.string().optional(),
  accepts: ArchetypeZoneAcceptsSchema.optional(),
  role: z.string().min(1),
});

export const ArchetypeMixRuleSchema: z.ZodType<ArchetypeMixRule> = z
  .object({
    with: kebabId.optional(),
    withFamily: z.enum(ARCHETYPE_FAMILIES).optional(),
    slot: kebabId.optional(),
    relation: z.enum(MIX_RELATIONS),
    boundary: z.enum(MIX_BOUNDARIES),
    gap: GapRoleRef.optional(),
    note: z.string().min(1),
  })
  .superRefine((mix, ctx) => {
    if (!mix.with && !mix.withFamily) {
      ctx.addIssue({
        code: 'custom',
        path: ['with'],
        message: 'mix rule requires either "with" archetype id or "withFamily"',
      });
    }
    if (mix.with && mix.withFamily) {
      ctx.addIssue({
        code: 'custom',
        path: ['withFamily'],
        message: 'mix rule cannot specify both "with" and "withFamily"',
      });
    }
  });

export const CompositionArchetype: z.ZodType<CompositionArchetypeGrammar> = z.object({
  id: kebabId,
  name: z.string(),
  tier: z.enum(ARCHETYPE_TIERS),
  alsoFitsTiers: z.array(z.enum(ARCHETYPE_TIERS)).optional(),
  family: z.enum(ARCHETYPE_FAMILIES),
  secondaryFamilies: z.array(z.enum(ARCHETYPE_FAMILIES)).optional(),
  flowAxis: z.enum(FLOW_AXES).optional(),
  surfaceMode: z.enum(SURFACE_MODES),
  density: z.enum(ARCHETYPE_DENSITIES),
  pageWidth: z.enum(PAGE_WIDTH_TOKENS),
  measure: z.enum(MEASURE_TOKENS),
  scrollModel: z.enum(SCROLL_MODELS),
  rhythm: ArchetypeRhythmSchema,
  typographyPairings: z.array(pairingCode).min(1),
  topology: ArchetypeTopologySchema,
  zones: z.array(ArchetypeZoneSchema).min(1),
  summary: z.string(),
  spatialSignature: z.string(),
  bestFor: z.string(),
  keywords: z.array(z.string()).min(3),
  mixes: z.array(ArchetypeMixRuleSchema),
  avoid: z.array(z.string()).min(1),
  sampleQueries: z.array(z.string().min(4)).optional(),
});

export const CompositionArchetypesSchema: z.ZodType<CompositionArchetypeGrammar[]> = z
  .array(CompositionArchetype)
  .min(1)
  .superRefine((items, ctx) => {
    const byId = new Map<string, CompositionArchetypeGrammar>();
    for (const [i, item] of items.entries()) {
      if (byId.has(item.id)) {
        ctx.addIssue({
          code: 'custom',
          path: [i, 'id'],
          message: `duplicate archetype id "${item.id}"`,
        });
      }
      byId.set(item.id, item);
      if (item.alsoFitsTiers) {
        const seenTiers = new Set<string>();
        for (const [tIdx, t] of item.alsoFitsTiers.entries()) {
          if (t === item.tier || seenTiers.has(t)) {
            ctx.addIssue({
              code: 'custom',
              path: [i, 'alsoFitsTiers', tIdx],
              message: `alsoFitsTiers entry "${t}" duplicates primary tier or repeats in "${item.id}"`,
            });
          }
          seenTiers.add(t);
        }
      }
      if (item.secondaryFamilies) {
        const seenFams = new Set<string>();
        for (const [fIdx, f] of item.secondaryFamilies.entries()) {
          if (f === item.family || seenFams.has(f)) {
            ctx.addIssue({
              code: 'custom',
              path: [i, 'secondaryFamilies', fIdx],
              message: `secondaryFamilies entry "${f}" duplicates primary family or repeats in "${item.id}"`,
            });
          }
          seenFams.add(f);
        }
      }
      const seenKw = new Set<string>();
      for (const [kIdx, kw] of item.keywords.entries()) {
        const norm = kw.trim().toLowerCase();
        if (seenKw.has(norm)) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'keywords', kIdx],
            message: `duplicate keyword "${kw}" in "${item.id}"`,
          });
        }
        seenKw.add(norm);
      }
      const zoneSlots = new Set<string>();
      for (const [zIdx, zone] of item.zones.entries()) {
        if (zoneSlots.has(zone.slot)) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'zones', zIdx, 'slot'],
            message: `duplicate zone slot "${zone.slot}" in "${item.id}"`,
          });
        }
        zoneSlots.add(zone.slot);
      }
    }
    for (const [i, item] of items.entries()) {
      const mixKeys = new Set<string>();
      const ownSlots = new Set(item.zones.map((zone) => zone.slot));
      for (const [j, mix] of item.mixes.entries()) {
        const target = mix.with ? byId.get(mix.with) : undefined;
        if (mix.with && !target) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'mixes', j, 'with'],
            message: `unknown archetype "${mix.with}" in mixes`,
          });
        }
        if (mix.with === item.id) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'mixes', j, 'with'],
            message: `archetype "${item.id}" cannot mix with itself`,
          });
        }
        if (
          item.tier === 'solo-screen' &&
          !item.alsoFitsTiers?.includes('section') &&
          mix.relation === 'stack-band'
        ) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'mixes', j, 'relation'],
            message: `pure solo-screen archetype "${item.id}" cannot declare stack-band mixes without alsoFitsTiers: ['section']`,
          });
        }
        if (
          item.tier === 'app-frame' &&
          !item.alsoFitsTiers?.includes('section') &&
          mix.relation === 'stack-band' &&
          target &&
          target.tier === 'app-frame' &&
          !target.alsoFitsTiers?.includes('section')
        ) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'mixes', j, 'relation'],
            message: `app-frame "${item.id}" cannot stack-band directly with app-frame "${target.id}"`,
          });
        }
        if (mix.slot) {
          const targetSlots = new Set(target?.zones.map((zone) => zone.slot) ?? []);
          if (mix.relation === 'contains') {
            if (!ownSlots.has(mix.slot)) {
              ctx.addIssue({
                code: 'custom',
                path: [i, 'mixes', j, 'slot'],
                message: `contains mix.slot "${mix.slot}" must exist in "${item.id}".zones`,
              });
            }
          } else if (mix.relation === 'nest-inside') {
            if (target && !targetSlots.has(mix.slot)) {
              ctx.addIssue({
                code: 'custom',
                path: [i, 'mixes', j, 'slot'],
                message: `nest-inside mix.slot "${mix.slot}" must exist in target "${target.id}".zones`,
              });
            } else if (mix.withFamily) {
              const targetFamily = mix.withFamily;
              const familyHasSlot = items.some(
                (other) =>
                  other.id !== item.id &&
                  (other.family === targetFamily ||
                    other.secondaryFamilies?.includes(targetFamily)) &&
                  other.zones.some((zone) => zone.slot === mix.slot),
              );
              if (!familyHasSlot) {
                ctx.addIssue({
                  code: 'custom',
                  path: [i, 'mixes', j, 'slot'],
                  message: `nest-inside mix.slot "${mix.slot}" does not exist in any "${mix.withFamily}" archetype zones`,
                });
              }
            }
          } else if (!ownSlots.has(mix.slot) && !targetSlots.has(mix.slot)) {
            ctx.addIssue({
              code: 'custom',
              path: [i, 'mixes', j, 'slot'],
              message: `unknown slot "${mix.slot}" on "${item.id}" or target "${mix.with ?? mix.withFamily ?? ''}"`,
            });
          }
        }
        const key = `${mix.with ?? `family:${mix.withFamily ?? ''}`}:${mix.relation}:${mix.slot ?? ''}`;
        if (mixKeys.has(key)) {
          ctx.addIssue({
            code: 'custom',
            path: [i, 'mixes', j, 'with'],
            message: `duplicate mix target "${key}" in "${item.id}"`,
          });
        }
        mixKeys.add(key);
      }
    }
  });

/** Parse and return a single vendorless Zone Blueprint definition. */
export function defineArchetype(input: CompositionArchetypeGrammar): CompositionArchetypeGrammar {
  return CompositionArchetype.parse(input);
}

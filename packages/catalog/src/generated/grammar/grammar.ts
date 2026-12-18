// Generated from @caustic-ui/ir — do not edit by hand.
// Caustic Design Grammar v2 — single source of truth (pure TypeScript + Zod).
// Encodes the generative design domains (GRAMMAR_DOMAIN_IDS lists them)
// so agents, docs, and static checkers read one typed definition, with spacing scales derived from @caustic-ui/tokens.
import { z } from 'zod';
import { CONCENTRIC_INNER_RADIUS } from '../foundation/style-vocab.ts';
import {
  GRAMMAR_GAP_ALIASES,
  PAGE_WIDTH_TOKENS,
  RADIUS_TOKENS,
  SPACE_CANONICAL_PX,
  SURFACE_PADDINGS_PX,
  type PageWidthToken,
  type RadiusTokenId,
} from '../foundation/token-scales.generated.ts';
import {
  CompositionArchetypesSchema,
  compositionArchetypes,
  type CompositionArchetypeGrammar,
} from './archetypes/index.ts';

export { RADIUS_TOKENS, type CompositionArchetypeGrammar, type RadiusTokenId };

function uniqueBy<T>(itemSchema: z.ZodType<T>, keyOf: (item: T) => string, label: string) {
  return z
    .array(itemSchema)
    .min(1)
    .superRefine((items, ctx) => {
      const seen = new Set<string>();
      for (const [i, item] of items.entries()) {
        const key = keyOf(item);
        if (seen.has(key)) {
          ctx.addIssue({
            code: 'custom',
            path: [i],
            message: `duplicate ${label} "${key}"`,
          });
        }
        seen.add(key);
      }
    });
}

// ---- Domain A: Boundary & Surface Law (BL1-BL3) ----

const SurfaceMode = z.object({
  code: z.enum(['M1', 'M2', 'M3']),
  id: z.enum(['unframed', 'standalone-matte', 'framed-bento-shell']),
  name: z.string(),
  surfaces: z.string(),
  outerBezelPx: z.number().nullable(),
  outerBezelToken: z.string().nullable(),
  gapPx: z.record(z.string(), z.number()),
  gapTokens: z.string(),
  innerPadPx: z.number().nullable(),
  innerPadToken: z.string().nullable(),
  concentricRule: z.string(),
  guidance: z.string(),
});

const BoundaryDomain = z.object({
  id: z.literal('boundary'),
  title: z.string(),
  BL1: z.object({
    title: z.string(),
    escalationOrder: z.tuple([z.literal('space'), z.literal('surface'), z.literal('hairline')]),
    rule: z.string(),
    neverDuplicate: z.array(z.string()),
  }),
  BL2: z.object({
    title: z.string(),
    rule: z.string(),
    modes: uniqueBy(SurfaceMode, (m) => m.id, 'surface mode'),
  }),
  BL3: z.object({
    title: z.string(),
    symmetricBandRule: z.object({
      gapPx: z.number(),
      paddingTopPx: z.number(),
      classes: z.string(),
      rule: z.string(),
    }),
    cardBorderRule: z.string(),
    tableHeaderRule: z.string(),
  }),
});

// ---- Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4) ----

const MarginExemption = z.object({
  id: z.enum(['reset', 'auto', 'negative-bleed', 'design-allow']),
  pattern: z.string(),
  purpose: z.string(),
});

const SpatialDecisionRow = z.object({
  id: z.string(),
  relationship: z.string(),
  tier: z.string(),
  productDefault: z.string(),
  spacious: z.string(),
  compact: z.string(),
});

const SpatialDomain = z.object({
  id: z.literal('spatial'),
  title: z.string(),
  SL1: z.object({
    title: z.string(),
    rule: z.string(),
    forbiddenSiblingUtilities: z.array(z.string()),
    legalMarginExemptions: uniqueBy(MarginExemption, (m) => m.id, 'margin exemption'),
  }),
  SL2: z.object({
    title: z.string(),
    minTierJumpRatio: z.number(),
    lockupToControlJumpRatio: z.number(),
    lockupToControlExample: z.string(),
    rule: z.string(),
  }),
  SL3: z.object({
    title: z.string(),
    rule: z.string(),
    matrix: uniqueBy(SpatialDecisionRow, (r) => r.id, 'spatial decision row'),
  }),
  SL4: z.object({
    title: z.string(),
    canonicalLadderPx: z.array(z.number()).min(1),
    semanticGapAliases: z.record(z.string(), z.number()),
    surfacePaddingsPx: z.record(z.string(), z.number()),
    rule: z.string(),
  }),
});

// ---- Domain C: Sizing & Density Law (SZ1-SZ2) ----

const SizingFamily = z.object({
  id: z.string(),
  name: z.string(),
  heightsPx: z.record(z.string(), z.number()),
  defaultSize: z.string().nullable(),
  compactDeltaPx: z.number().nullable(),
  notes: z.string(),
});

const SizingDomain = z.object({
  id: z.literal('sizing'),
  title: z.string(),
  SZ1: z.object({
    title: z.string(),
    rule: z.string(),
    families: uniqueBy(SizingFamily, (f) => f.id, 'sizing family'),
  }),
  SZ2: z.object({
    title: z.string(),
    iconScalePx: z.record(z.string(), z.number()),
    iconBoxRule: z.string(),
    multiLineAlignment: z.string(),
    hitTargetFloorPx: z.number(),
    boxSizingInvariant: z.literal('border-box'),
  }),
});

// ---- Domain D: Typography & Pairing Grammar (TL1-TL4) ----

const TypeRoleStep = z.object({
  role: z.string(),
  family: z.enum(['ui', 'mono']),
  sizePx: z.number(),
  lineHeightPx: z.number(),
  weight: z.number(),
  trackingEm: z.number(),
  compactBelow720Px: z
    .object({
      sizePx: z.number(),
      lineHeightPx: z.number(),
    })
    .optional(),
});

const TypographicPairing = z.object({
  code: z.string().regex(/^TL3-\d+$/),
  id: z.string(),
  name: z.string(),
  primarySlot: z.string(),
  secondarySlot: z.string(),
  tertiarySlot: z.string().optional(),
  gapRule: z.string(),
  notes: z.string(),
});

const TypographyDomain = z.object({
  id: z.literal('typography'),
  title: z.string(),
  TL1: z.object({
    title: z.string(),
    minFloorPx: z.number(),
    responsiveBreakpointPx: z.number(),
    responsiveRule: z.string(),
    uiScale: uniqueBy(TypeRoleStep, (s) => s.role, 'UI type role'),
    codeScale: uniqueBy(TypeRoleStep, (s) => s.role, 'code type role'),
  }),
  TL2: z.object({
    title: z.string(),
    weights: z.object({
      regular: z.object({
        value: z.literal(400),
        utility: z.literal('font-normal'),
        uses: z.string(),
      }),
      medium: z.object({
        value: z.literal(500),
        utility: z.literal('font-medium'),
        uses: z.string(),
      }),
      banned: z.array(z.string()),
    }),
    inkHierarchy: z.array(
      z.object({
        tier: z.number(),
        token: z.string(),
        role: z.string(),
      }),
    ),
    slotSpecificityRule: z.string(),
  }),
  TL3: z.object({
    title: z.string(),
    rule: z.string(),
    pairings: uniqueBy(TypographicPairing, (p) => p.code, 'typographic pairing'),
  }),
  TL4: z.object({
    title: z.string(),
    headingWrap: z.string(),
    ligatureSuppression: z.object({
      fromSizePx: z.number(),
      roles: z.array(z.string()),
      cssRule: z.string(),
    }),
    descriptionWrap: z.string(),
    measureTokens: z.record(z.enum(['narrow', 'body', 'prose']), z.string()),
    kickerTracking: z.object({
      token: z.string(),
      latinEm: z.number(),
      koreanEm: z.number(),
    }),
    tabularNumeralsRule: z.string(),
    monospaceRule: z.string(),
    hangulRule: z.string(),
    fontSetup: z.object({
      policy: z.string(),
      command: z.string(),
      urls: z.object({
        geist: z.string(),
        suit: z.string(),
        suitWoff2: z.string(),
      }),
      hangulUnicodeRange: z.string(),
      modes: z.object({
        cdn: z.string(),
        next: z.string(),
        local: z.string(),
        system: z.string(),
      }),
    }),
  }),
});

// ---- Domain E: Geometry & Concentricity Law (GL1-GL3) ----

const GeometryDomain = z.object({
  id: z.literal('geometry'),
  title: z.string(),
  GL1: z.object({
    title: z.string(),
    squircleMultiplier: z.number(),
    fallbackScale: z.number(),
    baseRadiiPx: z.record(z.enum(RADIUS_TOKENS), z.number()),
    fullRadiusRule: z.string(),
  }),
  GL2: z.object({
    title: z.string(),
    formula: z.string(),
    concentricInnerRadius: z.record(z.enum(RADIUS_TOKENS), z.enum(RADIUS_TOKENS)),
    nestingRule: z.string(),
  }),
  GL3: z.object({
    title: z.string(),
    rule: z.string(),
    restingCue: z.string(),
    floatingCues: z.array(z.string()),
  }),
});

// ---- Domain F: Creative Composition Grammar (CG) ----

const MoodInvariant = z.object({
  id: z.string(),
  title: z.string(),
  rule: z.string(),
});

const AntiPattern = z.object({
  id: z.string(),
  name: z.string(),
  violates: z.string(),
  symptom: z.string(),
  remedy: z.string(),
});

const CompositionDomain = z.object({
  id: z.literal('composition'),
  title: z.string(),
  moodInvariants: uniqueBy(MoodInvariant, (m) => m.id, 'mood invariant'),
  archetypes: CompositionArchetypesSchema,
  antiPatterns: uniqueBy(AntiPattern, (a) => a.id, 'anti-pattern'),
});

// ---- Domain G: Page Layout & Shell Policies (PL1-PL6) ----

const PageWidthTier = z.object({
  token: z.enum(PAGE_WIDTH_TOKENS),
  rem: z.string(),
  px: z.string(),
  useCase: z.string(),
});

const ShellDimension = z.object({
  token: z.string(),
  cssVar: z.string(),
  px: z.number(),
  role: z.string(),
});

const PageLayoutPolicy = z.object({
  id: z.string().regex(/^PL\d+$/),
  title: z.string(),
  rule: z.string(),
});

const PagePolicies = z.object({
  title: z.string(),
  summary: z.string(),
  pageWidths: uniqueBy(PageWidthTier, (w) => w.token, 'page width'),
  shellDimensions: uniqueBy(ShellDimension, (d) => d.token, 'shell dimension'),
  policies: uniqueBy(PageLayoutPolicy, (p) => p.id, 'page layout policy'),
});

// ---- Root DesignGrammar types & schema ----

export interface SurfaceModeGrammar {
  code: 'M1' | 'M2' | 'M3';
  id: 'unframed' | 'standalone-matte' | 'framed-bento-shell';
  name: string;
  surfaces: string;
  outerBezelPx: number | null;
  outerBezelToken: string | null;
  gapPx: Record<string, number>;
  gapTokens: string;
  innerPadPx: number | null;
  innerPadToken: string | null;
  concentricRule: string;
  guidance: string;
}

export interface BoundaryDomainGrammar {
  id: 'boundary';
  title: string;
  BL1: {
    title: string;
    escalationOrder: ['space', 'surface', 'hairline'];
    rule: string;
    neverDuplicate: string[];
  };
  BL2: {
    title: string;
    rule: string;
    modes: SurfaceModeGrammar[];
  };
  BL3: {
    title: string;
    symmetricBandRule: {
      gapPx: number;
      paddingTopPx: number;
      classes: string;
      rule: string;
    };
    cardBorderRule: string;
    tableHeaderRule: string;
  };
}

export interface SpatialDomainGrammar {
  id: 'spatial';
  title: string;
  SL1: {
    title: string;
    rule: string;
    forbiddenSiblingUtilities: string[];
    legalMarginExemptions: {
      id: 'reset' | 'auto' | 'negative-bleed' | 'design-allow';
      pattern: string;
      purpose: string;
    }[];
  };
  SL2: {
    title: string;
    minTierJumpRatio: number;
    lockupToControlJumpRatio: number;
    lockupToControlExample: string;
    rule: string;
  };
  SL3: {
    title: string;
    rule: string;
    matrix: {
      id: string;
      relationship: string;
      tier: string;
      productDefault: string;
      spacious: string;
      compact: string;
    }[];
  };
  SL4: {
    title: string;
    canonicalLadderPx: number[];
    semanticGapAliases: Record<string, number>;
    surfacePaddingsPx: Record<string, number>;
    rule: string;
  };
}

export interface SizingDomainGrammar {
  id: 'sizing';
  title: string;
  SZ1: {
    title: string;
    rule: string;
    families: {
      id: string;
      name: string;
      heightsPx: Record<string, number>;
      defaultSize: string | null;
      compactDeltaPx: number | null;
      notes: string;
    }[];
  };
  SZ2: {
    title: string;
    iconScalePx: Record<string, number>;
    iconBoxRule: string;
    multiLineAlignment: string;
    hitTargetFloorPx: number;
    boxSizingInvariant: 'border-box';
  };
}

export interface TypeRoleStepGrammar {
  role: string;
  family: 'ui' | 'mono';
  sizePx: number;
  lineHeightPx: number;
  weight: number;
  trackingEm: number;
  compactBelow720Px?: { sizePx: number; lineHeightPx: number } | undefined;
}

export interface TypographyDomainGrammar {
  id: 'typography';
  title: string;
  TL1: {
    title: string;
    minFloorPx: number;
    responsiveBreakpointPx: number;
    responsiveRule: string;
    uiScale: TypeRoleStepGrammar[];
    codeScale: TypeRoleStepGrammar[];
  };
  TL2: {
    title: string;
    weights: {
      regular: { value: 400; utility: 'font-normal'; uses: string };
      medium: { value: 500; utility: 'font-medium'; uses: string };
      banned: string[];
    };
    inkHierarchy: { tier: number; token: string; role: string }[];
    slotSpecificityRule: string;
  };
  TL3: {
    title: string;
    rule: string;
    pairings: {
      code: string;
      id: string;
      name: string;
      primarySlot: string;
      secondarySlot: string;
      tertiarySlot?: string | undefined;
      gapRule: string;
      notes: string;
    }[];
  };
  TL4: {
    title: string;
    headingWrap: string;
    ligatureSuppression: {
      fromSizePx: number;
      roles: string[];
      cssRule: string;
    };
    descriptionWrap: string;
    measureTokens: Record<'narrow' | 'body' | 'prose', string>;
    kickerTracking: {
      token: string;
      latinEm: number;
      koreanEm: number;
    };
    tabularNumeralsRule: string;
    monospaceRule: string;
    hangulRule: string;
    fontSetup: {
      policy: string;
      command: string;
      urls: {
        geist: string;
        suit: string;
        suitWoff2: string;
      };
      hangulUnicodeRange: string;
      modes: {
        cdn: string;
        next: string;
        local: string;
        system: string;
      };
    };
  };
}

export interface GeometryDomainGrammar {
  id: 'geometry';
  title: string;
  GL1: {
    title: string;
    squircleMultiplier: number;
    fallbackScale: number;
    baseRadiiPx: Record<RadiusTokenId, number>;
    fullRadiusRule: string;
  };
  GL2: {
    title: string;
    formula: string;
    concentricInnerRadius: Record<RadiusTokenId, RadiusTokenId>;
    nestingRule: string;
  };
  GL3: {
    title: string;
    rule: string;
    restingCue: string;
    floatingCues: string[];
  };
}

export interface CompositionDomainGrammar {
  id: 'composition';
  title: string;
  moodInvariants: { id: string; title: string; rule: string }[];
  archetypes: CompositionArchetypeGrammar[];
  antiPatterns: {
    id: string;
    name: string;
    violates: string;
    symptom: string;
    remedy: string;
  }[];
}

export interface PageWidthTierGrammar {
  token: PageWidthToken;
  rem: string;
  px: string;
  useCase: string;
}

export interface ShellDimensionGrammar {
  token: string;
  cssVar: string;
  px: number;
  role: string;
}

export interface PageLayoutPolicyGrammar {
  id: string;
  title: string;
  rule: string;
}

export interface PagePoliciesGrammar {
  title: string;
  summary: string;
  pageWidths: PageWidthTierGrammar[];
  shellDimensions: ShellDimensionGrammar[];
  policies: PageLayoutPolicyGrammar[];
}

export interface DesignGrammar {
  version: string;
  title: string;
  summary: string;
  domains: {
    boundary: BoundaryDomainGrammar;
    spatial: SpatialDomainGrammar;
    sizing: SizingDomainGrammar;
    typography: TypographyDomainGrammar;
    geometry: GeometryDomainGrammar;
    composition: CompositionDomainGrammar;
  };
  pagePolicies: PagePoliciesGrammar;
}

export const DesignGrammar: z.ZodType<DesignGrammar> = z.object({
  version: z.string(),
  title: z.string(),
  summary: z.string(),
  domains: z.object({
    boundary: BoundaryDomain,
    spatial: SpatialDomain,
    sizing: SizingDomain,
    typography: TypographyDomain,
    geometry: GeometryDomain,
    composition: CompositionDomain,
  }),
  pagePolicies: PagePolicies,
});

export const designGrammar: DesignGrammar = DesignGrammar.parse({
  version: '2.0.0',
  title: 'Caustic Design Grammar',
  summary:
    'Typed generative grammar for Caustic interfaces: one section per design domain, plus page layout and shell policies.',
  domains: {
    boundary: {
      id: 'boundary',
      title: 'Boundary & Surface Law (BL1-BL3)',
      BL1: {
        title: 'Boundary Escalation',
        escalationOrder: ['space', 'surface', 'hairline'],
        rule: 'Separate content using the weakest sufficient boundary signal in order: Space -> Surface -> 1px Hairline. Never combine redundant boundaries for the same grouping.',
        neverDuplicate: [
          'Do not add a default outline border to a resting bg-surface sheet sitting on bg-bg; surface contrast already defines the boundary.',
          'Do not nest a bordered card inside another card.',
          'Do not combine a resting hairline edge with a floating drop shadow on the same element.',
          'Do not stack border and recessed fill emphasis on the same control: SegmentedControl soft uses a borderless recessed track with a flat thumb (zero thumb shadow or ring), outline uses a bordered transparent track, and ghost is bare trackless; Button and IconButton keep soft, outline, and ghost visually distinct.',
          'Never highlight selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised; always use the muted bg-fill-selected state layer across light and dark themes.',
        ],
      },
      BL2: {
        title: '3-Mode Surface-Gap Inversion Matrix',
        rule: 'Higher framing tightness inverts external gaps: unframed content breathes with wide gaps, standalone matte cards use medium gaps, and framed bento trays collapse bezel and tile gaps to 4px while keeping generous 24px internal sheet padding.',
        modes: [
          {
            code: 'M1',
            id: 'unframed',
            name: 'Unframed',
            surfaces: 'bg-bg',
            outerBezelPx: null,
            outerBezelToken: null,
            gapPx: { block: 24, section: 48 },
            gapTokens: 'gap-24 (block) / gap-48 (section)',
            innerPadPx: null,
            innerPadToken: null,
            concentricRule: 'n/a',
            guidance:
              'Content sits directly on bg-bg separated by rhythm and optional symmetric 1px hairlines.',
          },
          {
            code: 'M2',
            id: 'standalone-matte',
            name: 'Standalone Matte',
            surfaces: 'bg-surface on bg-bg',
            outerBezelPx: null,
            outerBezelToken: null,
            gapPx: { grid: 16, editorial: 24 },
            gapTokens: 'gap-16 (grid) / gap-24 (editorial)',
            innerPadPx: 24,
            innerPadToken: 'p-card',
            concentricRule: 'md (14px)',
            guidance:
              'Independent resting matte sheets on bg-bg with no outer tray and no default outline border.',
          },
          {
            code: 'M3',
            id: 'framed-bento-shell',
            name: 'Framed Bento Shell',
            surfaces: 'bg-bg-sunken + 1px border-subtle tray wrapping bg-surface sheets',
            outerBezelPx: 4,
            outerBezelToken: 'p-4',
            gapPx: { inner: 4 },
            gapTokens: 'gap-4',
            innerPadPx: 24,
            innerPadToken: 'p-card',
            concentricRule: 'outer - 4px = inner (lg 18px -> md 14px, xl 24px -> lg 18px)',
            guidance:
              'Recessed tray tightly hugs bright matte sheets with 4px outer bezel and 4px inter-tile gaps while inner sheet content keeps full 24px padding.',
          },
        ],
      },
      BL3: {
        title: 'Hairline Governance',
        symmetricBandRule: {
          gapPx: 24,
          paddingTopPx: 24,
          classes: 'gap-24 + border-t border-border-subtle pt-24',
          rule: 'Separate equal vertical bands with 1:1 optical symmetry: 24px gap before the rule and 24px top padding after the rule.',
        },
        cardBorderRule:
          'Resting bg-surface cards on bg-bg carry no default outline border; apply shadow-edge only when a resting sheet sits on a same-luminance surface.',
        tableHeaderRule:
          'Do not paint table headers with a heavy bg-bg-sunken fill; keep the header light and separate it from rows with a single 1px border-border-subtle bottom rule.',
      },
    },

    spatial: {
      id: 'spatial',
      title: 'Spatial Decision Matrix & Jump Ratio (SL1-SL4)',
      SL1: {
        title: 'Role Separation & Legal Margin Exemptions',
        rule: 'Separate sibling elements exclusively with parent gap utilities (flex/grid gap-*). Padding belongs to containers; margin is reserved strictly for the four legal exemptions.',
        forbiddenSiblingUtilities: [
          'mt-*',
          'mb-*',
          'ml-*',
          'ms-*',
          'mr-*',
          'me-*',
          'space-y-*',
          'space-x-*',
        ],
        legalMarginExemptions: [
          {
            id: 'reset',
            pattern: 'm-0, mx-0, my-0',
            purpose: 'Explicitly zero inherited browser or prose element margins.',
          },
          {
            id: 'auto',
            pattern: 'mx-auto, ml-auto, ms-auto, mr-auto, me-auto, mt-auto',
            purpose: 'Horizontal centering or pushing trailing controls to the opposite rail edge.',
          },
          {
            id: 'negative-bleed',
            pattern: '-mx-*, -mb-*, -mt-*, -mr-*, -ms-*, -me-*',
            purpose:
              'Optical bleed for divided footers, hairline alignment, and full-bleed dividers.',
          },
          {
            id: 'design-allow',
            pattern: 'Documented geometry exceptions in designAllow',
            purpose:
              'Audited internal component geometry offsets that cannot be expressed as flex/grid gaps.',
          },
        ],
      },
      SL2: {
        title: 'Minimum Jump Ratio',
        minTierJumpRatio: 2,
        lockupToControlJumpRatio: 4,
        lockupToControlExample:
          'gap-4 (label + description) -> gap-16 (stacked input or content block)',
        rule: 'Every step up in structural hierarchy increases separation by at least 2x so grouping reads instantaneously; a text lockup stepping to a stacked input or content block jumps 4x (4px -> 16px).',
      },
      SL3: {
        title: 'Canonical Relationship-to-Token Decision Table',
        rule: 'Choose spacing by structural relationship and density profile rather than guessing raw pixel numbers.',
        matrix: [
          {
            id: 'editorial-2-tone',
            relationship: 'Editorial 2-Tone title + subtitle',
            tier: 'T0',
            productDefault: 'gap-0',
            spacious: 'gap-0',
            compact: 'gap-0',
          },
          {
            id: 'control-lockup',
            relationship: 'Control/row label + description (T0 Lockup)',
            tier: 'T0',
            productDefault: 'gap-4',
            spacious: 'gap-4',
            compact: 'gap-2',
          },
          {
            id: 'icon-label-and-bento',
            relationship: 'Icon to label / Bento bezel & tile (T1)',
            tier: 'T1',
            productDefault: 'gap-4 / p-4',
            spacious: 'gap-8 / p-4',
            compact: 'gap-4',
          },
          {
            id: 'inline-group',
            relationship: 'Inline action group / filter chips / list item internals (T2)',
            tier: 'T2',
            productDefault: 'gap-8',
            spacious: 'gap-12',
            compact: 'gap-4',
          },
          {
            id: 'label-to-control',
            relationship: 'Stacked label+description to input control',
            tier: 'T2-T3',
            productDefault: 'gap-16',
            spacious: 'gap-16',
            compact: 'gap-12',
          },
          {
            id: 'section-header-to-content',
            relationship: 'Section header to section content / card internal stack (T3)',
            tier: 'T3',
            productDefault: 'gap-16',
            spacious: 'gap-24',
            compact: 'gap-12',
          },
          {
            id: 'surface-internal-padding',
            relationship: 'Card/sheet/dialog standard internal padding (T3)',
            tier: 'T3',
            productDefault: 'p-24 (p-card)',
            spacious: 'p-24 / p-32',
            compact: 'p-16 (p-card-sm)',
          },
          {
            id: 'grid-and-form-stack',
            relationship: 'Standalone card grid / form field stack (T4)',
            tier: 'T4',
            productDefault: 'gap-16 / gap-24',
            spacious: 'gap-24 / gap-32',
            compact: 'gap-12',
          },
          {
            id: 'page-section-separation',
            relationship: 'Top-level page section separation (T5)',
            tier: 'T5',
            productDefault: 'gap-32 / gap-48',
            spacious: 'gap-64 / gap-96',
            compact: 'gap-24',
          },
        ],
      },
      SL4: {
        title: 'Polar 10-Step Canonical Ladder & Unified Surface Paddings',
        canonicalLadderPx: [...SPACE_CANONICAL_PX],
        semanticGapAliases: { ...GRAMMAR_GAP_ALIASES },
        surfacePaddingsPx: { ...SURFACE_PADDINGS_PX },
        rule: 'Use only the 10-step canonical ladder (0, 4, 8, 12, 16, 24, 32, 48, 64, 96) for layout gaps and paddings; intermediate steps exist only for audited micro-geometry inside primitives.',
      },
    },

    sizing: {
      id: 'sizing',
      title: 'Sizing & Density Law (SZ1-SZ2)',
      SZ1: {
        title: '4-Family Screen Sizing & Density Scale',
        rule: 'Each component family scales height, horizontal padding, text role, and icon size together so sizes stay visually proportional.',
        families: [
          {
            id: 'field-and-button',
            name: 'Field & Button',
            heightsPx: { xs: 28, sm: 32, md: 36, lg: 40 },
            defaultSize: 'md',
            compactDeltaPx: -4,
            notes:
              'Buttons share the 28/32/36/40 ladder (md=36px; compact 24/28/32/36). Input and field family controls (Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, DatePicker, PickerTrigger) use sm 32, md 36, lg 40 (compact 28/32/36) in outline, soft, or ghost variants. SegmentedControl uses 2px track padding with outer heights matching 28/32/36/40 (soft default, outline, or ghost; zero thumb shadow or ring). ToggleGroup (soft default or ghost) and ButtonGroup share p-2 track padding with 24/28/32/36 item sizes. Large controls step up text and icon together (text-prose + size-icon-lg).',
          },
          {
            id: 'static-badge',
            name: 'Static Badge',
            heightsPx: { xs: 20, sm: 24, md: 28, lg: 32 },
            defaultSize: 'xs',
            compactDeltaPx: null,
            notes:
              'Non-interactive status, count, and category pills; never used as clickable filters.',
          },
          {
            id: 'interactive-chip',
            name: 'Interactive Chip',
            heightsPx: { xs: 24, sm: 28, md: 32, lg: 36 },
            defaultSize: 'sm',
            compactDeltaPx: null,
            notes:
              'Interactive filter, toggle, and removable chips; xs starts at 24px to satisfy the interactive hit-target floor.',
          },
          {
            id: 'row',
            name: 'Row (List & Table)',
            heightsPx: { xs: 28, sm: 32, md: 36, lg: 40, xl: 44, '2xl': 48 },
            defaultSize: 'md',
            compactDeltaPx: -4,
            notes:
              'Table, list, and option rows default to row-md (36px) matching 14/20 body text and the 36px md trigger height. Menu, NavList, and ListRowButton option rows step xs 28, sm 32, md 36, lg 40 (while field-backed Select and Combobox follow the sm 32 / md 36 / lg 40 field ladder); Timeline selectable rows use a single canonical solid inverted look (no variant prop); data-density="compact" steps every row down 4px (24/28/32/36/40/44).',
          },
        ],
      },
      SZ2: {
        title: 'Icon Box Alignment, Stroke Scaling, Hit Target Floor & Box-Sizing',
        iconScalePx: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 },
        iconBoxRule:
          'Wrap leading and trailing icons next to text in a 1lh box (h-[1lh]) so the glyph centers optically on the text cap height. Scale 24x24 icon strokes proportionally (1.5 for default and muted = 1.0px at 16px; 1.85 or Optical Solid for selected; never non-scaling-stroke) so dense glyphs stay crisp without merging at 12-16px.',
        multiLineAlignment:
          'Use items-start whenever accompanying text can wrap to multiple lines; reserve items-center strictly for single-line controls.',
        hitTargetFloorPx: 24,
        boxSizingInvariant: 'border-box',
      },
    },

    typography: {
      id: 'typography',
      title: 'Typography & Pairing Grammar (TL1-TL4)',
      TL1: {
        title: '12px-Floor 10-Step UI Scale & Responsive Step-Down',
        minFloorPx: 12,
        responsiveBreakpointPx: 720,
        responsiveRule:
          'Below 720px (breakpoint.compact), the top four roles (display-lg, display, stat, title-lg) automatically step down one tier via CSS custom properties.',
        uiScale: [
          {
            role: 'caption',
            family: 'ui',
            sizePx: 12,
            lineHeightPx: 16,
            weight: 400,
            trackingEm: 0.01,
          },
          {
            role: 'small',
            family: 'ui',
            sizePx: 13,
            lineHeightPx: 18,
            weight: 400,
            trackingEm: 0.005,
          },
          { role: 'body', family: 'ui', sizePx: 14, lineHeightPx: 20, weight: 400, trackingEm: 0 },
          {
            role: 'prose',
            family: 'ui',
            sizePx: 16,
            lineHeightPx: 24,
            weight: 400,
            trackingEm: 0.005,
          },
          {
            role: 'title-sm',
            family: 'ui',
            sizePx: 16,
            lineHeightPx: 22,
            weight: 500,
            trackingEm: -0.01,
          },
          {
            role: 'title',
            family: 'ui',
            sizePx: 20,
            lineHeightPx: 28,
            weight: 400,
            trackingEm: -0.015,
          },
          {
            role: 'title-lg',
            family: 'ui',
            sizePx: 24,
            lineHeightPx: 32,
            weight: 400,
            trackingEm: -0.015,
            compactBelow720Px: { sizePx: 20, lineHeightPx: 28 },
          },
          {
            role: 'stat',
            family: 'ui',
            sizePx: 30,
            lineHeightPx: 40,
            weight: 400,
            trackingEm: -0.02,
            compactBelow720Px: { sizePx: 24, lineHeightPx: 32 },
          },
          {
            role: 'display',
            family: 'ui',
            sizePx: 36,
            lineHeightPx: 44,
            weight: 400,
            trackingEm: -0.02,
            compactBelow720Px: { sizePx: 30, lineHeightPx: 40 },
          },
          {
            role: 'display-lg',
            family: 'ui',
            sizePx: 48,
            lineHeightPx: 52,
            weight: 400,
            trackingEm: -0.025,
            compactBelow720Px: { sizePx: 36, lineHeightPx: 44 },
          },
        ],
        codeScale: [
          {
            role: 'code-sm',
            family: 'mono',
            sizePx: 12,
            lineHeightPx: 18,
            weight: 400,
            trackingEm: 0,
          },
          {
            role: 'code',
            family: 'mono',
            sizePx: 13,
            lineHeightPx: 24,
            weight: 400,
            trackingEm: 0,
          },
        ],
      },
      TL2: {
        title: 'Weight Governance & 5-Tier Ink Hierarchy',
        weights: {
          regular: {
            value: 400,
            utility: 'font-normal',
            uses: 'Display roles, section headings, body copy, prose, stat values, and table data cells.',
          },
          medium: {
            value: 500,
            utility: 'font-medium',
            uses: 'Control labels, title-sm subheadings, KPI eyebrows, table headers, and interactive row labels.',
          },
          banned: ['font-semibold', 'font-bold', 'font-extrabold', 'font-black'],
        },
        inkHierarchy: [
          {
            tier: 1,
            token: 'text',
            role: 'Primary titles, active labels, values, and primary icons.',
          },
          {
            tier: 2,
            token: 'text-secondary',
            role: 'Descriptions, supporting subtitles, table headers, and secondary labels.',
          },
          {
            tier: 3,
            token: 'text-tertiary',
            role: 'Timestamps, counts, footnotes, and quiet metadata.',
          },
          {
            tier: 4,
            token: 'text-placeholder',
            role: 'Empty input and picker placeholders (placeholder:text-text-placeholder).',
          },
          {
            tier: 5,
            token: 'text-disabled',
            role: 'Disabled controls and non-interactive unavailable labels.',
          },
        ],
        slotSpecificityRule:
          'Never override child slot ink from an ancestor via invasive selectors such as [&_[data-slot=...]]:text-text; every slot owns its own semantic text token.',
      },
      TL3: {
        title: '4 Canonical Typographic Pairing Formulas',
        rule: 'Pair hierarchy through size and ink contrast rather than heavy weights.',
        pairings: [
          {
            code: 'TL3-1',
            id: 'editorial-2-tone',
            name: 'Editorial 2-Tone',
            primarySlot:
              'text-display / text-title-lg / text-title font-normal text-text text-balance',
            secondarySlot:
              'Same or one-step smaller role, font-normal text-text-secondary text-pretty',
            gapRule: 'gap-0 (zero gap; line-height provides the cadence)',
            notes:
              'Headline and continuation lead read as one calm editorial statement in two ink tones.',
          },
          {
            code: 'TL3-2',
            id: 'label-description-lockup',
            name: 'Label + Description Lockup',
            primarySlot: 'text-body font-medium text-text',
            secondarySlot: 'text-small font-normal text-text-secondary text-pretty',
            gapRule: 'gap-4 lockup (compact: gap-2); gap-16 before stacked controls',
            notes:
              'Pair inline form or preference rows with compact controls under data-density="compact" so label and control align cleanly.',
          },
          {
            code: 'TL3-3',
            id: 'kpi-metric-card',
            name: 'KPI / Metric Card',
            primarySlot: 'text-stat font-normal tabular-nums text-text',
            secondarySlot: 'Eyebrow: text-small font-medium text-text-secondary',
            tertiarySlot:
              'Delta/meta: text-small font-normal text-text-tertiary + optional Badge size="xs"',
            gapRule: 'gap-4 eyebrow-to-stat or gap-16 card internal stack inside p-card (24px)',
            notes:
              'Keep stat numerals light (400) and tabular so columns of KPIs align without visual shout.',
          },
          {
            code: 'TL3-4',
            id: 'data-table',
            name: 'Data Table',
            primarySlot: 'Cells: text-body font-normal text-text (numeric cells add tabular-nums)',
            secondarySlot: 'Headers: text-caption font-medium text-text-secondary on light surface',
            tertiarySlot: 'Sub-labels: text-small font-normal text-text-tertiary',
            gapRule:
              'Row height row-md (36px), compact 32px; 1px border-border-subtle row dividers',
            notes: 'Avoid bolding primary table columns or shading headers with bg-bg-sunken.',
          },
        ],
      },
      TL4: {
        title: 'Wrapping, Ligatures, Measure, Tracking & Hangul',
        headingWrap:
          'Apply text-balance to multi-word headings and titles (title-sm through display-lg).',
        ligatureSuppression: {
          fromSizePx: 24,
          roles: ['title-lg', 'stat', 'display', 'display-lg'],
          cssRule: 'font-variant-ligatures: none; font-feature-settings: "liga" 0, "ss01";',
        },
        descriptionWrap:
          'Apply text-pretty to descriptions, subtitles, and paragraph copy to prevent orphan words.',
        measureTokens: {
          narrow: '45ch',
          body: '60ch',
          prose: '68ch',
        },
        kickerTracking: {
          token: 'tracking-kicker',
          latinEm: 0.05,
          koreanEm: 0,
        },
        tabularNumeralsRule:
          'Apply tabular-nums on text-stat, counters, pricing, timestamps, progress readouts, and numeric table columns.',
        monospaceRule:
          'Restrict font-mono (Geist Mono) strictly to code, diffs, CLI commands, and literal token identifiers; prose numbers inherit the UI sans.',
        hangulRule:
          'Korean text resolves to SUIT Variable (v2.0.5, unicode-range scoped to Hangul and CJK punctuation) with -0.01em tracking under [lang|="ko"], 0em kicker tracking, and word-break: keep-all; when SUIT is not loaded, the stack falls back to Apple SD Gothic Neo and Malgun Gothic.',
        fontSetup: {
          policy:
            'Zero font redistribution: @caustic-ui/tokens ships font stacks and URL constants only (pure MIT) and never emits remote @import calls in caustic.css or styles.css.',
          command: 'npx @caustic-ui/cli fonts [cdn|local|next|system]',
          urls: {
            geist:
              'https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap',
            suit: 'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.css',
            suitWoff2:
              'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.woff2',
          },
          hangulUnicodeRange:
            'U+1100-11FF, U+3000-303F, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+FF00-FFEF',
          modes: {
            cdn: 'Standard web apps: add Google Fonts <link> for Geist and Geist Mono plus jsDelivr <link> for SUIT Variable v2.0.5.',
            next: 'Next.js apps: load Geist and Geist_Mono via next/font/google, bind --cs-font-ui and --cs-font-mono to their CSS variables, and load SUIT Variable via <link> or local self-hosting.',
            local:
              'Electron, offline, or strict-CSP apps: run npx @caustic-ui/cli fonts local to download SUIT-Variable.woff2 (SHA-256 verified) and OFL.txt, write local fonts.css, and install geist or @fontsource-variable/geist locally.',
            system:
              'Zero external font requests: rely on OS native fallbacks (Apple SD Gothic Neo, Malgun Gothic, system-ui, ui-monospace) with Hangul tracking intact.',
          },
        },
      },
    },

    geometry: {
      id: 'geometry',
      title: 'Geometry & Concentricity Law (GL1-GL3)',
      GL1: {
        title: 'Squircle Radius Scale',
        squircleMultiplier: 1.65,
        fallbackScale: 0.941,
        baseRadiiPx: { none: 0, xs: 6, sm: 10, md: 14, lg: 18, xl: 24, full: 999 },
        fullRadiusRule:
          'General interactive controls (Button, IconButton, Pagination, Tabs soft, Breadcrumb soft) default to radius="md" (squircle; Breadcrumb ghost defaults to radius="sm"); rounded-full is opt-in on single-piece controls and stays the default on pill/circular items (Badge, Chip, Avatar, Switch, Radio). Multi-child containers cap at block radii (none through xl).',
      },
      GL2: {
        title: 'Concentric Inner Radius & Nesting',
        formula:
          'innerRadius = outerRadius - bezel (step down one radius token per padded nesting layer)',
        concentricInnerRadius: { ...CONCENTRIC_INNER_RADIUS },
        nestingRule:
          'Nested surfaces and inner tracks step down one radius token per padded layer (outer - bezel = inner) and inherit corner-shape.',
      },
      GL3: {
        title: 'Single Depth Cue & Overlay-Only Default Shadow',
        rule: 'An element carries at most one depth cue in a given state: resting shadow-edge (or inset-ring) XOR floating shadow-sm / shadow-md / shadow-lg. Only overlay/floating components (Toast, Popover, Menu, Dialog, Sheet, Tooltip, FloatingBar, Select popup, Combobox popup, CommandPalette popup, DatePicker popup, ColorPicker popup, AgentRequest review) default to shadow >= sm (Tooltip applies shadow-sm internally without a shadow prop); inline shadow-surface components with a shadow prop (Card, WellCard, SidePanel, standalone Calendar, ThemeGallery, Accordion, ChoiceTiles, PropertyStack, StackRow) default to shadow="none", while Composer and ScrollRail carry no resting drop shadow and expose no shadow prop (color/canvas drag thumbs keep --cs-elevation-thumb for contrast over arbitrary gradients).',
        restingCue: 'shadow-edge (1px inset border-subtle hairline)',
        floatingCues: ['shadow-sm', 'shadow-md', 'shadow-lg'],
      },
    },

    composition: {
      id: 'composition',
      title: 'Creative Composition Grammar (CG)',
      moodInvariants: [
        {
          id: 'monochrome-ink-first',
          title: 'Monochrome ink first',
          rule: 'Chrome is neutral gray and emphasis is inverse ink (surface-inverse + text-inverse). Chromatic hues appear only for status or category meaning.',
        },
        {
          id: 'emphasis-budget',
          title: 'Emphasis budget',
          rule: 'At most one Button solid ink action per viewport band. Reserve variant="solid" for primary CTAs (Button, IconButton), Toast surface, and ColorPicker popup surface; non-CTA display and inspector primitives (including AgentRequest with soft, outline, or ghost) use soft, outline, or ghost, while single-design components (FloatingBar, Calendar, SidePanel, Timeline, Progress, Separator, and solid-track Slider) expose no variant prop. Button and IconButton support solid (primary ink), soft (matte recessed fill), outline (matte surface with a subtle 1px hairline border), and ghost (quiet bare inline); in light mode balance soft, outline, and ghost cleanly without combining border and fill emphasis on one control.',
        },
        {
          id: 'opaque-matte-surfaces',
          title: 'Opaque 4-step matte surfaces',
          rule: 'Layer surfaces cleanly across bg-sunken -> bg -> surface -> surface-raised without backdrop blur or translucent chrome noise. Selected or active sidebar and navigation list rows use the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes.',
        },
        {
          id: 'hairline-diagram-language',
          title: '1px hairline diagram grammar',
          rule: 'Structural diagrams use 1px vector-effect="non-scaling-stroke", 0.1 4 dotted guides with round caps, and hollow junction nodes filled with their parent surface.',
        },
        {
          id: 'calm-typography',
          title: 'Calm 400/500 typography',
          rule: 'Establish hierarchy through scale, measure, and five-tier ink contrast with regular (400) headings/body and medium (500) labels; never shout with semibold or bold.',
        },
      ],
      archetypes: compositionArchetypes,
      antiPatterns: [
        {
          id: 'card-soup',
          name: 'Card Soup',
          violates: 'BL1',
          symptom: 'Wrapping every group in a bordered card or nesting cards inside cards.',
          remedy:
            'Escalate boundaries strictly as Space -> Surface -> Hairline; reserve cards for distinct peers.',
        },
        {
          id: 'double-depth',
          name: 'Double Depth',
          violates: 'GL3',
          symptom:
            'Combining shadow-edge or a 1px border with shadow-sm/md/lg on the same resting or floating element.',
          remedy:
            'Use shadow-edge only for resting elements and a single elevation shadow only for floating elements.',
        },
        {
          id: 'proximity-inversion',
          name: 'Proximity Inversion',
          violates: 'SL2',
          symptom:
            'Inner group gaps equal or exceed outer container gaps, blurring which label owns which control.',
          remedy:
            'Maintain at least a 2x jump ratio across tiers and 4x (4px -> 16px) from lockup to stacked control.',
        },
        {
          id: 'margin-drift',
          name: 'Margin Drift',
          violates: 'SL1',
          symptom: 'Pushing siblings apart with ad-hoc mt-*, mb-*, ml-*, or space-y-* classes.',
          remedy:
            'Move sibling spacing to parent flex/grid gap-* and keep margins strictly to the four legal exemptions.',
        },
        {
          id: 'flat-size-scaling',
          name: 'Flat Size Scaling',
          violates: 'SZ1',
          symptom:
            'Growing control height from sm to lg while leaving font size, icon size, or padding static.',
          remedy:
            'Couple height, padding, text role, and icon size across every step of the sizing family.',
        },
        {
          id: 'multi-line-centering',
          name: 'Multi-Line Centering',
          violates: 'SZ2',
          symptom:
            'Using items-center on a row whose text wraps, leaving the leading icon floating between lines.',
          remedy:
            'Use items-start and place the icon in a 1lh box aligned to the first line of text.',
        },
        {
          id: 'multi-primary-competition',
          name: 'Multi-Primary Competition',
          violates: 'CG',
          symptom:
            'Rendering two or more Button variant="solid" ink actions inside the same viewport band.',
          remedy:
            'Keep one solid primary action per band and step secondary commands down to soft, outline, or ghost.',
        },
        {
          id: 'raised-active-nav-row',
          name: 'Raised Active Nav Row',
          violates: 'BL1',
          symptom:
            'Highlighting selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised instead of the muted state layer.',
          remedy:
            'Apply the muted bg-fill-selected state layer for active sidebar and navigation list rows across both light and dark themes.',
        },
        {
          id: 'decorative-chromaticity',
          name: 'Decorative Chromaticity',
          violates: 'CG',
          symptom:
            'Applying status or category hues to decorative banners, brand tints, or neutral chrome.',
          remedy:
            'Keep chrome neutral monochrome ink; reserve color exclusively for state (status) and classification (category).',
        },
      ],
    },
  },
  pagePolicies: {
    title: 'Domain G: Page Layout & Shell Policies (PL1-PL6)',
    summary:
      'App shells, purpose-built page layouts, and core structural primitives share four page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.',
    pageWidths: [
      {
        token: 'page-narrow',
        rem: '52rem',
        px: '832px',
        useCase: 'Settings forms, single-column wizards, status pages, and focused reading flows.',
      },
      {
        token: 'page-md',
        rem: '64rem',
        px: '1024px',
        useCase: 'Activity feeds, checkout flows, and moderate two-column product screens.',
      },
      {
        token: 'page-lg',
        rem: '72rem',
        px: '1152px',
        useCase:
          'Resource detail views, pricing comparisons, documentation guides, and editorial chapters.',
      },
      {
        token: 'page-xl',
        rem: '80rem',
        px: '1280px',
        useCase:
          'Executive dashboards, telemetry stages, data collections, and marketplace galleries.',
      },
      {
        token: 'full',
        rem: '100%',
        px: '100%',
        useCase: 'Full-bleed workspace shells, kanban boards, calendars, and workbenches.',
      },
    ],
    shellDimensions: [
      {
        token: 'shell-header-h',
        cssVar: '--cs-shell-header-h',
        px: 48,
        role: 'Sticky application top bar and AppShellSidebarHeader baseline height.',
      },
      {
        token: 'shell-rail',
        cssVar: '--cs-shell-rail',
        px: 60,
        role: 'Optional far-left product or organization icon rail via AppShellRail.',
      },
      {
        token: 'shell-sidebar-sm',
        cssVar: '--cs-shell-sidebar-sm',
        px: 220,
        role: 'Compact AppShellSidebar width and secondary navigation rail.',
      },
      {
        token: 'shell-sidebar-md',
        cssVar: '--cs-shell-sidebar-md',
        px: 248,
        role: 'Standard AppShellSidebar width and AutoGrid small card minimum width.',
      },
      {
        token: 'shell-list',
        cssVar: '--cs-shell-list',
        px: 320,
        role: 'Standard AutoGrid medium item width and master list pane width.',
      },
      {
        token: 'shell-list-lg',
        cssVar: '--cs-shell-list-lg',
        px: 360,
        role: 'Wide AutoGrid large item width and spacious list pane width.',
      },
      {
        token: 'shell-inspector',
        cssVar: '--cs-shell-inspector',
        px: 320,
        role: 'Trailing inspector width in AppShellAside (width="inspector") and SplitLayout rails.',
      },
      {
        token: 'shell-toc',
        cssVar: '--cs-shell-toc',
        px: 200,
        role: 'Sticky on-this-page outline width in AppShellAside (width="toc") and SplitLayout (ratio="main-toc").',
      },
    ],
    policies: [
      {
        id: 'PL1',
        title: 'Page Width 4-Tier Tokens',
        rule: 'Constrain centered page content with PageContainer or the four semantic max-w-page-* tokens (max-w-page-narrow 52rem, max-w-page-md 64rem, max-w-page-lg 72rem, max-w-page-xl 80rem) or full for full-bleed workspaces; never write ad-hoc max-w-[Nrem] page wrappers.',
      },
      {
        id: 'PL2',
        title: 'Shell Chrome Proportions',
        rule: 'Size persistent shell chrome from the --cs-shell-* tokens (48px sticky header, 60px optional AppShellRail, 220px/248px navigation sidebar, 320px/360px list/grid tracks, 320px inspector, 200px outline rail) so landmarks remain stable across routes.',
      },
      {
        id: 'PL3',
        title: 'Responsive Collapse & Gutters',
        rule: 'Collapse layout chrome progressively across four breakpoints: below 720px display typography steps down one tier, below 900px AppShell sidebars collapse into a Sheet and SplitLayout / ResizableSplit stack vertically, below 1024px inspector splits stack when stackBelow="lg", and below 1280px AppShellAside rails hide. Scale horizontal gutters from 16px to 32px in product views and from 24px to 48px in editorial views.',
      },
      {
        id: 'PL4',
        title: 'Single Scroll Owner & Sticky Offset Contract',
        rule: 'Give each independent vertical or horizontal region inside a workspace shell a single scroll owner (min-h-0 flex-1 overflow-y-auto, or AppShell with contained=true) to avoid nested double scrollbars. Offset sticky inner headers, rails, and SplitLayout columns by var(--cs-shell-header-h, 48px).',
      },
      {
        id: 'PL5',
        title: 'Core Structure vs. Product Composition',
        rule: 'Core @caustic-ui/react ships domain-agnostic Layout Primitives (11) and the unified AppShell. Compose domain-specific workspace shells and page templates in product code from these primitives rather than adding custom shell wrappers.',
      },
      {
        id: 'PL6',
        title: 'Grid-Track vs Token Policy',
        rule: 'Custom CSS Grid track templates (grid-cols-[...] and grid-rows-[...]) are legitimate for proportional pane splits and asymmetric columns, while container max-widths, paddings, and gaps must use PageContainer and semantic tokens (max-w-page-*, p-*, gap-*).',
      },
    ],
  },
});

/** The domain names `caustic grammar <domain>` accepts, in output order. Help text and agent instructions read this list. */
export const GRAMMAR_DOMAIN_IDS: readonly string[] = [
  ...Object.keys(designGrammar.domains),
  'page-layout',
];

/** "N-domain design grammar (a, b, …)", built from GRAMMAR_DOMAIN_IDS so the count and names never drift. */
export function grammarDomainsLine(): string {
  return `${GRAMMAR_DOMAIN_IDS.length}-domain design grammar (${GRAMMAR_DOMAIN_IDS.join(', ')})`;
}

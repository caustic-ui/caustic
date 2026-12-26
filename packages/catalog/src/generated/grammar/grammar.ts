// Generated from @caustic-ui/ir — do not edit by hand.
// Caustic Design Grammar v2 — single source of truth (pure TypeScript + Zod).
// Encodes the generative design domains (GRAMMAR_DOMAIN_IDS lists them)
// so agents, docs, and static checkers read one typed definition. Values are named, never written as pixels: theme
// tokens (field-md, text-body), space roles (gap-header-body, p-card), or invariants a theme must not change ({ value, unit,
// reason }). `pnpm catalog:check` fails on any other number (grammar-values.ts).
import { z } from 'zod';
import {
  COMPONENT_EMPHASIS,
  CONCENTRIC_INNER_RADIUS,
  EMPHASIS_ROLE_IDS,
  EMPHASIS_ROLES,
  EMPHASIS_RUNGS,
  FOLD_ITEM_LIMIT,
  FOLD_LINE_LIMIT,
  SIGNALS_PER_GROUP,
  SURFACE_SCOPES,
  TYPE_ROLES_PER_REGION,
  type EmphasisRole,
  type EmphasisRung,
} from '../foundation/style-vocab.ts';
import {
  ICON_TEXT_RATIO,
  PAGE_WIDTH_TOKENS,
  RADIUS_TOKENS,
  OFF_POLAR_STEPS_PX,
  SPACE_CANONICAL_PX,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  SURFACE_RATIOS,
  TEXT_ICON_PAIR,
  THEME_TOKENS,
  TYPE_STEP_DOWN,
  type PageWidthToken,
  type RadiusTokenId,
  type SpaceRole,
  type ThemeToken,
} from '../foundation/token-scales.generated.ts';
import {
  ClauseExpression,
  GapRoleRef,
  InsetRoleRef,
  Invariant,
  SpaceRoleRef,
  ThemeTokenRef,
  type ClauseExpressionGrammar,
  type InvariantGrammar,
  type SpaceRoleOrNone,
} from './grammar-values.ts';
import { UNIT_ARCHETYPES, UnitArchetypeSchema, type UnitArchetype } from './units/index.ts';

export { RADIUS_TOKENS, type RadiusTokenId };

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

/** Every clause (BL1, SL3, a mood invariant, a page policy …) may say how it shows in light and dark. */
function clause<T extends z.ZodRawShape>(shape: T) {
  return z.object({ ...shape, expression: ClauseExpression.optional() });
}

/** Fields every clause carries. */
export interface ClauseGrammar {
  expression?: ClauseExpressionGrammar | undefined;
}

// ---- Domain A: Boundary & Surface Law (BL1-BL3) ----

const SurfaceMode = z.object({
  code: z.enum(['M1', 'M2', 'M3']),
  id: z.enum(['unframed', 'standalone-matte', 'framed-bento-shell']),
  name: z.string(),
  surfaces: z.string(),
  outerBezel: InsetRoleRef.nullable(),
  gap: z.record(z.string(), GapRoleRef),
  innerPad: InsetRoleRef.nullable(),
  concentricRule: z.string(),
  guidance: z.string(),
});

const BoundaryDomain = z.object({
  id: z.literal('boundary'),
  title: z.string(),
  BL1: clause({
    title: z.string(),
    escalationOrder: z.tuple([z.literal('space'), z.literal('surface'), z.literal('hairline')]),
    hairline: Invariant,
    rule: z.string(),
    neverDuplicate: z.array(z.string()),
  }),
  BL2: clause({
    title: z.string(),
    rule: z.string(),
    modes: uniqueBy(SurfaceMode, (m) => m.id, 'surface mode'),
  }),
  BL3: clause({
    title: z.string(),
    symmetricBandRule: z.object({
      role: GapRoleRef,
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
  role: SpaceRoleRef,
});

/** The raw spacing steps: their name is their size (gap-24 is 24px), so they are invariants, not theme values. */
const RawLadder = z.object({
  steps: z.array(z.number()).min(1),
  offLadder: z.array(z.number()),
  unit: z.literal('px'),
  reason: z.string().min(1),
});

const SpatialDomain = z.object({
  id: z.literal('spatial'),
  title: z.string(),
  SL1: clause({
    title: z.string(),
    rule: z.string(),
    forbiddenSiblingUtilities: z.array(z.string()),
    legalMarginExemptions: uniqueBy(MarginExemption, (m) => m.id, 'margin exemption'),
  }),
  SL2: clause({
    title: z.string(),
    minTierJumpRatio: z.number(),
    lockupToControlJumpRatio: z.number(),
    lockupToControlExample: z.string(),
    lockupRole: GapRoleRef,
    controlRole: GapRoleRef,
    rule: z.string(),
  }),
  SL3: clause({
    title: z.string(),
    rule: z.string(),
    namingRule: z.string(),
    matrix: uniqueBy(SpatialDecisionRow, (r) => r.id, 'spatial decision row'),
    surfaceRatios: z
      .array(z.object({ role: GapRoleRef, insetRatio: z.number().positive() }))
      .min(1),
    ratioRule: z.string(),
    densityNote: z.string(),
  }),
  SL4: clause({
    title: z.string(),
    insetRoles: z.array(InsetRoleRef).min(1),
    gapRoles: z.array(GapRoleRef).min(1),
    steps: z.array(ThemeTokenRef).min(1),
    padSteps: z.array(ThemeTokenRef).min(1),
    ladder: RawLadder,
    rule: z.string(),
  }),
});

// ---- Domain C: Sizing & Density Law (SZ1-SZ3) ----

const SizingFamily = z.object({
  id: z.string(),
  name: z.string(),
  heights: z.record(z.string(), z.union([ThemeTokenRef, Invariant])),
  defaultSize: z.string().nullable(),
  compact: z.string().nullable(),
  notes: z.string(),
});

const SizingDomain = z.object({
  id: z.literal('sizing'),
  title: z.string(),
  SZ1: clause({
    title: z.string(),
    rule: z.string(),
    families: uniqueBy(SizingFamily, (f) => f.id, 'sizing family'),
  }),
  SZ2: clause({
    title: z.string(),
    iconScale: z.record(z.string(), ThemeTokenRef),
    iconBoxRule: z.string(),
    multiLineAlignment: z.string(),
    hitTargetFloor: Invariant,
    boxSizingInvariant: z.literal('border-box'),
  }),
  SZ3: clause({
    title: z.string(),
    rule: z.string(),
    iconTextRatio: z.number(),
    pairs: z.array(
      z.object({
        text: ThemeTokenRef,
        icon: ThemeTokenRef,
        iconOnly: ThemeTokenRef.optional(),
      }),
    ),
    labelRule: z.string(),
    iconOnlyRule: z.string(),
    bareRule: z.string(),
    emphasisRule: z.string(),
    ownBoxRule: z.string(),
  }),
});

// ---- Domain D: Typography & Pairing Grammar (TL1-TL5) ----

const TypeRoleStep = z.object({
  role: z.string(),
  family: z.enum(['ui', 'mono']),
  token: ThemeTokenRef,
  weight: z.number(),
  trackingEm: z.number(),
  stepsDownTo: ThemeTokenRef.optional(),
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
  TL1: clause({
    title: z.string(),
    minFloor: Invariant,
    responsiveBreakpoint: Invariant,
    responsiveRule: z.string(),
    uiScale: uniqueBy(TypeRoleStep, (s) => s.role, 'UI type role'),
    codeScale: uniqueBy(TypeRoleStep, (s) => s.role, 'code type role'),
  }),
  TL2: clause({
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
      emphasis: z.object({
        token: ThemeTokenRef,
        utility: z.literal('font-emphasis'),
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
  TL3: clause({
    title: z.string(),
    rule: z.string(),
    maxRolesPerRegion: Invariant,
    pairings: uniqueBy(TypographicPairing, (p) => p.code, 'typographic pairing'),
  }),
  TL4: clause({
    title: z.string(),
    headingWrap: z.string(),
    ligatureSuppression: z.object({
      fromToken: ThemeTokenRef,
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
  TL5: clause({
    title: z.string(),
    paragraphRule: z.string(),
    paragraphGapRatio: z.number(),
    emphasisRule: z.string(),
    headingRule: z.string(),
    voiceRule: z.string(),
    nestingRule: z.string(),
  }),
});

// ---- Domain E: Geometry & Concentricity Law (GL1-GL3) ----

const GeometryDomain = z.object({
  id: z.literal('geometry'),
  title: z.string(),
  GL1: clause({
    title: z.string(),
    squircleMultiplier: z.number(),
    fallbackScale: z.number(),
    radii: z.array(ThemeTokenRef).min(1),
    fullRadiusRule: z.string(),
  }),
  GL2: clause({
    title: z.string(),
    formula: z.string(),
    concentricInnerRadius: z.record(z.enum(RADIUS_TOKENS), z.enum(RADIUS_TOKENS)),
    nestingRule: z.string(),
  }),
  GL3: clause({
    title: z.string(),
    rule: z.string(),
    restingCue: z.string(),
    floatingCues: z.array(z.string()),
  }),
});

// ---- Domain G: Emphasis Law (EL1-EL3) ----

const EmphasisRoleRow = z.object({
  id: z.enum(EMPHASIS_ROLE_IDS),
  rung: z.enum(EMPHASIS_RUNGS),
  use: z.string(),
  /** Components that play the role when no variant is set. */
  components: z.array(z.string()),
});

const EmphasisDomain = z.object({
  id: z.literal('emphasis'),
  title: z.string(),
  EL1: clause({
    title: z.string(),
    ladder: z.tuple([z.literal('ghost'), z.literal('soft'), z.literal('solid')]),
    rule: z.string(),
    outlineRule: z.string(),
    neverDuplicate: z.array(z.string()),
  }),
  EL2: clause({
    title: z.string(),
    rule: z.string(),
    roles: uniqueBy(EmphasisRoleRow, (r) => r.id, 'emphasis role'),
    nestingRule: z.string(),
  }),
  EL3: clause({
    title: z.string(),
    rule: z.string(),
    maxVariantsPerBand: Invariant,
  }),
});

// ---- Domain F: Creative Composition Grammar (CG) ----

const MoodInvariant = clause({
  id: z.string(),
  title: z.string(),
  rule: z.string(),
});

const AntiPattern = clause({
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
  archetypes: uniqueBy(UnitArchetypeSchema, (a) => a.id, 'archetype'),
  antiPatterns: uniqueBy(AntiPattern, (a) => a.id, 'anti-pattern'),
});

// ---- Domain H: Alignment Law (AL1-AL3) ----

const AlignmentDomain = z.object({
  id: z.literal('alignment'),
  title: z.string(),
  AL1: clause({
    title: z.string(),
    rule: z.string(),
    facelessRule: z.string(),
    formula: z.string(),
    applyRule: z.string(),
    clipRule: z.string(),
  }),
  AL2: clause({
    title: z.string(),
    rule: z.string(),
    formula: z.string(),
    sourceRule: z.string(),
  }),
  AL3: clause({
    title: z.string(),
    stackRule: z.string(),
    rowRule: z.string(),
    controlRule: z.string(),
    handleRule: z.string(),
  }),
});

// ---- Domain I: Focus Law (IL1) ----

const FocusDomain = z.object({
  id: z.literal('focus'),
  title: z.string(),
  IL1: clause({
    title: z.string(),
    rule: z.string(),
    containerRule: z.string(),
    ringRule: z.string(),
  }),
});

// ---- Domain J: Disclosure Law (DL1-DL3) ----

const DisclosureDomain = z.object({
  id: z.literal('disclosure'),
  title: z.string(),
  DL1: clause({
    title: z.string(),
    rule: z.string(),
    openItems: Invariant,
    openLines: Invariant,
  }),
  DL2: clause({
    title: z.string(),
    rule: z.string(),
    openRule: z.string(),
    ownerRule: z.string(),
    statusRule: z.string(),
    placeRule: z.string(),
    applyRule: z.string(),
  }),
  DL3: clause({
    title: z.string(),
    rule: z.string(),
    signalsPerGroup: Invariant,
    chromeRule: z.string(),
    purposeRule: z.string(),
    choiceRule: z.string(),
  }),
});

// ---- Domain K: Page Layout & Shell Policies (PL1-PL9) ----

const PageWidthTier = z.object({
  token: z.enum(PAGE_WIDTH_TOKENS),
  useCase: z.string(),
});

const ShellDimension = z.object({
  token: ThemeTokenRef,
  cssVar: z.string(),
  role: z.string(),
});

const PageLayoutPolicy = clause({
  id: z.string().regex(/^PL\d+$/),
  title: z.string(),
  rule: z.string(),
  breakpoints: z.record(z.string(), Invariant).optional(),
  gutters: z.record(z.string(), z.tuple([ThemeTokenRef, ThemeTokenRef])).optional(),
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
  outerBezel: SpaceRoleOrNone | null;
  gap: Record<string, SpaceRoleOrNone>;
  innerPad: SpaceRoleOrNone | null;
  concentricRule: string;
  guidance: string;
}

export interface BoundaryDomainGrammar {
  id: 'boundary';
  title: string;
  BL1: ClauseGrammar & {
    title: string;
    escalationOrder: ['space', 'surface', 'hairline'];
    hairline: InvariantGrammar;
    rule: string;
    neverDuplicate: string[];
  };
  BL2: ClauseGrammar & {
    title: string;
    rule: string;
    modes: SurfaceModeGrammar[];
  };
  BL3: ClauseGrammar & {
    title: string;
    symmetricBandRule: {
      role: SpaceRoleOrNone;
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
  SL1: ClauseGrammar & {
    title: string;
    rule: string;
    forbiddenSiblingUtilities: string[];
    legalMarginExemptions: {
      id: 'reset' | 'auto' | 'negative-bleed' | 'design-allow';
      pattern: string;
      purpose: string;
    }[];
  };
  SL2: ClauseGrammar & {
    title: string;
    minTierJumpRatio: number;
    lockupToControlJumpRatio: number;
    lockupToControlExample: string;
    /** The roles of the lockup-to-control example, so the output can show their sizes. */
    lockupRole: SpaceRoleOrNone;
    controlRole: SpaceRoleOrNone;
    rule: string;
  };
  SL3: ClauseGrammar & {
    title: string;
    rule: string;
    /** How a role name reads: singular inside, plural between equals, A-B between two parts, <part>-items. */
    namingRule: string;
    matrix: {
      id: string;
      relationship: string;
      tier: string;
      role: SpaceRoleOrNone;
    }[];
    /** Roles sized as a share of the surface inset (header-body, blocks, body-footer). */
    surfaceRatios: { role: SpaceRoleOrNone; insetRatio: number }[];
    ratioRule: string;
    /** Which density values the CSS ships today. */
    densityNote: string;
  };
  SL4: ClauseGrammar & {
    title: string;
    insetRoles: SpaceRoleOrNone[];
    gapRoles: SpaceRoleOrNone[];
    steps: ThemeToken[];
    /** Surface and control padding steps (pad-*). */
    padSteps: ThemeToken[];
    ladder: RawLadderGrammar;
    rule: string;
  };
}

/** The raw spacing ladder: canonical steps and the off-ladder steps kept for audited micro-geometry. */
export interface RawLadderGrammar {
  steps: number[];
  offLadder: number[];
  unit: 'px';
  reason: string;
}

export interface SizingDomainGrammar {
  id: 'sizing';
  title: string;
  SZ1: ClauseGrammar & {
    title: string;
    rule: string;
    families: {
      id: string;
      name: string;
      /** Theme tokens, or invariants for the families whose height never follows density. */
      heights: Record<string, ThemeToken | InvariantGrammar>;
      defaultSize: string | null;
      /** How compact density changes the family, or null when it does not. */
      compact: string | null;
      notes: string;
    }[];
  };
  SZ2: ClauseGrammar & {
    title: string;
    iconScale: Record<string, ThemeToken>;
    iconBoxRule: string;
    multiLineAlignment: string;
    hitTargetFloor: InvariantGrammar;
    boxSizingInvariant: 'border-box';
  };
  SZ3: ClauseGrammar & {
    title: string;
    rule: string;
    /** Icon size over font size, before snapping to the icon scale. */
    iconTextRatio: number;
    /** The icon token of each type role, and the one of an icon-only button whose label would have that role. */
    pairs: { text: ThemeToken; icon: ThemeToken; iconOnly?: ThemeToken | undefined }[];
    labelRule: string;
    iconOnlyRule: string;
    bareRule: string;
    emphasisRule: string;
    ownBoxRule: string;
  };
}

export interface TypeRoleStepGrammar {
  role: string;
  family: 'ui' | 'mono';
  token: ThemeToken;
  weight: number;
  trackingEm: number;
  /** The role whose size this role takes below the responsive breakpoint (one tier down). */
  stepsDownTo?: ThemeToken | undefined;
}

export interface TypographyDomainGrammar {
  id: 'typography';
  title: string;
  TL1: ClauseGrammar & {
    title: string;
    minFloor: InvariantGrammar;
    responsiveBreakpoint: InvariantGrammar;
    responsiveRule: string;
    uiScale: TypeRoleStepGrammar[];
    codeScale: TypeRoleStepGrammar[];
  };
  TL2: ClauseGrammar & {
    title: string;
    weights: {
      regular: { value: 400; utility: 'font-normal'; uses: string };
      medium: { value: 500; utility: 'font-medium'; uses: string };
      /** The one heavier weight. A theme sets it, so the grammar names the token and not a number. */
      emphasis: { token: ThemeToken; utility: 'font-emphasis'; uses: string };
      banned: string[];
    };
    inkHierarchy: { tier: number; token: string; role: string }[];
    slotSpecificityRule: string;
  };
  TL3: ClauseGrammar & {
    title: string;
    rule: string;
    /** Text roles one region may show; code roles do not count. */
    maxRolesPerRegion: InvariantGrammar;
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
  TL4: ClauseGrammar & {
    title: string;
    headingWrap: string;
    ligatureSuppression: {
      fromToken: ThemeToken;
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
  TL5: ClauseGrammar & {
    title: string;
    paragraphRule: string;
    /** Paragraph gap over the leading (line height minus font size). */
    paragraphGapRatio: number;
    emphasisRule: string;
    headingRule: string;
    voiceRule: string;
    nestingRule: string;
  };
}

export interface GeometryDomainGrammar {
  id: 'geometry';
  title: string;
  GL1: ClauseGrammar & {
    title: string;
    squircleMultiplier: number;
    fallbackScale: number;
    radii: ThemeToken[];
    fullRadiusRule: string;
  };
  GL2: ClauseGrammar & {
    title: string;
    formula: string;
    concentricInnerRadius: Record<RadiusTokenId, RadiusTokenId>;
    nestingRule: string;
  };
  GL3: ClauseGrammar & {
    title: string;
    rule: string;
    restingCue: string;
    floatingCues: string[];
  };
}

export interface EmphasisDomainGrammar {
  id: 'emphasis';
  title: string;
  EL1: ClauseGrammar & {
    title: string;
    ladder: ['ghost', 'soft', 'solid'];
    rule: string;
    /** When the edge variant fits; it is an exception, not a rung. */
    outlineRule: string;
    neverDuplicate: string[];
  };
  EL2: ClauseGrammar & {
    title: string;
    rule: string;
    roles: { id: EmphasisRole; rung: EmphasisRung; use: string; components: string[] }[];
    /** What a container inside another surface takes. */
    nestingRule: string;
  };
  EL3: ClauseGrammar & {
    title: string;
    rule: string;
    maxVariantsPerBand: InvariantGrammar;
  };
}

export interface CompositionDomainGrammar {
  id: 'composition';
  title: string;
  moodInvariants: (ClauseGrammar & { id: string; title: string; rule: string })[];
  archetypes: UnitArchetype[];
  antiPatterns: (ClauseGrammar & {
    id: string;
    name: string;
    violates: string;
    symptom: string;
    remedy: string;
  })[];
}

export interface AlignmentDomainGrammar {
  id: 'alignment';
  title: string;
  AL1: ClauseGrammar & {
    title: string;
    rule: string;
    /** What a control without a visible face lines up, and what one with a face does. */
    facelessRule: string;
    formula: string;
    applyRule: string;
    clipRule: string;
  };
  AL2: ClauseGrammar & {
    title: string;
    rule: string;
    formula: string;
    sourceRule: string;
  };
  AL3: ClauseGrammar & {
    title: string;
    stackRule: string;
    rowRule: string;
    controlRule: string;
    handleRule: string;
  };
}

export interface FocusDomainGrammar {
  id: 'focus';
  title: string;
  IL1: ClauseGrammar & {
    title: string;
    rule: string;
    containerRule: string;
    ringRule: string;
  };
}

export interface DisclosureDomainGrammar {
  id: 'disclosure';
  title: string;
  DL1: ClauseGrammar & {
    title: string;
    rule: string;
    /** Items up to this count stay on the page. */
    openItems: InvariantGrammar;
    /** Lines of text up to this count stay on the page. */
    openLines: InvariantGrammar;
  };
  DL2: ClauseGrammar & {
    title: string;
    rule: string;
    /** The two cases in which the system may open a fold. */
    openRule: string;
    ownerRule: string;
    statusRule: string;
    /** An element keeps its place and height through its states. */
    placeRule: string;
    applyRule: string;
  };
  DL3: ClauseGrammar & {
    title: string;
    rule: string;
    signalsPerGroup: InvariantGrammar;
    chromeRule: string;
    purposeRule: string;
    choiceRule: string;
  };
}

export interface PageWidthTierGrammar {
  token: PageWidthToken;
  useCase: string;
}

export interface ShellDimensionGrammar {
  token: ThemeToken;
  cssVar: string;
  role: string;
}

export interface PageLayoutPolicyGrammar extends ClauseGrammar {
  id: string;
  title: string;
  rule: string;
  /** Viewport widths the policy switches at; a theme does not move them. */
  breakpoints?: Record<string, InvariantGrammar> | undefined;
  /** Horizontal gutter range per view kind, as the first and last size step. */
  gutters?: Record<string, [ThemeToken, ThemeToken]> | undefined;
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
    emphasis: EmphasisDomainGrammar;
    alignment: AlignmentDomainGrammar;
    focus: FocusDomainGrammar;
    disclosure: DisclosureDomainGrammar;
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
    emphasis: EmphasisDomain,
    alignment: AlignmentDomain,
    focus: FocusDomain,
    disclosure: DisclosureDomain,
  }),
  pagePolicies: PagePolicies,
});

const rolesOfKind = (kind: 'gap' | 'inset'): SpaceRole[] =>
  SPACE_ROLES.filter(
    (r) => SPACE_ROLE_SCALE[r].kind === kind || SPACE_ROLE_SCALE[r].kind === 'both',
  );

const themeToken = (name: string): ThemeToken | undefined => THEME_TOKENS.find((t) => t === name);

/** Every type role with the icon token named after it. The tokens hold the result of SZ3, so no size is written here. */
const TEXT_ICON_PAIRS: { text: ThemeToken; icon: ThemeToken; iconOnly?: ThemeToken }[] =
  Object.keys(TEXT_ICON_PAIR).flatMap((role) => {
    const text = themeToken(`text-${role}`);
    const icon = themeToken(`icon-${role}`);
    const iconOnly = themeToken(`icon-only-${role}`);
    if (text === undefined || icon === undefined) return [];
    return [{ text, icon, ...(iconOnly === undefined ? {} : { iconOnly }) }];
  });

const BREAKPOINT_REASON =
  'Viewport widths where the layout components switch; a theme changes sizes, not these switch points.';

export const designGrammar: DesignGrammar = DesignGrammar.parse({
  version: '2.1.0',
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
        hairline: {
          value: 1,
          unit: 'px',
          reason:
            'Same in every theme and density (border, divide-y); thicker lines read as frames.',
        },
        rule: 'Separate content using the weakest sufficient boundary signal in order: Space -> Surface -> Hairline. Never combine redundant boundaries for the same grouping.',
        neverDuplicate: [
          'Do not add a default outline border to a resting bg-surface sheet sitting on bg-bg; surface contrast already defines the boundary.',
          'Do not nest a bordered card inside another card.',
          'Never put a third enclosure inside two others: count every surface, tray and bordered box around the content, and separate the innermost group with space instead.',
          'Do not combine a resting hairline edge with a floating drop shadow on the same element.',
          'Do not stack border and recessed fill emphasis on the same control: SegmentedControl soft uses a borderless recessed track with a flat thumb (zero thumb shadow or ring), outline uses a bordered transparent track, and ghost is bare trackless; Button and IconButton keep soft, outline, and ghost visually distinct.',
          'Never highlight selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised; always use the muted bg-fill-selected state layer across light and dark themes.',
        ],
      },
      BL2: {
        title: '3-Mode Surface-Gap Inversion Matrix',
        rule: 'Higher framing tightness inverts external gaps: unframed content breathes with wide gaps, standalone matte cards use medium gaps, and framed bento trays collapse to p-tray and gap-bento-tiles while sheets keep full p-card padding.',
        modes: [
          {
            code: 'M1',
            id: 'unframed',
            name: 'Unframed',
            surfaces: 'bg-bg',
            outerBezel: null,
            gap: { block: 'sections', section: 'page-sections' },
            innerPad: null,
            concentricRule: 'n/a',
            guidance:
              'Content sits directly on bg-bg separated by rhythm and optional symmetric hairlines.',
          },
          {
            code: 'M2',
            id: 'standalone-matte',
            name: 'Standalone Matte',
            surfaces: 'bg-surface on bg-bg',
            outerBezel: null,
            gap: { grid: 'cards', editorial: 'sections' },
            innerPad: 'card',
            concentricRule: 'radius-md',
            guidance:
              'Independent resting matte sheets on bg-bg with no outer tray and no default outline border.',
          },
          {
            code: 'M3',
            id: 'framed-bento-shell',
            name: 'Framed Bento Shell',
            surfaces: 'bg-bg-sunken + hairline border-subtle tray wrapping bg-surface sheets',
            outerBezel: 'tray',
            gap: { tile: 'bento-tiles' },
            innerPad: 'card',
            concentricRule:
              'outer - tray inset = inner (radius-lg -> radius-md, radius-xl -> radius-lg)',
            guidance:
              'Recessed tray tightly hugs bright matte sheets with a p-tray outer bezel and gap-bento-tiles between tiles while inner sheet content keeps full p-card padding.',
          },
        ],
      },
      BL3: {
        title: 'Hairline Governance',
        symmetricBandRule: {
          role: 'divider',
          classes: 'gap-divider + border-t border-border-subtle pt-divider',
          rule: 'Separate equal vertical bands with the divider role above the rule (gap) and below it (top padding): a line has no inside, so the space is the same on both of its sides.',
        },
        cardBorderRule:
          'Resting bg-surface cards on bg-bg carry no default outline border; apply shadow-edge only when a resting sheet sits on a same-luminance surface.',
        tableHeaderRule:
          'Do not paint table headers with a heavy bg-bg-sunken fill; keep the header light and separate it from rows with a single hairline border-border-subtle bottom rule.',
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
              'Only by the padding the element has on that side (AL1), so its content stays on the edge while its face reaches outward: a ghost control through inset, a hover row, a divided footer or full-bleed divider that pads its content back in. Any other distance is an offset picked by eye.',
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
          'gap-title-desc (title + description) -> gap-blocks (stacked control)',
        lockupRole: 'title-desc',
        controlRole: 'blocks',
        rule: 'Every step up in structural hierarchy at least doubles the separation so grouping reads instantly; roles keep this order in every density.',
      },
      SL3: {
        title: 'Relationship-to-Role Decision Table',
        rule: 'Pick the role by relationship; the theme and density set its size.',
        namingRule:
          'A role name says which relationship it spaces. A singular word is the inside of that thing (p-card), also when the thing has a name of two words (py-code-body is the inside of a code body). A plural is the space between equals (gap-cards). A-B is the space between two different parts, in reading order (gap-icon-text). <part>-items is the space between the mixed items inside one part (gap-header-items). The only modifiers are -sm and -side (side by side instead of stacked). Choose the role whose relationship matches, never one that happens to have the same size; when its size looks wrong, report the mismatch instead of borrowing another role. Layout primitives (AutoGrid, Switcher, ScrollRail, Separator) have no role of their own: they take a gap option and the caller picks the role.',
        densityNote:
          'Set data-density on the root element: "compact" or "spacious"; without it the default column applies. Every role follows, and so do the utilities built on them. Compact is the default page one step closer: control, field and row heights step down, insets and gaps narrow together, and the parts of a surface keep their share of its inset. Spacious gives air between surfaces only: cards, columns, sections, page sections, turns and the section and page insets grow, while heights and everything inside a surface keep the default. data-density="desktop" is about field heights and keeps the default spacing. Density belongs to the root element; a nested element cannot set its own.',
        matrix: [
          {
            id: 'editorial-2-tone',
            relationship: 'Editorial 2-Tone title + subtitle',
            tier: 'T0',
            role: 'none',
          },
          {
            id: 'control-lockup',
            relationship: 'Title + description lockup',
            tier: 'T0',
            role: 'title-desc',
          },
          {
            id: 'display-lockup',
            relationship:
              'Largest display title (text-display-lg) with its eyebrow and description',
            tier: 'T2',
            role: 'display-desc',
          },
          {
            id: 'display-lockup-sm',
            relationship: 'Display title (text-display) with its eyebrow and description',
            tier: 'T1',
            role: 'display-desc-sm',
          },
          {
            id: 'field-label',
            relationship: 'Label above its field',
            tier: 'T1',
            role: 'label-field',
          },
          {
            id: 'field-label-side',
            relationship: 'Label beside its control',
            tier: 'T2',
            role: 'label-field-side',
          },
          {
            id: 'label-value',
            relationship: 'Name and value on one line (a price row, a fact row)',
            tier: 'T2',
            role: 'label-value',
          },
          {
            id: 'field-help',
            relationship: 'Field to its help or error text',
            tier: 'T0',
            role: 'field-help',
          },
          {
            id: 'icon-label',
            relationship: 'Icon to text',
            tier: 'T1',
            role: 'icon-text',
          },
          {
            id: 'small-icon-label',
            relationship: 'Small icon to text (badges, breadcrumbs, help text)',
            tier: 'T0',
            role: 'icon-text-sm',
          },
          {
            id: 'media-label',
            relationship: 'Avatar, thumbnail or large icon to text',
            tier: 'T2',
            role: 'media-text',
          },
          {
            id: 'inline-group',
            relationship: 'Chips, badges and meta items on a line',
            tier: 'T1',
            role: 'chips',
          },
          {
            id: 'button-row',
            relationship:
              'Buttons in a row, the same as the gap between icon and label inside them (small buttons: buttons-sm)',
            tier: 'T1',
            role: 'buttons',
          },
          {
            id: 'button-groups',
            relationship: 'Button group to button group',
            tier: 'T2',
            role: 'button-groups',
          },
          {
            id: 'icon-button-row',
            relationship: 'Icon buttons in a toolbar',
            tier: 'T0',
            role: 'icon-buttons',
          },
          {
            id: 'list-rows',
            relationship: 'List and table rows',
            tier: 'T0',
            role: 'rows',
          },
          {
            id: 'text-rows',
            relationship: 'Lines of text with no inset of their own (bulleted items, fact rows)',
            tier: 'T1',
            role: 'text-rows',
          },
          {
            id: 'option-rows',
            relationship: 'Options in a menu, select or navigation list',
            tier: 'T0',
            role: 'options',
          },
          {
            id: 'row-groups',
            relationship: 'Groups of list rows',
            tier: 'T1',
            role: 'row-groups',
          },
          {
            id: 'header-items',
            relationship: 'Items inside one header row',
            tier: 'T2',
            role: 'header-items',
          },
          {
            id: 'footer-items',
            relationship: 'Items inside one footer row (links, a note and its action)',
            tier: 'T2',
            role: 'footer-items',
          },
          {
            id: 'label-to-control',
            relationship: 'Content blocks in a body; lockup to stacked control',
            tier: 'T3',
            role: 'blocks',
          },
          {
            id: 'section-header-to-content',
            relationship: 'Heading of an unframed section to its content',
            tier: 'T3',
            role: 'heading-content',
          },
          {
            id: 'form-field-stack',
            relationship: 'Field to field (fieldset to fieldset: fieldsets)',
            tier: 'T3',
            role: 'fields',
          },
          {
            id: 'surface-header-body',
            relationship: 'Surface header to body',
            tier: 'T3',
            role: 'header-body',
          },
          {
            id: 'surface-body-footer',
            relationship: 'Surface body to footer',
            tier: 'T3',
            role: 'body-footer',
          },
          {
            id: 'divider',
            relationship: 'Above and below a horizontal rule (gap above, padding below)',
            tier: 'T3',
            role: 'divider',
          },
          {
            id: 'surface-internal-padding',
            relationship: 'Card padding (dialogs and sheets: dialog)',
            tier: 'T3',
            role: 'card',
          },
          {
            id: 'top-bar-sides',
            relationship:
              'Inset of a bar: top bar, action bar, pane footer (px-bar alone when a shell size sets the height)',
            tier: 'T3',
            role: 'bar',
          },
          {
            id: 'code-body',
            relationship:
              'Edge of a code or diff body to its first and last line (py-code-body; the lines pad their own sides)',
            tier: 'T1',
            role: 'code-body',
          },
          {
            id: 'anchor-popup',
            relationship:
              'Anchor to the box that floats beside it (a listbox, a calendar), set as its offset and never as a gap between siblings',
            tier: 'T1',
            role: 'anchor-popup',
          },
          {
            id: 'choice-tiles',
            relationship: 'Choice tiles in a grid',
            tier: 'T3',
            role: 'tiles',
          },
          {
            id: 'card-grid',
            relationship: 'Card grid (bento tiles: bento-tiles)',
            tier: 'T4',
            role: 'cards',
          },
          {
            id: 'columns',
            relationship: 'Large columns side by side',
            tier: 'T4',
            role: 'columns',
          },
          {
            id: 'column-sections',
            relationship: 'Sections inside one column',
            tier: 'T4',
            role: 'sections',
          },
          {
            id: 'page-section-separation',
            relationship: 'Top-level page sections',
            tier: 'T5',
            role: 'page-sections',
          },
          {
            id: 'conversation-turns',
            relationship: 'Conversation turns (lines in a turn: turn-items; tool rows: tool-rows)',
            tier: 'T4',
            role: 'turns',
          },
        ],
        surfaceRatios: Object.entries(SURFACE_RATIOS).map(([role, insetRatio]) => ({
          role,
          insetRatio,
        })),
        ratioRule:
          'header-body, blocks and body-footer are a share of the surface inset: the share of the inset, rounded to a multiple of four pixels with a tie going up. Their default is the share of the card inset, so a smaller surface gets proportionally smaller parts. A surface states its inset once with the utility surface-inset-<default inset in pixels> and pads itself with p-surface, or with an inset role of the same size (surface-inset-24 with p-card); gap-header-body, gap-blocks and gap-body-footer inside it follow. The stated inset narrows with compact density as the inset roles do, so a raw padding step beside it would fall out of proportion. A horizontal rule between two parts of a surface takes divider on both sides, never more than the inset of that surface.',
      },
      SL4: {
        title: 'Space Roles, Size Steps & Raw Steps',
        insetRoles: rolesOfKind('inset'),
        gapRoles: rolesOfKind('gap'),
        steps: THEME_TOKENS.filter((t) => t.startsWith('gap-')),
        padSteps: THEME_TOKENS.filter((t) => t.startsWith('pad-')),
        ladder: {
          steps: [...SPACE_CANONICAL_PX],
          offLadder: [...OFF_POLAR_STEPS_PX],
          unit: 'px',
          reason:
            'A raw step is named by its size (gap-24 is 24px), so it is the same in every theme and density.',
        },
        rule: 'Name layout spacing by role. Each role points at a step on the canonical ladder, and a theme rescales the size steps the roles use. Where one size of a component is a role and the sizes beside it are not, those use density steps (px-step-<default size in pixels>), which narrow in compact density with the role, so the sizes stay apart and in order. Off-ladder raw steps are only for audited micro-geometry inside primitives; layout gaps and paddings never use them.',
      },
    },

    sizing: {
      id: 'sizing',
      title: 'Sizing & Density Law (SZ1-SZ3)',
      SZ1: {
        title: '4-Family Screen Sizing & Density Scale',
        rule: 'Each component family scales height, horizontal padding, text role, and icon size together so sizes stay visually proportional.',
        families: [
          {
            id: 'field-and-button',
            name: 'Field & Button',
            heights: { xs: 'field-xs', sm: 'field-sm', md: 'field-md', lg: 'field-lg' },
            defaultSize: 'md',
            compact: 'One notch down (field-compact).',
            notes:
              'Buttons use the whole ladder; field family controls (Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, DatePicker, PickerTrigger) use field-sm to field-lg in outline, soft, or ghost variants. SegmentedControl matches the field heights with a p-segment-pad track; ToggleGroup and ButtonGroup share that track pad with field-compact items. Large controls step up text and icon together (text-prose + size-icon-prose).',
          },
          {
            id: 'static-badge',
            name: 'Static Badge',
            heights: { xs: 'control-xs', sm: 'control-sm', md: 'control-md', lg: 'control-lg' },
            defaultSize: 'xs',
            compact:
              'Follows the control tokens, so badges keep their proportion to neighbouring controls.',
            notes:
              'Non-interactive status, count, and category pills; never used as clickable filters.',
          },
          {
            id: 'interactive-chip',
            name: 'Interactive Chip',
            heights: { xs: 'control-sm', sm: 'control-md', md: 'control-lg', lg: 'field-md' },
            defaultSize: 'sm',
            compact:
              'Follows the control tokens like the controls beside it; an interactive chip never goes under the hit-target floor (SZ2).',
            notes:
              'Interactive filter, toggle, and removable chips; xs starts at the interactive hit-target floor in the default density.',
          },
          {
            id: 'row',
            name: 'Row (List & Table)',
            heights: {
              xs: 'row-xs',
              sm: 'row-sm',
              md: 'row-md',
              lg: 'row-lg',
              xl: 'row-xl',
              '2xl': 'row-2xl',
            },
            defaultSize: 'md',
            compact: 'One notch down (row-compact).',
            notes:
              'Table, list, and option rows default to row-md, matching text-body and the field-md trigger height. Menu, NavList, and ListRowButton option rows step row-xs to row-lg (while field-backed Select and Combobox follow the field ladder); Timeline selectable rows use a single canonical solid inverted look (no variant prop).',
          },
        ],
      },
      SZ2: {
        title: 'Icon Box Alignment, Stroke Scaling, Hit Target Floor & Box-Sizing',
        iconScale: { xs: 'icon-xs', sm: 'icon-sm', md: 'icon-md', lg: 'icon-lg', xl: 'icon-xl' },
        iconBoxRule:
          'Wrap leading and trailing icons next to text in a 1lh box (h-[1lh]) so the glyph centers optically on the text cap height. Scale 24x24 icon strokes proportionally (1.5 for default and muted, a one-pixel line at icon-md; 1.85 or Optical Solid for selected; never non-scaling-stroke) so dense glyphs stay crisp without merging at icon-xs to icon-md.',
        multiLineAlignment:
          'Use items-start whenever accompanying text can wrap to multiple lines; reserve items-center strictly for single-line controls.',
        hitTargetFloor: {
          value: 24,
          unit: 'px',
          reason: 'WCAG 2.2 target size; no theme or density shrinks it.',
        },
        boxSizingInvariant: 'border-box',
      },
      SZ3: {
        title: 'Icon Size by Text Role',
        rule: 'An icon takes its size from the text beside it: the font size times the ratio, snapped to the nearest step of the icon scale. Name it by the role (size-icon-body with text-body), and a theme that changes the type scale moves the icon with the text.',
        iconTextRatio: ICON_TEXT_RATIO,
        pairs: TEXT_ICON_PAIRS,
        labelRule:
          'In a row with more than one text, the label decides, not the meta or the shortcut after it.',
        iconOnlyRule:
          'A button without a label takes one step more than the same button with one (size-icon-only-body), because the icon carries the weight of the label too. IconButton does this for you.',
        bareRule:
          'Icons have no background. A tile behind an icon is for the face of an object, the way an avatar is for a person, and one kind of object keeps one icon everywhere.',
        emphasisRule:
          'Emphasise an icon with size or with the selected stroke (SZ2), never with a background colour.',
        ownBoxRule:
          'A mark inside its own control (the check of a checkbox, the circle of a step), a drag handle and a picture above centred text follow their box and not the text.',
      },
    },

    typography: {
      id: 'typography',
      title: 'Typography & Pairing Grammar (TL1-TL5)',
      TL1: {
        title: 'Type Floor, 10-Step UI Scale & Responsive Step-Down',
        minFloor: {
          value: 12,
          unit: 'px',
          reason: 'Smaller text stops being legible.',
        },
        responsiveBreakpoint: {
          value: 720,
          unit: 'px',
          reason:
            'The compact breakpoint (breakpoint.compact in the tokens); a theme changes sizes, not this switch point.',
        },
        responsiveRule:
          'Below the responsive breakpoint, the top four roles (display-lg, display, stat, title-lg) step down one tier.',
        uiScale: [
          { role: 'caption', family: 'ui', token: 'text-caption', weight: 400, trackingEm: 0.01 },
          { role: 'small', family: 'ui', token: 'text-small', weight: 400, trackingEm: 0.005 },
          { role: 'body', family: 'ui', token: 'text-body', weight: 400, trackingEm: 0 },
          { role: 'prose', family: 'ui', token: 'text-prose', weight: 400, trackingEm: 0.005 },
          {
            role: 'title-sm',
            family: 'ui',
            token: 'text-title-sm',
            weight: 500,
            trackingEm: -0.01,
          },
          { role: 'title', family: 'ui', token: 'text-title', weight: 400, trackingEm: -0.015 },
          {
            role: 'title-lg',
            family: 'ui',
            token: 'text-title-lg',
            weight: 400,
            trackingEm: -0.015,
            stepsDownTo: TYPE_STEP_DOWN['text-title-lg'],
          },
          {
            role: 'stat',
            family: 'ui',
            token: 'text-stat',
            weight: 400,
            trackingEm: -0.02,
            stepsDownTo: TYPE_STEP_DOWN['text-stat'],
          },
          {
            role: 'display',
            family: 'ui',
            token: 'text-display',
            weight: 400,
            trackingEm: -0.02,
            stepsDownTo: TYPE_STEP_DOWN['text-display'],
          },
          {
            role: 'display-lg',
            family: 'ui',
            token: 'text-display-lg',
            weight: 400,
            trackingEm: -0.025,
            stepsDownTo: TYPE_STEP_DOWN['text-display-lg'],
          },
        ],
        codeScale: [
          { role: 'code-sm', family: 'mono', token: 'text-code-sm', weight: 400, trackingEm: 0 },
          { role: 'code', family: 'mono', token: 'text-code', weight: 400, trackingEm: 0 },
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
          emphasis: {
            token: 'weight-emphasis',
            utility: 'font-emphasis',
            uses: 'Emphasised words inside body text, with primary ink (TL5). Not for headings, labels or buttons.',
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
        rule: 'Pair hierarchy through size and ink contrast rather than heavy weights. A region combines one pairing for its title with one for its content; tell further levels apart by ink, not by another size.',
        maxRolesPerRegion: {
          value: TYPE_ROLES_PER_REGION,
          unit: 'count',
          reason:
            'The richest pairing needs three text roles (cells, headers and sub-labels of a data table), and the title above it adds one. A role beyond that is a size without a level of its own; code roles name a voice and do not count.',
        },
        pairings: [
          {
            code: 'TL3-1',
            id: 'editorial-2-tone',
            name: 'Editorial 2-Tone',
            primarySlot:
              'text-display / text-title-lg / text-title font-normal text-text text-balance',
            secondarySlot:
              'Same or one-step smaller role, font-normal text-text-secondary text-pretty',
            gapRule: 'none (zero gap; line-height provides the cadence)',
            notes:
              'Headline and continuation lead read as one calm editorial statement in two ink tones.',
          },
          {
            code: 'TL3-2',
            id: 'label-description-lockup',
            name: 'Label + Description Lockup',
            primarySlot: 'text-body font-medium text-text',
            secondarySlot: 'text-small font-normal text-text-secondary text-pretty',
            gapRule:
              'gap-title-desc between label and description; gap-blocks before stacked controls',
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
            gapRule:
              'gap-title-desc eyebrow-to-stat or gap-blocks card internal stack inside p-card',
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
              'Row height row-md (compact density steps it down); hairline border-border-subtle row dividers',
            notes: 'Avoid bolding primary table columns or shading headers with bg-bg-sunken.',
          },
        ],
      },
      TL4: {
        title: 'Wrapping, Ligatures, Measure, Tracking & Hangul',
        headingWrap:
          'Apply text-balance to multi-word headings and titles (title-sm through display-lg).',
        ligatureSuppression: {
          fromToken: 'text-title-lg',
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
      TL5: {
        title: 'Long-Form Reading Rhythm',
        paragraphRule:
          'Separate paragraphs with space, never with a looser line height. The space comes from the type, so density does not narrow it.',
        paragraphGapRatio: 2,
        emphasisRule:
          'Emphasised words inside body text take the emphasis weight and primary ink together (font-emphasis text-text). On a surface whose text has its own ink, such as a soft status notice or an inverse surface, they keep that ink.',
        headingRule:
          'Headings, labels and buttons stay on font-normal and font-medium. A heading takes font-emphasis only when those two cannot show the difference, and the reason is recorded next to it.',
        voiceRule:
          'When one flow mixes kinds of content (a reply, a thought, a tool result), tell each kind apart with one signal: material, size or ink. Do not add a rule or a border on top of it.',
        nestingRule:
          'Show nesting with an indent before a vertical rule: space first, then surface, then a line (BL1).',
      },
    },

    geometry: {
      id: 'geometry',
      title: 'Geometry & Concentricity Law (GL1-GL3)',
      GL1: {
        title: 'Squircle Radius Scale',
        squircleMultiplier: 1.65,
        fallbackScale: 0.941,
        radii: THEME_TOKENS.filter((t) => t.startsWith('radius-')),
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
        restingCue: 'shadow-edge (inset border-subtle hairline)',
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
          rule: 'At most one Button solid ink action per viewport band, and one more in each open floating layer (dialog, sheet, popover, side panel), because a layer is a band of its own. Reserve variant="solid" for primary CTAs (Button, IconButton), Toast surface, and ColorPicker popup surface; non-CTA display and inspector primitives (including AgentRequest with soft, outline, or ghost) use soft, outline, or ghost, while single-design components (FloatingBar, Calendar, SidePanel, Timeline, Progress, Separator, and solid-track Slider) expose no variant prop. The role of an action picks its rung (EL2): solid for the primary action, soft for a secondary one, ghost for a quiet one; never combine border and fill emphasis on one control.',
        },
        {
          id: 'opaque-matte-surfaces',
          title: 'Opaque 4-step matte surfaces',
          rule: 'Layer surfaces cleanly across bg-sunken -> bg -> surface -> surface-raised without backdrop blur or translucent chrome noise. Selected or active sidebar and navigation list rows use the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes.',
        },
        {
          id: 'hairline-diagram-language',
          title: 'Hairline diagram grammar',
          rule: 'Structural diagrams use hairline strokes with vector-effect="non-scaling-stroke", 0.1 4 dotted guides with round caps, and hollow junction nodes filled with their parent surface.',
        },
        {
          id: 'calm-typography',
          title: 'Calm typography',
          rule: 'Establish hierarchy through scale, measure, and five-tier ink contrast with regular (400) headings/body and medium (500) labels. Emphasised words inside body text take the emphasis weight; never shout with semibold or bold.',
        },
        {
          id: 'identity-hues',
          title: 'Identity hues',
          rule: 'Colour may tell objects of one kind apart (people, branches, series), and only with category hues. Give them out in one fixed order: the category numbers from the first, or, where status colours stand beside them, with green, yellow and coral last. An object keeps its hue on every screen, also when the objects around it are filtered, sorted or removed, so store the hue with the object and never derive it from its place in a list. Tell apart no more objects by colour than there are category hues: past that, use a name, an avatar or a position, never a repeated or a mixed hue.',
        },
      ],
      archetypes: [...UNIT_ARCHETYPES],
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
            'Combining shadow-edge or a hairline border with shadow-sm/md/lg on the same resting or floating element.',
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
            'Maintain at least a 2x jump ratio across tiers and 4x (gap-title-desc -> gap-blocks) from lockup to stacked control.',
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
          id: 'tiled-glyph',
          name: 'Tiled Glyph',
          violates: 'SZ3',
          symptom:
            'Putting every icon of a list, a menu or a feature row on its own coloured tile, so the tiles are seen before the words.',
          remedy:
            'Set the icon bare beside its label at the size of the text role; keep a tile only for the face of an object.',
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
            'Keep one solid primary action per band and per open floating layer, and step the others down to soft or ghost.',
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
          id: 'stroke-escalation',
          name: 'Stroke Escalation',
          violates: 'EL1',
          symptom:
            'Adding a border to a control or a container to make it stand out, or picking outline as a step between soft and solid.',
          remedy:
            'Raise emphasis by fill: move one rung up (ghost, soft, solid), and keep outline for a boundary on a surface of the same lightness.',
        },
        {
          id: 'nested-outline',
          name: 'Nested Outline',
          violates: 'EL1',
          symptom:
            'Two containers one level apart that both draw a line, which reads as a wireframe.',
          remedy:
            'Keep one line per nesting chain: when the parent has a line, separate the child by fill or space.',
        },
        {
          id: 'variant-drift',
          name: 'Variant Drift',
          violates: 'EL3',
          symptom:
            'The same notice or the same field shown in a different variant from screen to screen or band to band.',
          remedy:
            'Pick the variant by role (EL2) and leave it unset where the default fits, so equal roles look equal.',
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
        {
          id: 'ghost-offset',
          name: 'Ghost Offset',
          violates: 'AL1',
          symptom:
            'A control without a face sits on the edge with its box, so its label or glyph floats inward by its own side padding.',
          remedy:
            'Put the label or glyph on the edge with inset and let the hover plate reach outward; never hide the offset with a margin picked by eye.',
        },
        {
          id: 'axis-drift',
          name: 'Axis Drift',
          violates: 'AL3',
          symptom:
            'Stacked regions with different widths or centre lines, or rows of one list with different heights or side padding.',
          remedy:
            'Give stacked siblings one width and one centre line, and set row height and side padding once on the list.',
        },
        {
          id: 'region-focus',
          name: 'Region Focus',
          violates: 'IL1',
          symptom:
            'A focus ring around a whole pane or scroll region that holds controls of its own.',
          remedy:
            'Send focus straight to the controls inside; leave a region in the tab order only while it overflows and holds nothing operable.',
        },
        {
          id: 'weight-only-emphasis',
          name: 'Weight-only Emphasis',
          violates: 'TL5',
          symptom:
            'Marking a phrase in secondary body text with a heavier weight alone, or with font-medium, so it hardly stands out, least of all in Hangul.',
          remedy:
            'Give the phrase the emphasis weight and primary ink together: font-emphasis text-text.',
        },
        {
          id: 'railed-nesting',
          name: 'Railed Nesting',
          violates: 'TL5',
          symptom:
            'Drawing a vertical line beside a nested reply, thought or list to show that it belongs to the text above.',
          remedy: 'Indent the nested block and leave out the line.',
        },
        {
          id: 'hidden-navigation',
          name: 'Hidden Navigation',
          violates: 'PL3',
          symptom:
            'A desktop screen that shows a menu button where its main navigation or its search should be.',
          remedy:
            'Show the main destinations and the search from the split breakpoint up, and collapse them into a sheet only below the shell breakpoint.',
        },
        {
          id: 'floating-columns',
          name: 'Floating Columns',
          violates: 'PL7',
          symptom:
            'Panes of one workspace set apart by a gap, each with its own frame or corners, so they float like separate cards.',
          remedy: 'Let the panes touch and draw one hairline on the edge they share.',
        },
        {
          id: 'duplicate-entry',
          name: 'Duplicate Entry',
          violates: 'PL9',
          symptom:
            'Two or more buttons on one screen that open the same pane, such as one in the header and one in the sidebar.',
          remedy: 'Keep the entry closest to where the pane opens and remove the others.',
        },
        {
          id: 'hollow-accordion',
          name: 'Hollow Accordion',
          violates: 'DL1',
          symptom:
            'Folding a few lines or a handful of items, which leaves a stack of closed rows with next to nothing behind them.',
          remedy: 'Show the content under a plain heading, and fold only what is long.',
        },
        {
          id: 'auto-collapse-flicker',
          name: 'Auto-Collapse Flicker',
          violates: 'DL2',
          symptom:
            'A row that is open while it runs and folds by itself when it is done, so the page jumps under the reader.',
          remedy:
            'Leave the open state alone when the status changes, and open with revealOn only when the person is needed.',
        },
        {
          id: 'signal-noise',
          name: 'Signal Noise',
          violates: 'DL3',
          symptom: 'Rows or headers with several dots, chips and badges side by side.',
          remedy:
            'Keep the signal that changes what the reader does next, and move the others into an overflow control or plain text.',
        },
        {
          id: 'narrated-chrome',
          name: 'Narrated Chrome',
          violates: 'DL3',
          symptom:
            'A header or a sidebar that describes its state in sentences, or announces that there is nothing to show.',
          remedy:
            'Say it with a count or an icon, and show nothing when there is nothing to report.',
        },
      ],
    },

    emphasis: {
      id: 'emphasis',
      title: 'Emphasis Law (EL1-EL3)',
      EL1: {
        title: 'Emphasis Ladder',
        ladder: ['ghost', 'soft', 'solid'],
        rule: 'Emphasis rises by fill: ghost has none, soft lays a quiet fill, solid inverts to ink. A theme changes how a rung is drawn, never which rung a role takes.',
        outlineRule:
          'outline is not a rung. It is the hairline of BL1 on a control or a container, the exception for a boundary on a surface of the same lightness, where a fill alone would not show.',
        neverDuplicate: [
          'Never give one element the same emphasis twice, by a fill and by a border.',
          'Never draw a line on two containers one level apart: when the parent has a line, the child separates by fill or space.',
          'Never add a border to raise emphasis; move one rung up instead.',
        ],
        expression: {
          light: 'soft is a fill with no line, on fields, notices and containers alike.',
          dark: 'Containers and notices are a fill with no line; only a soft field draws one faint line (field-edge), because its fill sits close to the page.',
        },
      },
      EL2: {
        title: 'Role-to-Rung Matrix',
        rule: 'Pick the variant by the role the element plays, not by the component or the look. The default variant of every component is the rung of its role, so leave variant unset unless the element plays another role.',
        roles: EMPHASIS_ROLE_IDS.map((id) => ({
          id,
          rung: EMPHASIS_ROLES[id].rung,
          use: EMPHASIS_ROLES[id].use,
          components: Object.entries(COMPONENT_EMPHASIS)
            .filter(([, spec]) => spec.roles[0] === id)
            .map(([name]) => name),
        })),
        nestingRule: `${Object.entries(COMPONENT_EMPHASIS)
          .filter(([, spec]) => spec.nests)
          .map(([name]) => name)
          .join(
            ', ',
          )} take the nested-container rung on their own inside another surface (${SURFACE_SCOPES.join(', ')}). Separate the nested group with its own heading and space.`,
      },
      EL3: {
        title: 'Rung Uniformity',
        rule: 'Inside one band the same role takes the same rung, and one component shows at most two variants. A third one means a role was picked by look.',
        maxVariantsPerBand: {
          value: 2,
          unit: 'count',
          reason:
            'With three looks of one component side by side no look carries a meaning; no theme changes that.',
        },
      },
    },

    alignment: {
      id: 'alignment',
      title: 'Alignment Law (AL1-AL3)',
      AL1: {
        title: 'Optical Start Edge',
        rule: 'A region has one start edge. Every child lines up on it by the ink the eye sees, not by its box; the end edge follows the same rule.',
        facelessRule:
          'A control with no face at rest (ghost) puts its label or glyph on the edge, and its hover plate reaches outward. A control with a visible face puts that face on the edge.',
        formula: 'outward distance = side padding of the control at its size and density',
        applyRule:
          'Set inset="start", "end" or "both" on a ghost Button or IconButton. On an element of your own, bleed by the same inset role it pads with (-mx-<role> with px-<role>).',
        clipRule:
          'A container that clips or scrolls keeps side padding for the outward distance and the focus ring; without it the plate and the ring are cut.',
      },
      AL2: {
        title: 'Leading-Slot Column',
        rule: 'When a group opens with a leading icon or media slot, everything below the title (body, fields, button row) starts on the text column of the title, not under the slot.',
        formula: 'indent = leading slot size + space between the slot and the title',
        sourceRule:
          'Take both parts from the tokens the title row uses, so the column holds in every density, or place the content in the same grid column as the title.',
      },
      AL3: {
        title: 'Shared Axis',
        stackRule: 'Sibling regions stacked in one flow share one width and one centre line.',
        rowRule:
          'Rows of one list share one height and one side padding; the heading row of a group is no exception.',
        controlRule:
          'Controls from different owners on one line, such as window controls beside application controls, share the centre line of the first row. Move the control to that line; never shrink it to fit.',
        handleRule:
          'A point that moves something, such as a resize handle, sits exactly on the centre of the line it moves.',
      },
    },

    focus: {
      id: 'focus',
      title: 'Focus Law (IL1)',
      IL1: {
        title: 'Focus Lands on Operables',
        rule: 'Keyboard focus goes only to what can be operated.',
        containerRule:
          'A container such as a scroll region or a pane takes focus only while its content overflows and holds nothing operable, so a keyboard can still scroll it. Once a control appears inside, the control is the tab stop.',
        ringRule:
          'Focus is one line on one element, never two. A control wears one band in a mid neutral (focus-ring) that hugs its own edge without a gap, covers that edge, and keeps 3:1 against the surface it sits on. On a button filled with ink or a solid tone the band stands wholly outside the edge, still without a gap, because the fill would hide the half that covers it. A text field has a caret, so it keeps its quiet edge and adds only a soft halo outside it (focus-field); a trigger that opens a list has no caret and takes the band. The band follows the box of one control and shares its corner centre (GL2). A scroll region that takes focus, or a control inside a parent that clips, draws the band inside its own edge.',
      },
    },

    disclosure: {
      id: 'disclosure',
      title: 'Disclosure Law (DL1-DL3)',
      DL1: {
        title: 'Fold Threshold',
        rule: 'Fold only what saves the reader time. A short list or a short text stays open on the page, because a closed row costs a press and says less than the content it hides.',
        openItems: {
          value: FOLD_ITEM_LIMIT,
          unit: 'count',
          reason:
            'Items up to this number are read in one look, so they are never folded; a count does not change with the theme.',
        },
        openLines: {
          value: FOLD_LINE_LIMIT,
          unit: 'count',
          reason:
            'Lines of text at the body measure up to this number take about the room of the closed row that would hide them.',
        },
      },
      DL2: {
        title: 'State Ownership & Lifecycle Invariance',
        rule: 'The system may open a fold; only the person closes it.',
        openRule:
          'The system opens a fold in two cases: something in it waits for the person (an approval, a failure to look at), or a link or a search result leads into it, which opens every fold above the target.',
        ownerRule:
          'Once open, a fold belongs to the person. It stays open when the cause is gone, and a fold the person closed stays closed while the cause lasts. Restoring the state after a reload gives back the last choice of the person, so it is not an exception.',
        statusRule:
          'A plain change of status (waiting, running, done) never opens or closes anything.',
        placeRule:
          'An element keeps its place and its height while it waits, runs, finishes or fails. Only the inside of its status slot changes.',
        applyRule:
          'Pass revealOn="attention" or revealOn="navigate" to the folding component: it opens, and has no way to close. Do not derive open from a status.',
      },
      DL3: {
        title: 'Signal Budget',
        rule: 'A dot, a chip and a badge are signals without a sentence. One group carries one of them; the rest go into an overflow control (OverflowCluster) or become plain text.',
        signalsPerGroup: {
          value: SIGNALS_PER_GROUP,
          unit: 'count',
          reason:
            'With several signals side by side none of them says where to look first; no theme changes that.',
        },
        chromeRule:
          'Chrome such as a header or a sidebar speaks in numbers and icons, never in sentences. When it has nothing to report, it shows nothing.',
        purposeRule: 'Every region has a job. Leave out a band or a head that has none.',
        choiceRule: 'Offer one default and one alternative. Further choices go behind one control.',
      },
    },
  },
  pagePolicies: {
    title: 'Domain K: Page Layout & Shell Policies (PL1-PL9)',
    summary:
      'App shells, purpose-built page layouts, and core structural primitives share four page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.',
    pageWidths: [
      {
        token: 'page-narrow',
        useCase: 'Settings forms, single-column wizards, status pages, and focused reading flows.',
      },
      {
        token: 'page-md',
        useCase: 'Activity feeds, checkout flows, and moderate two-column product screens.',
      },
      {
        token: 'page-lg',
        useCase:
          'Resource detail views, pricing comparisons, documentation guides, and editorial chapters.',
      },
      {
        token: 'page-xl',
        useCase:
          'Executive dashboards, telemetry stages, data collections, and marketplace galleries.',
      },
      {
        token: 'full',
        useCase: 'Full-bleed workspace shells, kanban boards, calendars, and workbenches.',
      },
    ],
    shellDimensions: [
      {
        token: 'shell-header-h',
        cssVar: '--cs-shell-header-h',
        role: 'Sticky application top bar and AppShellSidebarHeader baseline height.',
      },
      {
        token: 'shell-rail',
        cssVar: '--cs-shell-rail',
        role: 'Optional far-left product or organization icon rail via AppShellRail.',
      },
      {
        token: 'shell-sidebar-sm',
        cssVar: '--cs-shell-sidebar-sm',
        role: 'Compact AppShellSidebar width and secondary navigation rail.',
      },
      {
        token: 'shell-sidebar-md',
        cssVar: '--cs-shell-sidebar-md',
        role: 'Standard AppShellSidebar width and AutoGrid small card minimum width.',
      },
      {
        token: 'shell-list',
        cssVar: '--cs-shell-list',
        role: 'Standard AutoGrid medium item width and master list pane width.',
      },
      {
        token: 'shell-list-lg',
        cssVar: '--cs-shell-list-lg',
        role: 'Wide AutoGrid large item width and spacious list pane width.',
      },
      {
        token: 'shell-inspector',
        cssVar: '--cs-shell-inspector',
        role: 'Trailing inspector width in AppShellAside (width="inspector") and SplitLayout rails.',
      },
      {
        token: 'shell-toc',
        cssVar: '--cs-shell-toc',
        role: 'Sticky on-this-page outline width in AppShellAside (width="toc") and SplitLayout (ratio="main-toc").',
      },
    ],
    policies: [
      {
        id: 'PL1',
        title: 'Page Width 4-Tier Tokens',
        rule: 'Constrain centered page content with PageContainer or the four semantic max-w-page-* tokens or full for full-bleed workspaces; never write ad-hoc max-w-[Nrem] page wrappers.',
      },
      {
        id: 'PL2',
        title: 'Shell Chrome Proportions',
        rule: 'Size persistent shell chrome from the shell-* tokens below so landmarks remain stable across routes.',
      },
      {
        id: 'PL3',
        title: 'Responsive Collapse & Gutters',
        rule: 'Collapse layout chrome progressively across four breakpoints: below type display typography steps down one tier, below shell AppShell sidebars collapse into a Sheet and SplitLayout / ResizableSplit stack vertically, below split inspector splits stack when stackBelow="lg", and below aside AppShellAside rails hide. Scale horizontal gutters from px-lg to px-2xl in product views and from px-xl to px-3xl in editorial views. Collapsing is for narrow screens: from the split breakpoint up, the main navigation and the search stay on the screen and are never only behind a button.',
        breakpoints: {
          type: { value: 720, unit: 'px', reason: BREAKPOINT_REASON },
          shell: { value: 900, unit: 'px', reason: BREAKPOINT_REASON },
          split: { value: 1024, unit: 'px', reason: BREAKPOINT_REASON },
          aside: { value: 1280, unit: 'px', reason: BREAKPOINT_REASON },
        },
        gutters: { product: ['gap-lg', 'gap-2xl'], editorial: ['gap-xl', 'gap-3xl'] },
      },
      {
        id: 'PL4',
        title: 'Single Scroll Owner & Sticky Offset Contract',
        rule: 'Give each independent vertical or horizontal region inside a workspace shell a single scroll owner (min-h-0 flex-1 overflow-y-auto, or AppShell with contained=true) to avoid nested double scrollbars. Offset sticky inner headers, rails, and SplitLayout columns by var(--cs-shell-header-h).',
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
      {
        id: 'PL7',
        title: 'Adjacent Panes',
        rule: 'The panes of a workspace are the tightest framing there is, so BL2 taken to its end leaves no space between them: neighbouring panes touch, and one hairline on the shared edge, drawn by one of the two, is all that separates them.',
      },
      {
        id: 'PL8',
        title: 'Chrome Baseline Continuity',
        rule: 'A pane may have a header and a footer of its own. Its header takes the height of the application header (shell-header-h) and the same text baseline, so the bars of all panes read as one line. A pane adds a frame and not a mood: the tone of its surface stays that of the region around it.',
      },
      {
        id: 'PL9',
        title: 'Pane Tiers',
        rule: 'A pane is one of three kinds: always present, called up and docked, or a floating window, which follows the shadow rule of GL3. One entry opens a pane, never two. The minimum width of a pane is a shell token, and the main pane takes the space that is left.',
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

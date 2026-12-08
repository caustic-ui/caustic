// Generated from @caustic-ui/ir — do not edit by hand.
// Canonical Layer 0 vocabulary & React foundation specs consumed by emitters to generate
// packages/react/src/lib/*.generated.ts and machine-readable IR contracts.

export const TONES = ['neutral', 'success', 'warning', 'danger', 'info'] as const;
export type Tone = (typeof TONES)[number];

export const SHADOWS = ['none', 'sm', 'md', 'lg'] as const;
export type Shadow = (typeof SHADOWS)[number];

export const VARIANTS = ['solid', 'subtle', 'soft', 'outline', 'ghost'] as const;
export type Variant = (typeof VARIANTS)[number];

export const FIELD_VARIANTS = ['outline', 'soft', 'ghost'] as const;
export type FieldVariant = (typeof FIELD_VARIANTS)[number];

export const FIELD_SIZES = ['sm', 'md', 'lg'] as const;
export type FieldSize = (typeof FIELD_SIZES)[number];

export const SURFACE_VARIANTS = ['soft', 'outline', 'ghost'] as const;
export type SurfaceVariant = (typeof SURFACE_VARIANTS)[number];

export const CONCENTRIC_INNER_RADIUS: Readonly<Record<string, string>> = {
  none: 'none',
  xs: 'xs',
  sm: 'xs',
  md: 'sm',
  lg: 'md',
  xl: 'lg',
  full: 'full',
};

export interface IconStrokeSpec {
  readonly default: number;
  readonly muted: number;
  readonly selected: number;
  readonly nonScaling: boolean;
}

export const ICON_STROKE_SPEC = {
  default: 1.5,
  muted: 1.5,
  selected: 1.85,
  nonScaling: false,
} as const;

export const CONTROL_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ControlSize = (typeof CONTROL_SIZES)[number];

export const OPTION_ROW_SIZES = ['xs', 'sm', 'md', 'lg'] as const;
export type OptionRowSize = (typeof OPTION_ROW_SIZES)[number];

export const OPTION_ROW_CLASS: Readonly<Record<OptionRowSize, string>> = {
  xs: 'min-h-row-xs gap-8 px-12',
  sm: 'min-h-row-sm gap-8 px-12',
  md: 'min-h-row-md gap-8 px-12',
  lg: 'min-h-row-lg gap-12 px-16',
};

export const LIST_GAPS = ['auto', 'none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ListGap = (typeof LIST_GAPS)[number];

export const CATEGORY_KINDS = ['inject', 'hook', 'drive', 'tool', 'block'] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const KIND_KEY_MAP: Readonly<Record<CategoryKind, string>> = {
  inject: 'cobalt',
  hook: 'yellow',
  drive: 'purple',
  tool: 'green',
  block: 'block',
};

export interface MotionReactSpec {
  readonly ease: {
    readonly standard: readonly [number, number, number, number];
    readonly enter: readonly [number, number, number, number];
    readonly panel: readonly [number, number, number, number];
    readonly exit: readonly [number, number, number, number];
  };
  readonly dur: {
    readonly micro: number;
    readonly enter: number;
    readonly layout: number;
    readonly exit: number;
    readonly exitLayout: number;
  };
  readonly shift: {
    readonly block: number;
    readonly screen: number;
    readonly exit: number;
  };
  readonly enterBlur: number;
}

export const MOTION_REACT_SPEC: MotionReactSpec = {
  ease: {
    standard: [0.2, 0, 0, 1],
    enter: [0.22, 1, 0.36, 1],
    panel: [0.32, 0.72, 0, 1],
    exit: [0.4, 0, 1, 1],
  },
  dur: {
    micro: 0.12,
    enter: 0.2,
    layout: 0.28,
    exit: 0.12,
    exitLayout: 0.18,
  },
  shift: {
    block: 6,
    screen: 8,
    exit: 2,
  },
  enterBlur: 4,
};

/** Luminance delta threshold below parent background for sunken zone detection. */
export const LUMINANCE_SUNKEN_DELTA = -0.012;

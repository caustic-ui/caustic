// Generated from @caustic-ui/ir — do not edit by hand.

export const TONES = ['neutral', 'success', 'warning', 'danger', 'info'] as const;
export type Tone = (typeof TONES)[number];

export const RADII = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'] as const;
export type Radius = (typeof RADII)[number];

export type BlockRadius = Exclude<Radius, 'full'>;
export const BLOCK_RADII: readonly ['none', 'xs', 'sm', 'md', 'lg', 'xl'] = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const satisfies readonly BlockRadius[];

export const SHADOWS = ['none', 'sm', 'md', 'lg'] as const;
export type Shadow = (typeof SHADOWS)[number];

export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type Size = (typeof SIZES)[number];

export const GAPS = ['auto', 'none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export type Gap = (typeof GAPS)[number];

export const VARIANTS = ['solid', 'soft', 'outline', 'ghost'] as const;
export type Variant = (typeof VARIANTS)[number];

export const FIELD_VARIANTS = ['soft', 'outline', 'ghost'] as const;
export type FieldVariant = (typeof FIELD_VARIANTS)[number];

export const FIELD_SIZES = ['sm', 'md', 'lg'] as const;
export type FieldSize = (typeof FIELD_SIZES)[number];

export const SURFACE_VARIANTS = ['soft', 'outline', 'ghost'] as const;
export type SurfaceVariant = (typeof SURFACE_VARIANTS)[number];

export type OptionRowSize = 'xs' | 'sm' | 'md' | 'lg';

export const ICON_STROKE_SPEC = {
  default: 1.5,
  muted: 1.5,
  selected: 1.85,
  nonScaling: false,
} as const;

export const radiusClass: Record<Radius, string> = {
  none: 'rounded-none',
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

export const blockRadiusClass: Record<BlockRadius, string> = {
  none: 'rounded-none',
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
};

export const concentricInnerRadius: Record<Radius, Radius> = {
  none: 'none',
  xs: 'xs',
  sm: 'xs',
  md: 'sm',
  lg: 'md',
  xl: 'lg',
  full: 'full',
};

export const concentricInnerRadiusClass: Record<Radius, string> = {
  none: 'rounded-none',
  xs: 'rounded-xs',
  sm: 'rounded-xs',
  md: 'rounded-sm',
  lg: 'rounded-md',
  xl: 'rounded-lg',
  full: 'rounded-full',
};

export const shadowClass: Record<Shadow, string> = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

export const shadowFlatClass: Record<Shadow, string> = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

export const gapClass: Record<Gap, string> = {
  auto: '',
  none: 'gap-0',
  xs: 'gap-xs',
  sm: 'gap-sm',
  md: 'gap-md',
  lg: 'gap-lg',
  xl: 'gap-xl',
};

export const ANCHOR_GAP: number = 8;

export const sizeNoneClass: Record<Size, string> = {
  xs: '',
  sm: '',
  md: '',
  lg: '',
  xl: '',
};

export const subtleEdgeClass: Record<Tone, string> = {
  neutral: 'inset-ring inset-ring-border',
  success: 'inset-ring inset-ring-success-edge',
  warning: 'inset-ring inset-ring-warning-edge',
  danger: 'inset-ring inset-ring-danger-edge',
  info: 'inset-ring inset-ring-info-edge',
};

export const optionRowSize: Record<OptionRowSize, string> = {
  xs: 'min-h-row-xs gap-8 px-12',
  sm: 'min-h-row-sm gap-8 px-12',
  md: 'min-h-row-md gap-8 px-12',
  lg: 'min-h-row-lg gap-12 px-16',
};

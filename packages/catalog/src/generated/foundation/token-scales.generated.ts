// Generated from @caustic-ui/ir foundation tokens. Do not edit by hand.

export const SPACE_CANONICAL_PX: readonly number[] = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96];

export const SPACE_PX: Readonly<Record<string, number>> = {
  '0': 0,
  '2': 2,
  '4': 4,
  '6': 6,
  '8': 8,
  '10': 10,
  '12': 12,
  '14': 14,
  '16': 16,
  '20': 20,
  '24': 24,
  '28': 28,
  '32': 32,
  '36': 36,
  '40': 40,
  '44': 44,
  '48': 48,
  '56': 56,
  '64': 64,
  '80': 80,
  '96': 96,
};

export const OFF_POLAR_STEPS_PX: readonly number[] = [6, 10, 14, 20];

export const SEMANTIC_GAP_PX: Readonly<Record<string, number>> = {
  'gap-xs': 4,
  'gap-sm': 8,
  'gap-md': 12,
  'gap-lg': 16,
  'gap-xl': 24,
  'gap-2xl': 32,
  'gap-3xl': 48,
  'gap-4xl': 64,
  'gap-5xl': 96,
};

export const SEMANTIC_PAD_PX: Readonly<Record<string, number>> = {
  'p-card-sm': 16,
  'p-card': 24,
  'p-panel': 24,
  'p-section': 48,
  'p-section-lg': 64,
  'p-page': 48,
};

export const GRAMMAR_GAP_ALIASES: Readonly<Record<string, number>> = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
  '5xl': 96,
};

export const SURFACE_PADDINGS_PX: Readonly<Record<string, number>> = {
  'card-sm': 16,
  card: 24,
  panel: 24,
  section: 48,
  'section-lg': 64,
  page: 48,
  'pad-control-x': 12,
  'pad-control-y': 6,
};

export const TYPE_ROLE_NAMES: readonly string[] = [
  'caption',
  'small',
  'body',
  'prose',
  'title-sm',
  'title',
  'title-lg',
  'stat',
  'display',
  'display-lg',
  'code-sm',
  'code',
];

export const TYPE_ROLE_PX: Readonly<Record<string, number>> = {
  'text-caption': 12,
  'text-small': 13,
  'text-body': 14,
  'text-prose': 16,
  'text-title-sm': 16,
  'text-title': 20,
  'text-title-lg': 24,
  'text-stat': 30,
  'text-display': 36,
  'text-display-lg': 48,
  'text-code-sm': 12,
  'text-code': 13,
};

export const RADIUS_TOKENS = [
  'none',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  'full',
] as const;
export type RadiusTokenId = (typeof RADIUS_TOKENS)[number];

export const RADIUS_PX: Readonly<Record<RadiusTokenId, number>> = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

export const SIZE_SCALE_ORDER = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
] as const;
export type SizeScaleStep = (typeof SIZE_SCALE_ORDER)[number];

export const CANONICAL_GAP_TOKENS = [
  'gap-0',
  'gap-2',
  'gap-4',
  'gap-8',
  'gap-12',
  'gap-16',
  'gap-24',
  'gap-32',
  'gap-48',
  'gap-64',
  'gap-96',
] as const;
export type GapToken = (typeof CANONICAL_GAP_TOKENS)[number];

export const CONTAINER_PAD_TOKENS = [
  'none',
  'p-4',
  'p-8',
  'p-12',
  'p-16',
  'p-24',
  'p-32',
  'p-card-sm',
  'p-card',
  'p-panel',
  'p-section',
  'p-section-lg',
  'p-page',
] as const;
export type ContainerPadToken = (typeof CONTAINER_PAD_TOKENS)[number];

export const CONTAINER_PAD_PX: Readonly<Record<ContainerPadToken, number>> = {
  none: 0,
  'p-4': 4,
  'p-8': 8,
  'p-12': 12,
  'p-16': 16,
  'p-24': 24,
  'p-32': 32,
  'p-card-sm': 16,
  'p-card': 24,
  'p-panel': 24,
  'p-section': 48,
  'p-section-lg': 64,
  'p-page': 48,
};

export const PAGE_WIDTH_TOKENS = [
  'page-narrow',
  'page-md',
  'page-lg',
  'page-xl',
  'full',
] as const;
export type PageWidthToken = (typeof PAGE_WIDTH_TOKENS)[number];

export const PAGE_WIDTH_PX: Readonly<Record<Exclude<PageWidthToken, 'full'>, number>> = {
  'page-narrow': 832,
  'page-md': 1024,
  'page-lg': 1152,
  'page-xl': 1280,
};

export const MEASURE_TOKENS = [
  'measure-narrow',
  'measure-body',
  'measure-prose',
  'none',
] as const;
export type MeasureToken = (typeof MEASURE_TOKENS)[number];

export const MEASURE_CH: Readonly<Record<Exclude<MeasureToken, 'none'>, string>> = {
  'measure-narrow': '45ch',
  'measure-body': '60ch',
  'measure-prose': '68ch',
};

export const SEMANTIC_SPACE_STEP_PX: Readonly<Record<string, number>> = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
  '5xl': 96,
};

export const HAIRLINE_LENGTHS_LIST: readonly string[] = [
  '0.5px',
  '1px',
  '1.5px',
  '2px',
];

export const CANONICAL_ELEVATION_KEYS: readonly string[] = [
  'edge',
  'edge-strong',
  'sm',
  'md',
  'lg',
];

export const FONT_SETUP: {
  readonly uiStack: string;
  readonly monoStack: string;
  readonly fontHref: string;
  readonly suitVersion: string;
  readonly suitFontHref: string;
  readonly suitWoff2Url: string;
  readonly suitLicenseUrl: string;
  readonly suitWoff2Sha256: string;
  readonly hangulUnicodeRange: string;
} = {
  uiStack: "\"Geist\", \"SUIT Variable\", \"SUIT\", \"Apple SD Gothic Neo\", \"Malgun Gothic\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
  monoStack: "\"Geist Mono\", ui-monospace, \"SF Mono\", \"Cascadia Code\", Consolas, monospace",
  fontHref: "https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap",
  suitVersion: "2.0.5",
  suitFontHref: "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.css",
  suitWoff2Url: "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.woff2",
  suitLicenseUrl: "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/LICENSE",
  suitWoff2Sha256: "aa894a204d5a6fbae259dac6868d350cbd373a390caee0313f92946af741df23",
  hangulUnicodeRange: "U+1100-11FF, U+3000-303F, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+FF00-FFEF",
};

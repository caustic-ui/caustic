// Generated from @caustic-ui/ir foundation tokens. Do not edit by hand.

export const SPACE_CANONICAL_PX: readonly number[] = [0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96];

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

export const OFF_POLAR_STEPS_PX: readonly number[] = [6, 10, 14];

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
  'gap-20',
  'gap-24',
  'gap-28',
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
  'p-20',
  'p-24',
  'p-28',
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
  'p-20': 20,
  'p-24': 24,
  'p-28': 28,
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

/** Theme tokens the grammar may name: the CSS variable without `--cs-`. Theme input can change their values. */
export const THEME_TOKENS = [
  'gap-xs',
  'gap-sm',
  'gap-md',
  'gap-lg',
  'gap-xl',
  'gap-2xl',
  'gap-3xl',
  'gap-4xl',
  'gap-5xl',
  'pad-control-x',
  'pad-control-y',
  'pad-card-sm',
  'pad-card',
  'pad-panel',
  'pad-section',
  'pad-section-lg',
  'pad-page',
  'radius-none',
  'radius-xs',
  'radius-sm',
  'radius-md',
  'radius-lg',
  'radius-xl',
  'radius-full',
  'control-xs',
  'control-sm',
  'control-md',
  'control-lg',
  'control-xl',
  'control-2xl',
  'field-xs',
  'field-sm',
  'field-md',
  'field-lg',
  'row-xs',
  'row-sm',
  'row-md',
  'row-lg',
  'row-xl',
  'row-2xl',
  'icon-xs',
  'icon-sm',
  'icon-md',
  'icon-lg',
  'icon-xl',
  'text-caption',
  'text-small',
  'text-body',
  'text-prose',
  'text-title-sm',
  'text-title',
  'text-title-lg',
  'text-stat',
  'text-display',
  'text-display-lg',
  'text-code-sm',
  'text-code',
  'page-narrow',
  'page-md',
  'page-lg',
  'page-xl',
  'measure-narrow',
  'measure-body',
  'measure-prose',
  'shell-header-h',
  'shell-rail',
  'shell-sidebar-sm',
  'shell-sidebar-md',
  'shell-list',
  'shell-list-lg',
  'shell-inspector',
  'shell-toc',
  'icon-caption',
  'icon-small',
  'icon-body',
  'icon-prose',
  'icon-title-sm',
  'icon-title',
  'icon-title-lg',
  'icon-stat',
  'icon-display',
  'icon-display-lg',
  'icon-code-sm',
  'icon-code',
  'icon-only-caption',
  'icon-only-small',
  'icon-only-body',
  'icon-only-prose',
  'icon-only-title-sm',
  'icon-only-code-sm',
  'icon-only-code',
  'weight-emphasis',
] as const;
export type ThemeToken = (typeof THEME_TOKENS)[number];

/** Values in the default theme, only for showing "gap-xl (24px by default)". Never compute layout from these. */
export const THEME_TOKEN_DEFAULT: Readonly<Record<ThemeToken, string>> = {
  'gap-xs': '4px',
  'gap-sm': '8px',
  'gap-md': '12px',
  'gap-lg': '16px',
  'gap-xl': '24px',
  'gap-2xl': '32px',
  'gap-3xl': '48px',
  'gap-4xl': '64px',
  'gap-5xl': '96px',
  'pad-control-x': '12px',
  'pad-control-y': '6px',
  'pad-card-sm': '16px',
  'pad-card': '24px',
  'pad-panel': '24px',
  'pad-section': '48px',
  'pad-section-lg': '64px',
  'pad-page': '48px',
  'radius-none': '0px',
  'radius-xs': '6px',
  'radius-sm': '10px',
  'radius-md': '14px',
  'radius-lg': '18px',
  'radius-xl': '24px',
  'radius-full': '999px',
  'control-xs': '20px',
  'control-sm': '24px',
  'control-md': '28px',
  'control-lg': '32px',
  'control-xl': '40px',
  'control-2xl': '48px',
  'field-xs': '28px',
  'field-sm': '32px',
  'field-md': '36px',
  'field-lg': '40px',
  'row-xs': '28px',
  'row-sm': '32px',
  'row-md': '36px',
  'row-lg': '40px',
  'row-xl': '44px',
  'row-2xl': '48px',
  'icon-xs': '12px',
  'icon-sm': '14px',
  'icon-md': '16px',
  'icon-lg': '20px',
  'icon-xl': '24px',
  'text-caption': '12px/16px',
  'text-small': '13px/18px',
  'text-body': '14px/20px',
  'text-prose': '16px/24px',
  'text-title-sm': '16px/22px',
  'text-title': '20px/28px',
  'text-title-lg': '24px/32px',
  'text-stat': '30px/40px',
  'text-display': '36px/44px',
  'text-display-lg': '48px/52px',
  'text-code-sm': '12px/18px',
  'text-code': '13px/24px',
  'page-narrow': '52rem',
  'page-md': '64rem',
  'page-lg': '72rem',
  'page-xl': '80rem',
  'measure-narrow': '45ch',
  'measure-body': '60ch',
  'measure-prose': '68ch',
  'shell-header-h': '48px',
  'shell-rail': '60px',
  'shell-sidebar-sm': '220px',
  'shell-sidebar-md': '248px',
  'shell-list': '320px',
  'shell-list-lg': '360px',
  'shell-inspector': '320px',
  'shell-toc': '200px',
  'icon-caption': '14px',
  'icon-small': '14px',
  'icon-body': '16px',
  'icon-prose': '20px',
  'icon-title-sm': '20px',
  'icon-title': '24px',
  'icon-title-lg': '24px',
  'icon-stat': '24px',
  'icon-display': '24px',
  'icon-display-lg': '24px',
  'icon-code-sm': '14px',
  'icon-code': '14px',
  'icon-only-caption': '16px',
  'icon-only-small': '16px',
  'icon-only-body': '20px',
  'icon-only-prose': '24px',
  'icon-only-title-sm': '24px',
  'icon-only-code-sm': '16px',
  'icon-only-code': '16px',
  'weight-emphasis': '600',
};

/** Values under data-density="compact" in the default theme, for the tokens that density changes. Display only. */
export const THEME_TOKEN_COMPACT: Readonly<Partial<Record<ThemeToken, string>>> = {
  'control-xs': '18px',
  'control-sm': '22px',
  'control-md': '24px',
  'control-lg': '28px',
  'control-xl': '36px',
  'control-2xl': '44px',
  'field-xs': '24px',
  'field-sm': '28px',
  'field-md': '32px',
  'field-lg': '36px',
  'row-xs': '24px',
  'row-sm': '28px',
  'row-md': '32px',
  'row-lg': '36px',
  'row-xl': '40px',
  'row-2xl': '44px',
};

/** Icon size over font size for an icon beside text (SZ3). */
export const ICON_TEXT_RATIO = 1.15;

/** The icon step beside each type role in the default theme: font size x ICON_TEXT_RATIO, snapped to the icon scale. */
export const TEXT_ICON_PAIR: Readonly<Record<string, ThemeToken>> = {
  caption: 'icon-sm',
  small: 'icon-sm',
  body: 'icon-md',
  prose: 'icon-lg',
  'title-sm': 'icon-lg',
  title: 'icon-xl',
  'title-lg': 'icon-xl',
  stat: 'icon-xl',
  display: 'icon-xl',
  'display-lg': 'icon-xl',
  'code-sm': 'icon-sm',
  code: 'icon-sm',
};

/** Below the responsive type breakpoint each of these type roles takes the size of the role it names. */
export const TYPE_STEP_DOWN: Readonly<Partial<Record<ThemeToken, ThemeToken>>> = {
  'text-title-lg': 'text-title',
  'text-stat': 'text-title-lg',
  'text-display': 'text-stat',
  'text-display-lg': 'text-display',
};

/** Space roles: what a gap or an inset is for (gap-header-body, p-dialog). The CSS variable is `--cs-space-<role>`. */
export const SPACE_ROLES = [
  'chip',
  'option',
  'cell',
  'bubble',
  'tooltip',
  'alert',
  'popover',
  'card-sm',
  'card',
  'dialog',
  'panel',
  'bar',
  'tray',
  'code-body',
  'section',
  'page',
  'divider',
  'title-desc',
  'display-desc',
  'display-desc-sm',
  'label-field',
  'label-field-side',
  'label-value',
  'field-help',
  'icon-text',
  'icon-text-sm',
  'media-text',
  'chips',
  'buttons',
  'buttons-sm',
  'button-groups',
  'icon-buttons',
  'rows',
  'text-rows',
  'options',
  'row-groups',
  'fields',
  'fieldsets',
  'header-items',
  'footer-items',
  'header-body',
  'blocks',
  'body-footer',
  'bento-tiles',
  'tiles',
  'cards',
  'columns',
  'heading-content',
  'sections',
  'page-sections',
  'turns',
  'turn-items',
  'tool-rows',
  'anchor-popup',
] as const;
export type SpaceRole = (typeof SPACE_ROLES)[number];

export const SPACE_DENSITIES = ['compact', 'default', 'spacious'] as const;
export type SpaceDensity = (typeof SPACE_DENSITIES)[number];

export interface SpaceDensityValues {
  readonly compact: number;
  readonly default: number;
  readonly spacious: number;
}

export interface SpaceRoleScale extends SpaceDensityValues {
  /** `inset` goes with p-*, px-*, py-*; `gap` goes with gap-*; `both` (divider) goes with either. */
  readonly kind: 'inset' | 'gap' | 'both';
  /** The role whose variable this alias reads; the values are the target's. */
  readonly alias?: SpaceRole;
  /** A share of the surface inset (SURFACE_RATIOS); the values are that share of the card inset per density. */
  readonly ratio?: number;
  /** Two-axis roles (p-cell is y then x): the values above are x, these are y. */
  readonly y?: SpaceDensityValues;
}

/** Pixels per density: `default` is `:root`, the others `data-density="compact"` and `data-density="spacious"` on it. */
export const SPACE_ROLE_SCALE: Readonly<Record<SpaceRole, SpaceRoleScale>> = {
  chip: { kind: 'inset', compact: 4, default: 8, spacious: 8 },
  option: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  cell: { kind: 'inset', compact: 12, default: 16, spacious: 16, y: { compact: 4, default: 8, spacious: 8 } },
  bubble: { kind: 'inset', compact: 12, default: 16, spacious: 16, y: { compact: 8, default: 12, spacious: 12 } },
  tooltip: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  alert: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  popover: { kind: 'inset', compact: 12, default: 16, spacious: 16 },
  'card-sm': { kind: 'inset', compact: 12, default: 16, spacious: 16 },
  card: { kind: 'inset', compact: 16, default: 24, spacious: 24 },
  dialog: { kind: 'inset', compact: 16, default: 24, spacious: 24 },
  panel: { kind: 'inset', compact: 16, default: 24, spacious: 24 },
  bar: { kind: 'inset', compact: 12, default: 16, spacious: 16, y: { compact: 8, default: 12, spacious: 12 } },
  tray: { kind: 'inset', compact: 4, default: 4, spacious: 4 },
  'code-body': { kind: 'inset', compact: 4, default: 8, spacious: 8 },
  section: { kind: 'inset', compact: 32, default: 48, spacious: 64 },
  page: { kind: 'inset', compact: 24, default: 48, spacious: 64 },
  divider: { kind: 'both', compact: 16, default: 24, spacious: 24 },
  'title-desc': { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  'display-desc': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  'display-desc-sm': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'label-field': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'label-field-side': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  'label-value': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'field-help': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  'icon-text': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'icon-text-sm': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  'media-text': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  chips: { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  buttons: { kind: 'gap', compact: 4, default: 8, spacious: 8, alias: 'icon-text' },
  'buttons-sm': { kind: 'gap', compact: 4, default: 4, spacious: 4, alias: 'icon-text-sm' },
  'button-groups': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'icon-buttons': { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  rows: { kind: 'gap', compact: 0, default: 0, spacious: 0 },
  'text-rows': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  options: { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  'row-groups': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  fields: { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  fieldsets: { kind: 'gap', compact: 24, default: 32, spacious: 32 },
  'header-items': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'footer-items': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'header-body': { kind: 'gap', compact: 12, default: 20, spacious: 20, ratio: 0.8333333333333334 },
  blocks: { kind: 'gap', compact: 12, default: 16, spacious: 16, ratio: 0.7 },
  'body-footer': { kind: 'gap', compact: 8, default: 12, spacious: 12, ratio: 0.5 },
  'bento-tiles': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  tiles: { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  cards: { kind: 'gap', compact: 12, default: 16, spacious: 32 },
  columns: { kind: 'gap', compact: 24, default: 32, spacious: 48 },
  'heading-content': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  sections: { kind: 'gap', compact: 24, default: 28, spacious: 48 },
  'page-sections': { kind: 'gap', compact: 32, default: 48, spacious: 96 },
  turns: { kind: 'gap', compact: 16, default: 24, spacious: 32 },
  'turn-items': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'tool-rows': { kind: 'gap', compact: 0, default: 0, spacious: 0 },
  'anchor-popup': { kind: 'gap', compact: 8, default: 8, spacious: 8 },
};

/** Space roles sized as a share of the surface inset: header-body, blocks and body-footer. */
export type SurfaceRatioRole = 'header-body' | 'blocks' | 'body-footer';

/** Share of the surface inset per ratio role. */
export const SURFACE_RATIOS: Readonly<Record<SurfaceRatioRole, number>> = {
  'header-body': 0.8333333333333334,
  blocks: 0.7,
  'body-footer': 0.5,
};

/** Ladder steps that narrow in compact density (`px-step-12`), by their default px: the sizes beside a role. */
export const DENSITY_STEP_SCALE: Readonly<Record<string, SpaceDensityValues>> = {
  '4': { compact: 2, default: 4, spacious: 4 },
  '8': { compact: 4, default: 8, spacious: 8 },
  '12': { compact: 8, default: 12, spacious: 12 },
  '16': { compact: 12, default: 16, spacious: 16 },
  '24': { compact: 16, default: 24, spacious: 24 },
  '32': { compact: 24, default: 32, spacious: 32 },
  '48': { compact: 32, default: 48, spacious: 48 },
};

/** Insets a surface states with `surface-inset-<px>`, by their default px. Padding beside it must have the same sizes. */
export const SURFACE_INSET_SCALE: Readonly<Record<string, SpaceDensityValues>> = {
  '8': { compact: 4, default: 8, spacious: 8 },
  '12': { compact: 8, default: 12, spacious: 12 },
  '16': { compact: 12, default: 16, spacious: 16 },
  '24': { compact: 16, default: 24, spacious: 24 },
  '32': { compact: 24, default: 32, spacious: 32 },
};

/** The inset whose per-density value sizes the ratio roles in SPACE_ROLE_SCALE. */
export const SURFACE_RATIO_INSET: SpaceRole = 'card';

/** px of a ratio role inside a surface whose inset is `insetPx`: the share of the inset, snapped to 4px, ties up. */
export function surfaceRatioSpace(role: SurfaceRatioRole, insetPx: number): number {
  return Math.floor((SURFACE_RATIOS[role] * insetPx) / 4 + 0.5 + 1e-9) * 4;
}

'use client';
// Caustic icons: one import path for every glyph. Powered by @caustic-ui/icons (MIT, zero runtime deps):
// 24x24 G2 squircle geometry, 1.5px stroke default, 1.25px muted, Optical Solid selected.
//
//   import { Check, Search } from '@caustic-ui/react/icons'      (inside packages/react: '../../icons/index.ts')
//
// Each icon accepts standard Lucide-compatible props (size, className, aria-*) plus `emphasis`
// ('muted' | 'default' | 'selected'), also settable for a subtree with <IconEmphasisProvider>.
export type { Icon, IconEmphasis, IconProps, IconSetName } from './lib/types.ts';
export {
  IconEmphasisProvider,
  useIconEmphasis,
  type IconEmphasisProviderProps,
} from './lib/emphasis.tsx';
export { customIcon } from './lib/custom.tsx';
export * from './sets/caustic.ts';

// Status and kind marks: the status tone map, the self-drawing check and the plugin kind glyph. All are icons, not components.
// The animated dot orb (DotOrb, ProgressOrb) is not in this barrel. It has its own subpath, @caustic-ui/react/orbs, so that
// importing an icon does not pull in the orb animation package.
export {
  toneMap,
  statusToneOf,
  isStatusWord,
  type StatusTone,
  type StatusWord,
} from './status-tone.ts';
export type { AttentionLiveKind } from '../effects/attention-budget.ts';
export { DrawnCheck } from './drawn-check.tsx';
export { KindGlyph, type KindGlyphProps } from './kind-glyph.tsx';
export { kindGlyphVariants, type KindGlyphSize } from './kind-glyph.variants.ts';
export { CATEGORY_KINDS, type CategoryIndex, type CategoryKind } from '../lib/category.ts';

'use client';
export type {
  CausticIcon,
  CausticIconProps,
  GlyphData,
  IconCategory,
  IconDef,
  IconDomain,
  IconEmphasis,
  IconMeta,
  SolidSpec,
  SvgPrimitive,
} from './types.ts';
export {
  IconEmphasisProvider,
  useIconEmphasis,
  type IconEmphasisProviderProps,
} from './emphasis.tsx';
export { createCausticIcon } from './create-icon.tsx';
export { renderGlyphSvg, renderIconSvg, type RenderSvgOptions } from './svg.ts';
export * from './icons.ts';

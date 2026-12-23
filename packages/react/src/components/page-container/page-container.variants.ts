import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Max-width presets for a page canvas: narrow (52rem), md (64rem), lg (72rem), xl (80rem), or full. */
export type PageContainerWidth = 'narrow' | 'md' | 'lg' | 'xl' | 'full';

/** Vertical rhythm presets controlling block padding and vertical stack gap between bands. */
export type PageContainerDensity = 'compact' | 'product' | 'editorial' | 'spacious';

/** Responsive inline gutter presets: none, product (16/32), or editorial (24/48). */
export type PageContainerGutters = 'none' | 'product' | 'editorial';

type PageContainerVariantAxes = {
  width?: PageContainerWidth;
  density?: PageContainerDensity;
  gutters?: PageContainerGutters;
};

export const pageContainerVariants: VariantFn<PageContainerVariantAxes> = cva(
  'mx-auto flex w-full min-w-0 flex-col',
  {
    variants: {
      width: {
        narrow: 'max-w-page-narrow',
        md: 'max-w-page-md',
        lg: 'max-w-page-lg',
        xl: 'max-w-page-xl',
        full: 'max-w-none',
      },
      // product is the sections role. The other rhythms are density values, narrower and wider, not roles.
      density: {
        compact: 'gap-24 py-16',
        product: 'gap-sections py-24',
        editorial: 'gap-48 py-48',
        spacious: 'gap-64 py-64',
      },
      gutters: {
        none: 'px-0',
        product: 'px-16 min-[900px]:px-32',
        editorial: 'px-24 min-[900px]:px-48',
      },
    },
    defaultVariants: {
      width: 'lg',
      density: 'product',
      gutters: 'product',
    },
  },
);

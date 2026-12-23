import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Maximum desktop column count for the responsive multi-column masonry flow. */
export type MasonryGridColumns = 2 | 3 | 4;

/** Horizontal and vertical gutter size between masonry items on the canonical spacing ladder. */
export type MasonryGridGap = 'sm' | 'md' | 'lg' | 'xl';

type MasonryGridVariantAxes = {
  columns?: MasonryGridColumns;
  gap?: MasonryGridGap;
};

/**
 * Pure CSS multi-column masonry container. Uses column-gap for horizontal gutters paired with matching
 * child bottom padding and a negative bottom bleed so column rhythm matches standard grids cleanly.
 */
export const masonryGridVariants: VariantFn<MasonryGridVariantAxes> = cva('w-full min-w-0', {
  variants: {
    columns: {
      2: 'columns-1 min-[640px]:columns-2',
      3: 'columns-1 min-[640px]:columns-2 min-[1024px]:columns-3',
      4: 'columns-1 min-[640px]:columns-2 min-[1024px]:columns-4',
    },
    gap: {
      sm: 'gap-x-step-8 -mb-step-8 [&>*]:pb-step-8',
      md: 'gap-x-step-12 -mb-step-12 [&>*]:pb-step-12',
      lg: 'gap-x-cards -mb-cards [&>*]:pb-cards',
      xl: 'gap-x-layout-gap-xl -mb-layout-gap-xl [&>*]:pb-layout-gap-xl',
    },
  },
  defaultVariants: {
    columns: 3,
    gap: 'lg',
  },
});

/** Single item wrapper inside MasonryGrid that prevents fragmentation across columns. */
export const masonryItemVariants: VariantFn<Record<string, never>> = cva(
  'block w-full min-w-0 break-inside-avoid',
);

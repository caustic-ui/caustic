import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Minimum track width preset mapped to Caustic shell width tokens: xs (200px), sm (248px), md (320px), lg (360px). */
export type AutoGridMinItemWidth = 'xs' | 'sm' | 'md' | 'lg';

/** CSS grid repeat strategy: fill preserves empty trailing tracks, fit collapses them so items expand. */
export type AutoGridMode = 'fill' | 'fit';

/** Space between grid cells on the canonical spacing ladder. */
export type AutoGridGap = 'sm' | 'md' | 'lg' | 'xl';

/** Cross-axis alignment of items within each row. */
export type AutoGridAlign = 'stretch' | 'start';

type AutoGridVariantAxes = {
  minItemWidth?: AutoGridMinItemWidth;
  mode?: AutoGridMode;
  gap?: AutoGridGap;
  align?: AutoGridAlign;
};

/**
 * Intrinsic responsive grid that automatically wraps items based on a token-backed minimum track width
 * without viewport media queries.
 */
export const autoGridVariants: VariantFn<AutoGridVariantAxes> = cva(
  'grid w-full min-w-0 font-ui text-text [&>*]:min-w-0',
  {
    variants: {
      minItemWidth: {
        xs: '[--auto-grid-min:var(--cs-shell-toc)]',
        sm: '[--auto-grid-min:var(--cs-shell-sidebar-md)]',
        md: '[--auto-grid-min:var(--cs-shell-list)]',
        lg: '[--auto-grid-min:var(--cs-shell-list-lg)]',
      },
      mode: {
        fill: 'grid-cols-[repeat(auto-fill,minmax(min(var(--auto-grid-min),100%),1fr))]',
        fit: 'grid-cols-[repeat(auto-fit,minmax(min(var(--auto-grid-min),100%),1fr))]',
      },
      gap: {
        // lg is the cards role; the sizes beside it follow density with it.
        sm: 'gap-step-8',
        md: 'gap-step-12',
        lg: 'gap-cards',
        xl: 'gap-layout-gap-xl',
      },
      align: {
        stretch: 'items-stretch',
        start: 'items-start',
      },
    },
    defaultVariants: {
      minItemWidth: 'md',
      mode: 'fill',
      gap: 'lg',
      align: 'stretch',
    },
  },
);

import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Container width threshold at which the Switcher flips from vertical column to horizontal row. */
export type SwitcherThreshold = 'xs' | 'sm' | 'md' | 'lg';

/** Gap between children on the canonical spacing ladder. */
export type SwitcherGap = 'sm' | 'md' | 'lg' | 'xl';

/** Cross-axis alignment applied to children inside the flex track. */
export type SwitcherAlign = 'stretch' | 'start' | 'center';

type SwitcherVariantAxes = {
  threshold?: SwitcherThreshold;
  gap?: SwitcherGap;
  align?: SwitcherAlign;
  equalWidth?: boolean;
};

/**
 * Container-query responsive flex track rendered inside a `@container` wrapper.
 * Stacks vertically below the container threshold and lays out horizontally at or above it.
 */
export const switcherVariants: VariantFn<SwitcherVariantAxes> = cva(
  'flex w-full min-w-0 flex-col',
  {
    variants: {
      threshold: {
        xs: '@min-[384px]:flex-row',
        sm: '@min-[480px]:flex-row',
        md: '@min-[640px]:flex-row',
        lg: '@min-[768px]:flex-row',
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
        center: 'items-center',
      },
      equalWidth: {
        true: '[&>*]:min-w-0 [&>*]:flex-1',
        false: '[&>*]:min-w-0',
      },
    },
    defaultVariants: {
      threshold: 'md',
      gap: 'lg',
      align: 'stretch',
      equalWidth: true,
    },
  },
);

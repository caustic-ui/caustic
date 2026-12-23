import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Spacing between items in an OverflowCluster on the canonical spacing ladder. */
export type OverflowClusterGap = 'xs' | 'sm' | 'md';

type OverflowClusterVariantAxes = {
  gap?: OverflowClusterGap;
};

/** Single-row horizontal cluster that clips cleanly while collapsing overflow into a Popover trigger. */
export const overflowClusterVariants: VariantFn<OverflowClusterVariantAxes> = cva(
  'relative flex w-full min-w-0 flex-nowrap items-center overflow-clip [overflow-clip-margin:var(--cs-space-2)]',
  {
    variants: {
      gap: {
        xs: 'gap-4',
        sm: 'gap-8',
        md: 'gap-12',
      },
    },
    defaultVariants: {
      gap: 'sm',
    },
  },
);

/** Off-flow invisible mirror used to measure intrinsic item widths without DOM distortion. */
export const overflowClusterMeasureVariants: VariantFn<OverflowClusterVariantAxes> = cva(
  'pointer-events-none invisible absolute top-0 left-0 flex w-max flex-nowrap items-center',
  {
    variants: {
      gap: {
        xs: 'gap-4',
        sm: 'gap-8',
        md: 'gap-12',
      },
    },
    defaultVariants: {
      gap: 'sm',
    },
  },
);

/** Wrapping cluster rendered inside the overflow Popover body. */
export const overflowClusterPopoverListVariants: VariantFn<OverflowClusterVariantAxes> = cva(
  'flex flex-wrap items-center',
  {
    variants: {
      gap: {
        xs: 'gap-4',
        sm: 'gap-8',
        md: 'gap-12',
      },
    },
    defaultVariants: {
      gap: 'sm',
    },
  },
);

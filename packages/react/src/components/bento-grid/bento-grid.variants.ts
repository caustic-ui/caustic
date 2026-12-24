import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Layout shell mode: tray wraps tiles in a sunken 4px bezel with locked 4px gap; standalone arranges tiles directly. */
export type BentoGridVariant = 'tray' | 'standalone';

/** Maximum desktop column count for the responsive bento grid. */
export type BentoGridColumns = 1 | 2 | 3 | 4;

/** Tile gap for standalone mode; ignored in tray mode where inner gap locks to 4px. */
export type BentoGridGap = 'sm' | 'md' | 'lg' | 'xl';

/** Column span of a BentoItem at wider viewports. */
export type BentoItemColSpan = 1 | 2 | 3 | 4;

/** Row span of a BentoItem at wider viewports. */
export type BentoItemRowSpan = 1 | 2;

type BentoGridVariantAxes = {
  variant?: BentoGridVariant;
  columns?: BentoGridColumns;
  gap?: BentoGridGap;
};

export const bentoGridVariants: VariantFn<BentoGridVariantAxes> = cva(
  'grid w-full min-w-0 grid-cols-1',
  {
    variants: {
      variant: {
        tray: 'rounded-lg border border-tray-edge bg-bg-sunken p-4 gap-4',
        standalone: '',
      },
      columns: {
        1: '',
        2: 'min-[720px]:grid-cols-2',
        3: 'min-[720px]:grid-cols-2 min-[960px]:grid-cols-3',
        4: 'min-[720px]:grid-cols-2 min-[960px]:grid-cols-4',
      },
      gap: {
        // lg is the cards role; the sizes beside it follow density with it.
        sm: 'gap-step-8',
        md: 'gap-step-12',
        lg: 'gap-cards',
        xl: 'gap-layout-gap-xl',
      },
    },
    compoundVariants: [{ variant: 'tray', className: 'gap-4' }],
    defaultVariants: {
      variant: 'tray',
      columns: 3,
      gap: 'lg',
    },
  },
);

type BentoItemVariantAxes = {
  colSpan?: BentoItemColSpan;
  rowSpan?: BentoItemRowSpan;
};

export const bentoItemVariants: VariantFn<BentoItemVariantAxes> = cva(
  'flex min-w-0 flex-col [&>*:only-child]:flex-1',
  {
    variants: {
      colSpan: {
        1: '',
        2: 'min-[720px]:col-span-2',
        3: 'min-[720px]:col-span-2 min-[960px]:col-span-3',
        4: 'min-[720px]:col-span-2 min-[960px]:col-span-4',
      },
      rowSpan: {
        1: '',
        2: 'min-[720px]:row-span-2',
      },
    },
    defaultVariants: {
      colSpan: 1,
      rowSpan: 1,
    },
  },
);

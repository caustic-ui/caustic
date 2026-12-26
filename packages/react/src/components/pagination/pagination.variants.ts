import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export type PaginationVariant = 'ghost' | 'soft';

export const paginationVariants: StaticVariantFn = cva('flex flex-wrap items-center gap-4 font-ui');

type PaginationButtonVariantAxes = {
  variant?: PaginationVariant;
  radius?: Radius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Prev, Next and page-number buttons share one flat rounded-md Polar look. The current page takes matte
 * bg-surface-raised. Disabled is colour.
 *   variant ghost (default) no fill until hover; soft muted resting fill.
 */
export const paginationButton: VariantFn<PaginationButtonVariantAxes> = cva(
  [
    'inline-flex items-center justify-center gap-icon-text-sm px-8',
    'font-ui tabular-nums text-text-secondary outline-none select-none',
    'transition-control press',
    'hover:text-text focus-visible:focus-ring',
    'disabled:pointer-events-none disabled:bg-transparent disabled:text-text-disabled disabled:shadow-none',
    'aria-[current=page]:bg-surface-raised aria-[current=page]:font-medium aria-[current=page]:text-text',
    'aria-[current=page]:hover:bg-surface-raised aria-[current=page]:contrast-selected',
  ],
  {
    variants: {
      variant: {
        ghost: 'hover:bg-fill-hover',
        soft: 'bg-surface-muted hover:bg-fill-hover',
      },
      radius: radiusClass,
      size: {
        xs: 'h-control-sm min-h-control-sm min-w-control-sm text-caption',
        sm: 'h-control-md min-h-control-md min-w-control-md text-small',
        md: 'h-control-lg min-h-control-lg min-w-control-lg text-body',
        lg: 'h-control-xl min-h-control-xl min-w-control-xl text-body',
      },
    },
    defaultVariants: { variant: emphasisDefault.Pagination, radius: 'md', size: 'md' },
  },
);

type PaginationStepVariantAxes = { stepLabel?: 'text' | 'icon' };

/** The previous and next buttons: icon (default) = the chevron alone in a square button as tall as the page buttons (the
 *  aria-label keeps the name); text = chevron and word. The chevrons point outward in a right-to-left page too. */
export const paginationStepVariants: VariantFn<PaginationStepVariantAxes> = cva(
  '[&_svg]:rtl:-scale-x-100',
  {
    variants: { stepLabel: { text: '', icon: 'aspect-square px-0' } },
    defaultVariants: { stepLabel: 'icon' },
  },
);

type PaginationGapVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const paginationGap: VariantFn<PaginationGapVariantAxes> = cva(
  'px-4 font-ui text-text-tertiary',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-small',
        md: 'text-body',
        lg: 'text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

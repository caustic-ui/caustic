import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

export type PageIndicatorSize = 'xs' | 'sm';

type BarAxes = { size?: PageIndicatorSize; current?: boolean; done?: boolean };

/** One pressable page. The button is the 24px hit target; the bar inside it is the mark. */
export const pageIndicatorBarVariants: VariantFn<{ size?: PageIndicatorSize }> = cva(
  'group/bar inline-flex min-h-24 min-w-24 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-transparent p-0 outline-none transition-control focus-visible:shadow-focus disabled:cursor-not-allowed',
  {
    variants: { size: { xs: '', sm: '' } },
    defaultVariants: { size: 'sm' },
  },
);

/**
 * The mark inside a page button. The current page is wide and the others narrow; a done page is filled and an open one
 * is a hollow hairline. Done and current are independent, so a page can be done out of order.
 */
export const pageIndicatorMarkVariants: VariantFn<BarAxes> = cva(
  'block rounded-full border transition-[width,background-color,border-color] duration-quick ease-out',
  {
    variants: {
      size: { xs: 'h-4', sm: 'h-6' },
      current: { true: '', false: '' },
      done: {
        true: 'border-text-secondary bg-text-secondary group-disabled/bar:border-text-disabled group-disabled/bar:bg-text-disabled',
        false:
          'border-border-strong bg-transparent group-hover/bar:border-text-tertiary group-disabled/bar:border-border-subtle',
      },
    },
    compoundVariants: [
      { size: 'xs', current: true, className: 'w-16' },
      { size: 'xs', current: false, className: 'w-8' },
      { size: 'sm', current: true, className: 'w-24' },
      { size: 'sm', current: false, className: 'w-12' },
      { current: true, done: false, className: 'border-text bg-transparent' },
      { current: true, done: true, className: 'border-text bg-text' },
    ],
    defaultVariants: { size: 'sm', current: false, done: false },
  },
);

export const pageIndicatorRoot: string = 'inline-flex items-center gap-4 font-ui text-text';
export const pageIndicatorTrack: string = 'inline-flex items-center';
export const pageIndicatorCount: string =
  'min-w-[3ch] text-center text-caption font-medium tabular-nums text-text-tertiary';

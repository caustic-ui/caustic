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
  alignParts?: boolean;
};

/**
 * Each item spans as many rows of the track as the fullest item has parts, and lays its parts on those rows (a subgrid), so
 * the same part starts on one line in every item. The count comes from the markup, 2 to 6; with more parts the items keep
 * their own layout. An item keeps its own gap and inset. A part in a taller row holds its content at the top.
 */
const alignedPartsClass = [
  'grid grid-cols-1',
  '[&:has(>*>:nth-child(2)):not(:has(>*>:nth-child(7)))>*]:grid [&:has(>*>:nth-child(2)):not(:has(>*>:nth-child(7)))>*]:grid-cols-1 [&:has(>*>:nth-child(2)):not(:has(>*>:nth-child(7)))>*]:grid-rows-subgrid',
  '[&:has(>*>:nth-child(2)):not(:has(>*>:nth-child(3)))>*]:row-span-2',
  '[&:has(>*>:nth-child(3)):not(:has(>*>:nth-child(4)))>*]:row-span-3',
  '[&:has(>*>:nth-child(4)):not(:has(>*>:nth-child(5)))>*]:row-span-4',
  '[&:has(>*>:nth-child(5)):not(:has(>*>:nth-child(6)))>*]:row-span-5',
  '[&:has(>*>:nth-child(6)):not(:has(>*>:nth-child(7)))>*]:row-span-6',
  '[&>*>*]:content-start',
];

/**
 * Container-query responsive flex track rendered inside a `@container` wrapper.
 * Stacks vertically below the container threshold and lays out horizontally at or above it.
 */
export const switcherVariants: VariantFn<SwitcherVariantAxes> = cva('w-full min-w-0', {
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
      true: '[&>*]:min-w-0',
      false: '[&>*]:min-w-0',
    },
    alignParts: { true: alignedPartsClass, false: 'flex flex-col' },
  },
  // Equal shares are for the row alone: in a column the same flex basis of 0 is a height, and it squashes a control.
  compoundVariants: [
    { equalWidth: true, threshold: 'xs', className: '@min-[384px]:[&>*]:flex-1' },
    { equalWidth: true, threshold: 'sm', className: '@min-[480px]:[&>*]:flex-1' },
    { equalWidth: true, threshold: 'md', className: '@min-[640px]:[&>*]:flex-1' },
    { equalWidth: true, threshold: 'lg', className: '@min-[768px]:[&>*]:flex-1' },
    {
      alignParts: true,
      threshold: 'xs',
      className: '@min-[384px]:auto-cols-fr @min-[384px]:grid-flow-col',
    },
    {
      alignParts: true,
      threshold: 'sm',
      className: '@min-[480px]:auto-cols-fr @min-[480px]:grid-flow-col',
    },
    {
      alignParts: true,
      threshold: 'md',
      className: '@min-[640px]:auto-cols-fr @min-[640px]:grid-flow-col',
    },
    {
      alignParts: true,
      threshold: 'lg',
      className: '@min-[768px]:auto-cols-fr @min-[768px]:grid-flow-col',
    },
  ],
  defaultVariants: {
    threshold: 'md',
    gap: 'lg',
    align: 'stretch',
    equalWidth: true,
    alignParts: false,
  },
});

import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Axis along which the two panels sit: horizontal (side-by-side columns) or vertical (stacked rows). */
export type ResizableSplitDirection = 'horizontal' | 'vertical';

/** Viewport breakpoint below which a horizontal split collapses into a single stacked column. */
export type ResizableSplitStackBelow = 'sm' | 'md' | 'none';

/** Spacing around the resize handle between panels on the canonical spacing ladder. */
export type ResizableSplitGap = 'none' | 'sm' | 'md';

/** Which panel owns the controlled/pixel size and collapse target. */
export type ResizableSplitSizedPane = 'primary' | 'secondary';

type ResizableSplitVariantAxes = {
  direction?: ResizableSplitDirection;
  stackBelow?: ResizableSplitStackBelow;
  gap?: ResizableSplitGap;
  sizedPane?: ResizableSplitSizedPane;
  singlePane?: boolean;
};

/**
 * Two-panel split container driven by an inline `--split-size` custom property and a Caustic ResizeHandle.
 */
export const resizableSplitVariants: VariantFn<ResizableSplitVariantAxes> = cva(
  'grid w-full min-w-0 min-h-0 font-ui text-text',
  {
    variants: {
      direction: {
        horizontal: 'grid-cols-1',
        vertical: 'grid-cols-1',
      },
      stackBelow: {
        sm: '',
        md: '',
        none: '',
      },
      gap: {
        none: 'gap-0',
        sm: 'gap-8',
        md: 'gap-12',
      },
      sizedPane: {
        primary: '',
        secondary: '',
      },
      singlePane: {
        true: 'grid-cols-1 grid-rows-1',
        false: '',
      },
    },
    compoundVariants: [
      {
        direction: 'vertical',
        sizedPane: 'primary',
        singlePane: false,
        className: 'grid-rows-[minmax(0,var(--split-size))_auto_minmax(0,1fr)]',
      },
      {
        direction: 'vertical',
        sizedPane: 'secondary',
        singlePane: false,
        className: 'grid-rows-[minmax(0,1fr)_auto_minmax(0,var(--split-size))]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'none',
        sizedPane: 'primary',
        singlePane: false,
        className: 'grid-cols-[minmax(0,var(--split-size))_auto_minmax(0,1fr)]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'none',
        sizedPane: 'secondary',
        singlePane: false,
        className: 'grid-cols-[minmax(0,1fr)_auto_minmax(0,var(--split-size))]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'sm',
        sizedPane: 'primary',
        singlePane: false,
        className: 'min-[640px]:grid-cols-[minmax(0,var(--split-size))_auto_minmax(0,1fr)]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'sm',
        sizedPane: 'secondary',
        singlePane: false,
        className: 'min-[640px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,var(--split-size))]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'md',
        sizedPane: 'primary',
        singlePane: false,
        className: 'min-[900px]:grid-cols-[minmax(0,var(--split-size))_auto_minmax(0,1fr)]',
      },
      {
        direction: 'horizontal',
        stackBelow: 'md',
        sizedPane: 'secondary',
        singlePane: false,
        className: 'min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,var(--split-size))]',
      },
    ],
    defaultVariants: {
      direction: 'horizontal',
      stackBelow: 'md',
      gap: 'none',
      sizedPane: 'primary',
      singlePane: false,
    },
  },
);

type ResizableSplitHandleVariantAxes = {
  direction?: ResizableSplitDirection;
  stackBelow?: ResizableSplitStackBelow;
};

/** Responsive visibility and stretch sizing of the ResizeHandle placed between primary and secondary panels. */
export const resizableSplitHandleVariants: VariantFn<ResizableSplitHandleVariantAxes> = cva(
  'self-stretch justify-self-stretch',
  {
    variants: {
      direction: {
        horizontal: 'h-full',
        vertical: 'w-full',
      },
      stackBelow: {
        sm: '',
        md: '',
        none: '',
      },
    },
    compoundVariants: [
      { direction: 'horizontal', stackBelow: 'sm', className: 'hidden min-[640px]:flex' },
      { direction: 'horizontal', stackBelow: 'md', className: 'hidden min-[900px]:flex' },
    ],
    defaultVariants: {
      direction: 'horizontal',
      stackBelow: 'md',
    },
  },
);

type ResizableSplitPanelVariantAxes = {
  collapsed?: boolean;
};

/** Primary or secondary panel slot inside ResizableSplit. */
export const resizableSplitPanelVariants: VariantFn<ResizableSplitPanelVariantAxes> = cva(
  'min-h-0 min-w-0',
  {
    variants: {
      collapsed: {
        true: 'overflow-hidden opacity-0 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      collapsed: false,
    },
  },
);

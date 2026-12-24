import { cva } from 'class-variance-authority';
import type { CategoryHue } from '../../lib/category.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

export type BranchGraphSize = 'sm' | 'md';
export type BranchGraphLayout = 'grouped' | 'interleaved';
export type BranchGraphCommitKind = 'commit' | 'working';

/** The order in which lanes take their automatic hue: status-like hues (green, yellow, coral) come last. */
export const BRANCH_GRAPH_LANE_COLORS: readonly CategoryHue[] = [
  'blue',
  'purple',
  'teal',
  'orange',
  'pink',
  'cobalt',
  'green',
  'yellow',
  'coral',
];

export const branchGraphRoot: string = 'flex min-w-0 flex-col font-ui text-text outline-none';

export const branchGraphHeaderRowVariants: VariantFn<{
  size?: BranchGraphSize;
  muted?: boolean;
}> = cva(
  'group flex min-w-0 cursor-pointer items-center gap-8 rounded-sm px-8 outline-none transition-control hover:bg-fill-hover focus-visible:focus-ring',
  {
    variants: {
      size: {
        md: 'h-32 text-small',
        sm: 'h-28 text-caption',
      },
      muted: {
        true: 'text-text-tertiary',
        false: 'text-text',
      },
    },
    defaultVariants: { size: 'md', muted: false },
  },
);

export const branchGraphCommitRowVariants: VariantFn<{
  size?: BranchGraphSize;
  selected?: boolean;
  muted?: boolean;
  disabled?: boolean;
}> = cva(
  'group flex min-w-0 items-center gap-8 rounded-sm px-8 outline-none transition-control focus-visible:focus-ring',
  {
    variants: {
      size: {
        md: 'h-28 text-body',
        sm: 'h-24 text-small',
      },
      selected: {
        true: 'bg-fill-selected',
        false: 'hover:bg-fill-hover',
      },
      muted: {
        true: 'text-text-tertiary',
        false: 'text-text',
      },
      disabled: {
        true: 'cursor-not-allowed text-text-disabled hover:bg-transparent',
        false: 'cursor-pointer',
      },
    },
    defaultVariants: { size: 'md', selected: false, muted: false, disabled: false },
  },
);

export const branchGraphSubRowVariants: VariantFn<{
  size?: BranchGraphSize;
  interactive?: boolean;
}> = cva('flex min-w-0 items-center gap-8 rounded-sm px-8 text-caption text-text-tertiary', {
  variants: {
    size: {
      md: 'h-24',
      sm: 'h-20',
    },
    interactive: {
      true: 'cursor-pointer outline-none transition-control hover:bg-fill-hover hover:text-text-secondary focus-visible:focus-ring',
      false: '',
    },
  },
  defaultVariants: { size: 'md', interactive: false },
});

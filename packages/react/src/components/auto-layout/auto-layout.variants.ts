import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type AutoLayoutVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Disabled is a colour, not opacity: every control draws its own disabled colours; the quiet labels take disabled text.
// One common prop (lib/common-props.ts): size, the spacing between and inside the columns (md = the own 16 / 12). The block is bare: no face.
export const autoLayoutVariants: VariantFn<AutoLayoutVariantAxes> = cva(
  'group/auto-layout grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--cs-size-popover-md)),1fr))] font-ui',
  {
    variants: {
      size: { xs: 'gap-8', sm: 'gap-12', md: 'gap-16', lg: 'gap-20' },
    },
    defaultVariants: { size: 'md' },
  },
);

type AutoLayoutColumnVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The two columns: their stack gap follows the size (md = 12). */
export const autoLayoutColumn: VariantFn<AutoLayoutColumnVariantAxes> = cva('grid', {
  variants: { size: { xs: 'gap-6', sm: 'gap-8', md: 'gap-12', lg: 'gap-16' } },
  defaultVariants: { size: 'md' },
});

export const autoLayoutHeading: StaticVariantFn = cva(
  'text-caption font-medium text-text-tertiary group-aria-disabled/auto-layout:text-text-disabled',
);

export const autoLayoutRow: StaticVariantFn = cva(
  'flex items-center justify-between text-small text-text group-aria-disabled/auto-layout:text-text-disabled',
);

type AutoLayoutPreviewVariantAxes = {
  flow?: 'row' | 'column' | 'grid' | 'free';
  justify?: 'start' | 'center' | 'end' | 'between';
  align?: 'start' | 'center' | 'end';
};

// A live illustration: flow, alignment and gap come from the value (--gap is data). Disabled swaps the outline colour:
// the dashed outline takes disabled-border; the items are neutral and keep their fill and edge.
// The gap moves on the spring; the outline colour is its own quick colour change (a spring must not fade a colour).
// While a NumberField of this block is scrubbing (data-scrubbing), nothing transitions: the preview follows the pointer.
export const autoLayoutPreview: VariantFn<AutoLayoutPreviewVariantAxes> = cva(
  '[transition:gap_var(--cs-duration-spring)_var(--cs-ease-spring),outline-color_var(--cs-duration-quick)_var(--cs-ease-standard)] group-has-[[data-scrubbing]]/auto-layout:transition-none relative flex h-layout-preview gap-(--gap) rounded-md bg-bg-sunken p-10 outline outline-1 outline-dashed outline-border-strong -outline-offset-1 group-aria-disabled/auto-layout:outline-border-subtle',
  {
    variants: {
      flow: {
        row: 'flex-row',
        column: 'flex-col',
        grid: 'flex-row flex-wrap content-start',
        free: '',
      },
      justify: {
        start: 'justify-start',
        center: 'justify-center',
        end: 'justify-end',
        between: 'justify-between',
      },
      align: { start: 'items-start', center: 'items-center', end: 'items-end' },
    },
    defaultVariants: { flow: 'row', justify: 'start', align: 'center' },
  },
);

type AutoLayoutPreviewItemVariantAxes = { height?: 'a' | 'b' | 'c'; free?: boolean };

export const autoLayoutPreviewItem: VariantFn<AutoLayoutPreviewItemVariantAxes> = cva(
  'w-toolbar-item flex-none rounded-sm bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border)] transition-[left,top] duration-spring ease-spring',
  {
    variants: {
      // The three sample heights (not the common size axis).
      height: { a: 'h-control-inline', b: 'h-40', c: 'h-auto-layout-h-c' },
      free: { true: 'absolute top-(--y) left-(--x)', false: '' },
    },
    defaultVariants: { height: 'a', free: false },
  },
);

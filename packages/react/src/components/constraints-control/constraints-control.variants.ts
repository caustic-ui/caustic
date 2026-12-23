import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  sizeNoneClass,
  type BlockRadius,
  type Size,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Disabled is a colour, not opacity: the selects and pins draw their own disabled colours, the box takes the disabled fill
// and the drawn child frame's edge takes disabled-border.
// The box and the column share a top edge (owner 2026-10-27: the centred box sat off the selects): the first select lines
// up with the top of the box, the note runs under the selects.
export const constraintsControlVariants: StaticVariantFn = cva(
  'group/constraints grid grid-cols-[var(--cs-size-pad-box)_1fr] items-start gap-12 font-ui',
);

type ConstraintsBoxVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  size?: Size;
  radius?: BlockRadius;
};

// Common props (lib/common-props.ts): variant = the box emphasis (soft, the default, is the sunken well with the subtle
// hairline), size = the pin stroke; radius is the blockRadiusClass token of the box (default md).
export const constraintsBoxVariants: VariantFn<ConstraintsBoxVariantAxes> = cva(
  'relative size-pad-box group-aria-disabled/constraints:bg-surface-muted',
  {
    variants: {
      variant: {
        soft: 'bg-bg-sunken shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]',
        outline: 'bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
        ghost: 'bg-transparent',
      },
      size: sizeNoneClass,
      radius: blockRadiusClass,
    },
    defaultVariants: { variant: emphasisDefault.ConstraintsControl, size: 'md', radius: 'md' },
  },
);

export const constraintsFrameVariants: StaticVariantFn = cva(
  'absolute top-1/2 left-1/2 size-card-tile -translate-x-1/2 -translate-y-1/2 rounded-xs bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] group-aria-disabled/constraints:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
);

type ConstraintsPinVariantAxes = {
  pin?: 'top' | 'bottom' | 'left' | 'right' | 'center-x' | 'center-y';
  stroke?: 'md' | 'sm' | 'lg' | 'xs' | 'xl';
};

// Pins are 2 to 4px wide (the edge pins step with the size: 2, 3, 4 and 5px): the ::before extends the pointer target to
// 24px without moving the drawn bar. On is a solid neutral ink with no edge (owner 2026-10-27, B): a soft 4px bar did not
// read as on. Hover steps to text-secondary; focus adds the ring. Disabled drops the on colour.
export const constraintsPinVariants: VariantFn<ConstraintsPinVariantAxes> = cva(
  [
    'absolute cursor-pointer rounded-xs bg-border-strong outline-none transition-control before:absolute hover:bg-text-secondary focus-visible:shadow-focus aria-pressed:bg-surface-inverse aria-pressed:hover:bg-surface-inverse',
    'disabled:pointer-events-none disabled:bg-border-subtle disabled:aria-pressed:bg-text-disabled',
  ],
  {
    variants: {
      pin: {
        top: 'top-8 left-1/2 h-16 -translate-x-1/2 before:-inset-x-10 before:-inset-y-4',
        bottom: 'bottom-8 left-1/2 h-16 -translate-x-1/2 before:-inset-x-10 before:-inset-y-4',
        left: 'top-1/2 left-8 w-16 -translate-y-1/2 before:-inset-x-4 before:-inset-y-10',
        right: 'top-1/2 right-8 w-16 -translate-y-1/2 before:-inset-x-4 before:-inset-y-10',
        'center-x':
          'top-1/2 left-1/2 h-2 w-20 -translate-x-1/2 -translate-y-1/2 before:-inset-x-2 before:-inset-y-10',
        'center-y':
          'top-1/2 left-1/2 h-20 w-2 -translate-x-1/2 -translate-y-1/2 before:-inset-x-10 before:-inset-y-2',
      },
      stroke: sizeNoneClass,
    },
    compoundVariants: [
      { pin: ['top', 'bottom'], stroke: 'xs', className: 'w-2' },
      { pin: ['top', 'bottom'], stroke: 'sm', className: 'w-pin-stroke-sm' },
      { pin: ['top', 'bottom'], stroke: 'md', className: 'w-4' },
      { pin: ['top', 'bottom'], stroke: 'lg', className: 'w-pin-stroke-lg' },
      { pin: ['left', 'right'], stroke: 'xs', className: 'h-2' },
      { pin: ['left', 'right'], stroke: 'sm', className: 'h-pin-stroke-sm' },
      { pin: ['left', 'right'], stroke: 'md', className: 'h-4' },
      { pin: ['left', 'right'], stroke: 'lg', className: 'h-pin-stroke-lg' },
    ],
    defaultVariants: { stroke: 'md' },
  },
);

/** The open select list, under its select: one elevation, no edge. It exits with its data-state (the component keeps it mounted while it closes). */
export const constraintsListboxVariants: StaticVariantFn = cva(
  'absolute inset-x-0 top-full z-10 mt-4 grid gap-px rounded-md bg-surface p-4 text-small font-medium text-text shadow-md data-[state=open]:animate-enter data-[state=closed]:animate-exit data-[state=closed]:pointer-events-none enter-scale origin-top',
);

/** One option; the selected one inverts (selected utility). */
export const constraintsOptionVariants: StaticVariantFn = cva(
  'flex h-control-md cursor-pointer items-center justify-between gap-8 rounded-sm bg-transparent px-8 text-left outline-none hover:bg-fill-hover focus-visible:shadow-focus aria-selected:not-disabled:selected aria-selected:not-disabled:hover:bg-surface-inverse transition-control press',
);

export const constraintsColumnVariants: StaticVariantFn = cva('grid gap-8');

/** The select's leading glyph: tertiary, so the icon does not outweigh the constraint name (owner 2026-10-27). */
export const constraintsGlyphVariants: StaticVariantFn = cva(
  'text-text-tertiary in-disabled:text-text-disabled',
);

export const constraintsNoteVariants: StaticVariantFn = cva(
  '-mb-px m-0 text-caption text-text-tertiary group-aria-disabled/constraints:text-text-disabled',
);

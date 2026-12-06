import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** The sequence: an ordered list with a 2px gap and no list styling. */
export const readingOrderVariants: StaticVariantFn = cva('m-0 grid list-none gap-2 p-0 font-ui');

/** The li wrapper carries no styling. */
export const readingOrderItemVariants: StaticVariantFn = cva('');

type ReadingOrderRowVariantAxes = {
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
  radius?: BlockRadius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The control: a row of 20px / 1fr / auto with an 8px gap, a grab cursor and no text selection.
 * data-dragging marks the row being moved (a pointer drag or a keyboard pick up): the row itself is the preview. It is drawn
 * semi-transparent on a pressed fill at the slot where it will land (the list reorders live under the pointer), so there is
 * no landing line.
 * Common props, set on the list and read by every row: variant is the row emphasis (ghost = today: no fill until hover;
 * soft = muted rows; outline = a 1px border edge; solid = raised control rows with the control edge); radius shapes the
 * rows (null when unset keeps rounded-sm); size steps the row height and type (md = menu-item 30 / ui-dense, today).
 * The warning state belongs to one row (ReadingOrderItem warning), not to the list.
 */
export const readingOrderRowVariants: VariantFn<ReadingOrderRowVariantAxes> = cva(
  [
    'group grid w-full cursor-grab touch-none select-none grid-cols-[var(--cs-icon-lg)_1fr_auto] items-center gap-8 rounded-sm border-0 px-8 text-left font-ui text-text outline-none',
    'transition-[background-color,opacity] duration-quick ease-out focus-visible:shadow-focus',
    'data-[dragging]:bg-fill-pressed data-[dragging]:opacity-42 data-[dragging]:hover:bg-fill-pressed',
  ],
  {
    variants: {
      variant: {
        solid:
          'bg-surface-raised shadow-[inset_0_0_0_1px_var(--cs-color-border)] hover:bg-surface-raised',
        soft: 'bg-surface-muted hover:bg-surface-muted',
        outline:
          'bg-transparent shadow-[inset_0_0_0_1px_var(--cs-color-border)] hover:bg-fill-hover',
        ghost: 'bg-transparent hover:bg-fill-hover',
      },
      radius: blockRadiusClass,
      size: {
        xs: 'h-control-sm text-caption',
        sm: 'h-control-md text-body',
        md: 'h-menu-item text-body',
        lg: 'h-control-xl text-body',
      },
    },
    defaultVariants: { variant: 'ghost', radius: 'sm', size: 'md' },
  },
);

/** Position badge: an 18px circle in mono; the warning tint flags a row that reads out of visual order. */
export const readingOrderIndexVariants: StaticVariantFn = cva(
  'grid size-control-compact-xs place-items-center rounded-full bg-fill-pressed text-caption font-medium tabular-nums text-text group-data-[warning]:bg-warning-wash group-data-[warning]:text-warning-text',
);

export const readingOrderLabelVariants: StaticVariantFn = cva('min-w-0 truncate text-text');

/** Grip glyph: 14px, tertiary, decorative. */
export const readingOrderHandleVariants: StaticVariantFn = cva(
  'size-icon-sm flex-none justify-self-end stroke-[1.75] text-text-tertiary',
);

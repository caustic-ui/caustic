import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** The geometry block: one default design, a bare column of rows 8px apart. Digits are tabular, so the readouts line up. It takes no styling props. */
export const positionSizeVariants: StaticVariantFn = cva('grid gap-8 font-ui tabular-nums');

type PositionSizeRowVariantAxes = { row?: 'position' | 'size' };

// Rows (owner 2026-10-28): X, Y and rotation share the first row in three equal columns (X and Y need no half width);
// W and H keep two columns and the lock; the flips and the constraints button sit below, at the two ends.
export const positionSizeRow: VariantFn<PositionSizeRowVariantAxes> = cva(
  'grid items-center gap-6',
  {
    variants: { row: { position: 'grid-cols-3', size: 'grid-cols-[1fr_1fr_auto]' } },
    defaultVariants: { row: 'position' },
  },
);

/** Row 3: the flips at the start, the constraints button at the end. */
export const positionSizeTurnRow: StaticVariantFn = cva('flex items-center justify-between gap-6');

type PositionSizeModeVariantAxes = { mode?: 'fill' | 'hug' | 'mixed' };

// The sizing-mode pill sits in the field's unit slot; the negative end margin lands it 4px from the field edge.
// Soft and quiet (owner 2026-10-28): the neutral tint 2 fill with no edge, the opaque neutral hover / pressed fills under
// the pointer, medium tertiary text and neutral.graphic glyphs, so the pill reads as a setting next to the number, not as a
// second value. A mode glyph and the label name the mode; no hue encodes it.
export const positionSizeMode: VariantFn<PositionSizeModeVariantAxes> = cva(
  [
    '-mr-4 inline-flex h-control-compact-xs cursor-pointer items-center gap-2 rounded-xs px-6 text-caption font-medium outline-none transition-control press',
    'bg-surface-muted text-text-tertiary hover:bg-fill-hover hover:text-text active:bg-fill-pressed',
    'focus-visible:focus-ring',
    '[&_svg]:text-text-tertiary disabled:[&_svg]:text-text-disabled',
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled',
    'data-[readonly]:cursor-default',
  ],
  {
    variants: {
      mode: { fill: '', hug: '', mixed: '' },
    },
  },
);

/** The flip chips: ghost chips (Chip variant ghost) made soft when off (owner 2026-10-28, option 3): a neutral.tint fill
 *  like the mode pills, tertiary text and neutral.graphic glyphs, neutral.hover and primary text under the pointer; on,
 *  they take the chip's neutral selection, which re-points both. */
export const positionSizeFlip: StaticVariantFn = cva([
  'transition-control',
  'not-aria-pressed:not-disabled:bg-surface-muted not-aria-pressed:not-disabled:hover:bg-fill-hover not-aria-pressed:not-disabled:active:bg-fill-pressed',
  'not-aria-pressed:not-disabled:text-text-tertiary not-aria-pressed:not-disabled:[&_svg]:text-text-tertiary not-aria-pressed:not-disabled:hover:text-text',
]);

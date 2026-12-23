import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

type ColorWellVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; interactive?: boolean };

// Common props this swatch supports (lib/common-props.ts): size sets the box, variant draws the edge on the paint layer
// (colorWellPaintVariants), and radius is applied by ColorWell with radiusClass after these classes.
export const colorWellVariants: VariantFn<ColorWellVariantAxes> = cva(
  [
    'relative inline-block shrink-0 overflow-hidden align-middle transition-[box-shadow,scale,outline-color] duration-quick ease-standard',
    'inset-ring inset-ring-swatch-edge',
    // The checkerboard sits under every paint, so a translucent colour reads without a separate appearance.
    'checker',
    // Selected is the ink selection ring (selection.fill, 2px) set 2px off the swatch. It is an outline, so the gap is
    // transparent and reads on any surface, and it follows the swatch corner. Focus is one line too: the band outside the
    // swatch, whose own edge steps back because the paint would cover the inner half of the band. On a selected swatch the
    // band is twice as wide and fills the gap, so selected and focused still read apart.
    'outline-2 outline-offset-2 outline-solid outline-transparent data-[selected]:outline-surface-inverse',
    // Disabled keeps the user paint; the disabled edge is drawn on the paint layers, which cover the root.
    'aria-disabled:cursor-default',
  ],
  {
    variants: {
      size: {
        xs: 'size-16 rounded-xs',
        sm: 'size-control-xs rounded-sm',
        md: 'size-control-lg rounded-sm',
        lg: 'size-control-xl rounded-md',
      },
      interactive: {
        true: 'cursor-pointer focus-visible:focus-ring focus-visible:outline-offset-0 focus-visible:[&_[data-slot=color-well-paint]]:inset-ring-0 data-[selected]:focus-visible:outline-4 data-[selected]:focus-visible:outline-focus-ring active:scale-95',
        false: '',
      },
    },
    defaultVariants: { size: 'md', interactive: false },
  },
);

type ColorWellPaintVariantAxes = { mixed?: boolean; edge?: 'soft' | 'outline' | 'ghost' };

/**
 * The paint layer carries the visible edge: outline (default) = 1px in the swatch edge, soft = a 3px mat in fill.pressed,
 * ghost = none. Disabled always draws the 1px subtle border hairline.
 */
export const colorWellPaintVariants: VariantFn<ColorWellPaintVariantAxes> = cva(
  'absolute inset-0 rounded-[inherit] transition-colors duration-quick ease-standard in-aria-disabled:inset-ring in-aria-disabled:inset-ring-border-subtle',
  {
    variants: {
      mixed: {
        true: 'bg-surface bg-[repeating-linear-gradient(135deg,var(--cs-color-fill-selected)_0_calc(var(--spacing)*3),transparent_calc(var(--spacing)*3)_calc(var(--spacing)*6))]',
        false: '[background:var(--well-color)]',
      },
      edge: {
        soft: 'inset-ring-3 inset-ring-fill-pressed',
        outline: 'inset-ring inset-ring-swatch-edge',
        ghost: '',
      },
    },
    defaultVariants: { mixed: false, edge: 'outline' },
  },
);

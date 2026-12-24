import { cva } from 'class-variance-authority';
import { radiusClass } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type ColorPickerSwatchesVariantAxes = {
  swatchVariant?: 'outline' | 'solid' | 'soft' | 'ghost';
  swatchGap?: 'xs' | 'sm' | 'md' | 'lg';
};

// ColorPicker.Swatches. The part's common props map onto axes with their own names (swatchVariant, swatchGap, swatchRadius)
// so they do not shadow the ColorPicker root axes. The token dot takes the neutral graphic colour (--dot-solid).
// variant: outline = swatches with the swatch.edge hairline (the specimen); solid = bare colour, no hairline; soft =
// hairline swatches on a neutral.well tray (6px padding); ghost = bare colour, the hairline only under the pointer.
// Selection is the check alone in every variant, no ring (owner 2026-10-28). size steps the gap; radius sets the swatch
// corner. The strip (tray) carries no elevation.
export const colorPickerSwatchesVariants: VariantFn<ColorPickerSwatchesVariantAxes> = cva(
  'grid grid-cols-(--swatch-cols) gap-6 [--dot-solid:var(--cs-color-surface-inverse)]',
  {
    variants: {
      swatchVariant: { outline: '', solid: '', soft: 'rounded-sm bg-bg-sunken p-6', ghost: '' },
      swatchGap: { xs: 'gap-4', sm: 'gap-4', md: '', lg: 'gap-8' },
    },
    defaultVariants: { swatchVariant: 'outline', swatchGap: 'md' },
  },
);

type ColorPickerSwatchVariantAxes = {
  swatchVariant?: 'outline' | 'solid' | 'soft' | 'ghost';
  swatchRadius?: 'md' | 'none' | 'sm' | 'lg' | 'xs' | 'xl' | 'full';
};

export const colorPickerSwatchVariants: VariantFn<ColorPickerSwatchVariantAxes> = cva(
  [
    'relative aspect-square min-w-0 cursor-pointer rounded-sm bg-(--swatch) outline-none',
    'transition-control',
    // Checked is a 2px ink outline set 2px off the swatch, so the colour stays uncovered. Keyboard focus draws
    // the band on the swatch instead, checked or not; the check stays.
    'outline-2 outline-offset-2 outline-solid outline-transparent aria-checked:outline-surface-inverse aria-checked:focus-visible:outline-focus-ring',
    'focus-visible:focus-ring',
  ],
  {
    variants: {
      swatchVariant: {
        outline: 'inset-ring inset-ring-swatch-edge',
        solid: '',
        soft: 'inset-ring inset-ring-swatch-edge',
        ghost: 'hover:inset-ring hover:inset-ring-swatch-edge',
      },
      // The default (sm) is the base corner of the swatch; every other token sets its own radius class.
      swatchRadius: radiusClass,
    },
    defaultVariants: { swatchVariant: 'outline', swatchRadius: 'sm' },
  },
);

export const colorPickerSwatchDotVariants: StaticVariantFn = cva(
  'pointer-events-none absolute -right-2 -bottom-2 size-swatch-dot rounded-full bg-(--dot-solid) ring-[1.5px] ring-surface',
);

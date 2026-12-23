import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type ColorPickerPlaneVariantAxes = {
  frame?: 'outline' | 'solid' | 'soft' | 'ghost';
  radius?: BlockRadius;
};

// ColorPicker.Plane. Common props of the part (lib/common-props.ts): variant = the frame around the paint (axis frame:
// outline, the default, is the 1px inset edge in swatch.edge; solid a 2px edge in text.tertiary; soft a 3px mat in
// fill.pressed; ghost none), size = the thumb (thumbSize below; the plane height stays size-color-plane-h); radius is
// the blockRadiusClass token (default md). The frame colour is fixed per frame.
// The axes have their own names so they do not shadow the ColorPicker root axes. The paint itself never changes.
export const colorPickerPlaneVariants: VariantFn<ColorPickerPlaneVariantAxes> = cva(
  [
    'group/plane relative h-color-plane-h w-full cursor-crosshair touch-none select-none overflow-hidden',
    'bg-[linear-gradient(0deg,var(--cs-color-media-shade),transparent),linear-gradient(90deg,var(--cs-color-media-on),var(--plane-color))]',
    'data-[disabled]:pointer-events-none data-[disabled]:inset-ring data-[disabled]:inset-ring-border-subtle',
  ],
  {
    variants: {
      frame: {
        outline: 'inset-ring inset-ring-swatch-edge',
        solid: 'inset-ring-2 inset-ring-text-tertiary',
        soft: 'inset-ring-3 inset-ring-fill-pressed',
        ghost: '',
      },
      radius: blockRadiusClass,
    },
    defaultVariants: { frame: 'outline', radius: 'md' },
  },
);

type ColorPickerPlaneThumbVariantAxes = { thumbSize?: 'xs' | 'sm' | 'md' | 'lg' };

export const colorPickerPlaneThumbVariants: VariantFn<ColorPickerPlaneThumbVariantAxes> = cva(
  [
    'pointer-events-none absolute top-(--plane-y) left-(--plane-x) -translate-1/2 rounded-full',
    // A 1.5px media.on ring (owner 2026-10-27: thinner than the 2.5px specimen ring) and the stronger thumb shadow
    // (thumb + thumb-sm, the same thumb elevation as the Slider), so the thumb still separates from any picked colour.
    'border-[calc(var(--spacing)*1.5)] border-media-on bg-(--plane-picked) shadow-[var(--cs-elevation-thumb),var(--cs-elevation-thumb-sm)] outline-none',
    // Focus grows the thumb: on a picked colour no single gray is sure to show, so its own white line gets bigger instead of
    // taking the band beside it. Forced colours flatten the paint, so the outline comes back there.
    'focus-visible:scale-150 forced-colors:focus-visible:focus-ring in-data-[disabled]:border-border-subtle',
  ],
  {
    // The thumb steps with the size (ColorPickerPlane passes it): 12, 14, 16, 20. While the plane is pressed (a drag) it
    // grows one step (16, 18, 20, 24) so the picked colour shows around the pointer.
    variants: {
      thumbSize: {
        xs: 'size-icon-xs group-active/plane:size-icon-md',
        sm: 'size-icon-sm group-active/plane:size-plane-thumb-active',
        md: 'size-icon-md group-active/plane:size-icon-lg',
        lg: 'size-icon-lg group-active/plane:size-icon-xl',
      },
    },
    defaultVariants: { thumbSize: 'md' },
  },
);

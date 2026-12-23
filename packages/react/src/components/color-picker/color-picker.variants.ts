import { cva } from 'class-variance-authority';
import { sizeNoneClass, type Shadow, type Size } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type ColorPickerVariantAxes = {
  embedded?: boolean;
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
  shadow?: Shadow;
  size?: Size;
};

// Common props this popup supports (lib/common-props.ts): variant = the surface (solid, the default dialog, is the thick
// floating material; embedded pickers default to ghost: no surface), shadow = the material elevation (glass-shadow;
// ColorPicker adds shadowClass for the non-glass variants), size = the body padding and gaps (body variants below; the
// width stays size-color-picker-w); radius is applied by ColorPicker with radiusClass after these classes.
// The motion is the popover's (ColorPickerPopover is a Radix content that passes its state and origin to this root); a
// picker that is not a Radix content has no data-state and does not animate.
export const colorPickerVariants: VariantFn<ColorPickerVariantAxes> = cva(
  'relative grid max-w-full text-body text-text outline-none origin-(--radix-popover-content-transform-origin) data-[state=open]:animate-enter data-[state=closed]:animate-exit enter-scale enter-from-side',
  {
    variants: {
      embedded: {
        false: 'z-40 w-color-picker-w overflow-hidden rounded-md',
        true: 'w-full',
      },
      variant: {
        solid: 'glass glass-thick',
        soft: 'bg-fill-pressed',
        outline: 'bg-surface inset-ring inset-ring-border',
        ghost: '',
      },
      shadow: {
        none: '[--cs-shadow:none]',
        sm: 'glass-shadow-sm',
        md: 'glass-shadow-md',
        lg: 'glass-shadow-lg',
      },
      size: sizeNoneClass,
    },
    defaultVariants: { embedded: false, variant: 'solid', shadow: 'lg', size: 'md' },
  },
);

export const colorPickerHeaderVariants: StaticVariantFn = cva('flex items-center gap-4 px-8 pt-8');

// The custom tab's parts (types, body, swatch foot) fade in when the tab changes to them. The enter offsets are reset to
// rest: they inherit from a Radix popover's enter modifiers, and this fade is opacity only.
export const colorPickerTypesVariants: StaticVariantFn = cva([
  'flex gap-2 px-8 pt-8',
  'animate-enter [--cs-enter-x:0] [--cs-enter-y:0] [--cs-enter-scale:1]',
]);

// The rest glyph is the neutral graphic step (tertiary); hover and checked set their own colours in every paint type.
export const colorPickerTypeVariants: StaticVariantFn = cva([
  'grid size-control-md shrink-0 cursor-pointer place-items-center rounded-sm text-text-tertiary outline-none',
  'transition-control press-sm',
  'hover:bg-fill-hover hover:text-text focus-visible:shadow-focus',
  // Checked inverts (selected utility: ink fill, paper glyph, no edge); disabled drops the inversion to disabled colour.
  'aria-checked:not-disabled:selected aria-checked:not-disabled:hover:bg-surface-inverse',
  'disabled:cursor-default disabled:text-text-disabled disabled:hover:bg-transparent disabled:aria-checked:bg-surface-muted',
  '[&_svg]:size-icon-only-small',
]);

type ColorPickerGlyphVariantAxes = { kind?: 'solid' | 'linear' | 'radial' | 'angular' | 'diamond' };

export const colorPickerGlyphVariants: VariantFn<ColorPickerGlyphVariantAxes> = cva(
  'block size-icon-only-small rounded-xs inset-ring-[1.5px] inset-ring-current',
  {
    variants: {
      kind: {
        solid: 'bg-current',
        linear: 'bg-[linear-gradient(90deg,currentColor,transparent)]',
        radial: 'rounded-full bg-[radial-gradient(currentColor,transparent_70%)]',
        angular: 'rounded-full bg-[conic-gradient(currentColor,transparent)]',
        diamond: 'rotate-45 scale-[0.82] bg-[linear-gradient(currentColor,transparent)]',
      },
    },
    defaultVariants: { kind: 'solid' },
  },
);

type ColorPickerBodyVariantAxes = { embedded?: boolean; bodySize?: 'xs' | 'sm' | 'md' | 'lg' };

export const colorPickerBodyVariants: VariantFn<ColorPickerBodyVariantAxes> = cva(
  ['grid', 'animate-enter [--cs-enter-x:0] [--cs-enter-y:0] [--cs-enter-scale:1]'],
  {
    variants: {
      embedded: { false: '', true: '' },
      bodySize: { xs: 'gap-6', sm: 'gap-8', md: 'gap-10', lg: 'gap-12' },
    },
    // The dialog pads its body by the size; an embedded picker sits flush in its owner.
    compoundVariants: [
      { embedded: false, bodySize: 'xs', className: 'p-6' },
      { embedded: false, bodySize: 'sm', className: 'p-8' },
      { embedded: false, bodySize: 'md', className: 'p-10' },
      { embedded: false, bodySize: 'lg', className: 'p-12' },
    ],
    defaultVariants: { embedded: false, bodySize: 'md' },
  },
);

type ColorPickerSlidersVariantAxes = { picker?: boolean };

export const colorPickerSlidersVariants: VariantFn<ColorPickerSlidersVariantAxes> = cva(
  'grid items-center gap-8',
  {
    variants: { picker: { true: 'grid-cols-[auto_1fr_auto]', false: 'grid-cols-[1fr_auto]' } },
    defaultVariants: { picker: true },
  },
);

export const colorPickerTracksVariants: StaticVariantFn = cva('grid min-w-0 gap-10');

export const colorPickerPreviewVariants: StaticVariantFn = cva(
  'checker relative block size-color-preview shrink-0 overflow-hidden rounded-sm inset-ring inset-ring-swatch-edge',
);

export const colorPickerFieldsVariants: StaticVariantFn = cva(
  'grid h-control-lg grid-cols-[var(--cs-size-picker-format-w)_1fr_var(--cs-size-picker-alpha-w)] gap-4',
);

// An inline select (owner 2026-10-27, proposal C): label and chevron only, no well until hover, so it does not read as a text field.
export const colorPickerFormatVariants: StaticVariantFn = cva([
  'flex h-control-lg w-picker-format-w cursor-pointer items-center justify-between rounded-sm bg-transparent pr-6 pl-8 text-small font-normal text-text outline-none',
  'transition-control hover:bg-fill-hover focus-visible:shadow-focus',
  '[&_svg]:size-icon-small [&_svg]:text-text-tertiary',
]);

export const colorPickerFootVariants: StaticVariantFn = cva([
  'grid gap-6 border-t border-border-subtle px-10 py-8',
  'animate-enter [--cs-enter-x:0] [--cs-enter-y:0] [--cs-enter-scale:1]',
]);

type ColorPickerPreviewFillVariantAxes = { mixed?: boolean };

/** The painted layer of the preview: the picked color, or the hatch of a mixed selection. */
export const colorPickerPreviewFillVariants: VariantFn<ColorPickerPreviewFillVariantAxes> = cva(
  'absolute inset-0',
  {
    variants: {
      mixed: {
        true: 'bg-[repeating-linear-gradient(135deg,var(--cs-color-fill-selected)_0_calc(var(--spacing)*3),transparent_calc(var(--spacing)*3)_calc(var(--spacing)*6))]',
        false: 'bg-(--picked)',
      },
    },
    defaultVariants: { mixed: false },
  },
);

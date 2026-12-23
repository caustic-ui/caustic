import { cva } from 'class-variance-authority';
import type { Size } from '../../lib/common-props.ts';
import {
  fieldDisabledClass,
  fieldFaceClass,
  fieldHeightClass,
  fieldInvalidClass,
  type FieldVariant,
} from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Field sizes (height 32, 36, 40). The field family has sm, md, lg only. */
export type FieldSize = Extract<Size, 'sm' | 'md' | 'lg'>;

type InputVariantAxes = {
  variant?: FieldVariant;
  size?: FieldSize;
  addons?: boolean;
};

// One focus mark (IL1): the container keeps its quiet edge and adds the halo; the inner input draws nothing.
// Invalid is the danger edge; invalid + focus keeps it and adds the halo.
// Disabled is a colour (disabled fill, text and edge), not opacity. The invalid and readonly looks apply only while the
// field is enabled, so a disabled field drops them.
// The variant is the field emphasis: soft is the default field (recessed matte fill lifting to surface on focus,
// with a faint edge in dark); outline is a matte surface with a subtle edge, for a surface of the same lightness; ghost is a bare inline field with no face until hover.
export const inputVariants: VariantFn<InputVariantAxes> = cva(
  [
    'flex min-w-0 cursor-text items-center gap-icon-text text-text-tertiary transition-control',
    fieldInvalidClass,
    fieldDisabledClass,
  ],
  {
    variants: {
      variant: {
        outline: [
          fieldFaceClass.outline,
          // A read-only field keeps its inset face and edge and adds the halo on focus; the text stays secondary.
          'data-[readonly]:not-data-[disabled]:bg-bg-sunken data-[readonly]:not-data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] data-[readonly]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle),var(--cs-focus-field-halo)]',
        ],
        soft: [
          fieldFaceClass.soft,
          'data-[readonly]:not-data-[disabled]:bg-bg-sunken data-[readonly]:not-data-[disabled]:hover:bg-none data-[readonly]:focus-within:bg-bg-sunken data-[readonly]:hover:focus-within:bg-bg-sunken data-[readonly]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle),var(--cs-focus-field-halo)]',
        ],
        // ghost: no face and no edge until hover; focus adds the quiet edge and the halo.
        ghost: `${fieldFaceClass.ghost} hover:bg-fill-hover`,
      },
      size: {
        sm: `${fieldHeightClass.sm} px-12 rounded-md text-body`,
        md: `${fieldHeightClass.md} px-12 rounded-md text-body`,
        lg: `${fieldHeightClass.lg} px-16 rounded-md text-prose`,
      },
      // Add-on mode: the prefix and suffix become full-height segments, so the box drops its own padding and gap,
      // stretches its items and clips the add-ons to its radius (the compound at the end wins).
      addons: { true: '', false: '' },
    },
    compoundVariants: [
      // addons (last, so it wins over the size padding)
      { addons: true, className: 'items-stretch gap-0 overflow-hidden px-0' },
    ],
    defaultVariants: { variant: emphasisDefault.Input, size: 'md', addons: false },
  },
);

type InputPrefixVariantAxes = { variant?: FieldVariant; size?: FieldSize };

// Icons take the size of the value's text role unless the icon sets its own size (:where keeps this default weaker than any
// class on the svg). Each size names its own, so no two size classes meet on one element.
export const inputPrefixVariants: VariantFn<InputPrefixVariantAxes> = cva(
  'inline-flex shrink-0 items-center text-text-tertiary in-data-[disabled]:text-text-disabled',
  {
    variants: {
      variant: { outline: '', soft: '', ghost: '' },
      size: {
        sm: '[:where(&)_svg]:size-icon-body',
        md: '[:where(&)_svg]:size-icon-body',
        lg: '[:where(&)_svg]:size-icon-prose',
      },
    },
    defaultVariants: { variant: emphasisDefault.Input, size: 'md' },
  },
);
// An IconButton in the suffix sits 4px closer to the edge so its hit area balances the padding.
export const inputSuffixClass =
  'inline-flex shrink-0 items-center gap-8 text-text-tertiary in-data-[disabled]:text-text-disabled [:where(&)_svg]:size-icon-body [&_[data-slot=icon-button]]:-me-4';

type InputAddonVariantAxes = { side?: 'start' | 'end'; size?: FieldSize };

// Add-ons (addons) share the field fill (no fill of their own: the scheme is part of the value, not a button), tertiary
// text, set off by a subtle divider. In a disabled field the text and divider take the disabled axis.
export const inputAddonVariants: VariantFn<InputAddonVariantAxes> = cva(
  'flex shrink-0 items-center whitespace-nowrap border-border-subtle bg-transparent px-12 text-text-tertiary in-data-[disabled]:border-border-subtle in-data-[disabled]:text-text-disabled',
  {
    variants: {
      side: { start: 'border-e', end: 'border-s' },
      size: {
        sm: 'text-body [:where(&)_svg]:size-icon-body',
        md: 'text-body [:where(&)_svg]:size-icon-body',
        lg: 'px-16 text-prose [:where(&)_svg]:size-icon-prose',
      },
    },
    defaultVariants: { side: 'start', size: 'md' },
  },
);

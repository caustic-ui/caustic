import { cva } from 'class-variance-authority';
import { radiusClass, type Size, type Radius } from '../../lib/common-props.ts';
import { fieldHeightClass, type FieldVariant } from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Field sizes: sm 32, md 36, lg 40, the scale of Input and Select. */
export type PickerTriggerSize = Extract<Size, 'sm' | 'md' | 'lg'>;

/** PickerTrigger emphasis: soft (default, recessed matte fill), outline (matte field), ghost (bare inline trigger), or bare (unstyled wrapper hook). */
export type PickerTriggerVariant = FieldVariant | 'bare';

type PickerTriggerVariantAxes = {
  variant?: PickerTriggerVariant;
  size?: 'sm' | 'md' | 'lg';
  radius?: Radius;
};

/**
 * The field-looking button that opens a picker. The whole box is the button, and it takes the field family's look: the
 * height of its size, the field corner (md), the quiet 1px border-subtle resting edge crispening to border on hover/focus/open.
 * Invalid is the danger edge, and disabled is a colour (surface-muted fill, disabled text, subtle edge), not opacity.
 * variant: outline is the matte field face with a subtle edge; soft (default) is a recessed matte fill lifting to surface on focus/open;
 * ghost has no face or edge until hover; bare has neither (a wrapper like Select brings the look).
 */
export const pickerTriggerVariants: VariantFn<PickerTriggerVariantAxes> = cva(
  [
    // group: the dropdown chevron turns on data-state=open.
    'group flex w-full min-w-0 cursor-pointer items-center gap-icon-text rounded-md text-left text-text outline-none focus-visible:focus-ring press transition-control',
    // Invalid is the danger edge; invalid + focus draws the band over it in the danger colour, and open adds the soft halo. It is for an enabled trigger.
    'data-[invalid]:not-disabled:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] data-[invalid]:not-disabled:[--cs-color-focus-ring:var(--cs-color-danger)] data-[invalid]:not-disabled:focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus)] data-[invalid]:data-[state=open]:not-focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field-halo)]',
    // Disabled is a colour, not opacity: fill, text and edge from the disabled axis; the glyphs follow.
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]',
    'disabled:[&_[data-slot^=picker-trigger-]]:text-text-disabled',
  ],
  {
    variants: {
      // bare: no face and no edge of its own; a wrapper that brings the field look (Select) takes it.
      variant: {
        outline:
          'bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)] data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)] data-[state=open]:hover:not-focus-visible:shadow-[var(--cs-focus-field)]',
        soft: 'bg-bg-sunken shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)] hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] focus-visible:bg-surface hover:focus-visible:bg-surface data-[state=open]:bg-surface data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)] data-[state=open]:hover:bg-surface',
        ghost:
          'bg-transparent shadow-none hover:bg-fill-hover data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)]',
        bare: '',
      },
      size: {
        // --picker-icon sizes the leading icon and the chevron by the value's text role; a trigger that sets another role
        // at a size (Select lg) sets it too.
        sm: `${fieldHeightClass.sm} px-12 text-body [--picker-icon:var(--cs-icon-body)]`,
        md: `${fieldHeightClass.md} px-12 text-body [--picker-icon:var(--cs-icon-body)]`,
        lg: `${fieldHeightClass.lg} px-16 text-prose font-medium [--picker-icon:var(--cs-icon-prose)]`,
      },
      // After size, so an explicit radius wins over the field corner.
      radius: radiusClass,
    },
    defaultVariants: { variant: emphasisDefault.PickerTrigger, size: 'md' },
  },
);

import { cva } from 'class-variance-authority';
import {
  fieldFaceClass,
  fieldHeightClass,
  fieldInvalidClass,
  type FieldVariant,
} from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/**
 * The field family: the box is 32, 36, 40 (sm, md, lg), md by default. The field
 * takes that height, and the corner is md (the field corner, as Input). The stepper (NumberStepper) is its own component on the same family.
 *
 * Emphasis (variant), as Input:
 *   soft (default)    recessed matte fill lifting to surface on focus, with a faint edge in dark
 *   outline           the matte surface face and a quiet 1px border-subtle edge crispening on hover/focus
 *   ghost             no face or edge until hover
 * Hover and pressed are an overlay of fill-hover / fill-pressed on the face, so the face colour stays.
 * Focus keeps a quiet edge (and lifts soft to surface) and adds the soft halo (--cs-focus-field).
 * Invalid is the danger edge (kept with focus); disabled is a colour (surface-muted, text-disabled).
 * The state rules (data-*) are (0,2,0) and win over the variant faces and edges (0,1,0).
 */

// A face's hover or press is a translucent overlay on the face, not a colour. Focus does not change the face, so the overlay
// also shows on a focused field.
const hoverOverlay =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';

/** The type steps of the field family (the same as Input): the value, the prefix, the suffix and the stepper input. */
const fieldType = {
  sm: 'text-body',
  md: 'text-body',
  lg: 'text-prose',
} as const;

type NumberFieldVariantAxes = { variant?: FieldVariant; size?: 'sm' | 'md' | 'lg' };

/** The field box (the root) of the scrub field. */
export const numberFieldVariants: VariantFn<NumberFieldVariantAxes> = cva(
  [
    'relative flex min-w-0 items-center gap-icon-text rounded-md transition-control',
    hoverOverlay,
    fieldInvalidClass,
    'data-[locked]:pointer-events-none data-[locked]:bg-bg-sunken data-[scrubbing]:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]',
    'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled',
  ],
  {
    variants: {
      variant: {
        outline: fieldFaceClass.outline,
        soft: fieldFaceClass.soft,
        ghost: fieldFaceClass.ghost,
      },
      // Canonical Polar horizontal inset (12 / 12 / 16) aligned with Input.
      size: {
        sm: `${fieldHeightClass.sm} px-12`,
        md: `${fieldHeightClass.md} px-12`,
        lg: `${fieldHeightClass.lg} px-16`,
      },
    },
    defaultVariants: { variant: emphasisDefault.NumberField, size: 'md' },
  },
);

type NumberFieldControlVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** The input: the bare value text, tabular figures, the type step of the size. */
export const numberFieldControlVariants: VariantFn<NumberFieldControlVariantAxes> = cva(
  'h-full w-full min-w-0 flex-1 border-0 bg-transparent px-2 tabular-nums text-text outline-none placeholder:italic placeholder:text-text-placeholder disabled:text-text-disabled disabled:placeholder:text-text-disabled',
  {
    variants: { size: fieldType },
    defaultVariants: { size: 'md' },
  },
);

type NumberFieldAffixVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/**
 * The prefix and the suffix slots (as Input's): text or an icon, text-tertiary, in the value's own type step so text sits on
 * the value's baseline. An icon takes the size of that type step, unless it sits in a part with a size of its own; a clear button in the suffix keeps its own size.
 */
export const numberFieldAffixVariants: VariantFn<NumberFieldAffixVariantAxes> = cva(
  'inline-flex shrink-0 items-center tabular-nums text-text-tertiary in-data-[disabled]:text-text-disabled',
  {
    variants: {
      size: {
        sm: 'text-body [:where(&)_svg]:size-icon-body',
        md: 'text-body [:where(&)_svg]:size-icon-body',
        lg: 'text-prose [:where(&)_svg]:size-icon-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

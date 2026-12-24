import { cva } from 'class-variance-authority';
import {
  fieldDisabledClass,
  fieldFaceVarClass,
  fieldHeightClass,
  fieldInvalidClass,
  type FieldVariant,
} from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type NumberStepperVariantAxes = { variant?: FieldVariant; size?: 'sm' | 'md' | 'lg' };

// The form quantity field (− value +).
// The field family (stepper, tag-input, textarea): variant picks the face, and --field-edge holds its resting edge.
//   soft (default)     recessed matte fill lifting to surface on focus, with a faint edge in dark
//   outline            matte surface face + 1px border-subtle edge crispening on hover/focus
//   ghost              no face, no edge until focus
// Focus, invalid and disabled are drawn on top of every variant and never change with it.
export const numberStepperVariants: VariantFn<NumberStepperVariantAxes> = cva(
  [
    'inline-flex items-stretch overflow-hidden rounded-md text-body transition-control',
    '[--field-edge:var(--cs-color-border-subtle)]',
    // The invalid edge is for an enabled field: disabled drops it, so a disabled invalid field shows the disabled edge.
    fieldInvalidClass,
    fieldDisabledClass,
  ],
  {
    variants: {
      variant: {
        outline: fieldFaceVarClass.outline,
        soft: fieldFaceVarClass.soft,
        ghost: fieldFaceVarClass.ghost,
      },
      size: fieldHeightClass,
    },
    defaultVariants: { variant: emphasisDefault.NumberStepper, size: 'md' },
  },
);

type NumberStepperButtonVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** − and +: icon-only buttons of full height, matching the field size step (sm, md, lg). */
export const numberStepperButtonVariants: VariantFn<NumberStepperButtonVariantAxes> = cva(
  'grid h-full shrink-0 place-items-center text-text-secondary transition-control hover:bg-fill-hover hover:text-text disabled:pointer-events-none disabled:text-text-disabled',
  {
    // Press: every size presses to 0.98 (press-sm and press are both 0.98).
    variants: {
      size: {
        sm: 'w-36 press-sm [&_svg]:size-icon-only-body',
        md: 'w-40 press-sm [&_svg]:size-icon-only-body',
        lg: 'w-44 press [&_svg]:size-icon-only-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type NumberStepperControlVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** The bare numeric input between the buttons, with a quiet border hairline on each side, so the field reads as one
 *  control with the number in the middle rather than three boxes. */
export const numberStepperControlVariants: VariantFn<NumberStepperControlVariantAxes> = cva(
  'h-full min-w-0 border-0 border-x border-border-subtle bg-transparent text-center tabular-nums text-text outline-none disabled:text-text-disabled in-data-[disabled]:border-border-subtle',
  {
    variants: {
      size: {
        sm: 'w-64 text-body',
        md: 'w-64 text-body',
        lg: 'w-80 text-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

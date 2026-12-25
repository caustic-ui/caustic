import { cva } from 'class-variance-authority';
import { radiusClass, type Tone, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { controlFocusClass } from '../../lib/region-focus.ts';

/** Button emphasis tiers: solid (primary fill), soft (secondary matte fill), outline (bordered surface), ghost (quiet action). */
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost';

// Emphasis is ink, so neutral solid (surface-inverse, text-inverse) is the primary
// button. Neutral hover and pressed use fill-hover and fill-pressed. These are opaque colours mixed over the neutral
// surface below, not see-through layers: a filled face takes them as a background image on top of its colour, a
// transparent face takes them as its colour. Status tones are tone-solid / tone-on (solid), tone-wash + tone-text (soft),
// surface + tone-edge + tone-text (outline), tone-text (ghost). A neutral fill would hide the tint, so a toned button takes
// its own state faces: solid moves to tone-solid-hover / -pressed, and soft, outline and ghost show tone-wash-hover /
// -pressed (toneStates in the token source: the face mixed toward its ink, so the hue stays).
const OVERLAY_HOVER =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';
const OVERLAY_PRESSED =
  'active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]';
const OVERLAY = `${OVERLAY_HOVER} ${OVERLAY_PRESSED}`;
const CLEAR = 'disabled:bg-transparent aria-disabled:bg-transparent';

type ButtonVariantAxes = {
  tone?: Tone;
  variant?: ButtonVariant;
  fieldHeight?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

export const buttonVariants: VariantFn<ButtonVariantAxes> = cva(
  [
    'relative inline-flex items-center justify-center whitespace-nowrap select-none',
    'font-ui transition-control press',
    'outline-none',
    controlFocusClass,
    // Disabled is a colour, not opacity: the tone drops out.
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:bg-none disabled:text-text-disabled disabled:shadow-none disabled:inset-ring-0',
    'aria-disabled:pointer-events-none aria-disabled:bg-surface-muted aria-disabled:bg-none aria-disabled:text-text-disabled aria-disabled:shadow-none aria-disabled:inset-ring-0',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        // The focus band stands wholly outside a filled button: half of it on the ink would not show.
        solid: 'font-medium focus-visible:outline-offset-0',
        soft: 'font-normal',
        outline: 'font-normal',
        ghost: 'font-normal',
      },
      // Kept for compatibility; default heights match the control/field scale (xs 28, sm 32, md 36, lg 40).
      fieldHeight: { true: '', false: '' },
      size: {
        xs: 'h-control-md gap-icon-text-sm px-12 text-small [:where(&)_svg]:size-icon-small',
        sm: 'h-field-sm gap-icon-text px-16 text-body [:where(&)_svg]:size-icon-body',
        md: 'h-field-md gap-icon-text px-16 text-body [:where(&)_svg]:size-icon-body',
        lg: 'h-field-lg gap-icon-text px-24 text-prose [:where(&)_svg]:size-icon-prose',
      },
    },
    compoundVariants: [
      // solid: neutral = ink with crisp opacity settle on hover
      {
        variant: 'solid',
        tone: 'neutral',
        className: 'bg-surface-inverse text-text-inverse hover:opacity-85 active:opacity-80',
      },
      {
        variant: 'solid',
        tone: 'success',
        className:
          'bg-success-solid text-success-on hover:bg-success-solid-hover active:bg-success-solid-pressed',
      },
      {
        variant: 'solid',
        tone: 'warning',
        className:
          'bg-warning-solid text-warning-on hover:bg-warning-solid-hover active:bg-warning-solid-pressed',
      },
      {
        variant: 'solid',
        tone: 'danger',
        className:
          'bg-danger-solid text-danger-on hover:bg-danger-solid-hover active:bg-danger-solid-pressed',
      },
      {
        variant: 'solid',
        tone: 'info',
        className:
          'bg-info-solid text-info-on hover:bg-info-solid-hover active:bg-info-solid-pressed',
      },
      // soft: the wash (neutral = surface-muted)
      { variant: 'soft', tone: 'neutral', className: `bg-surface-muted text-text ${OVERLAY}` },
      {
        variant: 'soft',
        tone: 'success',
        className:
          'bg-success-wash text-success-text hover:bg-success-wash-hover active:bg-success-wash-pressed',
      },
      {
        variant: 'soft',
        tone: 'warning',
        className:
          'bg-warning-wash text-warning-text hover:bg-warning-wash-hover active:bg-warning-wash-pressed',
      },
      {
        variant: 'soft',
        tone: 'danger',
        className:
          'bg-danger-wash text-danger-text hover:bg-danger-wash-hover active:bg-danger-wash-pressed',
      },
      {
        variant: 'soft',
        tone: 'info',
        className:
          'bg-info-wash text-info-text hover:bg-info-wash-hover active:bg-info-wash-pressed',
      },
      // outline: surface with crisp inset border
      {
        variant: 'outline',
        tone: 'neutral',
        className: `bg-surface text-text inset-ring inset-ring-border ${OVERLAY}`,
      },
      {
        variant: 'outline',
        tone: 'success',
        className:
          'bg-surface text-success-text inset-ring inset-ring-success-edge hover:bg-success-wash-hover active:bg-success-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'warning',
        className:
          'bg-surface text-warning-text inset-ring inset-ring-warning-edge hover:bg-warning-wash-hover active:bg-warning-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'danger',
        className:
          'bg-surface text-danger-text inset-ring inset-ring-danger-edge hover:bg-danger-wash-hover active:bg-danger-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'info',
        className:
          'bg-surface text-info-text inset-ring inset-ring-info-edge hover:bg-info-wash-hover active:bg-info-wash-pressed',
      },
      // ghost: no face until hover
      {
        variant: 'ghost',
        tone: 'neutral',
        className: `bg-transparent text-text-secondary hover:bg-fill-hover hover:text-text active:bg-fill-pressed ${CLEAR}`,
      },
      {
        variant: 'ghost',
        tone: 'success',
        className: `bg-transparent text-success-text hover:bg-success-wash-hover active:bg-success-wash-pressed ${CLEAR}`,
      },
      {
        variant: 'ghost',
        tone: 'warning',
        className: `bg-transparent text-warning-text hover:bg-warning-wash-hover active:bg-warning-wash-pressed ${CLEAR}`,
      },
      {
        variant: 'ghost',
        tone: 'danger',
        className: `bg-transparent text-danger-text hover:bg-danger-wash-hover active:bg-danger-wash-pressed ${CLEAR}`,
      },
      {
        variant: 'ghost',
        tone: 'info',
        className: `bg-transparent text-info-text hover:bg-info-wash-hover active:bg-info-wash-pressed ${CLEAR}`,
      },
    ],
    defaultVariants: {
      tone: 'neutral',
      variant: emphasisDefault.Button,
      size: 'md',
      fieldHeight: false,
    },
  },
);

type ButtonFrameVariantAxes = { radius?: Radius };

/** Radius token, applied after the button classes so an explicit value wins. Defaults to md (pass radius="full" for a pill). */
export const buttonFrameVariants: VariantFn<ButtonFrameVariantAxes> = cva('', {
  variants: {
    radius: radiusClass,
  },
  defaultVariants: { radius: 'md' },
});

/** Which edge of the parent the label of a ghost button sits on. */
export type ButtonInset = 'none' | 'start' | 'end' | 'both';

type ButtonInsetVariantAxes = { inset?: ButtonInset; size?: 'xs' | 'sm' | 'md' | 'lg' };

// Optical start edge (AL1): a ghost button has no face at rest, so its label is what the eye lines up. The box moves outward by
// its own side padding: each step below is the px-* step of the same size in buttonVariants, and the two change together. A
// button stretched by its parent keeps the label on the edge it is inset to.
export const buttonInsetVariants: VariantFn<ButtonInsetVariantAxes> = cva('', {
  variants: {
    inset: { none: '', start: 'justify-start', end: 'justify-end', both: '' },
    size: { xs: '', sm: '', md: '', lg: '' },
  },
  compoundVariants: [
    { inset: ['start', 'both'], size: 'xs', className: '-ms-12' },
    { inset: ['start', 'both'], size: ['sm', 'md'], className: '-ms-16' },
    { inset: ['start', 'both'], size: 'lg', className: '-ms-24' },
    { inset: ['end', 'both'], size: 'xs', className: '-me-12' },
    { inset: ['end', 'both'], size: ['sm', 'md'], className: '-me-16' },
    { inset: ['end', 'both'], size: 'lg', className: '-me-24' },
  ],
  defaultVariants: { inset: 'none', size: 'md' },
});

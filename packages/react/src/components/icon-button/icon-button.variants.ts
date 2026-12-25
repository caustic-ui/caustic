import { cva } from 'class-variance-authority';
import { categoryFaceClass, categoryInkClass } from '../../lib/category.ts';
import { radiusClass, type Tone, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { controlFocusClass } from '../../lib/region-focus.ts';

/** IconButton emphasis tiers: solid (primary fill), soft (secondary matte fill), outline (bordered surface), ghost (default quiet action). */
export type IconButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost';

// The variant is the emphasis and the tone its status colour (lib/common-props). ghost neutral is the quiet
// default; solid neutral is the ink action (surface-inverse, text-inverse). Neutral hover and pressed use fill-hover and
// fill-pressed: opaque colours mixed over the neutral surface below, not see-through layers. A filled face takes them as
// a background image over its colour, a transparent face as its colour. A toned icon button never takes them (they would
// hide the tint): it uses its tone's state faces, tone-solid-hover / -pressed on solid and tone-wash-hover / -pressed on
// soft, outline and ghost (toneStates in the token source). So the state classes sit on the neutral compounds, not on the
// variant. A toggle that is on inverts (selected utility: ink fill, paper icon, no edge); disabled drops the inversion and
// the tone (disabled is a colour, not opacity).
const OVERLAY =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]';
const QUIET = 'hover:bg-fill-hover active:bg-fill-pressed';

type IconButtonVariantAxes = {
  tone?: Tone;
  variant?: IconButtonVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

export const iconButtonVariants: VariantFn<IconButtonVariantAxes> = cva(
  [
    'relative inline-grid shrink-0 place-items-center select-none font-ui',
    'transition-control',
    'outline-none',
    controlFocusClass,
    'aria-pressed:not-disabled:selected aria-pressed:not-disabled:shadow-none aria-pressed:not-disabled:inset-ring-0 aria-pressed:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
    'disabled:pointer-events-none disabled:inset-ring-0 disabled:text-text-disabled disabled:aria-pressed:bg-surface-muted disabled:aria-pressed:text-text-disabled disabled:aria-pressed:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
  ],
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        solid:
          'bg-surface-inverse text-text-inverse focus-visible:outline-offset-0 disabled:bg-surface-muted disabled:bg-none disabled:opacity-100',
        soft: 'bg-surface-muted text-text disabled:bg-surface-muted disabled:bg-none',
        outline:
          'bg-surface text-text inset-ring inset-ring-border disabled:bg-surface-muted disabled:bg-none',
        ghost: 'bg-transparent text-text-secondary hover:text-text',
      },
      size: {
        // Matches the Button control/field height scale (xs 28, sm 32, md 36, lg 40).
        xs: 'size-control-md press-sm',
        sm: 'size-field-sm press-sm',
        md: 'size-field-md press',
        lg: 'size-field-lg press',
      },
    },
    compoundVariants: [
      // Neutral states: the ink action settles by opacity, the other faces take the neutral fills.
      { variant: 'solid', tone: 'neutral', className: 'hover:opacity-85 active:opacity-80' },
      { variant: ['soft', 'outline'], tone: 'neutral', className: OVERLAY },
      { variant: 'ghost', tone: 'neutral', className: QUIET },
      // Status tones take the same faces as Button: tone-solid with tone-on (solid), tone-wash with tone-text (soft),
      // so each face has its own hover and pressed state. Neutral soft uses the block face (surface-muted,
      // text-secondary); neutral solid stays the ink action above. ghost sits on the plain surface, so it keeps the status
      // text colour and shows the wash states as its plate.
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
      {
        variant: 'soft',
        tone: 'neutral',
        className: `${categoryFaceClass.block} ${categoryInkClass.block}`,
      },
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
      // outline × tone
      {
        variant: 'outline',
        tone: 'success',
        className:
          'text-success-text inset-ring-success-edge hover:bg-success-wash-hover active:bg-success-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'warning',
        className:
          'text-warning-text inset-ring-warning-edge hover:bg-warning-wash-hover active:bg-warning-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'danger',
        className:
          'text-danger-text inset-ring-danger-edge hover:bg-danger-wash-hover active:bg-danger-wash-pressed',
      },
      {
        variant: 'outline',
        tone: 'info',
        className:
          'text-info-text inset-ring-info-edge hover:bg-info-wash-hover active:bg-info-wash-pressed',
      },
      // ghost × tone
      {
        variant: 'ghost',
        tone: 'success',
        className:
          'text-success-text hover:text-success-text hover:bg-success-wash-hover active:bg-success-wash-pressed',
      },
      {
        variant: 'ghost',
        tone: 'warning',
        className:
          'text-warning-text hover:text-warning-text hover:bg-warning-wash-hover active:bg-warning-wash-pressed',
      },
      {
        variant: 'ghost',
        tone: 'danger',
        className:
          'text-danger-text hover:text-danger-text hover:bg-danger-wash-hover active:bg-danger-wash-pressed',
      },
      {
        variant: 'ghost',
        tone: 'info',
        className:
          'text-info-text hover:text-info-text hover:bg-info-wash-hover active:bg-info-wash-pressed',
      },
    ],
    defaultVariants: { tone: 'neutral', variant: emphasisDefault.IconButton, size: 'md' },
  },
);

type IconButtonIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; variant?: IconButtonVariant };

export const iconButtonIconVariants: VariantFn<IconButtonIconVariantAxes> = cva(
  'inline-grid place-items-center [&_svg]:size-full',
  {
    variants: {
      // One step more than the Button of the same size: the icon carries the weight of the label too.
      size: {
        xs: 'size-icon-only-small',
        sm: 'size-icon-only-body',
        md: 'size-icon-only-body',
        lg: 'size-icon-only-prose',
      },
      variant: { solid: '', soft: '', outline: '', ghost: '' },
    },
    defaultVariants: { size: 'md', variant: emphasisDefault.IconButton },
  },
);

type IconButtonToggleVariantAxes = { variant?: IconButtonVariant };

/** A toggle (pressed or defaultPressed set) in the ghost variant rests on a faint sunken well, so the off state reads as
 *  a two-state control and not as a plain action. Hover still takes
 *  fill-hover (a toned one its wash-hover), on still inverts (selected), disabled drops the well. */
export const iconButtonToggleVariants: VariantFn<IconButtonToggleVariantAxes> = cva('', {
  variants: {
    variant: {
      solid: '',
      soft: '',
      outline: '',
      ghost: 'bg-bg-sunken contrast-edge disabled:bg-transparent',
    },
  },
  defaultVariants: { variant: emphasisDefault.IconButton },
});

type IconButtonFrameVariantAxes = { radius?: Radius };

/** Radius token (lib/common-props), applied after the button classes so an explicit value wins. Defaults to md (pass radius="full" for a circle). */
export const iconButtonFrameVariants: VariantFn<IconButtonFrameVariantAxes> = cva('', {
  variants: { radius: radiusClass },
  defaultVariants: { radius: 'md' },
});

/** Which edge of the parent the glyph of a ghost icon button sits on. */
export type IconButtonInset = 'none' | 'start' | 'end' | 'both';

type IconButtonInsetVariantAxes = { inset?: IconButtonInset; size?: 'xs' | 'sm' | 'md' | 'lg' };

// Optical start edge (AL1): a ghost icon button has no face at rest, so its glyph is what the eye lines up. The box moves outward
// by its own side padding, half of what the glyph leaves free: (box - glyph) / 2 with the box of iconButtonVariants and the
// glyph of iconButtonIconVariants at the same size. The boxes follow density, so the distance does too.
export const iconButtonInsetVariants: VariantFn<IconButtonInsetVariantAxes> = cva('', {
  variants: {
    inset: {
      none: '',
      start: '-ms-(--icon-button-pad)',
      end: '-me-(--icon-button-pad)',
      both: '-mx-(--icon-button-pad)',
    },
    size: { xs: '', sm: '', md: '', lg: '' },
  },
  compoundVariants: [
    {
      inset: ['start', 'end', 'both'],
      size: 'xs',
      className:
        '[--icon-button-pad:calc((var(--spacing-control-md)-var(--spacing-icon-only-small))/2)]',
    },
    {
      inset: ['start', 'end', 'both'],
      size: 'sm',
      className:
        '[--icon-button-pad:calc((var(--spacing-field-sm)-var(--spacing-icon-only-body))/2)]',
    },
    {
      inset: ['start', 'end', 'both'],
      size: 'md',
      className:
        '[--icon-button-pad:calc((var(--spacing-field-md)-var(--spacing-icon-only-body))/2)]',
    },
    {
      inset: ['start', 'end', 'both'],
      size: 'lg',
      className:
        '[--icon-button-pad:calc((var(--spacing-field-lg)-var(--spacing-icon-only-prose))/2)]',
    },
  ],
  defaultVariants: { inset: 'none', size: 'md' },
});

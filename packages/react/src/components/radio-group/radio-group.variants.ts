import { cva } from 'class-variance-authority';
import { gapClass, type Gap, type Tone } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type RadioGroupVariantAxes = {
  orientation?: 'horizontal' | 'vertical';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  gap?: Gap;
};

// The checked circle fills with ink: neutral is surface-inverse with text-inverse as the dot; status tones take their solid fill and on-colour dot.
// The circle stays round.
// size steps the circle, the dot, the label type and the gaps (md = size-check 18 / dot 8 / text body).
// Hover: an enabled unchecked circle changes its face under the pointer, on the circle or its label. Neutral takes
// fill-hover as a background image on top of the surface, as on Button; fill-hover is an opaque colour mixed over the
// surface, not a see-through layer. A status tone takes its wash-hover face instead, so the circle previews its tone and
// never turns gray (toneStates in the token source). focus-visible keeps its ring.
export const radioGroupVariants: VariantFn<RadioGroupVariantAxes> = cva('flex', {
  variants: {
    orientation: { horizontal: 'flex-row flex-wrap items-center', vertical: 'flex-col' },
    size: { xs: '', sm: '', md: '', lg: '' },
    // Space between items. auto keeps the gap of the size and orientation below.
    gap: gapClass,
  },
  compoundVariants: [
    { gap: 'auto', orientation: 'horizontal', size: 'xs', className: 'gap-8' },
    { gap: 'auto', orientation: 'horizontal', size: 'sm', className: 'gap-12' },
    { gap: 'auto', orientation: 'horizontal', size: 'md', className: 'gap-16' },
    { gap: 'auto', orientation: 'horizontal', size: 'lg', className: 'gap-24' },
    { gap: 'auto', orientation: 'vertical', size: 'xs', className: 'gap-4' },
    { gap: 'auto', orientation: 'vertical', size: 'sm', className: 'gap-8' },
    { gap: 'auto', orientation: 'vertical', size: 'md', className: 'gap-12' },
    { gap: 'auto', orientation: 'vertical', size: 'lg', className: 'gap-16' },
  ],
  defaultVariants: { orientation: 'vertical', size: 'md', gap: 'auto' },
});

type RadioItemVariantAxes = { tone?: Tone; size?: 'xs' | 'sm' | 'md' | 'lg' };

export const radioItemVariants: VariantFn<RadioItemVariantAxes> = cva(
  [
    'inline-grid shrink-0 place-items-center rounded-full bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] transition-control press',
    'data-[state=checked]:shadow-none',
    'outline-none focus-visible:shadow-focus data-[state=checked]:focus-visible:shadow-focus',
    // Disabled is a colour, not opacity: the tone drops out and the dot takes text-disabled.
    'disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] disabled:data-[state=checked]:bg-surface-muted',
  ],
  {
    variants: {
      tone: {
        neutral: [
          'text-text-inverse data-[state=checked]:bg-surface-inverse',
          'data-[state=unchecked]:not-disabled:not-focus-visible:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
          'in-[label:hover]:data-[state=unchecked]:not-disabled:not-focus-visible:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
        ],
        success: [
          'text-success-on data-[state=checked]:bg-success-solid',
          'data-[state=unchecked]:not-disabled:not-focus-visible:hover:bg-success-wash-hover',
          'in-[label:hover]:data-[state=unchecked]:not-disabled:not-focus-visible:bg-success-wash-hover',
        ],
        warning: [
          'text-warning-on data-[state=checked]:bg-warning-solid',
          'data-[state=unchecked]:not-disabled:not-focus-visible:hover:bg-warning-wash-hover',
          'in-[label:hover]:data-[state=unchecked]:not-disabled:not-focus-visible:bg-warning-wash-hover',
        ],
        danger: [
          'text-danger-on data-[state=checked]:bg-danger-solid',
          'data-[state=unchecked]:not-disabled:not-focus-visible:hover:bg-danger-wash-hover',
          'in-[label:hover]:data-[state=unchecked]:not-disabled:not-focus-visible:bg-danger-wash-hover',
        ],
        info: [
          'text-info-on data-[state=checked]:bg-info-solid',
          'data-[state=unchecked]:not-disabled:not-focus-visible:hover:bg-info-wash-hover',
          'in-[label:hover]:data-[state=unchecked]:not-disabled:not-focus-visible:bg-info-wash-hover',
        ],
      },
      size: { xs: 'size-14', sm: 'size-16', md: 'size-check', lg: 'size-20' },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
);

type RadioIndicatorVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const radioIndicatorVariants: VariantFn<RadioIndicatorVariantAxes> = cva(
  'animate-pop rounded-full bg-current',
  {
    variants: { size: { xs: 'size-6', sm: 'size-6', md: 'size-8', lg: 'size-10' } },
    defaultVariants: { size: 'md' },
  },
);

type RadioLabelVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; multiline?: boolean };

// The label text dims with a disabled item (text-disabled), like the dot.
export const radioLabelVariants: VariantFn<RadioLabelVariantAxes> = cva(
  'inline-flex items-start text-text has-disabled:text-text-disabled',
  {
    variants: {
      size: {
        xs: 'gap-4 text-caption',
        sm: 'gap-8 text-body',
        md: 'gap-8 text-body',
        lg: 'gap-12 text-body',
      },
      // Kept for API compatibility; the h-lh wrapper around the radio centres it on line 1 for both single and wrapped labels.
      multiline: {
        true: '',
        false: '',
      },
    },
    defaultVariants: { size: 'md', multiline: false },
  },
);

type RadioNameVariantAxes = { checked?: boolean };

/** The name of an item with a description: the chosen one takes weight. */
export const radioNameVariants: VariantFn<RadioNameVariantAxes> = cva('', {
  variants: { checked: { true: 'font-medium', false: '' } },
  defaultVariants: { checked: false },
});

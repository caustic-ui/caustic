import { cva } from 'class-variance-authority';
import { type Tone } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type ProgressVariantAxes = {
  layout?: 'bar' | 'ring';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Progress on foundation 2.0 (FOUNDATION colour and elevation, D8): a known amount only (busy work with no amount is LoadingIndicator; the former
// Meter is kind="meter"). layout is the inner shape: bar (horizontal track) or ring. tone is the status colour of the fill; neutral is the ink (surface-inverse).
export const progressVariants: VariantFn<ProgressVariantAxes> = cva('relative overflow-hidden', {
  variants: {
    layout: {
      bar: 'block w-full rounded-full bg-surface-muted',
      ring: 'inline-block shrink-0 rounded-full',
    },
    size: { xs: '', sm: '', md: '', lg: '' },
  },
  compoundVariants: [
    { layout: 'bar', size: 'xs', className: 'h-2' },
    { layout: 'bar', size: 'sm', className: 'h-4' },
    { layout: 'bar', size: 'md', className: 'h-progress-h' },
    { layout: 'bar', size: 'lg', className: 'h-8' },
    { layout: 'ring', size: 'xs', className: 'size-icon-xs' },
    { layout: 'ring', size: 'sm', className: 'size-icon-sm' },
    { layout: 'ring', size: 'md', className: 'size-icon-lg' },
    { layout: 'ring', size: 'lg', className: 'size-spinner-lg' },
  ],
  defaultVariants: { layout: 'bar', size: 'md' },
});

type ProgressIndicatorVariantAxes = { tone?: Tone };

// --cs-progress is the value (a registered <percentage>, so the ring can transition it; see progressRingIndicator).
export const progressIndicator: VariantFn<ProgressIndicatorVariantAxes> = cva(
  'block h-full w-(--cs-progress) rounded-[inherit] transition-[width] duration-base ease-standard',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-inverse',
        success: 'bg-success-solid',
        warning: 'bg-warning-solid',
        danger: 'bg-danger-solid',
        info: 'bg-info-solid',
      },
    },
  },
);

type ProgressRingTrackVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Ring track: surface-muted. Stroke: xs / sm 1.5px, md / lg 2px.
export const progressRingTrack: VariantFn<ProgressRingTrackVariantAxes> = cva(
  'absolute inset-0 rounded-[inherit] border-solid border-surface-muted',
  {
    variants: {
      size: { xs: 'border-[1.5px]', sm: 'border-[1.5px]', md: 'border-2', lg: 'border-2' },
    },
    defaultVariants: { size: 'md' },
  },
);

type ProgressRingIndicatorVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; tone?: Tone };

// Ring arc: neutral = the ink (surface-inverse), a hue = its status solid. The whole ring is masked clockwise from 12 o'clock to the
// value (the mask only reads alpha; the colour var is any opaque token). The value is the registered --cs-progress, so a change
// sweeps the arc (duration-base) instead of jumping.
export const progressRingIndicator: VariantFn<ProgressRingIndicatorVariantAxes> = cva(
  'absolute inset-0 rounded-[inherit] border-solid [mask-image:conic-gradient(var(--cs-color-surface-inverse)_var(--cs-progress),transparent_0)] transition-[--cs-progress] duration-base ease-standard',
  {
    variants: {
      size: { xs: 'border-[1.5px]', sm: 'border-[1.5px]', md: 'border-2', lg: 'border-2' },
      tone: {
        neutral: 'border-surface-inverse',
        success: 'border-success-solid',
        warning: 'border-warning-solid',
        danger: 'border-danger-solid',
        info: 'border-info-solid',
      },
    },
  },
);

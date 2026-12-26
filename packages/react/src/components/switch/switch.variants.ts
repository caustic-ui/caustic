import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';
import type { Tone } from '../../lib/common-props.ts';

type SwitchVariantAxes = {
  tone?: Tone;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// tone sets the --tone-* slots the on state reads. neutral uses the unified matte charcoal surface-inverse emphasis;
// the status tones colour the on state only. neutral reads the names a selected row inverts, so there the track is paper and
// the thumb is ink. A status track keeps its colour there, and --on-edge is the line around it that stands off the row. In
// increased contrast the row also gives the thumb a line (--thumb-edge), because white is about 2.2:1 on green, yellow and blue.
export const switchVariants: VariantFn<SwitchVariantAxes> = cva(
  [
    'group relative inline-flex shrink-0 items-center rounded-full bg-surface-muted p-2 shadow-[inset_0_0_0_1px_var(--cs-color-border)] transition-control',
    'data-[state=checked]:bg-(--tone-solid)',
    'outline-none focus-visible:focus-ring data-[state=checked]:shadow-[inset_0_0_0_1px_var(--on-edge,transparent)]',
    // Disabled is a colour, not opacity: the track drops to surface-muted on and off; the thumb position still says which.
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=checked]:shadow-none',
  ],
  {
    variants: {
      tone: {
        neutral:
          '[--tone-solid:var(--color-surface-inverse)] [--thumb-on:var(--color-text-inverse)]',
        success:
          '[--tone-solid:var(--cs-color-success-solid)] [--thumb-edge:var(--cs-color-success-on)] [--thumb-on:var(--cs-color-control-thumb)] [--on-edge:var(--cs-solid-edge,transparent)]',
        warning:
          '[--tone-solid:var(--cs-color-warning-solid)] [--thumb-edge:var(--cs-color-warning-on)] [--thumb-on:var(--cs-color-control-thumb)] [--on-edge:var(--cs-solid-edge,transparent)]',
        danger:
          '[--tone-solid:var(--cs-color-danger-solid)] [--thumb-edge:var(--cs-color-danger-on)] [--thumb-on:var(--cs-color-control-thumb)] [--on-edge:var(--cs-solid-edge,transparent)]',
        info: '[--tone-solid:var(--cs-color-info-solid)] [--thumb-edge:var(--cs-color-info-on)] [--thumb-on:var(--cs-color-control-thumb)] [--on-edge:var(--cs-solid-edge,transparent)]',
      },
      // Four tracks: xs 28 × 16, sm 34 × 20, md 40 × 24 (default), lg 48 × 28. Capsule thumb inset 2px.
      size: {
        xs: 'h-switch-xs-h w-switch-xs-w',
        sm: 'h-switch-sm-h w-switch-sm-w',
        md: 'h-switch-md-h w-switch-md-w',
        lg: 'h-switch-lg-h w-switch-lg-w',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
);

type SwitchThumbVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// The thumb is a capsule, wider than tall: 24 × 20 at md, 20 × 16 at sm, inset 2px. It travels 12px when on at md,
// and while held it widens to 30px toward the centre (a static :active width).
export const switchThumb: VariantFn<SwitchThumbVariantAxes> = cva(
  [
    // transition-thumb: movement and width take the snappy spring (no overshoot); flat matte thumb (no heavy shadow-md).
    'block rounded-full bg-text-secondary transition-thumb group-enabled:data-[state=checked]:bg-(--thumb-on) group-enabled:data-[state=checked]:shadow-[inset_0_0_0_var(--cs-solid-thumb-line,0px)_var(--thumb-edge,transparent)] group-disabled:bg-text-disabled',
  ],
  {
    variants: {
      size: {
        xs: 'h-switch-xs-thumb w-switch-xs-thumb-w data-[state=checked]:translate-x-switch-xs-travel group-active:w-switch-xs-press group-active:data-[state=checked]:translate-x-switch-xs-press-travel',
        sm: 'h-switch-sm-thumb w-switch-sm-thumb-w data-[state=checked]:translate-x-switch-sm-travel group-active:w-switch-sm-press group-active:data-[state=checked]:translate-x-switch-sm-press-travel',
        md: 'h-switch-md-thumb w-switch-md-thumb-w data-[state=checked]:translate-x-switch-md-travel group-active:w-switch-md-press group-active:data-[state=checked]:translate-x-switch-md-press-travel',
        lg: 'h-switch-lg-thumb w-switch-lg-thumb-w data-[state=checked]:translate-x-switch-lg-travel group-active:w-switch-lg-press group-active:data-[state=checked]:translate-x-switch-lg-press-travel',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

import { cva } from 'class-variance-authority';
import type { IndicatorShape } from '../../hooks/use-indicator.ts';
import { concentricInnerRadiusClass, radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Track treatment: soft (default, recessed bg-bg-sunken track with matte active thumb), outline (bordered transparent track), or ghost (bare trackless tabs). */
export type SegmentedControlVariant = 'soft' | 'outline' | 'ghost';

type SegmentedControlVariantAxes = {
  variant?: SegmentedControlVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  radius?: Radius;
};

// variant is the track and selection treatment:
//   soft     recessed bg-bg-sunken track with no border; the checked segment is the flat matte bg-track-thumb
//   outline  transparent track with inset border; the checked segment is flat fill-selected
//   ghost    no track; the checked segment is flat fill-selected
// The checked label is ink (text) on the fill. On the soft thumb the thumb stays track-thumb.
// radius sets the track (md by default, accepts full for pill tracks); segments step down one concentric notch inside
// the segment-pad inset via concentricInnerRadiusClass. The track has no elevation.
// Forced colours (Windows high contrast): the browser drops the box-shadow edge, so the track gets a system border there.
export const segmentedControlVariants: VariantFn<SegmentedControlVariantAxes> = cva(
  'inline-flex gap-2 p-segment-pad forced-colors:border forced-colors:border-[ButtonBorder]',
  {
    variants: {
      variant: {
        soft: 'bg-bg-sunken inset-ring-0 shadow-none',
        outline: 'bg-transparent inset-ring inset-ring-border shadow-none',
        ghost: 'bg-transparent inset-ring-0 shadow-none',
      },
      size: { xs: '', sm: '', md: '', lg: '' },
      orientation: { horizontal: 'flex-row', vertical: 'flex-col items-stretch' },
      radius: radiusClass,
    },
    defaultVariants: {
      variant: emphasisDefault.SegmentedControl,
      radius: 'md',
      size: 'md',
      orientation: 'horizontal',
    },
  },
);

type SegmentedItemVariantAxes = {
  variant?: SegmentedControlVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  radius?: Radius;
};

export const segmentedItemVariants: VariantFn<SegmentedItemVariantAxes> = cva(
  [
    // relative: the sliding thumb sits under the segments (it comes first in the track).
    'relative inline-flex shrink-0 items-center gap-icon-text whitespace-nowrap font-ui font-normal text-text-secondary',
    'transition-control press outline-none',
    'hover:text-text focus-visible:focus-ring',
    'data-[state=checked]:text-text',
    // Forced colours (Windows high contrast): the checked segment is the system highlight with an outline, and its label and
    // descendants take the highlight text. forced-color-adjust none keeps the highlight the browser would otherwise drop.
    'forced-colors:data-[state=checked]:bg-[Highlight] forced-colors:data-[state=checked]:text-[HighlightText] forced-colors:data-[state=checked]:[forced-color-adjust:none] forced-colors:data-[state=checked]:outline-2 forced-colors:data-[state=checked]:-outline-offset-2 forced-colors:data-[state=checked]:outline-[CanvasText] forced-colors:data-[state=checked]:focus-visible:outline-offset-1 forced-colors:data-[state=checked]:[&_*]:text-[HighlightText]',
    // Disabled is a colour, not opacity: the label takes text-disabled and a checked segment flattens to surface-muted.
    'disabled:pointer-events-none disabled:text-text-disabled disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=checked]:text-text-disabled disabled:data-[state=checked]:shadow-none disabled:data-[state=checked]:inset-ring-0',
    // While the thumb slides (data-moving on the track) the checked segment has no fill of its own and nothing transitions.
    'group-data-[moving]/seg:transition-none group-data-[moving]/seg:data-[state=checked]:bg-transparent group-data-[moving]/seg:data-[state=checked]:shadow-none group-data-[moving]/seg:data-[state=checked]:inset-ring-0',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        // Soft: matte active thumb with no ring or shadow. Outline & ghost: flat selection fill.
        soft: 'data-[state=checked]:bg-track-thumb data-[state=checked]:shadow-none data-[state=checked]:inset-ring-0',
        outline:
          'data-[state=checked]:bg-fill-selected data-[state=checked]:shadow-none data-[state=checked]:inset-ring-0',
        ghost: 'data-[state=checked]:bg-fill-selected',
      },
      size: {
        xs: 'h-segment-xs px-8 text-small [&_svg]:size-icon-small',
        sm: 'h-segment-sm px-8 text-body [&_svg]:size-icon-body',
        md: 'h-segment-md px-12 text-body [&_svg]:size-icon-body',
        lg: 'h-segment-lg px-16 text-body [&_svg]:size-icon-body',
      },
      orientation: {
        horizontal: 'justify-center',
        vertical: 'justify-start',
      },
      // Concentric inner radius derived from the track's radius.
      radius: concentricInnerRadiusClass,
    },
    defaultVariants: {
      variant: emphasisDefault.SegmentedControl,
      size: 'md',
      orientation: 'horizontal',
      radius: 'md',
    },
  },
);

type SegmentedThumbVariantAxes = {
  variant?: SegmentedControlVariant;
  shape?: IndicatorShape;
};

/**
 * The sliding thumb: the checked segment's fill, drawn once under the segments at the checked segment's box (--thumb-*
 * from useIndicator). Invisible at rest, where the segment paints its own fill. While the track has data-moving it is
 * opaque; when the move ends it stays opaque until the segment's fill is back (the opacity delay), so nothing flickers.
 * shape selects rounded-full / rounded-none explicitly so circular pills and square items skip base.css's squircle rule.
 */
export const segmentedThumbVariants: VariantFn<SegmentedThumbVariantAxes> = cva(
  [
    'pointer-events-none absolute top-0 left-0 h-(--thumb-h) w-(--thumb-w) translate-x-(--thumb-x) translate-y-(--thumb-y) opacity-0',
    '[transition-property:translate,width,height,opacity] ease-snappy',
    '[transition-duration:var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-instant)]',
    '[transition-delay:var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-quick)]',
    'group-data-[moving]/seg:opacity-100 group-data-[moving]/seg:[transition-delay:var(--cs-duration-instant)]',
    'group-has-[[role=radio][data-state=checked]:disabled]/seg:bg-surface-muted group-has-[[role=radio][data-state=checked]:disabled]/seg:shadow-none group-has-[[role=radio][data-state=checked]:disabled]/seg:inset-ring-0',
  ],
  {
    variants: {
      variant: {
        soft: 'bg-track-thumb shadow-none inset-ring-0',
        outline: 'bg-fill-selected shadow-none inset-ring-0',
        ghost: 'bg-fill-selected',
      },
      shape: {
        squircle: 'rounded-(--thumb-r)',
        full: 'rounded-full',
        none: 'rounded-none',
      },
    },
    defaultVariants: { variant: emphasisDefault.SegmentedControl, shape: 'squircle' },
  },
);

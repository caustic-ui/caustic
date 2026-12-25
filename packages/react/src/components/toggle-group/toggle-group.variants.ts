import { cva } from 'class-variance-authority';
import type { IndicatorShape } from '../../hooks/use-indicator.ts';
import { concentricInnerRadiusClass, radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Track treatment: soft (default, recessed bg-bg-sunken track) or ghost (bare trackless). */
export type ToggleGroupVariant = 'soft' | 'ghost';

type ToggleGroupVariantAxes = {
  variant?: ToggleGroupVariant;
  orientation?: 'horizontal' | 'vertical';
  radius?: Radius;
};

// variant is the track: soft = recessed bg-bg-sunken track with flat matte bg-surface-raised thumb; ghost = no track.
// relative and group: a single group draws its sliding thumb in the track (toggleGroupThumb), under the items.
export const toggleGroupVariants: VariantFn<ToggleGroupVariantAxes> = cva(
  'relative group/toggle-group inline-flex gap-2 p-2',
  {
    variants: {
      variant: {
        // Radix sets outline: none in the style of the group, so the edge in forced colours is a ring and not contrast-edge.
        soft: 'bg-bg-sunken forced-colors:inset-ring forced-colors:inset-ring-border-strong',
        ghost: 'bg-transparent',
      },
      orientation: { horizontal: 'flex-row', vertical: 'flex-col' },
      radius: radiusClass,
    },
    defaultVariants: {
      variant: emphasisDefault.ToggleGroup,
      orientation: 'horizontal',
      radius: 'md',
    },
  },
);

type ToggleGroupItemVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; radius?: Radius };

export const toggleGroupItem: VariantFn<ToggleGroupItemVariantAxes> = cva(
  [
    // relative: the sliding thumb sits under the items (single groups).
    'relative inline-grid shrink-0 place-items-center bg-transparent text-text-secondary',
    'transition-control outline-none',
    'hover:text-text data-[state=off]:hover:bg-fill-hover focus-visible:focus-ring',
    // On = calm matte raised thumb (no floating shadow or bright ring).
    'data-[state=on]:bg-surface-raised data-[state=on]:text-text data-[state=on]:not-disabled:contrast-selected',
    // Disabled is a colour, not opacity: the label takes disabled.text and an on thumb flattens to disabled.fill.
    'disabled:pointer-events-none disabled:text-text-disabled disabled:data-[state=on]:bg-surface-muted disabled:data-[state=on]:text-text-disabled disabled:data-[state=on]:shadow-none',
    // While the thumb slides (data-moving on the group) the on item has no fill of its own and nothing transitions.
    'group-data-[moving]/toggle-group:transition-none group-data-[moving]/toggle-group:data-[state=on]:bg-transparent group-data-[moving]/toggle-group:data-[state=on]:shadow-none',
  ],
  {
    variants: {
      // Icon-only items: one step more than an icon beside a label. Icon targets at 28px and under press with press-sm, larger ones with press (both 0.98).
      size: {
        xs: 'size-control-sm press-sm [&_svg]:size-icon-only-small',
        sm: 'size-control-md press-sm [&_svg]:size-icon-only-body',
        md: 'size-control-lg press [&_svg]:size-icon-only-body',
        lg: 'size-segment-lg press [&_svg]:size-icon-only-prose',
      },
      // Concentric inner radius derived from the track's radius (outer minus 2px inset).
      radius: concentricInnerRadiusClass,
    },
    defaultVariants: { size: 'md', radius: 'md' },
  },
);

type ToggleGroupThumbVariantAxes = {
  shape?: IndicatorShape;
};

/**
 * The sliding thumb of a single group: the on fill (the control-raised segment thumb), drawn once under the items at the
 * on item's box (--thumb-* from useIndicator). Invisible at rest, where the on item draws its own fill; opaque while the
 * group has data-moving; it stays up until the item's fill is back (the opacity delay). A disabled on item takes the
 * disabled look. shape selects rounded-full / rounded-none explicitly so circular pills and square items skip base.css's
 * squircle rule.
 */
export const toggleGroupThumb: VariantFn<ToggleGroupThumbVariantAxes> = cva(
  [
    'pointer-events-none absolute top-0 left-0 h-(--thumb-h) w-(--thumb-w) translate-x-(--thumb-x) translate-y-(--thumb-y) bg-surface-raised opacity-0',
    '[transition-property:translate,width,height,opacity] ease-snappy',
    '[transition-duration:var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-instant)]',
    '[transition-delay:var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-quick)]',
    'group-data-[moving]/toggle-group:opacity-100 group-data-[moving]/toggle-group:[transition-delay:var(--cs-duration-instant)]',
    'group-has-[[data-slot=toggle-group-item][data-state=on]:disabled]/toggle-group:bg-surface-muted group-has-[[data-slot=toggle-group-item][data-state=on]:disabled]/toggle-group:shadow-none',
  ],
  {
    variants: {
      shape: {
        squircle: 'rounded-(--thumb-r)',
        full: 'rounded-full',
        none: 'rounded-none',
      },
    },
    defaultVariants: { shape: 'squircle' },
  },
);

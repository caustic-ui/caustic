import { cva } from 'class-variance-authority';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { blockRadiusClass, shadowClass } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { clippedFocusClass } from '../../lib/region-focus.ts';

/** Panel width and inset: xs 240 with 12px padding and small type, sm 240 with 16px padding, md 280 with 16px padding, lg 320 (dialog-sm) with 24px padding. The space between blocks follows the inset: 12, 12, 12, 16. */
export type PopoverSize = 'xs' | 'sm' | 'md' | 'lg';

// The raised fill, and the same colour for the ring of an avatar presence dot inside the panel (see menu.variants.ts).
const raised = 'bg-surface-raised [--cs-focus-offset:var(--color-surface-raised)]';

/**
 * The anchored panel: a single crisp Polar matte bg-surface-raised floating panel with quiet border-subtle hairline
 * and elevation shadow. The arrow takes the panel background. The header keeps its height and the body takes the rest, so
 * only the body scrolls when the panel reaches the height it has.
 */
const popoverCva = cva(
  `group relative z-40 grid grid-rows-[minmax(0,1fr)] has-[>[data-slot=popover-header]]:grid-rows-[auto_minmax(0,1fr)] max-w-full text-text outline-none ${raised} border border-border-subtle data-[state=open]:animate-enter data-[state=closed]:animate-exit enter-scale enter-from-side`,
  {
    variants: {
      size: {
        xs: 'w-popover-sm surface-inset-12 gap-header-body p-surface text-small',
        sm: 'w-popover-sm surface-inset-16 gap-header-body p-popover text-body',
        md: 'w-popover-md surface-inset-16 gap-header-body p-popover text-body',
        lg: 'w-dialog-sm surface-inset-24 gap-header-body p-surface text-body',
      },
      radius: blockRadiusClass,
      shadow: shadowClass,
    },
    defaultVariants: { size: 'md', radius: 'md', shadow: 'md' },
  },
);

export interface PopoverSurfaceProps {
  size?: PopoverSize | undefined;
  radius?: BlockRadius | undefined;
  shadow?: Shadow | undefined;
}

/** Classes for the anchored panel. */
export function popoverVariants(props: PopoverSurfaceProps = {}): string {
  return popoverCva({
    size: props.size,
    radius: props.radius,
    shadow: props.shadow,
  });
}

/**
 * The body: scrolls, with 4px of padding (8 at the sides) bled out again so a focus ring or the fill of aligned rows is not clipped. Its blocks follow the inset; xs keeps
 * 12 (not the 8 of its inset), because a label sits 8 above its field and equal spaces would not show which field it names.
 */
export const popoverBody: VariantFn<{ size?: PopoverSize }> = cva(
  ['-mx-8 -my-4 grid min-h-0 overflow-y-auto px-8 py-4', clippedFocusClass],
  {
    variants: {
      size: { xs: 'gap-step-12', sm: 'gap-blocks', md: 'gap-blocks', lg: 'gap-blocks' },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The height bound and transform origin that Radix Popover exposes: the panel grows from its anchor and never runs past the viewport. */
export const popoverPanelBound =
  'max-h-(--radix-popover-content-available-height) origin-(--radix-popover-content-transform-origin)';

/**
 * The pointer: an 8px (space-2) box clipped to a diamond, centered on the panel edge. The 12px diamond read as a separate
 * shape next to a 280px panel. Clipping (not rotating) keeps the box 8px. The arrow has no rim; it takes the panel's
 * background (bg-inherit), so every variant is matched without a separate axis.
 */
export const popoverArrow: StaticVariantFn = cva([
  'pointer-events-none absolute size-8 rounded-xs bg-inherit [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]',
  'group-data-[side=bottom]:-top-4 group-data-[side=top]:-bottom-4 group-data-[side=right]:-left-4 group-data-[side=left]:-right-4',
  'group-data-[side=bottom]:group-data-[align=start]:left-24 group-data-[side=top]:group-data-[align=start]:left-24',
  'group-data-[side=bottom]:group-data-[align=end]:right-24 group-data-[side=top]:group-data-[align=end]:right-24',
  'group-data-[side=bottom]:group-data-[align=center]:left-[calc(50%-var(--spacing)*4)] group-data-[side=top]:group-data-[align=center]:left-[calc(50%-var(--spacing)*4)]',
  'group-data-[side=left]:group-data-[align=start]:top-24 group-data-[side=right]:group-data-[align=start]:top-24',
  'group-data-[side=left]:group-data-[align=end]:bottom-24 group-data-[side=right]:group-data-[align=end]:bottom-24',
  'group-data-[side=left]:group-data-[align=center]:top-[calc(50%-var(--spacing)*4)] group-data-[side=right]:group-data-[align=center]:top-[calc(50%-var(--spacing)*4)]',
]);

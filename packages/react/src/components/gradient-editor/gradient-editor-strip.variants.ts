import { cva } from 'class-variance-authority';
import { blockRadiusClass, subtleEdgeClass, type BlockRadius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// GradientEditor.Strip. The part's common props map onto axes with their own names (barSize, stripRadius, barVariant)
// so they do not shadow the GradientEditor root axes.

type GradientStripVariantAxes = { barSize?: 'xs' | 'sm' | 'md' | 'lg' };

/** The strip; size steps the bar height (md = 26px, today). */
export const gradientStripVariants: VariantFn<GradientStripVariantAxes> = cva(
  'relative mx-10 mb-20 touch-none select-none rounded-sm data-[disabled]:pointer-events-none',
  {
    variants: { barSize: { xs: 'h-20', sm: 'h-24', md: 'h-gradient-track-md', lg: 'h-32' } },
    defaultVariants: { barSize: 'md' },
  },
);

type GradientStripFrameVariantAxes = { stripRadius?: BlockRadius };

/** Common radius (lib/common-props) of the strip; the bar follows the radius. */
export const gradientStripFrameVariants: VariantFn<GradientStripFrameVariantAxes> = cva('', {
  variants: {
    stripRadius: blockRadiusClass,
  },
  defaultVariants: { stripRadius: 'sm' },
});

type GradientStripBarVariantAxes = {
  barVariant?: 'solid' | 'subtle' | 'soft' | 'outline' | 'ghost';
};

/**
 * The ramp over a checkerboard. The variant is the emphasis of its edge: outline is the 1px swatch.edge hairline (today);
 * soft = a 2px soft 3 ring outside; subtle = that ring plus a 1px border edge inside; solid = a 1.5px solid 9 edge; ghost = no edge. Disabled takes the disabled.border edge.
 */
export const gradientStripBarVariants: VariantFn<GradientStripBarVariantAxes> = cva(
  [
    'absolute inset-0 rounded-[inherit] in-data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'bg-[image:var(--gradient),conic-gradient(var(--cs-color-surface-muted)_25%,var(--cs-color-surface)_0_50%,var(--cs-color-surface-muted)_0_75%,var(--cs-color-surface)_0)]',
    'bg-size-[100%_100%,calc(var(--spacing)*8)_calc(var(--spacing)*8)]',
  ],
  {
    variants: {
      barVariant: {
        solid: 'shadow-[inset_0_0_0_1.5px_var(--cs-color-surface-inverse)]',
        subtle: `shadow-[0_0_0_2px_var(--cs-color-surface-muted)] ${subtleEdgeClass.neutral}`,
        soft: 'shadow-[0_0_0_2px_var(--cs-color-surface-muted)]',
        outline: 'shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]',
        ghost: 'shadow-none',
      },
    },
    defaultVariants: { barVariant: 'outline' },
  },
);

export const gradientStripStopVariants: StaticVariantFn = cva([
  'group absolute top-full left-(--stop-pos) h-auto w-stop-handle pt-20 pb-4 -translate-x-1/2 -translate-y-6 cursor-grab touch-none rounded-sm outline-none',
  // The swatch covers three sides of the stop box, so the focus ring is drawn on the swatch (below).
  'active:cursor-grabbing focus-visible:shadow-none',
]);

export const gradientStripStemVariants: StaticVariantFn = cva(
  'pointer-events-none absolute top-0 left-1/2 h-8 w-2 -translate-x-1/2 bg-control-thumb shadow-[0_0_0_0.5px_var(--cs-color-swatch-edge)] in-data-[disabled]:bg-border-subtle',
);

// The swatch is the batch thumb (owner 2026-10-27): no white ring, a swatch.edge hairline and the stronger thumb shadow
// (thumb + thumb-sm). The selected stop has no mark of its own (owner 2026-10-27): the editor's stop row shows it.
// Focus draws the focus ring.
export const gradientStripSwatchVariants: StaticVariantFn = cva([
  'pointer-events-none absolute top-6 left-0 size-stop-handle rounded-sm bg-(--stop-color)',
  'shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge),var(--cs-elevation-thumb),var(--cs-elevation-thumb-sm)]',
  'group-focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge),var(--cs-focus)]',
]);

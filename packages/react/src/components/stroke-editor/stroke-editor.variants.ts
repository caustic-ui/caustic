import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type StrokeEditorVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: BlockRadius;
};

// --stroke-ink is the ink of the dash preview and the side-width box (text tertiary).
// variant is the section container: ghost = none (the specimen, the inspector panel draws it); soft = neutral.well fill;
// outline = border.subtle hairline; both containers pad 12px. size steps the gap
// between the three sections (fields, preview, side widths).
// Sections (owner 2026-10-28): the fields are one group (paint, then a three-column grid of weight / dash / corner rows
// whose columns line up), the preview line sits in its own well, and the side widths start under a divider line.
export const strokeEditorVariants: VariantFn<StrokeEditorVariantAxes> = cva(
  'flex min-w-0 flex-col gap-12 font-ui [--stroke-ink:var(--cs-color-text-tertiary)]',
  {
    variants: {
      variant: {
        ghost: '',
        soft: 'bg-bg-sunken p-12',
        outline: 'p-12 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
      size: { xs: 'gap-8', sm: 'gap-10', md: '', lg: 'gap-16' },
      radius: blockRadiusClass,
    },
    defaultVariants: { variant: emphasisDefault.StrokeEditor, size: 'md', radius: 'none' },
  },
);

/** Section 1: the paint above the line grid. */
export const strokeEditorFieldsVariants: StaticVariantFn = cva('flex min-w-0 flex-col gap-6');

/** One grid for the related rows, so their columns line up: two equal columns and an end column (the details button).
 *  Each row is a subgrid and holds one kind of setting. */
export const strokeEditorLineVariants: StaticVariantFn = cva(
  'grid grid-cols-[1fr_1fr_auto] items-center gap-6',
);

/** Weight and position, then the details button. */
export const strokeEditorWeightRowVariants: StaticVariantFn = cva(
  'col-span-3 grid grid-cols-subgrid items-center',
);

/** Dash and gap under weight and position (or the dash pattern across both). */
export const strokeEditorDashRowVariants: StaticVariantFn = cva(
  'col-span-3 grid grid-cols-subgrid items-center',
);

/** The line ends and corners: caps, then the join. */
export const strokeEditorEndsRowVariants: StaticVariantFn = cva(
  'col-span-3 grid grid-cols-subgrid items-center justify-items-start',
);

/** Opacity and miter limit. */
export const strokeEditorExtraRowVariants: StaticVariantFn = cva(
  'col-span-3 grid grid-cols-subgrid items-center',
);

/** Section 2: the preview line in its own neutral.well, 32px high, inset 12px. */
export const strokeEditorPreviewVariants: StaticVariantFn = cva(
  'grid h-control-lg items-center rounded-sm bg-bg-sunken contrast-edge px-12',
);

/** Section 3: the side widths, under a divider.line rule. */
export const strokeEditorWidthsVariants: StaticVariantFn = cva(
  'flex min-w-0 flex-col gap-8 border-t border-border pt-12',
);

/** The dash and gap (px) arrive as runtime variables: --dash and --period (dash + gap). */
export const strokeEditorPreviewLineVariants: StaticVariantFn = cva(
  'block h-2 rounded-xs contrast-keep [background:repeating-linear-gradient(90deg,var(--stroke-ink)_0_var(--dash),transparent_var(--dash)_var(--period))]',
);

export const strokeEditorIndependentVariants: StaticVariantFn = cva(
  'flex items-center justify-between gap-8 text-small text-text',
);

type StrokeEditorSidesVariantAxes = { enter?: boolean };

// 3 x 3: 36px middle column and row (the box); the side fields hug the box, centred as one group.
// It rises when the switch turns it on (enter); a group present at the first paint stays still.
export const strokeEditorSidesVariants: VariantFn<StrokeEditorSidesVariantAxes> = cva(
  'grid grid-cols-[auto_var(--cs-field-compact-md)_auto] justify-center grid-rows-[auto_var(--cs-field-compact-md)_auto] items-center justify-items-center gap-4',
  {
    variants: { enter: { true: 'animate-rise', false: '' } },
    defaultVariants: { enter: false },
  },
);

type StrokeEditorSideVariantAxes = { side?: 't' | 'l' | 'r' | 'b' };

export const strokeEditorSideVariants: VariantFn<StrokeEditorSideVariantAxes> = cva('flex w-64', {
  variants: {
    side: {
      t: 'col-start-2 row-start-1',
      l: 'col-start-1 row-start-2',
      r: 'col-start-3 row-start-2',
      b: 'col-start-2 row-start-3',
    },
  },
});

/** The frame picture: each edge is an inset shadow as wide as that side (runtime --l, --t, --rn, --bn). */
export const strokeEditorBoxVariants: StaticVariantFn = cva(
  'col-start-2 row-start-2 block size-field-sm rounded-xs shadow-[inset_var(--l)_0_0_var(--stroke-ink),inset_0_var(--t)_0_var(--stroke-ink),inset_var(--rn)_0_0_var(--stroke-ink),inset_0_var(--bn)_0_var(--stroke-ink)]',
);

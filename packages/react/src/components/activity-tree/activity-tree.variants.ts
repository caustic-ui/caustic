import { cva } from 'class-variance-authority';
import {
  gapClass,
  radiusClass,
  type Variant,
  type Radius,
  type Gap,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type ActivityTreeVariantAxes = {
  variant?: 'subtle' | 'soft' | 'outline' | 'ghost';
  radius?: Radius;
};

// Foundation 2.0 (D8). The box is a list container: variant boxes the tree (ghost = bare, the default; soft = the soft fill;
// subtle is deprecated and renders like soft; outline = a 1px edge). solid is not offered: the rows keep their own text colours,
// and a tree box is a tint or an edge, never a solid face. radius is the box corner (BlockRadius, md
// by default). The status marks are DotOrb (D6), not colour.
export const activityTreeVariants: VariantFn<ActivityTreeVariantAxes> = cva('grid gap-16', {
  variants: {
    variant: {
      subtle: 'p-card-sm bg-surface-muted',
      soft: 'p-card-sm bg-surface-muted',
      outline: 'p-card-sm bg-transparent shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
      ghost: '',
    },
    radius: radiusClass,
  },
  defaultVariants: { variant: emphasisDefault.ActivityTree, radius: 'md' },
});

type ActivityListVariantAxes = { gap?: Gap };

/** The row list. gap: auto (unset) keeps the rows flush; a token sets the space between rows. */
export const activityListVariants: VariantFn<ActivityListVariantAxes> = cva(
  'm-0 grid list-none p-0',
  {
    variants: { gap: gapClass },
    defaultVariants: { gap: 'auto' },
  },
);

const GLYPH_COLUMN = 'grid-cols-[var(--cs-size-check)_1fr_auto]';

/** Glyph column, row type, height and gutter by size. md and lg step in type (body against prose), height (32 against 36) and gap (8 against 12). */
const ROW_SIZE = {
  xs: `${GLYPH_COLUMN} min-h-24 gap-icon-text text-caption`,
  sm: `${GLYPH_COLUMN} min-h-24 gap-icon-text text-small font-medium`,
  // The check column, or the glyph of body text when a larger type scale makes it wider.
  md: 'grid-cols-[max(var(--cs-size-check),var(--cs-icon-body))_1fr_auto] min-h-32 gap-icon-text text-body',
  // The glyph of prose text is wider than the check column.
  lg: 'grid-cols-[var(--cs-icon-prose)_1fr_auto] min-h-36 gap-12 text-prose',
} as const;

type ActivityStepVariantAxes = { rise?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/** List rows: glyph column, text, auto meta column. rise: a row that appears after the first paint rises in (see ActivityTree). */
export const activityStepVariants: VariantFn<ActivityStepVariantAxes> = cva(
  'grid items-start content-center text-text',
  {
    variants: {
      rise: { true: 'animate-rise', false: '' },
      size: ROW_SIZE,
    },
    defaultVariants: { rise: true, size: 'md' },
  },
);
type ActivityCallVariantAxes = {
  rise?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  depth?: 1 | 2 | 3;
};

/** Call rows sit under their step, so their arrow starts right of the step glyph column: check column + 6 at depth 1
 *  (a call of a step, the second level of the tree), and 6 more for each further depth (spacing tokens only). */
export const activityCallVariants: VariantFn<ActivityCallVariantAxes> = cva(
  'grid items-start content-center text-text-secondary',
  {
    variants: {
      rise: { true: 'animate-rise', false: '' },
      size: ROW_SIZE,
      depth: {
        1: 'pl-tree-pad-1',
        2: 'pl-tree-pad-2',
        3: 'pl-tree-pad-3',
      },
    },
    defaultVariants: { rise: true, size: 'md', depth: 1 },
  },
);
type ActivityNameVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Call name and the end text step with the row size. The name keeps the family of its parent. */
export const activityNameVariants: VariantFn<ActivityNameVariantAxes> = cva(
  'text-pretty text-text-secondary',
  {
    variants: {
      size: { xs: 'text-code-sm', sm: 'text-code-sm', md: 'text-code-sm', lg: 'text-code' },
    },
    defaultVariants: { size: 'md' },
  },
);
type ActivityMetaVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const activityMetaVariants: VariantFn<ActivityMetaVariantAxes> = cva(
  'tabular-nums text-text-tertiary',
  {
    variants: {
      size: { xs: 'text-caption', sm: 'text-caption', md: 'text-caption', lg: 'text-small' },
    },
    defaultVariants: { size: 'md' },
  },
);
type ActivityLabelVariantAxes = { status?: 'done' | 'active' | 'failed' | 'pending' | 'skipped' };

/** Step label: a finished step steps back to secondary, the running one stays primary in medium weight (owner B). */
export const activityLabelVariants: VariantFn<ActivityLabelVariantAxes> = cva('text-pretty', {
  variants: {
    status: {
      done: 'text-text-secondary',
      active: 'font-medium text-text',
      failed: 'text-danger-text',
      pending: 'text-text-tertiary',
      skipped: 'text-text-tertiary line-through',
    },
  },
  defaultVariants: { status: 'done' },
});

type ActivityStepGlyphVariantAxes = {
  state?: 'done' | 'failed' | 'quiet';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

export const activityStepGlyphVariants: VariantFn<ActivityStepGlyphVariantAxes> = cva(
  'grid h-lh animate-pop place-items-center',
  {
    variants: {
      state: { done: 'text-success-text', failed: 'text-danger-text', quiet: 'text-text-tertiary' },
      size: {
        xs: 'w-icon-md [&_svg]:size-icon-caption',
        sm: 'w-icon-md [&_svg]:size-icon-small',
        md: 'w-icon-body [&_svg]:size-icon-body',
        lg: 'w-icon-prose [&_svg]:size-icon-prose',
      },
    },
    defaultVariants: { state: 'done', size: 'md' },
  },
);
/** The 16px wide, 1lh tall box of a status mark in the glyph column; it holds the 12px DotOrb of the active step, centred on line 1. */
export const activityOrbVariants: StaticVariantFn = cva('grid h-lh w-icon-md place-items-center');
/** A collapsible step's label: a bare button in the label column with a trailing chevron that turns when the step is open. */
export const activityToggleVariants: StaticVariantFn = cva(
  'inline-flex min-w-0 cursor-pointer items-start gap-icon-text-sm justify-self-start rounded-sm text-start outline-none focus-visible:shadow-focus',
);
type ActivityChevronVariantAxes = { open?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

export const activityChevronVariants: VariantFn<ActivityChevronVariantAxes> = cva(
  'shrink-0 text-text-tertiary transition-control',
  {
    variants: {
      open: { true: '', false: '-rotate-90' },
      size: {
        xs: 'size-icon-caption',
        sm: 'size-icon-small',
        md: 'size-icon-body',
        lg: 'size-icon-prose',
      },
    },
    defaultVariants: { open: true, size: 'md' },
  },
);
type ActivityCallGlyphVariantAxes = { failed?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Call glyph, sized by the call name beside it: secondary, danger when the call failed. */
export const activityCallGlyphVariants: VariantFn<ActivityCallGlyphVariantAxes> = cva(
  'grid h-lh w-icon-md place-items-center',
  {
    variants: {
      failed: { true: 'text-danger-text', false: 'text-text-secondary' },
      size: {
        xs: '[&_svg]:size-icon-code-sm',
        sm: '[&_svg]:size-icon-code-sm',
        md: '[&_svg]:size-icon-code-sm',
        lg: '[&_svg]:size-icon-code',
      },
    },
    defaultVariants: { failed: false, size: 'md' },
  },
);

/** The emphasis values this tree offers: the shared set without solid, and the deprecated subtle. */
export type ActivityVariant = Exclude<Variant, 'solid'> | 'subtle';

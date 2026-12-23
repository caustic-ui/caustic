import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Common props (lib/common-props.ts); each axis' default is the trail's own look:
//   variant  the face of the whole row (the nav): ghost = bare trail (default); soft = subtle soft trail.
//   radius   the item corners (sm on ghost, md on soft); the row takes the corner one step up (rowCorner).
//   size     type and padding: xs ui-xs, sm ui-sm, md ui (own), lg ui-lg.

export type BreadcrumbVariant = 'ghost' | 'soft';

/** The row corner for an item corner: one step up. xs, xl and full hold. */
const rowCorner: Record<Radius, string> = {
  none: radiusClass.none,
  xs: radiusClass.xs,
  sm: radiusClass.md,
  md: radiusClass.lg,
  lg: radiusClass.xl,
  xl: radiusClass.xl,
  full: radiusClass.full,
};

type BreadcrumbVariantAxes = {
  variant?: BreadcrumbVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
};

export const breadcrumbVariants: VariantFn<BreadcrumbVariantAxes> = cva(
  'flex flex-wrap items-center font-ui',
  {
    variants: {
      variant: {
        ghost: '',
        soft: 'bg-surface px-8 py-4',
      },
      size: {
        xs: 'gap-4 text-caption',
        sm: 'gap-4 text-small',
        md: 'gap-4 text-body',
        lg: 'gap-8 text-body',
      },
      radius: rowCorner,
    },
    defaultVariants: { variant: emphasisDefault.Breadcrumb, size: 'md', radius: 'sm' },
  },
);

/** Item and current-page padding by size. */
const pad = { xs: 'px-4 py-4', sm: 'px-8 py-4', md: 'px-8 py-4', lg: 'px-12 py-4' } as const;

type BreadcrumbItemVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; radius?: Radius };

// The ancestor just before the current page takes text.secondary (owner 2026-10-27, A): the likeliest step back stands out
// from the tertiary trail. Hover still lifts every item to primary.
export const breadcrumbItem: VariantFn<BreadcrumbItemVariantAxes> = cva(
  'inline-flex items-center gap-icon-text-sm text-text-tertiary no-underline outline-none transition-control group-data-[parent=true]/crumb:not-hover:text-text-secondary hover:bg-fill-hover hover:text-text focus-visible:shadow-focus',
  {
    variants: { size: pad, radius: radiusClass },
    defaultVariants: { size: 'md', radius: 'sm' },
  },
);

type BreadcrumbIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

const iconSize = {
  xs: 'size-icon-caption',
  sm: 'size-icon-small',
  md: 'size-icon-body',
  lg: 'size-icon-body',
} as const;

export const breadcrumbIcon: VariantFn<BreadcrumbIconVariantAxes> = cva(
  'inline-flex flex-none items-center justify-center [&_svg]:size-full',
  {
    variants: { size: iconSize },
    defaultVariants: { size: 'md' },
  },
);

export const breadcrumbSeparator: VariantFn<BreadcrumbIconVariantAxes> = cva(
  'inline-flex flex-none items-center justify-center text-text-tertiary [&_svg]:size-full',
  {
    variants: { size: iconSize },
    defaultVariants: { size: 'md' },
  },
);

type BreadcrumbCurrentVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; radius?: Radius };

export const breadcrumbCurrent: VariantFn<BreadcrumbCurrentVariantAxes> = cva(
  'inline-flex items-center gap-icon-text-sm font-medium text-text [:where(&)_svg]:shrink-0',
  {
    variants: {
      size: {
        xs: 'px-4 py-4 [:where(&)_svg]:size-icon-caption',
        sm: 'px-8 py-4 [:where(&)_svg]:size-icon-small',
        md: 'px-8 py-4 [:where(&)_svg]:size-icon-body',
        lg: 'px-12 py-4 [:where(&)_svg]:size-icon-body',
      },
      radius: radiusClass,
    },
    defaultVariants: { size: 'md', radius: 'sm' },
  },
);

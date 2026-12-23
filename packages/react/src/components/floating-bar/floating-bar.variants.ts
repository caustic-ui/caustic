import { cva } from 'class-variance-authority';
import {
  radiusClass,
  shadowClass,
  type Size,
  type Radius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// The toolbar is one opaque raised matte capsule (FOUNDATION elevation: no glass, no translucent fill), with height shadow md.
// The capsule face also sets --cs-color-surface so the item focus ring offset matches the raised fill.

/** The bar sizes: 2.0 sizes without xl. */
export type FloatingBarSize = Exclude<Size, 'xl'>;

type FloatingBarVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  radius?: Radius;
  shadow?: Shadow;
};

// Common props: size, radius, shadow, orientation. The elevation is one class from the shadow axis.
export const floatingBarVariants: VariantFn<FloatingBarVariantAxes> = cva(
  'animate-enter enter-scale inline-flex items-center gap-2 bg-surface-raised [--cs-color-surface:var(--color-surface-raised)]',
  {
    variants: {
      size: {
        xs: 'p-2',
        sm: 'p-4',
        md: 'p-4',
        lg: 'p-4',
      },
      orientation: { horizontal: '', vertical: 'flex-col' },
      radius: radiusClass,
      shadow: shadowClass,
    },
    defaultVariants: {
      size: 'lg',
      orientation: 'horizontal',
      radius: 'md',
      shadow: 'md',
    },
  },
);

type FloatingBarGroupVariantAxes = { orientation?: 'horizontal' | 'vertical' };

export const floatingBarGroupVariants: VariantFn<FloatingBarGroupVariantAxes> = cva(
  'inline-flex items-center gap-2',
  {
    variants: { orientation: { horizontal: '', vertical: 'flex-col' } },
    defaultVariants: { orientation: 'horizontal' },
  },
);

type FloatingBarSeparatorVariantAxes = { orientation?: 'horizontal' | 'vertical' };

// The divider role (PROPOSAL E15): the border token, short (16px across the bar) with 8px either side along the bar, so it
// groups the tools without cutting the capsule.
export const floatingBarSeparatorVariants: VariantFn<FloatingBarSeparatorVariantAxes> = cva(
  'inline-flex shrink-0 items-center justify-center',
  {
    variants: { orientation: { horizontal: 'px-8', vertical: 'py-8' } },
    defaultVariants: { orientation: 'horizontal' },
  },
);

type FloatingBarItemVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Hover and press are overlays (a background image over the item, as on Button), so an item keeps its own fill. A toggled-on
// or current item keeps its own fill and takes no overlay. Disabled is a colour, not opacity.
export const floatingBarItemVariants: VariantFn<FloatingBarItemVariantAxes> = cva(
  [
    'group/item relative inline-flex shrink-0 select-none items-center justify-center rounded-toolbar-item font-ui',
    'bg-transparent text-text-secondary transition-control outline-none focus-visible:shadow-focus',
    'not-disabled:not-data-[active=true]:not-data-[pressed=true]:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
    'not-disabled:not-data-[active=true]:not-data-[pressed=true]:hover:text-text',
    'not-disabled:not-data-[active=true]:not-data-[pressed=true]:active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]',
    // The current tool is a location, not a selection (owner 2026-10-27, O4): fill-selected and primary text, no edge.
    'data-[active=true]:not-disabled:bg-fill-selected data-[active=true]:not-disabled:text-text',
    // A toggle that is on inverts to ink, as IconButton pressed.
    'data-[pressed=true]:not-disabled:bg-surface-inverse data-[pressed=true]:not-disabled:text-text-inverse',
    'disabled:pointer-events-none disabled:text-text-disabled',
    'disabled:data-[pressed=true]:bg-surface-muted',
  ],
  {
    variants: {
      size: {
        lg: 'size-toolbar-item press',
        md: 'size-toolbar-item-md press',
        sm: 'size-control-md press-sm',
        xs: 'size-control-sm press-sm',
      },
    },
    defaultVariants: { size: 'lg' },
  },
);

type FloatingBarIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Icon-only tools: one step more than an icon beside a label of the item's height (small up to 30px, body at 34px). */
export const floatingBarIconVariants: VariantFn<FloatingBarIconVariantAxes> = cva(
  'inline-flex items-center justify-center [&_svg]:size-full',
  {
    variants: {
      size: {
        lg: 'size-icon-only-body',
        md: 'size-icon-only-small',
        sm: 'size-icon-only-small',
        xs: 'size-icon-only-caption',
      },
    },
    defaultVariants: { size: 'lg' },
  },
);

type FloatingBarShortcutVariantAxes = { disabled?: boolean };

// The shortcut hint shows only on demand (owner 2026-10-27, A): hover or keyboard focus on its item. It stays in the aria-label.
export const floatingBarShortcutVariants: VariantFn<FloatingBarShortcutVariantAxes> = cva(
  'pointer-events-none absolute right-4 bottom-2 text-code-sm transition-control opacity-0 group-hover/item:opacity-100 group-focus-visible/item:opacity-100',
  {
    variants: { disabled: { true: 'text-text-disabled', false: 'text-text-tertiary' } },
    defaultVariants: { disabled: false },
  },
);

/** The count on an item: a small pill on the top end corner, above the icon, in the ink fill (inverse), with no ring. */
export const floatingBarBadgeVariants: StaticVariantFn = cva(
  'pointer-events-none absolute -top-2 -end-2 inline-flex h-14 min-w-14 items-center justify-center rounded-full bg-surface-inverse px-2 font-ui text-caption font-medium tabular-nums text-text-inverse',
);

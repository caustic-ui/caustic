import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type ChangeDetailVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** The list. variant and size are set here and reach every item (variant: the kind tags; size: type and row height). */
export const changeDetailVariants: VariantFn<ChangeDetailVariantAxes> = cva(
  'm-0 grid list-none p-0',
  {
    variants: {
      variant: { soft: '', outline: '', ghost: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    defaultVariants: { variant: 'soft', size: 'md' },
  },
);

type ChangeDetailShapeVariantAxes = { radius?: Radius };

/** Explicit radius of the list, applied after it so an explicit value wins. */
export const changeDetailShapeVariants: VariantFn<ChangeDetailShapeVariantAxes> = cva('', {
  variants: {
    radius: radiusClass,
  },
  defaultVariants: { radius: 'none' },
});

type ChangeDetailItemVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** One change: 1px divider above every row but the first (border.subtle). */
export const changeDetailItemVariants: VariantFn<ChangeDetailItemVariantAxes> = cva(
  'grid grid-cols-[auto_1fr] gap-x-8 gap-y-6 border-t border-border-subtle first:border-t-0',
  {
    variants: {
      size: { xs: 'py-4', sm: 'py-6', md: 'py-8', lg: 'py-10' },
    },
    defaultVariants: { size: 'md' },
  },
);

type ChangeDetailKindVariantAxes = {
  kind?: 'mod' | 'add' | 'del';
  variant?: 'soft' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** Change tag: the kind in its status colours (mod info, add success, del danger). soft (default) is the status wash with its
 *  1px status edge and semibold status text, so the tag reads at a glance in both themes; outline and ghost drop the fill.
 *  It shows the mark of the kind, or a word (ChangeDetailItem then sets a minimum width of 40px, so short words, and every path, stay in one column). */
export const changeDetailKindVariants: VariantFn<ChangeDetailKindVariantAxes> = cva(
  'inline-grid place-items-center rounded-xs px-6 text-caption font-medium [&_svg]:size-icon-caption',
  {
    variants: {
      kind: {
        mod: 'bg-info-wash text-info-text shadow-[inset_0_0_0_1px_var(--cs-color-info-edge)]',
        add: 'bg-success-wash text-success-text shadow-[inset_0_0_0_1px_var(--cs-color-success-edge)]',
        del: 'bg-danger-wash text-danger-text shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)]',
      },
      variant: { soft: '', outline: '', ghost: '' },
      size: { xs: 'h-16', sm: 'h-16', md: 'h-control-compact-xs', lg: 'h-control-compact-sm' },
    },
    compoundVariants: [
      { kind: 'mod', variant: 'outline', class: 'bg-transparent' },
      { kind: 'mod', variant: 'ghost', class: 'bg-transparent shadow-none' },
      { kind: 'add', variant: 'outline', class: 'bg-transparent' },
      { kind: 'add', variant: 'ghost', class: 'bg-transparent shadow-none' },
      { kind: 'del', variant: 'outline', class: 'bg-transparent' },
      { kind: 'del', variant: 'ghost', class: 'bg-transparent shadow-none' },
    ],
    defaultVariants: { kind: 'mod', variant: 'soft', size: 'md' },
  },
);

type ChangeDetailPathVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The layer path takes the parent family; size steps its type (xs, sm and md at code-sm, lg at title-lg). */
export const changeDetailPathVariants: VariantFn<ChangeDetailPathVariantAxes> = cva(
  'font-normal text-text',
  {
    variants: {
      size: { xs: 'text-code-sm', sm: 'text-code-sm', md: 'text-code-sm', lg: 'text-title-lg' },
    },
    defaultVariants: { size: 'md' },
  },
);
type ChangeDetailValuesVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const changeDetailValuesVariants: VariantFn<ChangeDetailValuesVariantAxes> = cva(
  'col-start-2 flex flex-wrap items-center gap-6 font-normal',
  {
    variants: {
      size: { xs: 'text-code-sm', sm: 'text-code-sm', md: 'text-code-sm', lg: 'text-title-lg' },
    },
    defaultVariants: { size: 'md' },
  },
);
/** The old value: the danger wash with its edge, status text, struck through. The new value: the success wash with its edge, status text.
 *  Both are raw values; they inherit the parent family and align digits with tabular-nums. */
export const changeDetailFromVariants: StaticVariantFn = cva(
  'inline-flex items-center gap-4 rounded-xs bg-danger-wash px-6 py-px tabular-nums font-medium text-danger-text shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)]',
);
export const changeDetailToVariants: StaticVariantFn = cva(
  'inline-flex items-center gap-4 rounded-xs bg-success-wash px-6 py-px tabular-nums font-medium text-success-text no-underline shadow-[inset_0_0_0_1px_var(--cs-color-success-edge)]',
);
type ChangeDetailArrowVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The arrow between the values, sized by their text. */
export const changeDetailArrowVariants: VariantFn<ChangeDetailArrowVariantAxes> = cva(
  'inline-flex shrink-0 text-text-secondary [&_svg]:size-full',
  {
    variants: {
      size: {
        xs: 'size-icon-code-sm',
        sm: 'size-icon-code-sm',
        md: 'size-icon-code-sm',
        lg: 'size-icon-title-lg',
      },
    },
    defaultVariants: { size: 'md' },
  },
);
export const changeDetailSwatchVariants: StaticVariantFn = cva(
  'size-10 shrink-0 rounded-xs bg-(--swatch) shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]',
);

import { cva, type VariantProps } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius, type Variant } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** The stack of binding rows and the add row. */
export const inspectorBindingsVariants: StaticVariantFn = cva('grid gap-8 font-ui');

type InspectorBindingsFrameVariantAxes = { radius?: BlockRadius };

/**
 * Common radius (lib/common-props). The stack is frameless, so it applies to its cards: every row and the add row
 * (InspectorBindings passes it down). Unset keeps md, the cards' own corner.
 */
export const inspectorBindingsFrameVariants: VariantFn<InspectorBindingsFrameVariantAxes> = cva(
  '',
  {
    variants: {
      radius: blockRadiusClass,
    },
    defaultVariants: { radius: 'md' },
  },
);

type InspectorBindingsRowVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * One bound property: a 1fr / auto grid, 6px between lines and columns (owner 2026-10-27: the title line needs more room
 * above the selector, most visibly next to the mixed count badge), solid base surface with a subtle hairline edge.
 */
export const inspectorBindingsRowVariants: VariantFn<InspectorBindingsRowVariantAxes> = cva(
  'group/row grid grid-cols-[1fr_auto] items-center gap-6 rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
  {
    variants: { size: { xs: 'px-4 py-6', sm: 'px-4 py-6', md: 'px-6 py-8', lg: 'px-8 py-10' } },
    defaultVariants: { size: 'md' },
  },
);

export const inspectorBindingsPropertyVariants: StaticVariantFn = cva(
  'flex min-w-0 items-center gap-6 text-small font-medium text-text-secondary',
);

export const inspectorBindingsPropertyIconVariants: StaticVariantFn = cva(
  'inline-flex size-icon-small flex-none items-center justify-center [&_svg]:size-full',
);

type InspectorBindingsActionVariantAxes = { reveal?: boolean };

/**
 * End of the first line: Unbind or the count badge. Unbind shows only while its card is hovered or holds focus
 * (owner 2026-10-27, A), so a long list does not repeat it next to every token; it stays on a coarse pointer (touch has no
 * hover). The mixed count badge is always shown.
 */
export const inspectorBindingsActionVariants: VariantFn<InspectorBindingsActionVariantAxes> = cva(
  'flex items-center justify-self-end',
  {
    variants: {
      reveal: {
        true: 'opacity-0 transition-control group-hover/row:opacity-100 group-focus-within/row:opacity-100 pointer-coarse:opacity-100',
        false: '',
      },
    },
    defaultVariants: { reveal: false },
  },
);

type InspectorBindingsSelectorVariantAxes = {
  variant?: Exclude<Variant, 'solid'> | 'subtle';
  binding?: 'bound' | 'mixed';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The bound token as a button across the full row. The variant is its emphasis (lib/common-props): soft (default) is the
 * muted surface with the text in the inherited font; subtle is deprecated and renders like soft; outline is a border edge
 * with no fill; ghost has no fill or edge. Mixed overrides the variant: warning soft with a warning edge (its compound
 * runs last). Its warning wash keeps its hue under the pointer: hover and press move to warning-wash-hover and
 * warning-wash-pressed (#152), never a neutral layer, and a disabled or read-only selector stays still.
 */
export const inspectorBindingsSelectorVariants: VariantFn<InspectorBindingsSelectorVariantAxes> =
  cva(
    [
      'col-span-full flex w-full min-w-0 cursor-pointer items-center gap-6 rounded-sm border-0 ps-4 pe-6 text-start font-normal text-text outline-none',
      'transition-control focus-visible:shadow-focus',
    ],
    {
      variants: {
        variant: {
          subtle: 'bg-surface-muted',
          soft: 'bg-surface-muted',
          outline: 'bg-transparent shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
          ghost: 'bg-transparent',
        },
        binding: { bound: '', mixed: '' },
        size: {
          xs: 'h-control-sm text-caption',
          sm: 'h-control-md text-small',
          md: 'h-control-lg text-small',
          lg: 'h-control-xl text-body',
        },
      },
      compoundVariants: [
        // mixed (last, so it wins over the variant cells)
        {
          binding: 'mixed',
          className:
            'bg-warning-wash text-text shadow-[inset_0_0_0_1px_var(--cs-color-warning-edge)] focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-warning-edge),var(--cs-focus)] not-disabled:not-aria-disabled:hover:bg-warning-wash-hover not-disabled:not-aria-disabled:active:bg-warning-wash-pressed',
        },
      ],
      defaultVariants: { variant: emphasisDefault.InspectorBindings, binding: 'bound', size: 'md' },
    },
  );
export type InspectorBindingsVariantProps = Pick<
  VariantProps<typeof inspectorBindingsSelectorVariants>,
  'binding'
>;

type InspectorBindingsGlyphVariantAxes = {
  variant?: Exclude<Variant, 'solid'> | 'subtle';
  binding?: 'bound' | 'mixed';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** Link glyph and chevron: sized by the selector's text, in primary text; warning text on a mixed row. */
export const inspectorBindingsGlyphVariants: VariantFn<InspectorBindingsGlyphVariantAxes> = cva(
  'flex-none stroke-[1.75]',
  {
    variants: {
      variant: {
        subtle: 'text-text',
        soft: 'text-text',
        outline: 'text-text',
        ghost: 'text-text',
      },
      binding: { bound: '', mixed: '' },
      size: {
        xs: 'size-icon-caption',
        sm: 'size-icon-small',
        md: 'size-icon-small',
        lg: 'size-icon-body',
      },
    },
    compoundVariants: [{ binding: 'mixed', className: 'text-warning-text' }],
    defaultVariants: { variant: emphasisDefault.InspectorBindings, binding: 'bound', size: 'md' },
  },
);

/** Token color: an 18px square with a 1px inset ring; the fill is the --swatch custom property. */
export const inspectorBindingsSwatchVariants: StaticVariantFn = cva(
  'inline-flex size-check flex-none rounded-xs bg-(--swatch) shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]',
);

export const inspectorBindingsNameVariants: StaticVariantFn = cva('min-w-0 truncate');

type InspectorBindingsContextVariantAxes = { binding?: 'bound' | 'mixed' };

/**
 * Context line across the full row: one span per fact. On a bound row it is reference only (type, alias depth, themes), so
 * it shows only while the card is hovered or holds focus, like Unbind (owner 2026-10-28, option 3), and stays on a coarse
 * pointer (touch has no hover). At rest it takes no space (owner's option 3) but is visually hidden rather than removed
 * (round 5), so screen readers still read it; the card grows by one line under the pointer. A mixed row's line explains
 * the state and is always shown.
 */
export const inspectorBindingsContextVariants: VariantFn<InspectorBindingsContextVariantAxes> = cva(
  'col-span-full flex flex-wrap gap-8 text-small text-text-tertiary',
  {
    variants: {
      binding: {
        bound:
          'sr-only group-hover/row:not-sr-only group-focus-within/row:not-sr-only pointer-coarse:not-sr-only',
        mixed: '',
      },
    },
    defaultVariants: { binding: 'bound' },
  },
);

type InspectorBindingsAddVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The bind-a-property row: a dashed strong border all round. */
export const inspectorBindingsAddVariants: VariantFn<InspectorBindingsAddVariantAxes> = cva(
  [
    'flex w-full cursor-pointer items-center gap-6 rounded-md border border-dashed border-border-strong bg-transparent px-8 text-start font-ui text-body text-text-secondary outline-none',
    'transition-control hover:bg-fill-hover hover:text-text focus-visible:shadow-focus',
    'disabled:pointer-events-none disabled:border-border-subtle disabled:text-text-disabled',
    '[&_svg]:flex-none',
  ],
  {
    variants: {
      size: {
        xs: 'py-6 text-caption [&_svg]:size-icon-caption',
        sm: 'py-8 text-small font-medium [&_svg]:size-icon-small',
        md: 'py-10 [&_svg]:size-icon-body',
        lg: 'py-12 text-body [&_svg]:size-icon-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

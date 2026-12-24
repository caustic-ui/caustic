import { cva } from 'class-variance-authority';
import { fieldHeightClass, type FieldVariant } from '../../lib/field-face.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// The trigger wears the Input's faces, state for state (input.variants.ts), so a Select beside an Input in a Field reads as
// one family: quiet border-subtle resting edge crispening to border on hover; keyboard focus draws the focus band, because a trigger has no caret,
// and open shows the quiet edge and halo of a focused field.
const EDGE_RING =
  'shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)] data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)]';

/**
 * Option state on top of the menu item anatomy. The chosen option (data-selected; Radix also sets data-state="checked")
 * takes the fill-selected layer and keeps its text colours, with the trailing check. Hover or highlight on it adds the
 * fill-hover overlay over that layer. A disabled chosen option is surface-muted (the disabled fill) with disabled text.
 * Applied after the menu item classes so it wins over them.
 */
export const selectOptionVariants: StaticVariantFn = cva([
  'px-option py-step-4',
  'data-[selected]:not-data-[disabled]:bg-fill-selected',
  'data-[selected]:not-data-[disabled]:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
  'data-[selected]:not-data-[disabled]:data-[highlighted]:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
  'data-[disabled]:data-[selected]:bg-surface-muted',
]);

type SelectCheckVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** Trailing check of the chosen option, at the menu end position. Secondary text; disabled colour. */
export const selectCheckVariants: VariantFn<SelectCheckVariantAxes> = cva(
  'ms-auto inline-flex shrink-0 items-center text-text-secondary group-data-[disabled]:text-text-disabled animate-pop',
  {
    variants: {
      size: {
        sm: '[&_svg]:size-icon-body',
        md: '[&_svg]:size-icon-body',
        lg: '[&_svg]:size-icon-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type SelectTriggerVariantAxes = { variant?: FieldVariant; size?: 'sm' | 'md' | 'lg' };

/**
 * The select trigger is the field family, as Input. variant soft (default) is a recessed matte fill; outline is a matte field with a subtle resting edge
 * crispening on hover/focus; soft lifts to surface on focus/open; ghost is a bare inline trigger with fill-hover.
 * Invalid is the danger edge. Disabled is a colour (surface-muted fill, disabled text), not opacity.
 * size keeps the field heights: sm 32, md 36 (default), lg 40.
 */
export const selectTriggerVariants: VariantFn<SelectTriggerVariantAxes> = cva(
  [
    'group flex w-full min-w-0 cursor-pointer items-center gap-icon-text rounded-md text-left text-text outline-none focus-visible:focus-ring transition-control',
    'data-[invalid]:not-disabled:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] data-[invalid]:not-disabled:[--cs-color-focus-ring:var(--cs-color-danger)] data-[invalid]:not-disabled:focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus)] data-[invalid]:data-[state=open]:not-focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field-halo)]',
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]',
  ],
  {
    variants: {
      variant: {
        outline: `bg-surface ${EDGE_RING}`,
        soft: 'bg-bg-sunken shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)] hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] focus-visible:bg-surface hover:focus-visible:bg-surface data-[state=open]:bg-surface data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)] hover:data-[state=open]:bg-surface',
        ghost:
          'bg-transparent hover:bg-fill-hover data-[state=open]:not-focus-visible:shadow-[var(--cs-focus-field)]',
      },
      size: {
        sm: `${fieldHeightClass.sm} px-12 text-body`,
        md: `${fieldHeightClass.md} px-12 text-body`,
        lg: `${fieldHeightClass.lg} px-16 text-body font-medium [--picker-icon:var(--cs-icon-body)]`,
      },
    },
    defaultVariants: { variant: emphasisDefault.Select, size: 'md' },
  },
);

import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';
import type { Tone } from '../../lib/common-props.ts';

type CheckboxVariantAxes = { tone?: Tone; size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The box: 20px by default (size lg; md is 18px): surface with a border-strong ring; checked and mixed fill it with
 * surface-inverse (ink) and the mark in text-inverse (tone neutral). Status tones colour the checked / mixed fill and mark.
 * Invalid draws the danger edge together with the focus ring in every checked state; disabled is a
 * colour (surface-muted / text-disabled / border-subtle), never opacity, and wins over both.
 */
export const checkboxVariants: VariantFn<CheckboxVariantAxes> = cva(
  [
    'inline-grid size-check shrink-0 place-items-center align-middle rounded-sm bg-surface text-text-inverse transition-control',
    'shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] outline-none focus-visible:shadow-focus',
    // Invalid: scoped to enabled boxes because disabled wins (the tone drops out). The extra :enabled also lifts it
    // above data-[state=checked|indeterminate]:shadow-none, so checked and mixed boxes keep it.
    'enabled:aria-invalid:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] enabled:aria-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus)]',
    'data-[state=checked]:shadow-none data-[state=indeterminate]:shadow-none',
    'data-[state=checked]:focus-visible:shadow-focus data-[state=indeterminate]:focus-visible:shadow-focus',
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=indeterminate]:bg-surface-muted',
  ],
  {
    variants: {
      tone: {
        neutral:
          'text-text-inverse data-[state=checked]:bg-surface-inverse data-[state=indeterminate]:bg-surface-inverse',
        success:
          'text-success-on data-[state=checked]:bg-success-solid data-[state=indeterminate]:bg-success-solid',
        warning:
          'text-warning-on data-[state=checked]:bg-warning-solid data-[state=indeterminate]:bg-warning-solid',
        danger:
          'text-danger-on data-[state=checked]:bg-danger-solid data-[state=indeterminate]:bg-danger-solid',
        info: 'text-info-on data-[state=checked]:bg-info-solid data-[state=indeterminate]:bg-info-solid',
      },
      size: { xs: 'size-14', sm: 'size-16', md: '', lg: 'size-20' },
    },
    defaultVariants: { tone: 'neutral', size: 'lg' },
  },
);

type CheckboxMarkVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The check mark centered in the box; it steps with the box size. The check is a DrawnCheck (stroke 3, drawn in over 280ms (the stroke dash offset runs 1 to 0) when the
 * box is checked by the user, instant under reduced motion). The mixed dash is not in this mark: it keeps its own pop.
 */
export const checkboxMarkVariants: VariantFn<CheckboxMarkVariantAxes> = cva('', {
  variants: { size: { xs: 'size-10', sm: 'size-icon-xs', md: 'size-icon-sm', lg: 'size-icon-md' } },
  defaultVariants: { size: 'lg' },
});

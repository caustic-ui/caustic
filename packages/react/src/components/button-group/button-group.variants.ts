import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export type ButtonGroupVariant = 'soft' | 'ghost';

type ButtonGroupVariantAxes = {
  variant?: ButtonGroupVariant;
  radius?: Radius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Common props (lib/common-props.ts).
//   variant  the track: soft (default, recessed bg-bg-sunken track) | ghost (bare row, no track).
//   radius   the track (md by default, accepts full for pill tracks); size steps the items that set no size of their own
//            to match ToggleGroup's canonical heights (xs 24, sm 28, md 32, lg 36; track 28 / 32 / 36 / 40) and the
//            separator. Track padding is p-2 (2px) so nested items receive concentricInnerRadius[radius].
export const buttonGroupVariants: VariantFn<ButtonGroupVariantAxes> = cva(
  [
    'inline-flex items-stretch gap-2 p-2 font-ui',
    '*:data-[variant=ghost]:hover:bg-surface-raised *:data-[variant=ghost]:hover:text-text',
  ],
  {
    variants: {
      variant: {
        soft: 'bg-bg-sunken contrast-edge',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      // Ensures wrapped items (e.g. Tooltip around IconButton/Button) also match ToggleGroup's item heights.
      size: {
        xs: '[&_[data-slot=button]]:h-control-sm [&_[data-slot=icon-button]]:size-control-sm',
        sm: '[&_[data-slot=button]]:h-control-md [&_[data-slot=icon-button]]:size-control-md',
        md: '[&_[data-slot=button]]:h-control-lg [&_[data-slot=icon-button]]:size-control-lg',
        lg: '[&_[data-slot=button]]:h-segment-lg [&_[data-slot=icon-button]]:size-segment-lg',
      },
    },
    defaultVariants: { variant: emphasisDefault.ButtonGroup, radius: 'md', size: 'md' },
  },
);

type ButtonGroupItemVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  kind?: 'button' | 'icon';
};

/** Direct Button / IconButton item heights inside the p-2 track, matching ToggleGroup (24 / 28 / 32 / 36). */
export const buttonGroupItemVariants: VariantFn<ButtonGroupItemVariantAxes> = cva('', {
  variants: {
    size: { xs: '', sm: '', md: '', lg: '' },
    kind: { button: '', icon: '' },
  },
  compoundVariants: [
    { kind: 'button', size: 'xs', className: 'h-control-sm' },
    { kind: 'button', size: 'sm', className: 'h-control-md' },
    { kind: 'button', size: 'md', className: 'h-control-lg' },
    { kind: 'button', size: 'lg', className: 'h-segment-lg' },
    { kind: 'icon', size: 'xs', className: 'size-control-sm' },
    { kind: 'icon', size: 'sm', className: 'size-control-md' },
    { kind: 'icon', size: 'md', className: 'size-control-lg' },
    { kind: 'icon', size: 'lg', className: 'size-segment-lg' },
  ],
  defaultVariants: { size: 'md', kind: 'icon' },
});

type ButtonGroupSeparatorVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Vertical hairline between two runs of actions: the divider role (PROPOSAL E15). Its height follows the items.
 *  6px each side (owner 2026-10-27, A, from align-bar) so the two groups read apart. */
export const buttonGroupSeparatorVariants: VariantFn<ButtonGroupSeparatorVariantAxes> = cva(
  'mx-4 my-4 w-px self-center bg-border',
  {
    variants: { size: { xs: 'h-12', sm: 'h-16', md: 'h-20', lg: 'h-24' } },
    defaultVariants: { size: 'md' },
  },
);

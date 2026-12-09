import { cva } from 'class-variance-authority';
import { sizeNoneClass, type Size } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type SeparatorVariantAxes = {
  orientation?: 'horizontal' | 'vertical';
  labeled?: boolean;
  size?: Size;
  spacing?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
};

// A layout primitive: it always stretches to its container (horizontal = the full width, vertical = the full height of the
// flex or grid row it sits in). Single canonical resting hairline (border.default); there is no tone, radius or shadow.
//   size     line thickness (xs 0.5px, sm and md 1px, lg 2px) and the label type and gap
//   spacing  the space kept on both sides across the line (above and below a horizontal rule, left and right of a vertical one):
//            none 0, xs 4, sm 8, md 16, lg 24, xl 32 (Polar canonical steps, 1:1 symmetric)
export const separatorVariants: VariantFn<SeparatorVariantAxes> = cva('shrink-0', {
  variants: {
    orientation: {
      horizontal: 'w-full',
      vertical: 'h-full self-stretch',
    },
    labeled: {
      true: 'h-auto flex items-center bg-transparent font-normal text-text-tertiary',
      false: 'bg-border',
    },
    size: sizeNoneClass,
    spacing: { none: '', xs: '', sm: '', md: '', lg: '', xl: '' },
  },
  compoundVariants: [
    { orientation: 'horizontal', labeled: false, size: 'xs', className: 'h-[0.5px]' },
    { orientation: 'horizontal', labeled: false, size: ['sm', 'md'], className: 'h-px' },
    { orientation: 'horizontal', labeled: false, size: 'lg', className: 'h-2' },
    { orientation: 'vertical', size: 'xs', className: 'w-[0.5px]' },
    { orientation: 'vertical', size: ['sm', 'md'], className: 'w-px' },
    { orientation: 'vertical', size: 'lg', className: 'w-2' },
    { labeled: true, size: 'xs', className: 'gap-4 text-caption font-medium' },
    { labeled: true, size: 'sm', className: 'gap-8 text-caption' },
    { labeled: true, size: 'md', className: 'gap-12 text-small font-medium' },
    { labeled: true, size: 'lg', className: 'gap-16 text-body' },
    { orientation: 'horizontal', spacing: 'xs', className: 'my-4' },
    { orientation: 'horizontal', spacing: 'sm', className: 'my-8' },
    { orientation: 'horizontal', spacing: 'md', className: 'my-16' },
    { orientation: 'horizontal', spacing: 'lg', className: 'my-24' },
    { orientation: 'horizontal', spacing: 'xl', className: 'my-32' },
    { orientation: 'vertical', spacing: 'xs', className: 'mx-4' },
    { orientation: 'vertical', spacing: 'sm', className: 'mx-8' },
    { orientation: 'vertical', spacing: 'md', className: 'mx-16' },
    { orientation: 'vertical', spacing: 'lg', className: 'mx-24' },
    { orientation: 'vertical', spacing: 'xl', className: 'mx-32' },
  ],
  defaultVariants: {
    orientation: 'horizontal',
    labeled: false,
    size: 'md',
    spacing: 'none',
  },
});

type SeparatorLineVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** The two flexible lines either side of a label: the same colour and thickness as a plain rule. */
export const separatorLineVariants: VariantFn<SeparatorLineVariantAxes> = cva('flex-1 bg-border', {
  variants: {
    size: { xs: 'h-[0.5px]', sm: 'h-px', md: 'h-px', lg: 'h-2' },
  },
  defaultVariants: { size: 'md' },
});

type SeparatorLabelVariantAxes = { labelStyle?: 'kicker' | 'text' };

/**
 * The label has two voices. kicker (default): a section heading, uppercase with widened Latin kicker tracking (0em in Korean via
 * tracking-kicker). text: a sentence in the flow, such as an event line in a transcript, with its own case and normal tracking.
 */
export const separatorLabelVariants: VariantFn<SeparatorLabelVariantAxes> = cva('', {
  variants: {
    labelStyle: { kicker: 'uppercase tracking-kicker', text: '' },
  },
  defaultVariants: { labelStyle: 'kicker' },
});

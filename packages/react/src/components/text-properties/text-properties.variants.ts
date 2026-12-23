import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type TextPropertiesVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: BlockRadius;
};

// variant is the section container: ghost = none (the specimen, the inspector panel draws it); soft = neutral.well fill;
// outline = border.subtle hairline; both containers pad 12px. size steps the row gap;
// the composed controls stay xs. The style-runs notice (textPropertiesNoticeVariants) is warning by default; its `noticeStatus` prop sets a neutral look instead.
export const textPropertiesVariants: VariantFn<TextPropertiesVariantAxes> = cva(
  'flex min-w-0 flex-col gap-8 font-ui',
  {
    variants: {
      variant: {
        ghost: '',
        soft: 'bg-bg-sunken p-12',
        outline: 'p-12 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
      size: { xs: 'gap-4', sm: 'gap-6', md: '', lg: 'gap-12' },
      // The section has no corner of its own, so the default none (square) renders as before.
      radius: blockRadiusClass,
    },
    defaultVariants: { variant: emphasisDefault.TextProperties, size: 'md', radius: 'none' },
  },
);

export const textPropertiesTwoColumnVariants: StaticVariantFn = cva('grid grid-cols-2 gap-6');

export const textPropertiesRowVariants: StaticVariantFn = cva(
  'flex items-center justify-between gap-8',
);

type TextPropertiesNoticeVariantAxes = { status?: 'warning' | 'neutral' };

export const textPropertiesNoticeVariants: VariantFn<TextPropertiesNoticeVariantAxes> = cva(
  'grid grid-cols-[auto_1fr] gap-8 rounded-md px-10 py-8 text-caption text-text',
  {
    variants: { status: { warning: 'bg-warning-wash', neutral: 'bg-surface-muted' } },
    defaultVariants: { status: 'warning' },
  },
);

type TextPropertiesNoticeIconVariantAxes = { status?: 'warning' | 'neutral' };

export const textPropertiesNoticeIconVariants: VariantFn<TextPropertiesNoticeIconVariantAxes> = cva(
  'inline-flex h-lh items-center [&_svg]:size-icon-caption',
  {
    variants: { status: { warning: 'text-warning-text', neutral: 'text-text' } },
    defaultVariants: { status: 'warning' },
  },
);

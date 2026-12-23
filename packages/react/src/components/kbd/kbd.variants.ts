import { cva, type VariantProps } from 'class-variance-authority';
import { radiusClass, type Tone, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

export type KbdVariant = 'outline' | 'ghost';

type KbdVariantAxes = {
  tone?: Tone;
  variant?: KbdVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
};

// Key cap.
//   outline  (default) flat sunken keycap with quiet border-subtle hairline (bg-bg-sunken)
//   ghost    bare mono shortcut with no face or border
// size is the tag scale (20 / 24 / 28 / 32, xs default); an svg icon takes the icon size of the key's text role.
export const kbdVariants: VariantFn<KbdVariantAxes> = cva(
  'inline-flex items-center justify-center gap-2 font-ui font-normal tracking-[var(--cs-text-caption-tracking)] text-text-secondary [&_svg]:shrink-0',
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        outline: 'border border-border-subtle bg-bg-sunken',
        ghost: 'bg-transparent',
      },
      size: {
        xs: 'h-control-xs min-w-control-xs px-4 text-code-sm [&_svg]:size-icon-code-sm',
        sm: 'h-control-sm min-w-control-sm px-8 text-code-sm [&_svg]:size-icon-code-sm',
        md: 'h-control-md min-w-control-md px-8 text-code [&_svg]:size-icon-code',
        lg: 'h-control-lg min-w-control-lg px-12 text-prose [&_svg]:size-icon-prose',
      },
      radius: radiusClass,
    },
    compoundVariants: [
      {
        variant: 'outline',
        tone: 'success',
        className: 'border-success-edge bg-transparent text-success-text',
      },
      {
        variant: 'outline',
        tone: 'warning',
        className: 'border-warning-edge bg-transparent text-warning-text',
      },
      {
        variant: 'outline',
        tone: 'danger',
        className: 'border-danger-edge bg-transparent text-danger-text',
      },
      {
        variant: 'outline',
        tone: 'info',
        className: 'border-info-edge bg-transparent text-info-text',
      },
      { variant: 'ghost', tone: 'success', className: 'text-success-text' },
      { variant: 'ghost', tone: 'warning', className: 'text-warning-text' },
      { variant: 'ghost', tone: 'danger', className: 'text-danger-text' },
      { variant: 'ghost', tone: 'info', className: 'text-info-text' },
    ],
    defaultVariants: { tone: 'neutral', variant: 'outline', size: 'xs', radius: 'sm' },
  },
);

type KbdVariantProps = VariantProps<typeof kbdVariants>;
export type KbdSize = NonNullable<KbdVariantProps['size']>;

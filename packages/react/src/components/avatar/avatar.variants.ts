import { cva, type VariantProps } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

export type AvatarVariant = 'soft' | 'outline';

type AvatarVariantAxes = {
  kind?: 'person' | 'agent';
  color?: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: AvatarVariant;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'agent';
  radius?: Radius;
};

// Common props (lib/common-props.ts):
//   variant  soft (default) = muted identity wash (color picks the hue, or status wash when tone is set);
//            outline = quiet 1px ring on transparent fill.
//   radius   full (the circle, the default), a token for a rounded square, none for a square.
export const avatarVariants: VariantFn<AvatarVariantAxes> = cva(
  'relative inline-grid shrink-0 select-none place-items-center font-ui',
  {
    variants: {
      kind: { person: '', agent: 'bg-surface contrast-edge' },
      // Identity family: muted soft face with its accessible ink.
      color: {
        coral: 'bg-category-coral-face text-category-coral-ink',
        iris: 'bg-category-blue-face text-category-blue-ink',
        mint: 'bg-category-green-face text-category-green-ink',
        amber: 'bg-category-yellow-face text-category-yellow-ink',
        slate: 'bg-surface-muted text-text-secondary',
      },
      size: {
        xs: 'size-avatar-xs text-caption font-medium',
        sm: 'size-avatar-sm text-caption font-medium',
        md: 'size-avatar-md text-small font-medium',
        lg: 'size-avatar-lg text-body font-medium',
      },
      variant: { soft: '', outline: '' },
      tone: { neutral: '', accent: '', success: '', warning: '', danger: '', info: '', agent: '' },
      radius: radiusClass,
    },
    compoundVariants: [
      // The agent kind keeps surface over the identity colour (color sorts after kind).
      { kind: 'agent', className: 'bg-surface' },
      { variant: 'soft', tone: 'accent', className: 'bg-surface-muted text-text-secondary' },
      { variant: 'soft', tone: 'success', className: 'bg-success-wash text-success-text' },
      { variant: 'soft', tone: 'warning', className: 'bg-warning-wash text-warning-text' },
      { variant: 'soft', tone: 'danger', className: 'bg-danger-wash text-danger-text' },
      { variant: 'soft', tone: 'info', className: 'bg-info-wash text-info-text' },
      { variant: 'soft', tone: 'agent', className: 'bg-surface-muted text-text-secondary' },
      {
        variant: 'outline',
        tone: 'neutral',
        className:
          'bg-transparent text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
      {
        variant: 'outline',
        tone: 'accent',
        className:
          'bg-transparent text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
      {
        variant: 'outline',
        tone: 'success',
        className:
          'bg-transparent text-success-text shadow-[inset_0_0_0_1px_var(--cs-color-success-edge)]',
      },
      {
        variant: 'outline',
        tone: 'warning',
        className:
          'bg-transparent text-warning-text shadow-[inset_0_0_0_1px_var(--cs-color-warning-edge)]',
      },
      {
        variant: 'outline',
        tone: 'danger',
        className:
          'bg-transparent text-danger-text shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)]',
      },
      {
        variant: 'outline',
        tone: 'info',
        className:
          'bg-transparent text-info-text shadow-[inset_0_0_0_1px_var(--cs-color-info-edge)]',
      },
      {
        variant: 'outline',
        tone: 'agent',
        className:
          'bg-transparent text-text-secondary shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
    ],
    defaultVariants: {
      kind: 'person',
      color: 'coral',
      size: 'sm',
      variant: 'soft',
      tone: 'neutral',
      radius: 'full',
    },
  },
);

type AvatarCoreVariantAxes = { kind?: 'person' | 'agent' };

/** The agent's spectrum core; only the agent kind renders it. It follows the root radius. */
export const avatarCore: VariantFn<AvatarCoreVariantAxes> = cva(
  'absolute inset-4 rounded-[inherit]',
  {
    variants: { kind: { person: 'hidden', agent: 'spectrum-fill' } },
    defaultVariants: { kind: 'person' },
  },
);
export type AvatarVariantProps = VariantProps<typeof avatarVariants>;

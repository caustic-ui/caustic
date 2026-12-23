import { cva } from 'class-variance-authority';
import type { StaticVariantFn } from '../../lib/cva-types.ts';

// SystemRow (C-25): a muted icon, one secondary line, at most one action.
export const systemRowVariants: StaticVariantFn = cva(
  'flex min-w-0 items-center gap-8 font-ui text-small font-medium',
);
export const systemRowIconVariants: StaticVariantFn = cva(
  'inline-flex shrink-0 items-center text-text-tertiary [&_svg]:size-icon-small',
);
export const systemRowTextVariants: StaticVariantFn = cva(
  'min-w-0 flex-1 truncate text-pretty text-text-secondary',
);

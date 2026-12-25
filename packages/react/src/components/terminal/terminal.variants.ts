import { cva } from 'class-variance-authority';
import { regionFocusClass } from '../../lib/region-focus.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export type TerminalSize = 'sm' | 'md';
export type TerminalVariant = 'framed' | 'bare';
export type TerminalState = 'connecting' | 'live' | 'disconnected' | 'exited';

export const terminalVariants: VariantFn<{
  variant?: TerminalVariant;
  radius?: BlockRadius;
}> = cva('flex min-h-0 min-w-0 flex-col overflow-hidden font-ui text-text', {
  variants: {
    variant: {
      framed: 'bg-surface contrast-edge',
      bare: 'bg-transparent',
    },
    radius: blockRadiusClass,
  },
  compoundVariants: [{ variant: 'bare', className: 'rounded-none' }],
  defaultVariants: {
    variant: emphasisDefault.Terminal,
    radius: 'md',
  },
});

export const terminalHeaderVariants: VariantFn<{ size?: TerminalSize }> = cva(
  'flex shrink-0 items-center justify-between gap-8 border-b border-border-subtle',
  {
    variants: {
      size: {
        md: 'h-36 px-12',
        sm: 'h-32 px-8',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export const terminalViewportVariants: VariantFn<{
  size?: TerminalSize;
  fill?: boolean;
  dimmed?: boolean;
}> = cva(
  ['relative min-w-0 overflow-hidden font-terminal text-code-sm text-text', regionFocusClass],
  {
    variants: {
      size: {
        md: 'p-12',
        sm: 'p-8',
      },
      fill: {
        true: 'min-h-0 flex-1',
        false: 'shrink-0',
      },
      dimmed: {
        true: 'text-text-tertiary',
        false: '',
      },
    },
    defaultVariants: { size: 'md', fill: true, dimmed: false },
  },
);

export const terminalStatusVariants: VariantFn<{
  size?: TerminalSize;
  disconnected?: boolean;
}> = cva(
  'flex shrink-0 items-center justify-between gap-8 border-t border-border-subtle text-caption',
  {
    variants: {
      size: {
        md: 'h-28 px-12',
        sm: 'h-24 px-8',
      },
      disconnected: {
        true: 'text-danger-text',
        false: 'text-text-tertiary',
      },
    },
    defaultVariants: { size: 'md', disconnected: false },
  },
);

export const terminalDotVariants: VariantFn<{ state?: TerminalState }> = cva(
  'inline-block size-presence shrink-0 rounded-full',
  {
    variants: {
      state: {
        connecting: 'bg-text-tertiary',
        live: 'bg-success',
        disconnected: 'bg-danger',
        exited: 'bg-text-tertiary',
      },
    },
    defaultVariants: { state: 'live' },
  },
);

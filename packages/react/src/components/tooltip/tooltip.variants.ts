import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type TooltipVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// The bubble is the inverse surface (FOUNDATION 정책 1: emphasis is ink): surface-inverse fill, text-inverse text and one
// elevation (md). Size sets the minimum height (control-sm 24 for xs and sm, control-md 28, control-lg 32) and the type.
// No space role names this pair, so the gap is a raw step: the text and the shortcut sit 12px apart (8px at xs) so "Undo ⌘Z" does not read as one word (owner 2026-10-28).
export const tooltipVariants: VariantFn<TooltipVariantAxes> = cva(
  // The tooltip state is delayed-open (a first open after the hover delay), instant-open (moving between tooltips, not animated)
  // or closed. Only the delayed open enters; the exit runs on closed.
  'group z-90 inline-flex max-w-measure-narrow items-center gap-12 rounded-sm bg-surface-inverse font-ui text-pretty text-text-inverse shadow-md select-none data-[state=delayed-open]:animate-enter data-[state=closed]:animate-exit enter-scale enter-from-side origin-(--radix-tooltip-content-transform-origin)',
  {
    variants: {
      size: {
        xs: 'min-h-control-sm gap-8 px-step-8 py-step-4 text-caption',
        sm: 'min-h-control-sm px-step-8 py-step-4 text-small',
        md: 'min-h-control-md px-tooltip py-step-8 text-small',
        lg: 'min-h-control-lg px-tooltip py-step-8 text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

// The arrow is the bubble fill (surface-inverse), turned 45deg, with the xs corner on the tip.
export const tooltipArrow: StaticVariantFn = cva(
  'block size-8 rotate-45 rounded-br-xs bg-surface-inverse group-data-[side=top]:-translate-y-1/2 group-data-[side=bottom]:translate-y-1/2 group-data-[side=left]:-translate-x-1/2 group-data-[side=right]:translate-x-1/2',
);

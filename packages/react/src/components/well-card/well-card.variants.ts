import { cva } from 'class-variance-authority';
import {
  shadowFlatClass,
  type Size,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** WellCard size: the bezel, the paddings and the type steps move together. No xl. */
export type WellCardSize = Exclude<Size, 'xl'>;

/** The look of the nested shell: recessed matte surface (default) or transparent outline framing the matte inner panel. */
export type WellCardVariant = 'surface' | 'outline';

type WellCardVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: WellCardVariant;
  radius?: BlockRadius;
  shadow?: Shadow;
};

/**
 * The Polar double-bezel nested shell: a recessed outer shell (p-tray at sm and md, rounded-lg) with a whisper-quiet hairline
 * framing a borderless matte bg-surface inner panel. The shell sets --well-r (its radius) and --well-b (its bezel);
 * the panel takes their difference so the squircle curves stay mathematically concentric at every size.
 * - surface (default): recessed bg-bg-sunken shell + border-tray-edge, framing a matte bg-surface inner panel.
 * - outline: transparent shell + border-tray-edge, framing a matte bg-surface inner panel.
 */
export const wellCardVariants: VariantFn<WellCardVariantAxes> = cva(
  'group/well relative flex min-w-0 flex-col border border-tray-edge font-ui text-text',
  {
    variants: {
      size: {
        xs: 'p-2 [--well-b:2px]',
        sm: 'p-tray [--well-b:var(--spacing-tray)]',
        md: 'p-tray [--well-b:var(--spacing-tray)]',
        lg: 'p-8 [--well-b:8px]',
      },
      variant: {
        surface: 'bg-bg-sunken',
        outline: 'bg-transparent',
      },
      radius: {
        none: 'rounded-none [--well-r:var(--cs-radius-none)]',
        xs: 'rounded-xs [--well-r:var(--cs-radius-xs)]',
        sm: 'rounded-sm [--well-r:var(--cs-radius-sm)]',
        md: 'rounded-md [--well-r:var(--cs-radius-md)]',
        lg: 'rounded-lg [--well-r:var(--cs-radius-lg)]',
        xl: 'rounded-xl [--well-r:var(--cs-radius-xl)]',
      },
      shadow: shadowFlatClass,
    },
    defaultVariants: { size: 'md', variant: 'surface', radius: 'lg', shadow: 'none' },
  },
);

/**
 * Quiet shell header strip: vertically centred row above the matte inner panel.
 * Title is text-small text-text-secondary at md (stepping cleanly across sizes).
 */
export const wellCardHeaderVariants: StaticVariantFn = cva([
  'flex items-center gap-header-items px-step-16 py-step-8 [&_[data-slot=card-title]]:min-w-0 [&_[data-slot=card-title]]:flex-1 [&_[data-slot=card-title]]:text-small [&_[data-slot=card-title]]:font-medium [&_[data-slot=card-title]]:text-balance [&_[data-slot=card-title]]:text-text-secondary',
  'group-data-[size=xs]/well:gap-step-8 group-data-[size=xs]/well:px-step-8 group-data-[size=xs]/well:py-step-4 group-data-[size=xs]/well:[&_[data-slot=card-title]]:text-caption',
  'group-data-[size=sm]/well:gap-step-8 group-data-[size=sm]/well:px-step-12 group-data-[size=sm]/well:py-step-8 group-data-[size=sm]/well:[&_[data-slot=card-title]]:text-small',
  'group-data-[size=lg]/well:px-step-16 group-data-[size=lg]/well:py-step-12 group-data-[size=lg]/well:[&_[data-slot=card-title]]:text-body',
]);

type WellCardPanelVariantAxes = { flush?: boolean };

/**
 * Clean matte inner panel (bg-surface) with concentric radius (shell radius minus bezel) and generous Polar padding.
 * flush: no padding and no gap, rows run to the panel edge and clip cleanly inside it.
 */
export const wellCardPanelVariants: VariantFn<WellCardPanelVariantAxes> = cva(
  [
    'grid min-w-0 rounded-[max(0px,calc(var(--well-r)-var(--well-b)))] bg-surface contrast-edge font-ui text-body text-pretty text-text-secondary [&_p]:m-0 [&>p_:is(b,strong)]:text-text',
    'group-data-[size=xs]/well:text-caption group-data-[size=sm]/well:text-small group-data-[size=lg]/well:text-prose',
  ],
  {
    variants: {
      // The size steps pad and space the panel only when it is not flush; a flush panel has no padding and no gap. The sizes
      // beside the card and blocks roles are density steps (step-12), so the ladder keeps its order in compact density.
      flush: {
        true: 'gap-0 overflow-hidden p-px',
        false:
          'gap-blocks p-card group-data-[size=xs]/well:gap-step-8 group-data-[size=xs]/well:p-step-12 group-data-[size=sm]/well:gap-step-12 group-data-[size=sm]/well:p-card-sm group-data-[size=lg]/well:gap-step-24 group-data-[size=lg]/well:p-step-32',
      },
    },
    defaultVariants: { flush: false },
  },
);

/**
 * Shell footer: a quiet wrapping row on the recessed shell under the inner panel, aligned 1:1 with the header strip.
 */
export const wellCardFooterVariants: StaticVariantFn = cva([
  'flex flex-wrap items-center gap-chips px-step-16 py-step-8',
  'group-data-[size=xs]/well:px-step-8 group-data-[size=xs]/well:py-step-4 group-data-[size=xs]/well:[&_[data-slot=card-meta]]:text-caption',
  'group-data-[size=sm]/well:px-step-12 group-data-[size=sm]/well:py-step-8',
  'group-data-[size=lg]/well:px-step-16 group-data-[size=lg]/well:py-step-12 group-data-[size=lg]/well:[&_[data-slot=card-meta]]:text-body',
]);

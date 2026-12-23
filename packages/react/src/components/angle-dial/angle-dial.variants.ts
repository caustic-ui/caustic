import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type AngleDialVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  radius?: Radius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Common props this dial supports (lib/common-props.ts): variant and radius style the face, size sets the dial and the
// needle. Each axis' default is the dial's own look and adds no class:
//   variant  soft = the neutral face with the border.default ring (own);
//            outline = the border ring, no fill; ghost = no face. A disabled face keeps the subtle ring in every variant.
//   radius   the face (full, the own look).
//   size     the dial and the needle: xs 24, sm 28, md 32 (own), lg 40.
export const angleDialVariants: VariantFn<AngleDialVariantAxes> = cva(
  [
    'group/dial relative inline-block shrink-0 cursor-grab touch-none select-none rounded-full bg-bg-sunken align-middle outline-none',
    'active:cursor-grabbing focus-visible:shadow-focus transition-control',
    'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:inset-ring data-[disabled]:inset-ring-border-subtle',
  ],
  {
    variants: {
      variant: {
        soft: 'inset-ring inset-ring-field-edge',
        outline: 'bg-transparent inset-ring inset-ring-border',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      size: {
        xs: 'size-control-sm',
        sm: 'size-control-md',
        md: 'size-control-lg',
        lg: 'size-control-xl',
      },
    },
    defaultVariants: { variant: emphasisDefault.AngleDial, radius: 'full', size: 'md' },
  },
);

type AngleDialNeedleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// The needle and the hub are the neutral graphic step; while the dial has keyboard focus they take the text colour
// (owner 2026-10-27, proposal B): the part that answers the arrow keys is marked, not only ringed.
export const angleDialNeedleVariants: VariantFn<AngleDialNeedleVariantAxes> = cva(
  'pointer-events-none absolute top-1/2 left-1/2 h-2 origin-left rounded-xs bg-text-tertiary transition-colors duration-quick ease-standard group-focus-visible/dial:bg-text in-data-[disabled]:bg-text-disabled [transform:rotate(calc(var(--dial-angle)_-_90deg))]',
  {
    variants: {
      size: { xs: 'w-8', sm: 'w-8', md: 'w-10', lg: 'w-14' },
    },
    defaultVariants: { size: 'md' },
  },
);

export const angleDialHubVariants: StaticVariantFn = cva(
  'pointer-events-none absolute top-1/2 left-1/2 size-4 -translate-1/2 rounded-full bg-text-tertiary transition-colors duration-quick ease-standard group-focus-visible/dial:bg-text in-data-[disabled]:bg-text-disabled',
);

type AngleDialTickVariantAxes = { at?: 0 | 90 | 180 | 270 };

/** Quarter ticks (owner 2026-10-27, proposal A): 1 × 3px border.strong marks just inside the face at 0, 90, 180 and 270°,
 *  so the quarter angles read without the field. disabled.border when disabled. */
export const angleDialTickVariants: VariantFn<AngleDialTickVariantAxes> = cva(
  'pointer-events-none absolute bg-border-strong in-data-[disabled]:bg-border-subtle',
  {
    variants: {
      at: {
        0: 'top-2 left-1/2 h-dial-tick w-px -translate-x-1/2',
        90: 'top-1/2 right-2 h-px w-dial-tick -translate-y-1/2',
        180: 'bottom-2 left-1/2 h-dial-tick w-px -translate-x-1/2',
        270: 'top-1/2 left-2 h-px w-dial-tick -translate-y-1/2',
      },
    },
    defaultVariants: { at: 0 },
  },
);

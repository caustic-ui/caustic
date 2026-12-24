import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

type ResizeHandleVariantAxes = { orientation?: 'vertical' | 'horizontal' };

// Layout only: the hit strip is 8px across the splitter axis; the line inside it is 2px. There are no look props.
export const resizeHandleVariants: VariantFn<ResizeHandleVariantAxes> = cva(
  [
    'group/resize-handle flex touch-none select-none items-center justify-center outline-none',
    // Focus is the line inside, not a band around the strip: that would be two lines 8px apart. Forced colours drop fills,
    // so the strip takes the outline there.
    'focus-visible:shadow-none forced-colors:focus-visible:focus-ring',
    'aria-disabled:cursor-default',
  ],
  {
    variants: {
      orientation: {
        vertical: 'w-8 cursor-col-resize',
        horizontal: 'h-8 cursor-row-resize',
      },
    },
    defaultVariants: { orientation: 'vertical' },
  },
);

type ResizeHandleLineVariantAxes = { disabled?: boolean; orientation?: 'vertical' | 'horizontal' };

// The one look: no line at rest, the border line on hover, the focus colour on keyboard focus, the ink line on drag. Hover is
// the soft step and drag the solid one, so aiming and dragging read apart. A disabled handle draws no line: disabled is the absence of
// the affordance, not a faded one.
export const resizeHandleLineVariants: VariantFn<ResizeHandleLineVariantAxes> = cva(
  ['flex-none rounded-full transition-colors duration-quick ease-standard'],
  {
    variants: {
      disabled: {
        false:
          'group-hover/resize-handle:bg-border-strong group-focus-visible/resize-handle:bg-focus-ring group-active/resize-handle:bg-surface-inverse',
        true: 'bg-transparent',
      },
      orientation: { vertical: 'h-full w-2', horizontal: 'h-2 w-full' },
    },
    defaultVariants: { orientation: 'vertical', disabled: false },
  },
);

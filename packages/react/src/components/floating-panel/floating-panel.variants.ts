import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  shadowClass,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

export type FloatingPanelSize = 'sm' | 'md' | 'lg';
export type FloatingPanelDock = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'none';
export type FloatingPanelEscapeBehavior = 'close' | 'collapse' | 'none';

export const floatingPanelVariants: VariantFn<{
  size?: FloatingPanelSize;
  radius?: BlockRadius;
  shadow?: Shadow;
  dock?: FloatingPanelDock;
  positioning?: 'fixed' | 'absolute' | 'relative';
}> = cva(
  'surface-inset-16 z-40 flex max-w-[calc(100%-var(--cs-space-32))] flex-col overflow-hidden border border-border-subtle bg-surface-raised text-text outline-none',
  {
    variants: {
      size: {
        sm: 'w-popover-md',
        md: 'w-dialog-sm',
        lg: 'w-sheet-md',
      },
      radius: blockRadiusClass,
      shadow: shadowClass,
      positioning: {
        fixed: 'fixed',
        absolute: 'absolute',
        relative: 'relative',
      },
      dock: {
        'top-left': 'top-16 left-16',
        'top-right': 'top-16 right-16',
        'bottom-left': 'bottom-16 left-16',
        'bottom-right': 'bottom-16 right-16',
        none: '',
      },
    },
    defaultVariants: {
      size: 'md',
      radius: 'md',
      shadow: 'lg',
      positioning: 'fixed',
      dock: 'top-right',
    },
  },
);

// The three bands sit in one 16px inset. A hairline divides them, and the space on both sides of a hairline is the divider
// role (24) but never more than the inset, so every side of every band is 16.
export const floatingPanelHeaderVariants: VariantFn<{
  draggable?: boolean;
  collapsed?: boolean;
}> = cva('flex shrink-0 items-center gap-header-items p-surface', {
  variants: {
    draggable: {
      true: 'cursor-grab select-none touch-none active:cursor-grabbing',
      false: '',
    },
    collapsed: {
      true: '',
      false: 'border-b border-border-subtle',
    },
  },
  defaultVariants: {
    draggable: false,
    collapsed: false,
  },
});

export const floatingPanelBody: string =
  'grid min-h-0 flex-1 gap-blocks overflow-y-auto p-surface text-body';

export const floatingPanelFooter: string =
  'flex shrink-0 items-center justify-end gap-buttons border-t border-border-subtle p-surface';

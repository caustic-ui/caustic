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
  'z-40 flex max-w-[calc(100%-var(--cs-space-32))] flex-col overflow-hidden border border-border-subtle bg-surface-raised text-text outline-none',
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

export const floatingPanelHeaderVariants: VariantFn<{
  draggable?: boolean;
  collapsed?: boolean;
}> = cva('flex shrink-0 items-center gap-8 px-16 py-12', {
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
  'grid min-h-0 flex-1 gap-12 overflow-y-auto px-16 py-12 text-body';

export const floatingPanelFooter: string =
  'flex shrink-0 items-center justify-end gap-buttons border-t border-border-subtle px-16 py-12';

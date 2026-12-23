import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  radiusClass,
  type BlockRadius,
  type Radius,
} from '../../lib/common-props.ts';
import { regionFocusClass } from '../../lib/region-focus.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// The copy well holds mono text and a concentric copy IconButton at the end. CopyLine is one line (field family
// heights 28, 32, 36 and 40); CodeBlock is several lines in the same well (padding 8, 12, 16 and 24).
//   soft   matte bg-surface command strip with a quiet border-subtle hairline; the default
//   ghost  bare inline, no face or edge
// radius: CopyLine takes Radius (a single piece, so full is a pill); CodeBlock takes the block set.

/** The well emphasis: soft (matte surface strip with subtle edge) or ghost (bare inline). */
export type CopyLineVariant = 'soft' | 'ghost';

/** The well face per variant. */
const wellFace: Record<CopyLineVariant, string> = {
  soft: 'bg-surface inset-ring inset-ring-border-subtle',
  ghost: 'bg-transparent',
};

type CopyLineVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: CopyLineVariant;
  radius?: Radius;
};

/** CopyLine well: min height by field size, symmetric concentric end padding matching the copy button's vertical inset. */
export const copyLineVariants: VariantFn<CopyLineVariantAxes> = cva(
  'flex min-w-0 items-center gap-8 font-ui text-text',
  {
    variants: {
      size: {
        xs: 'min-h-field-xs ps-12 pe-2',
        sm: 'min-h-field-sm ps-12 pe-2',
        md: 'min-h-field-md ps-16 pe-4',
        lg: 'min-h-field-lg ps-16 pe-4',
      },
      variant: wellFace,
      radius: radiusClass,
    },
    defaultVariants: { size: 'md', variant: emphasisDefault.CopyLine, radius: 'md' },
  },
);

type CopyLineTextVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The CopyLine text: one line, never wraps, scrolls sideways. xs and sm use the small code step. */
export const copyLineText: VariantFn<CopyLineTextVariantAxes> = cva(
  'min-w-0 flex-1 overflow-x-auto whitespace-pre rounded-xs font-mono text-text outline-none focus-visible:shadow-focus',
  {
    variants: {
      size: {
        xs: 'text-code-sm',
        sm: 'text-code-sm',
        md: 'text-code',
        lg: 'text-code',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type CodeBlockFrameVariantAxes = { variant?: CopyLineVariant; radius?: BlockRadius };

/** CodeBlock well: relative, so the copy button floats at its top right. */
export const codeBlockFrameVariants: VariantFn<CodeBlockFrameVariantAxes> = cva(
  'relative min-w-0 font-ui text-text',
  {
    variants: {
      variant: wellFace,
      radius: blockRadiusClass,
    },
    defaultVariants: { variant: emphasisDefault.CodeBlock, radius: 'md' },
  },
);

type CodeBlockTextVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  wrap?: boolean;
  headed?: boolean;
};

/** CodeBlock code area: padding by size, 40px kept clear at the end for the floating copy button (no header), or flush under the
 *  header row (headed). The height limit is the --copy-line-max-h custom property, set inline from the maxHeight prop (CSS custom properties only). */
export const codeBlockTextVariants: VariantFn<CodeBlockTextVariantAxes> = cva(
  ['m-0 max-h-(--copy-line-max-h) overflow-auto rounded-xs font-mono text-text', regionFocusClass],
  {
    variants: {
      size: {
        xs: 'text-code-sm',
        sm: 'text-code-sm',
        md: 'text-code',
        lg: 'text-code',
      },
      wrap: {
        true: 'whitespace-pre-wrap break-words',
        false: 'whitespace-pre',
      },
      headed: { true: '', false: '' },
    },
    compoundVariants: [
      { headed: false, size: 'xs', className: 'p-8 pe-48' },
      { headed: false, size: 'sm', className: 'p-12 pe-48' },
      { headed: false, size: 'md', className: 'p-16 pe-48' },
      { headed: false, size: 'lg', className: 'p-24 pe-48' },
      { headed: true, size: 'xs', className: 'px-8 pb-8' },
      { headed: true, size: 'sm', className: 'px-12 pb-12' },
      { headed: true, size: 'md', className: 'px-16 pb-16' },
      { headed: true, size: 'lg', className: 'px-24 pb-24' },
    ],
    defaultVariants: { size: 'md', wrap: false, headed: false },
  },
);

type CodeBlockHeaderVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The optional header row: the language name at the start and the copy button at the end, inset like the code below. */
export const codeBlockHeaderVariants: VariantFn<CodeBlockHeaderVariantAxes> = cva(
  'flex min-h-control-md items-center justify-between gap-8 text-caption text-text-tertiary',
  {
    variants: {
      size: {
        xs: 'px-8 pt-4',
        sm: 'px-12 pt-8',
        md: 'px-16 pt-8',
        lg: 'px-24 pt-12',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type CodeBlockButtonVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Floating copy button inset per CodeBlock size so its vertical center aligns with line 1 of the code block. */
export const codeBlockButtonVariants: VariantFn<CodeBlockButtonVariantAxes> = cva('absolute', {
  variants: {
    size: {
      xs: 'end-4 top-4',
      sm: 'end-8 top-8',
      md: 'end-12 top-12',
      lg: 'end-16 top-16',
    },
  },
  defaultVariants: { size: 'md' },
});

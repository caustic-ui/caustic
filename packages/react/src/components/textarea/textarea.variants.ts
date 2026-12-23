import { cva } from 'class-variance-authority';
import {
  fieldDisabledClass,
  fieldFaceClass,
  fieldInvalidClass,
  type FieldVariant,
} from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Textarea emphasis: the field family faces, plus bare (no face, edge, halo or padding) for a box that owns focus. */
export type TextareaVariant = FieldVariant | 'bare';

type TextareaVariantAxes = { variant?: TextareaVariant; size?: 'sm' | 'md' | 'lg' };

// The field family faces of the Input (input.variants.ts): soft is the default field, ghost the bare inline field, outline the exception on a surface of the same lightness.
// Focus keeps the edge (or lifts soft to surface) and adds the focus ring (--cs-focus) around it.
// Invalid, readonly and disabled apply only where the field is enabled, so a disabled field drops them.
// The state faces (invalid edge, disabled fill and edge, forced-colours border and outline) belong to the three faced
// variants only: a bare textarea draws none of them, because the surrounding box owns those states.
export const textareaVariants: VariantFn<TextareaVariantAxes> = cva(
  'grid min-w-0 cursor-text rounded-md transition-control',
  {
    variants: {
      variant: {
        outline: [
          fieldFaceClass.outline,
          'data-[readonly]:not-data-[disabled]:bg-bg-sunken data-[readonly]:not-data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] data-[readonly]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle),var(--cs-focus-field-halo)]',
        ],
        soft: [
          fieldFaceClass.soft,
          'data-[readonly]:not-data-[disabled]:bg-bg-sunken data-[readonly]:not-data-[disabled]:hover:bg-none data-[readonly]:focus-within:bg-bg-sunken data-[readonly]:hover:focus-within:bg-bg-sunken data-[readonly]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle),var(--cs-focus-field-halo)]',
        ],
        // ghost: no face and no edge until hover; focus adds the ring.
        ghost: `${fieldFaceClass.ghost} hover:bg-fill-hover`,
        // bare: nothing of its own, in every state. The surrounding box draws the face, the focus treatment and the invalid
        // and disabled looks; the text sits flush in it. Disabled only stops the pointer.
        bare: 'bg-transparent data-[disabled]:pointer-events-none',
      },
      // sm: the specimen's inspector field is a textarea with the browser's 2px default padding; the 2px frame reproduces it.
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      {
        variant: ['outline', 'soft', 'ghost'],
        className: [
          fieldInvalidClass,
          fieldDisabledClass,
          // Forced colours (Windows high contrast): the browser drops the box-shadow edges, so the field draws a system
          // border and a system focus outline.
          'forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-offset-1 forced-colors:focus-within:outline-[Highlight] forced-colors:focus-within:outline-solid',
        ],
      },
      { size: 'sm', variant: ['outline', 'soft', 'ghost'], className: 'p-2' },
    ],
    defaultVariants: { variant: emphasisDefault.Textarea, size: 'md' },
  },
);

type TextareaControlVariantAxes = { size?: 'sm' | 'md' | 'lg'; bare?: boolean };

export const textareaControlVariants: VariantFn<TextareaControlVariantAxes> = cva(
  'block w-full min-w-0 border-0 bg-transparent text-text outline-none placeholder:text-text-placeholder in-data-[readonly]:not-disabled:text-text-secondary disabled:text-text-disabled disabled:placeholder:text-text-disabled',
  {
    variants: {
      size: {
        sm: 'resize-none text-body',
        md: 'min-h-textarea-min resize-y text-body',
        lg: 'min-h-textarea-min resize-y text-prose',
      },
      // bare: no inset of its own; the surrounding box sets the padding.
      bare: { true: '', false: '' },
    },
    compoundVariants: [
      { size: 'sm', bare: false, className: 'px-12 py-8' },
      { size: 'md', bare: false, className: 'px-12 py-12' },
      { size: 'lg', bare: false, className: 'px-16 py-16' },
    ],
    defaultVariants: { size: 'md', bare: false },
  },
);

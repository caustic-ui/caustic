import { cva } from 'class-variance-authority';
import { gapClass, radiusClass, type Radius, type Gap } from '../../lib/common-props.ts';
import { fieldFaceVarClass, fieldMinHeightClass, type FieldVariant } from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type TagInputVariantAxes = {
  variant?: FieldVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
  gap?: Gap;
};

// The field family: the look of Input, with the tags in a wrapping row.
// variant is the field face: outline (default matte field with quiet border-subtle edge) or ghost (bare inline field).
// Invalid overrides --field-edge with the danger edge.
// Focus keeps the face and its edge and adds the focus ring. Invalid is the danger edge, kept under focus with the focus ring added.
// Disabled is a colour, not opacity: the face, text and edge take the disabled colours, and the invalid edge is dropped.
// The tags are Chips (tag scale, sm) with their remove button.
export const tagInputVariants: VariantFn<TagInputVariantAxes> = cva(
  [
    'flex min-w-0 cursor-text flex-wrap items-center px-12 text-body text-text transition-control',
    '[--field-edge:var(--cs-color-border-subtle)]',
    'data-[invalid]:not-data-[disabled]:[--field-edge:var(--cs-color-danger-edge)]',
    'data-[invalid]:not-data-[disabled]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field-halo)]',
    'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    // Tags in a disabled field drop their colour with it (the chips are inert, not disabled), the remove glyph included.
    'data-[disabled]:[&_[data-slot=chip]]:text-text-disabled data-[disabled]:[&_[data-slot=chip]]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'data-[disabled]:[&_[data-slot=chip-remove]]:text-text-disabled',
  ],
  {
    variants: {
      variant: {
        outline: fieldFaceVarClass.outline,
        ghost: `${fieldFaceVarClass.ghost} hover:bg-fill-hover`,
      },
      // The block padding of sm and md is a token (tag-input-pad-*), so the row fits the 36 / 40 field height.
      size: {
        xs: `${fieldMinHeightClass.xs} px-8 py-4 text-small`,
        sm: `${fieldMinHeightClass.sm} py-tag-input-pad-sm`,
        md: `${fieldMinHeightClass.md} py-tag-input-pad-md`,
        lg: `${fieldMinHeightClass.lg} px-16 py-8 text-prose`,
      },
      radius: radiusClass,
      // Space between the tags. auto is the relaxed Polar tag gap of 8.
      gap: { ...gapClass, auto: 'gap-8' },
    },
    defaultVariants: { variant: 'outline', size: 'md', radius: 'md', gap: 'auto' },
  },
);

/** The field faces of the field family: outline (default) or ghost. */
export type TagInputVariant = FieldVariant;

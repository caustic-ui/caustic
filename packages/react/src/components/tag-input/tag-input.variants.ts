import { cva } from 'class-variance-authority';
import { gapClass, radiusClass, type Radius, type Gap } from '../../lib/common-props.ts';
import {
  fieldFaceVarClass,
  fieldInvalidClass,
  fieldMinHeightClass,
  type FieldVariant,
} from '../../lib/field-face.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type TagInputVariantAxes = {
  variant?: FieldVariant;
  size?: 'sm' | 'md' | 'lg';
  radius?: Radius;
  gap?: Gap;
};

// The field family: the look of Input, with the tags in a wrapping row.
// variant is the field face: soft (default, recessed matte fill), outline (matte field with a quiet edge), or ghost (bare inline field).
// Focus keeps the edge (or lifts soft to surface) and adds the focus ring. Invalid is the danger edge, kept under focus with the focus ring added.
// Disabled is a colour, not opacity: the face, text and edge take the disabled colours, and the invalid edge is dropped.
// The tags are Chips (tag scale, sm) with their remove button.
export const tagInputVariants: VariantFn<TagInputVariantAxes> = cva(
  [
    'flex min-w-0 cursor-text flex-wrap items-center px-12 text-body text-text transition-control',
    '[--field-edge:var(--cs-color-border-subtle)]',
    fieldInvalidClass,
    'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]',
    // Tags in a disabled field drop their colour with it (the chips are inert, not disabled), the remove glyph included.
    'data-[disabled]:[&_[data-slot=chip]]:text-text-disabled data-[disabled]:[&_[data-slot=chip]]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'data-[disabled]:[&_[data-slot=chip-remove]]:text-text-disabled',
  ],
  {
    variants: {
      variant: {
        outline: fieldFaceVarClass.outline,
        // The tags sit on the sunken fill, where surface-muted is only a step away in light, so they take the thumb face of
        // a sunken track, and their own face again once the field lifts to surface.
        soft: `${fieldFaceVarClass.soft} [&_[data-slot=chip]]:bg-track-thumb focus-within:[&_[data-slot=chip]]:bg-surface-muted`,
        ghost: `${fieldFaceVarClass.ghost} hover:bg-fill-hover`,
      },
      // Vertical padding + inner Chip/input height (24/24/28) match the 32 / 36 / 40 field height with zero jump.
      size: {
        sm: `${fieldMinHeightClass.sm} py-tag-input-pad-sm`,
        md: `${fieldMinHeightClass.md} py-tag-input-pad-md`,
        lg: `${fieldMinHeightClass.lg} px-16 py-tag-input-pad-md text-prose`,
      },
      radius: radiusClass,
      // Space between the tags. auto is the relaxed Polar tag gap of 8.
      gap: { ...gapClass, auto: 'gap-chips' },
    },
    defaultVariants: { variant: emphasisDefault.TagInput, size: 'md', radius: 'md', gap: 'auto' },
  },
);

/** The field faces of the field family: soft (default), outline, or ghost. */
export type TagInputVariant = FieldVariant;

type TagInputControlVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** Inner text input height matched to the Chip size (24px at sm/md, 28px at lg) so adding tags never jumps height. */
export const tagInputControlVariants: VariantFn<TagInputControlVariantAxes> = cva(
  'min-w-tag-input-min flex-1 border-0 bg-transparent px-4 text-text outline-none placeholder:text-text-placeholder disabled:text-text-disabled disabled:placeholder:text-text-disabled',
  {
    variants: {
      size: {
        sm: 'h-control-sm',
        md: 'h-control-sm',
        lg: 'h-control-md',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

import { cva } from 'class-variance-authority';
import { optionRowSize, radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { rowFocusClass } from '../../lib/region-focus.ts';

// ListRowButton: one list line that is a whole button. It takes the option-row scale (optionRowSize: xs 28, sm 32,
// md 36, lg 40) and stays one line: the title truncates and the row never wraps.
//   soft   matte bg-surface resting row (danger: danger-wash)
//   ghost  no face until hover (default)
// Hover and pressed draw fill-hover and fill-pressed over the face: a background colour on a transparent face, a background
// image on a neutral face. selected draws fill-selected and keeps it under the pointer. danger: the title and icon take
// danger-text and the row never takes the neutral fills (they would turn it gray): a transparent danger row takes
// danger-wash under the pointer (as Menu items) and danger-wash-pressed when pressed; a soft danger row moves its wash to
// danger-wash-hover and danger-wash-pressed (the wash mixed toward danger-text, so the hue stays).
// Disabled is a colour, not opacity: text-disabled, no pointer events, so no hover.

export type ListRowButtonVariant = 'soft' | 'ghost';

const HOVER = 'hover:bg-fill-hover active:bg-fill-pressed';
const HOVER_IMAGE =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]';
// Selected stays selected under the pointer and while pressed, so its rules outrank the hover and active ones.
const SELECTED =
  'data-[selected]:bg-fill-selected data-[selected]:hover:bg-fill-selected data-[selected]:active:bg-fill-selected';
const SELECTED_IMAGE =
  'data-[selected]:bg-[image:linear-gradient(var(--cs-color-fill-selected),var(--cs-color-fill-selected))] data-[selected]:hover:bg-[image:linear-gradient(var(--cs-color-fill-selected),var(--cs-color-fill-selected))] data-[selected]:active:bg-[image:linear-gradient(var(--cs-color-fill-selected),var(--cs-color-fill-selected))]';

type ListRowButtonVariantAxes = {
  danger?: boolean;
  variant?: ListRowButtonVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
};

/** The row: one line, the option-row height and padding by size, the face by variant and danger, and the state layers. */
export const listRowButtonVariants: VariantFn<ListRowButtonVariantAxes> = cva(
  [
    'group flex w-full min-w-0 cursor-pointer items-center text-start text-body outline-none transition-control',
    rowFocusClass,
    'data-[disabled]:pointer-events-none data-[disabled]:text-text-disabled',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      // The ink: the title inherits it. A danger row reads in danger-text.
      danger: { true: 'text-danger-text', false: 'text-text' },
      variant: { soft: '', ghost: '' },
      size: {
        xs: `${optionRowSize.xs} py-4`,
        sm: `${optionRowSize.sm} py-4`,
        md: `${optionRowSize.md} py-4`,
        lg: `${optionRowSize.lg} py-8`,
      },
      radius: radiusClass,
    },
    compoundVariants: [
      { variant: 'ghost', danger: false, className: `bg-transparent ${HOVER} ${SELECTED}` },
      {
        variant: 'ghost',
        danger: true,
        className: `bg-transparent hover:bg-danger-wash active:bg-danger-wash-pressed ${SELECTED}`,
      },
      {
        variant: 'soft',
        danger: false,
        className: `bg-surface ${HOVER_IMAGE} ${SELECTED_IMAGE}`,
      },
      {
        variant: 'soft',
        danger: true,
        className: `bg-danger-wash hover:bg-danger-wash-hover active:bg-danger-wash-pressed ${SELECTED_IMAGE}`,
      },
    ],
    defaultVariants: {
      danger: false,
      variant: emphasisDefault.ListRowButton,
      size: 'md',
      radius: 'sm',
    },
  },
);

type ListRowIconVariantAxes = { danger?: boolean };

/** Leading icon box: 16px and centred. Tertiary; a danger row takes danger-text. Disabled drops to text-disabled. */
export const listRowIconVariants: VariantFn<ListRowIconVariantAxes> = cva(
  'inline-flex size-icon-body shrink-0 items-center justify-center group-data-[disabled]:text-text-disabled [&_svg]:size-icon-body',
  {
    variants: {
      danger: { true: 'text-danger-text', false: 'text-text-tertiary' },
    },
    defaultVariants: { danger: false },
  },
);

/** The title inherits the row ink. The trailing parts are tertiary and drop to text-disabled with the row. */
export const listRowPartVariants = {
  lead: 'inline-flex shrink-0 items-center',
  title: 'min-w-0 truncate font-medium text-balance',
  titleFill: 'min-w-0 flex-1 truncate font-medium text-balance',
  meta: 'min-w-0 flex-1 truncate text-small text-pretty text-text-tertiary group-data-[disabled]:text-text-disabled',
  value: 'shrink-0 text-body text-text-tertiary group-data-[disabled]:text-text-disabled',
  chevron:
    'inline-flex size-icon-body shrink-0 items-center justify-center text-text-tertiary group-data-[disabled]:text-text-disabled [&_svg]:size-icon-body',
} as const;

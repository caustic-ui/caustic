import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { clippedFocusClass } from '../../lib/region-focus.ts';
import { alignedRowsClass } from '../../lib/surface-scope.ts';

// The inline surface: borderless matte surface container (surface) or bare rows (ghost).
// size grows the whole row (minimum height and the padding above and below its separator), not only the text.

export type ListDescriptionVariant = 'surface' | 'ghost';

type ListDescriptionVariantAxes = {
  variant?: ListDescriptionVariant;
  termWidth?: 'auto' | 'xs' | 'sm' | 'md' | 'lg';
  flush?: boolean;
  aligned?: boolean;
};

/** The surface. surface = borderless matte bg-surface container; ghost = bare key-value rows. */
export const listDescriptionVariants: VariantFn<ListDescriptionVariantAxes> = cva(
  ['m-0 grid w-full overflow-hidden font-ui text-text', clippedFocusClass],
  {
    variants: {
      variant: {
        surface: 'bg-surface contrast-edge',
        ghost: 'bg-transparent',
      },
      // The term column width (--cs-size-list-term, 140 by default). xs 64, sm 96, md 128, lg 160, built from the space tokens.
      termWidth: {
        auto: '',
        xs: '[--cs-size-list-term:var(--cs-space-64)]',
        sm: '[--cs-size-list-term:var(--cs-space-96)]',
        md: '[--cs-size-list-term:calc(var(--cs-space-96)+var(--cs-space-32))]',
        lg: '[--cs-size-list-term:calc(var(--cs-space-96)+var(--cs-space-64))]',
      },
      // flush: the rows lose their inline padding so the term lines up with the surrounding page content (settings screens).
      flush: { true: '[&_[data-slot=list-description-row]]:px-0', false: '' },
      // aligned: bare rows inside another surface (useAlignedRows).
      aligned: { true: alignedRowsClass, false: '' },
    },
    defaultVariants: {
      variant: emphasisDefault.ListDescription,
      termWidth: 'auto',
      flush: false,
      aligned: false,
    },
  },
);

type ListDescriptionFrameVariantAxes = { radius?: Radius };

/** Radius of the surface (BlockRadius), applied after its classes. Unset keeps md, the List surface corner. */
export const listDescriptionFrameVariants: VariantFn<ListDescriptionFrameVariantAxes> = cva('', {
  variants: { radius: radiusClass },
  defaultVariants: { radius: 'md' },
});

type ListDescriptionRowVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  valueWrap?: boolean;
  aligned?: boolean;
};

/** One term/value group; size steps the minimum height, the padding around the separator and the type (md = 44px / body). A hovered row
 *  takes a full-width fill-hover band so the eye keeps the term and its value together on a wide
 *  list; the surface clips the band at its corners. */
export const listDescriptionRow: VariantFn<ListDescriptionRowVariantAxes> = cva(
  [
    'group grid grid-cols-[var(--cs-size-list-term)_minmax(0,1fr)_auto] items-center gap-x-16 gap-y-4 font-ui text-text',
    'transition-colors duration-quick ease-standard hover:bg-fill-hover',
    'not-first:border-t not-first:border-border-subtle',
    'max-[480px]:grid-cols-[1fr_auto]',
  ],
  {
    variants: {
      // valueWrap: the value may take several lines, so the term shares the baseline of its first line. Code has a taller line than
      // the term, so the tops of the two boxes would not do.
      valueWrap: { true: 'items-baseline', false: '' },
      size: {
        xs: 'min-h-control-lg px-12 py-8 text-small font-medium',
        sm: 'min-h-field-sm px-16 py-8 text-body',
        md: 'min-h-field-lg px-16 py-12 text-body',
        lg: 'min-h-list-row px-24 py-16 text-body font-medium',
      },
      // aligned: the text and the separator start on the line of the surface around the list; only the fill reaches past it.
      aligned: {
        true: 'relative px-8 not-first:border-transparent not-first:before:absolute not-first:before:inset-x-8 not-first:before:-top-px not-first:before:h-px not-first:before:bg-border-subtle',
        false: '',
      },
    },
    defaultVariants: { size: 'md', valueWrap: false, aligned: false },
  },
);

export const listDescriptionTerm: StaticVariantFn = cva(
  'm-0 font-ui text-balance text-text-tertiary max-[480px]:col-span-full',
);

type ListDescriptionValueVariantAxes = { code?: boolean; valueWrap?: boolean };

export const listDescriptionValue: VariantFn<ListDescriptionValueVariantAxes> = cva(
  'm-0 flex min-w-0 gap-12 text-text col-span-2',
  {
    variants: {
      code: { true: 'text-code tabular-nums', false: 'font-ui' },
      valueWrap: { true: 'items-start', false: 'items-center' },
    },
    defaultVariants: { code: false, valueWrap: false },
  },
);

type ListDescriptionValueTextVariantAxes = { valueWrap?: boolean };

/** The value: one truncated line by default; with valueWrap it wraps anywhere over as many lines as it needs. */
export const listDescriptionValueText: VariantFn<ListDescriptionValueTextVariantAxes> = cva(
  'block min-w-0 flex-1',
  {
    variants: { valueWrap: { true: 'text-pretty [overflow-wrap:anywhere]', false: 'truncate' } },
    defaultVariants: { valueWrap: false },
  },
);

type ListDescriptionActionVariantAxes = { valueWrap?: boolean };

/** The copy button. With valueWrap its box is one line high, so the button is centred on the first line and adds no height. */
export const listDescriptionAction: VariantFn<ListDescriptionActionVariantAxes> = cva(
  'flex flex-none items-center opacity-0 transition-control group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100',
  {
    variants: { valueWrap: { true: 'h-lh', false: '' } },
    defaultVariants: { valueWrap: false },
  },
);

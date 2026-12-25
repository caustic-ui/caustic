import { cva } from 'class-variance-authority';
import { regionFocusClass } from '../../lib/region-focus.ts';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Axes (FOUNDATION D8). Shadow is not an axis: a table rests on its fill, and only floating things take a height shadow.
// Sleek Polar/Linear row rhythm: sm 36, md 44 (default), lg 48, xl 56.

const TABLE_VARIANTS = ['surface', 'outline', 'ghost'] as const;
export type TableVariant = (typeof TABLE_VARIANTS)[number];
const TABLE_SIZES = ['sm', 'md', 'lg', 'xl'] as const;
export type TableSize = (typeof TABLE_SIZES)[number];

/**
 * Bare rows inside another surface (useAlignedRows): the table is 8 wider than the content on each side and its outer cells pad
 * 8, so the first and the last column sit on the lines of that surface. The space between the columns stays.
 */
const alignedCells = 'first:ps-8 last:pe-8';

type TableVariantAxes = { variant?: TableVariant; radius?: Radius };

// The container. variant picks the face:
//   surface  matte bg-surface fill, no edge (default on the page)
//   outline  the same fill + 1px inset edge (border-subtle), for a surface of the same lightness
//   ghost    no fill, no edge: the grid sits on what is under it (default inside another surface)
// A table is a layout component: it has no tone. Selected rows take a soft fill-hover tint matching the hover overlay.
export const tableVariants: VariantFn<TableVariantAxes> = cva(
  'w-full overflow-hidden font-ui text-text',
  {
    variants: {
      variant: {
        surface: 'bg-surface contrast-edge',
        outline: 'bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
    },
    defaultVariants: { variant: emphasisDefault.Table, radius: 'md' },
  },
);

type TableHeadingVariantAxes = {
  variant?: TableVariant;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  dividers?: boolean;
  aligned?: boolean;
};

/** Column header cell. Sticky at the top of the scroll area, separated only by a crisp 1px border-subtle bottom hairline
 *  via inset shadow so it travels with the sticky cell. surface and outline fill it bg-surface, the face of its container. ghost has
 *  no face, so its header is transparent and shows whatever the table sits on (a page, a popover, a card); only when the
 *  body scrolls under it (maxHeight, marked by data-sticky-header on the scroll area) does it take the opaque page fill
 *  bg-bg, because rows would otherwise show through. */
export const tableHeadingVariants: VariantFn<TableHeadingVariantAxes> = cva(
  'sticky top-0 z-10 whitespace-nowrap text-caption font-normal text-text-tertiary',
  {
    variants: {
      // Same clean matte face as the body: no heavy contrasting top band.
      variant: {
        surface: 'bg-surface',
        outline: 'bg-surface',
        ghost: 'bg-transparent in-data-[sticky-header]:bg-bg',
      },
      size: {
        sm: 'h-row-sm px-step-12 py-step-4',
        md: 'h-row-md px-cell py-cell',
        lg: 'h-row-md px-cell py-cell',
        xl: 'h-row-lg px-cell py-cell',
      },
      dividers: { true: '', false: '' },
      // aligned: see alignedCells.
      aligned: { true: alignedCells, false: '' },
    },
    compoundVariants: [
      {
        variant: ['surface', 'outline', 'ghost'],
        dividers: true,
        aligned: false,
        className: 'shadow-[inset_0_-1px_0_var(--cs-color-border-subtle)]',
      },
      // The same hairline, from the text of the first column to the text of the last one.
      {
        dividers: true,
        aligned: true,
        className:
          'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border-subtle first:after:start-8 last:after:end-8',
      },
    ],
    defaultVariants: { variant: emphasisDefault.Table, size: 'md', dividers: true, aligned: false },
  },
);

type TableRowVariantAxes = {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  selection?: 'multiple' | 'single';
  dividers?: boolean;
  pickable?: boolean;
  aligned?: boolean;
};

/** Body row: sleek proportions (sm 36, md 44, lg 48, xl 56; sm to lg are 4 lower in compact density), whisper-quiet border-subtle dividers, and a soft
 *  fill-hover tint on hover and selection. */
export const tableRowVariants: VariantFn<TableRowVariantAxes> = cva(
  'transition-colors duration-quick ease-standard',
  {
    variants: {
      size: {
        sm: 'h-row-md',
        md: 'h-row-xl',
        lg: 'h-row-2xl',
        xl: 'h-56',
      },
      // multiple (default, with or without checkboxes): soft fill-hover tint on the selected row.
      // single: the same soft tint on the cells, rounded at the row ends (a row cannot round its own corners).
      selection: {
        multiple:
          'aria-selected:contrast-selected aria-selected:bg-fill-hover aria-selected:hover:bg-fill-hover',
        single: [
          'aria-selected:contrast-selected aria-selected:[&>td]:bg-fill-hover',
          'aria-selected:[&>td:first-child]:rounded-s-md',
          'aria-selected:[&>td:last-child]:rounded-e-md',
        ],
      },
      // false: no hairline between rows; the hover fill moves to the cells so it rounds like the chosen row.
      dividers: {
        true: 'border-b border-border-subtle last:border-b-0 hover:bg-fill-hover',
        false:
          'border-b-0 [&>td:first-child]:rounded-s-md [&>td:last-child]:rounded-e-md hover:[&>td]:bg-fill-hover',
      },
      // The table scrolls sideways inside its frame, which would clip a band outside the row.
      pickable: { true: `cursor-pointer ${regionFocusClass}`, false: '' },
      aligned: { true: '', false: '' },
    },
    compoundVariants: [
      // The hairline runs over the text only; the fill of the row reaches past it.
      {
        dividers: true,
        aligned: true,
        className:
          'relative border-transparent after:absolute after:inset-x-8 after:-bottom-px after:h-px after:bg-border-subtle last:after:hidden',
      },
    ],
    defaultVariants: {
      size: 'md',
      selection: 'multiple',
      dividers: true,
      pickable: false,
      aligned: false,
    },
  },
);

type TableCellVariantAxes = { size?: 'sm' | 'md' | 'lg' | 'xl'; aligned?: boolean };

/** Data cell: canonical horizontal padding (12/16) and crisp vertical rhythm (8/12) so single-line and two-line cells
 *  stay sleek and balanced. Cells are vertically centred; regular weight in every size. */
export const tableCellVariants: VariantFn<TableCellVariantAxes> = cva(
  'align-middle text-text transition-colors duration-quick ease-standard',
  {
    variants: {
      size: {
        sm: 'h-row-md px-step-12 py-cell text-small',
        md: 'h-row-xl px-cell py-cell text-body',
        lg: 'h-row-2xl px-cell py-cell text-body',
        xl: 'h-56 px-cell py-step-12 text-body',
      },
      aligned: { true: alignedCells, false: '' },
    },
    defaultVariants: { size: 'md', aligned: false },
  },
);

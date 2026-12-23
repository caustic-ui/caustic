import { cva } from 'class-variance-authority';
import { gapClass, type Gap } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// A tree of rows (files and folders, outlines). Rows are flat siblings in the DOM (aria-level, aria-setsize and
// aria-posinset carry the structure), so every row is one grid line and the indent is drawn per row: one tree-indent box
// per level before the disclosure box. The disclosure box and the icon box are each one icon wide (the icon of body text, icon-md on sm) and 1lh tall, so the
// glyphs centre on the first line of the label at both sizes.

export type TreeSize = 'sm' | 'md';

type TreeVariantAxes = { gap?: Gap };

/** The tree: a one-column grid of rows. gap sets the space between rows; auto (the default) keeps them flush. */
export const treeVariants: VariantFn<TreeVariantAxes> = cva(
  'grid min-w-0 grid-cols-[minmax(0,1fr)] outline-none',
  {
    variants: { gap: gapClass },
    compoundVariants: [{ gap: 'auto', className: 'gap-rows' }],
    defaultVariants: { gap: 'auto' },
  },
);

type TreeRowVariantAxes = { size?: TreeSize };

/**
 * One row. md: control-md (28) with body text; sm: control-sm (24) with small text. Inline padding 8 and a 4 gap between
 * the boxes; the row takes fill-hover under the pointer and fill-selected when it is the value. Focus is the shared focus
 * shadow, shown for the keyboard only, and moves apart from the selection.
 */
export const treeRow: VariantFn<TreeRowVariantAxes> = cva(
  [
    'group/tree-row relative flex min-w-0 cursor-default select-none items-center gap-icon-text-sm rounded-sm px-8 font-ui text-text outline-none',
    'transition-control hover:bg-fill-hover',
    'aria-selected:bg-fill-selected aria-selected:hover:bg-fill-selected',
    'focus-visible:shadow-focus',
    'data-[muted]:text-text-tertiary',
    'aria-disabled:cursor-default aria-disabled:text-text-disabled aria-disabled:hover:bg-transparent',
  ],
  {
    variants: {
      size: {
        sm: 'h-control-sm text-small',
        md: 'h-control-md text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TreeIndentVariantAxes = { guides?: boolean };

/**
 * One level of indent (tree-indent). With guides it draws a 1px border-subtle line down its centre, one step darker
 * (border) on the hovered and the selected row so the path to the row reads.
 */
export const treeIndent: VariantFn<TreeIndentVariantAxes> = cva(
  'relative w-tree-indent flex-none self-stretch',
  {
    variants: {
      guides: {
        true: [
          'before:pointer-events-none before:absolute before:inset-y-0 before:start-[calc(50%-0.5px)] before:w-px before:bg-border-subtle',
          'group-hover/tree-row:before:bg-border group-aria-selected/tree-row:before:bg-border',
        ],
        false: '',
      },
    },
    defaultVariants: { guides: false },
  },
);

type TreeToggleVariantAxes = { size?: TreeSize };

/** The disclosure box: one icon wide, 1lh tall; the chevron takes the icon size of the label and turns a quarter when the branch is open. */
export const treeToggle: VariantFn<TreeToggleVariantAxes> = cva(
  'inline-grid h-lh flex-none place-items-center text-text-tertiary [&_svg]:transition-[rotate] [&_svg]:duration-quick [&_svg]:ease-out motion-reduce:[&_svg]:transition-none group-aria-expanded/tree-row:[&_svg]:rotate-90',
  {
    variants: {
      size: { sm: 'w-icon-md [&_svg]:size-icon-small', md: 'w-icon-body [&_svg]:size-icon-body' },
    },
    defaultVariants: { size: 'md' },
  },
);

type TreeIconVariantAxes = { size?: TreeSize };

/** The leading glyph box: one icon wide, 1lh tall, text-tertiary; the glyph takes the icon size of the label. */
export const treeIcon: VariantFn<TreeIconVariantAxes> = cva(
  'inline-grid h-lh flex-none place-items-center text-text-tertiary group-aria-disabled/tree-row:text-text-disabled',
  {
    variants: {
      size: {
        sm: 'w-icon-md [&_svg]:size-icon-small',
        md: 'w-icon-body [&_svg]:size-icon-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The label: takes the rest of the row, one line, truncated at the end. */
export const treeLabel: StaticVariantFn = cva('min-w-0 flex-1 truncate');

type TreeEndVariantAxes = { size?: TreeSize };

/** The end slot: tabular, quiet, never shrinks; its items sit 8 apart. One type step under the row (small on md, caption on sm). */
export const treeEnd: VariantFn<TreeEndVariantAxes> = cva(
  'inline-flex flex-none items-center gap-chips tabular-nums text-text-tertiary group-aria-selected/tree-row:text-text-secondary',
  {
    variants: {
      size: {
        sm: 'text-caption',
        md: 'text-small',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TreeNoteVariantAxes = { size?: TreeSize };

/**
 * A note row inside an open branch: the busy line while the children load, or the empty line when there are none. Same
 * height, padding and boxes as a row; text-tertiary, no hover, not focusable.
 */
export const treeNote: VariantFn<TreeNoteVariantAxes> = cva(
  'flex min-w-0 select-none items-center gap-icon-text-sm px-8 font-ui text-text-tertiary',
  {
    variants: {
      size: {
        sm: 'h-control-sm text-small',
        md: 'h-control-md text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

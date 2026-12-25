import { cva, type VariantProps } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { alignedRowsClass } from '../../lib/surface-scope.ts';

/** Outer wrapper: stacks an outside heading, lists and a footer note. */
export const listGroupVariants: StaticVariantFn = cva('grid w-full gap-8');

/** Caption above a list, outside the surface. */
export const listGroupHeadingVariants: StaticVariantFn = cva(
  'px-cell font-ui text-caption font-medium uppercase tracking-kicker text-balance text-text-tertiary',
);

/** Note below a list, outside the surface. */
export const listGroupFooterVariants: StaticVariantFn = cva(
  'px-cell pb-step-4 font-ui text-small text-pretty text-text-tertiary',
);

type ListVariantAxes = {
  variant?: 'grouped' | 'ghost';
  radius?: Radius;
  aligned?: boolean;
};

/**
 * The inline surface: borderless matte surface container (grouped) or bare transparent rows (ghost).
 * The list is a layout primitive with no status colour. radius replaces the md corner. Unset keeps all of this.
 */
export const listVariants: VariantFn<ListVariantAxes> = cva(
  [
    // overflow clip (not hidden) clips the corners without making the list a scroll container, so the heading can stick
    // inside a scrolling parent.
    'group/list w-full overflow-clip font-ui text-body text-text',
    // One separator column: every separator starts at 14 + the widest leading element + 12, so a mixed list
    // draws one clean column of hairlines. Each leading kind present publishes its width; the rows take the max.
    'has-[[data-lead=tile]]:[--li-max-tile:var(--cs-size-list-tile)] has-[[data-lead=avatar]]:[--li-max-avatar:var(--cs-size-avatar-lg)]',
    'has-[[data-lead=thumb]]:[--li-max-thumb:calc(var(--spacing)*64)] has-[[data-lead=check]]:[--li-max-check:var(--cs-size-check)]',
    // Reorder rows: the grip, or the grip, the media-text gap and the position badge when numbered. --li-grip-w is the
    // width of the grip (handleSize, listGripWidthVariants).
    'has-[[data-lead=grip]]:[--li-max-grip:var(--li-grip-w,var(--cs-icon-md))] has-[[data-lead=grip-index]]:[--li-max-grip:calc(var(--li-grip-w,var(--cs-icon-md))+var(--spacing-media-text)+var(--spacing-index-badge))]',
    'has-[[data-lead=tile],[data-lead=avatar],[data-lead=thumb],[data-lead=check],[data-lead=grip],[data-lead=grip-index]]:[--li-sep-gap:var(--spacing-media-text)]',
  ],
  {
    variants: {
      variant: {
        grouped: 'bg-surface contrast-edge',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      // aligned: bare rows inside another surface (useAlignedRows). The cell inset is 8 here, so the rows, the heading and the
      // separators start on the line of that surface; the separators end on it too.
      aligned: {
        true: [
          alignedRowsClass,
          '[--cs-space-cell-x:calc(var(--spacing)*8)] [&_[data-slot=list-row]]:before:end-8 [&_[data-slot=list-heading]]:border-transparent [&_[data-slot=list-heading]]:after:absolute [&_[data-slot=list-heading]]:after:inset-x-8 [&_[data-slot=list-heading]]:after:-bottom-px [&_[data-slot=list-heading]]:after:h-px [&_[data-slot=list-heading]]:after:bg-border-subtle',
        ],
        false: '',
      },
    },
    defaultVariants: { variant: emphasisDefault.List, radius: 'md', aligned: false },
  },
);

type ListDividersVariantAxes = { dividers?: boolean };

/** dividers={false}: no separator between rows and each row takes md corners so its hover fill reads cleanly. */
export const listDividersVariants: VariantFn<ListDividersVariantAxes> = cva('', {
  variants: {
    dividers: {
      true: '',
      false:
        '[&_[data-slot=list-row]]:rounded-md [&_[data-slot=list-row]]:border-t-0 [&_[data-slot=list-row]]:before:hidden',
    },
  },
  defaultVariants: { dividers: true },
});

type ListHeadingVariantAxes = {
  band?: boolean;
};

/** Caption inside the surface: a sticky band that keeps the list's own fill, a quiet hairline below,
 *  and sticks to the top of a scrolling parent so long lists keep their context. band (headingBand,
 *  default off): the heading sits on a bg-bg-sunken strip so it reads apart from the first row. */
export const listHeadingVariants: VariantFn<ListHeadingVariantAxes> = cva(
  [
    'sticky top-0 z-10 flex items-center justify-between rounded-t-[inherit] bg-inherit px-cell pb-step-8 pt-step-12',
    'font-ui text-caption font-medium uppercase tracking-kicker text-text-tertiary border-b border-border-subtle',
  ],
  {
    variants: {
      band: { true: 'bg-bg-sunken', false: '' },
    },
    defaultVariants: { band: false },
  },
);

/** The heading text; truncates so a long title never pushes the end content out. */
export const listHeadingTitleVariants: StaticVariantFn = cva('min-w-0 truncate text-balance');

export const listHeadingEndVariants: StaticVariantFn = cva('flex flex-none items-center');

type ListItemsVariantAxes = { dividers?: boolean; rowSize?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The ul: list style removed, explicit role on the element. With dividers the rows touch and hairlines separate them; without
 * dividers the rows are pills and the gap between them steps with the row size (xs 4, sm 4, md 4, lg 8), like the row height.
 */
export const listItemsVariants: VariantFn<ListItemsVariantAxes> = cva(
  'm-0 list-none rounded-[inherit] p-0',
  {
    variants: {
      dividers: { true: '', false: 'grid' },
      rowSize: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { dividers: false, rowSize: 'xs', className: 'gap-4' },
      { dividers: false, rowSize: 'sm', className: 'gap-4' },
      { dividers: false, rowSize: 'md', className: 'gap-4' },
      { dividers: false, rowSize: 'lg', className: 'gap-8' },
    ],
    defaultVariants: { dividers: true, rowSize: 'md' },
  },
);

type ListRowVariantAxes = {
  rowSize?: 'xs' | 'sm' | 'md' | 'lg';
  enter?: boolean;
  reorder?: boolean;
  actions?: 'none' | 'hover' | 'swipe';
};

/**
 * One row (the li). The separator is the top edge pseudo-element. Every separator of a list starts at the same inset: 14 +
 * the widest leading element of the list + 12 (the list publishes the widths, listVariants), or 14 when no row has one. A row
 * outside a List falls back to its own leading width. Selection (data-state checked): the row takes the fill-selected overlay
 * (the text keeps its ink); hover while checked stays fill-selected; data-disabled drops it to surface-muted and the
 * disabled text. The behaviour axes:
 * - reorder: grab cursor, no text selection, hover fill; it moves by --li-y. data-dragging lifts it like an object in the
 *   hand: surface.raised, elevation 3, 1.5% larger, lg corners, above its neighbours, no separator.
 *   data-follow (pointer drag) follows the pointer without a translate transition; the rows it passes slide (base duration)
 *   to open its slot. The root's data-settling frame drops the transitions so the slid rows take their committed place
 *   without moving twice. Reduced motion: base.css zeroes the transitions, so rows jump instead of sliding.
 * - actions hover: the row fills on hover (its tools fade in); swipe: the li clips the sliding body and the tray, and the
 *   separator paints above the opaque body.
 */
export const listRowVariants: VariantFn<ListRowVariantAxes> = cva(
  [
    'group/row relative text-body text-text',
    'before:absolute before:end-0 before:top-0 before:h-px before:bg-border-subtle',
    'before:start-[calc(var(--cs-space-cell-x)+max(var(--li-lead,0px),var(--li-max-tile,0px),var(--li-max-avatar,0px),var(--li-max-thumb,0px),var(--li-max-check,0px),var(--li-max-grip,0px))+var(--li-sep-gap,0px))] first:before:hidden',
    'has-[[data-slot=list-trigger]]:hover:bg-fill-hover has-[[data-slot=list-trigger]:active]:bg-fill-pressed',
    'data-[state=checked]:not-data-[disabled]:bg-fill-selected data-[state=checked]:not-data-[disabled]:hover:bg-fill-selected',
    'data-[disabled]:pointer-events-none data-[disabled]:text-text-disabled data-[disabled]:data-[state=checked]:bg-surface-muted',
    'data-[dragging]:z-10 data-[dragging]:scale-[1.015] data-[dragging]:rounded-md data-[dragging]:bg-surface-raised data-[dragging]:shadow-md data-[dragging]:before:hidden',
    'data-[follow]:cursor-grabbing data-[follow]:transition-[background-color,box-shadow,scale]',
    'group-data-[settling]/list:transition-none',
    // A row that is leaving (data-state closed, set by List while usePresence keeps it drawn) takes no input; ListRow plays its exit (playRowPresence).
    'data-[state=closed]:pointer-events-none',
  ],
  {
    variants: {
      rowSize: { xs: '', sm: '', md: '', lg: '' },
      // enter: the row was added after the list mounted (it opens through playRowPresence); the rows of the first paint do not.
      enter: { true: '', false: '' },
      reorder: {
        true: 'cursor-grab select-none translate-y-[var(--li-y,0px)] transition-[background-color,box-shadow,scale,translate] duration-base ease-in-out hover:bg-fill-hover',
        false: 'transition-[background-color] duration-quick ease-standard',
      },
      actions: { none: '', hover: 'hover:bg-fill-hover', swipe: 'overflow-hidden before:z-20' },
    },
    defaultVariants: { rowSize: 'md', reorder: false, actions: 'none', enter: false },
  },
);

type ListRowBoxVariantAxes = { rowSize?: 'xs' | 'sm' | 'md' | 'lg'; described?: boolean };

/** The row box: flex, 12 gap (media to text), 16 at the sides (cell) and 12 above and below, 8 when a description makes the row two lines (density steps, so they narrow with the sides in compact density), minimum height by size (md 52, 60 with a description). On the li, or on the sliding body of a swipe row. */
export const listRowBoxVariants: VariantFn<ListRowBoxVariantAxes> = cva(
  'flex items-center gap-media-text px-cell',
  {
    variants: {
      rowSize: {
        xs: 'min-h-row-xl',
        sm: 'min-h-control-2xl',
        md: 'min-h-list-row',
        lg: 'min-h-64',
      },
      described: { true: 'py-step-8', false: 'py-step-12' },
    },
    compoundVariants: [{ rowSize: 'md', described: true, className: 'min-h-list-row-described' }],
    defaultVariants: { rowSize: 'md', described: false },
  },
);

/**
 * The sliding body of a swipe row (rowActions swipe, the former ListActions): opaque so the tray is hidden behind it,
 * translated by --row-x (from the measured tray width and the drag), spring transition except while dragging.
 */
export const listBodyVariants: StaticVariantFn = cva(
  'relative z-10 translate-x-[var(--row-x,0px)] cursor-grab touch-pan-y rounded-[inherit] bg-surface font-ui text-body text-text outline-none transition-[translate] ease-spring duration-spring data-[dragging]:cursor-grabbing data-[dragging]:transition-none',
);

type ListLeadVariantAxes = {
  lead?: 'none' | 'tile' | 'avatar' | 'thumb' | 'check' | 'grip' | 'grip-index';
};

/** Leading width per kind, for a row outside a List (inside one, the list's widest leading wins). */
export const listLeadVariants: VariantFn<ListLeadVariantAxes> = cva('', {
  variants: {
    lead: {
      none: '',
      tile: '[--li-lead:var(--cs-size-list-tile)] [--li-sep-gap:var(--spacing-media-text)]',
      avatar: '[--li-lead:var(--cs-size-avatar-lg)] [--li-sep-gap:var(--spacing-media-text)]',
      thumb: '[--li-lead:calc(var(--spacing)*64)] [--li-sep-gap:var(--spacing-media-text)]',
      check: '[--li-lead:var(--cs-size-check)] [--li-sep-gap:var(--spacing-media-text)]',
      grip: '[--li-lead:var(--li-grip-w,var(--cs-icon-md))] [--li-sep-gap:var(--spacing-media-text)]',
      'grip-index':
        '[--li-lead:calc(var(--li-grip-w,var(--cs-icon-md))+var(--spacing-media-text)+var(--spacing-index-badge))] [--li-sep-gap:var(--spacing-media-text)]',
    },
  },
  defaultVariants: { lead: 'none' },
});

/** The stretched row action: covers the whole row, controls inside the row sit above it. */
export const listTriggerVariants: StaticVariantFn = cva(
  'absolute inset-4 m-0 block cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 outline-none after:absolute after:-inset-4 focus-visible:focus-ring disabled:cursor-default',
);

export const listLeadWrapVariants: StaticVariantFn = cva('flex flex-none items-center');

type ListTileVariantAxes = { tint?: 'coral' | 'iris' | 'mint' | 'amber' | 'slate' };

/** Icon tile: an identity colour (solid 9 per mode) with its own on colour for the glyph. */
export const listTileVariants: VariantFn<ListTileVariantAxes> = cva(
  'grid size-list-tile flex-none place-items-center rounded-sm forced-colors:text-text-inverse [&_svg]:size-icon-md',
  {
    variants: {
      tint: {
        coral: 'bg-category-coral text-category-coral-ink',
        iris: 'bg-category-blue text-category-blue-ink',
        mint: 'bg-category-green text-category-green-ink',
        amber: 'bg-category-yellow text-category-yellow-ink',
        slate: 'bg-text-tertiary text-text-inverse',
      },
    },
    defaultVariants: { tint: 'iris' },
  },
);

export const listThumbVariants: StaticVariantFn = cva(
  'relative block h-thumb-h w-64 flex-none overflow-hidden rounded-sm shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)] [&>img]:size-full [&>img]:object-cover',
);

export const listDurationVariants: StaticVariantFn = cva(
  'absolute bottom-4 right-4 inline-flex h-16 items-center rounded-xs bg-media-scrim px-4 tabular-nums text-code-sm font-medium text-media-on',
);

export const listTextVariants: StaticVariantFn = cva('grid min-w-0 flex-1 gap-title-desc');

type ListTitleVariantAxes = { off?: boolean };

/** Title > value > meta: the title is ui-md medium, the value and the end cluster drop to ui-sm. A disabled
 *  choice drops to disabled.text. */
export const listTitleVariants: VariantFn<ListTitleVariantAxes> = cva(
  'truncate text-body font-medium text-balance',
  {
    variants: { off: { true: 'text-text-disabled', false: 'text-text' } },
    defaultVariants: { off: false },
  },
);

type ListDescriptionVariantAxes = { off?: boolean };

export const listDescriptionVariants: VariantFn<ListDescriptionVariantAxes> = cva(
  'truncate text-small font-normal text-pretty',
  {
    variants: { off: { true: 'text-text-disabled', false: 'text-text-tertiary' } },
    defaultVariants: { off: false },
  },
);

export const listValueVariants: StaticVariantFn = cva(
  'whitespace-nowrap text-small font-medium text-text-tertiary',
);

/** Trailing cluster; relative so it paints above the stretched trigger. */
export const listEndVariants: StaticVariantFn = cva(
  'relative flex flex-none items-center gap-chips whitespace-nowrap text-small font-medium text-text-tertiary',
);

export const listChevronVariants: StaticVariantFn = cva(
  'size-icon-body flex-none text-text-tertiary',
);

type ListIndicatorVariantAxes = { shape?: 'box' | 'radio' };

/**
 * Selection mark at the start of a row (ListRowIndicator; decorative, the trigger carries aria-checked): 18px. box
 * (multiple) is the Checkbox box; radio (single, indicator radio) is the RadioGroup circle with a 7px dot.
 * Checked: surface-inverse with a text-inverse glyph or dot (ink).
 * Disabled: surface-muted fill and subtle border.
 */
export const listIndicatorVariants: VariantFn<ListIndicatorVariantAxes> = cva(
  [
    'relative grid size-check flex-none place-items-center bg-surface text-text-inverse shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] transition-[background-color] duration-quick ease-standard',
    'data-[state=checked]:bg-surface-inverse data-[state=checked]:shadow-none',
    'data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] data-[disabled]:data-[state=checked]:bg-surface-muted',
  ],
  {
    variants: {
      shape: {
        box: 'rounded-sm [&_svg]:size-icon-sm [&_svg]:opacity-0 data-[state=checked]:[&_svg]:opacity-100 data-[state=checked]:[&_svg]:animate-pop',
        radio: 'rounded-full',
      },
    },
    defaultVariants: { shape: 'box' },
  },
);

/** The radio circle's dot: 7px, the indicator's glyph colour, shown when the row is checked. */
export const listDotVariants: StaticVariantFn = cva(
  'size-radio-dot rounded-full bg-current opacity-0 data-[state=checked]:opacity-100 data-[state=checked]:animate-pop',
);

/** The 18px check at the end of a single-mode row (indicator check); invisible until checked; text colour (ink). */
export const listTickVariants: StaticVariantFn = cva(
  'relative size-check flex-none text-text opacity-0 transition-control data-[state=checked]:opacity-100 data-[state=checked]:animate-pop data-[disabled]:text-text-disabled',
);

/** Glyph size of the drag handles: md 16, lg 20. */
export type ListHandleSize = 'md' | 'lg';

type ListHandleVariantAxes = { size?: ListHandleSize };

/** The grip width the separators start after, set on the list. */
export const listGripWidthVariants: VariantFn<ListHandleVariantAxes> = cva('', {
  variants: { size: { md: '', lg: '[--li-grip-w:var(--cs-icon-lg)]' } },
  defaultVariants: { size: 'md' },
});

/**
 * The grip button (ListRowHandle): a 16 or 20px glyph, with 4px more on every side as hit area (24 or 28) through a
 * pseudo-element so the row keeps its layout. At rest it is text-tertiary, which reads as a graphic on every surface; row
 * hover darkens it to text-secondary and its own hover to text; on the held row it takes the text colour (--li-grip).
 */
export const listHandleVariants: VariantFn<ListHandleVariantAxes> = cva(
  'relative flex flex-none cursor-grab touch-none items-center justify-center rounded-xs text-text-tertiary outline-none transition-colors duration-quick ease-standard before:absolute before:-inset-4 group-hover/row:text-text-secondary hover:text-text focus-visible:focus-ring disabled:cursor-default disabled:text-text-disabled data-[dragging]:text-[var(--li-grip,var(--cs-color-text))]',
  {
    variants: {
      size: {
        md: 'size-icon-md [&_svg]:size-icon-md',
        lg: 'size-icon-lg [&_svg]:size-icon-lg',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** Position badge: 22px square, 11px, tabular digits. */
export const listIndexVariants: StaticVariantFn = cva(
  'grid size-index-badge flex-none place-items-center rounded-sm bg-surface-muted tabular-nums text-code-sm font-medium text-text-secondary',
);

/** Swipe tray under the row, pinned to the end edge (ListRowTray). */
export const listTrayVariants: StaticVariantFn = cva('absolute inset-y-0 end-0 flex');

/**
 * One tray action: icon over a short label, 72px wide, full row height. The tray clips, so the focus band sits inside the edge. Filled with surface-inverse ink; hover and press
 * step it as the solid Button does (a neutral fill is opaque and would cover the ink and its label). The action has no status colour or variant: the tray is one neutral control.
 */
export const listActionVariants: StaticVariantFn = cva(
  'relative grid w-list-badge-w flex-none cursor-pointer place-content-center place-items-center gap-4 border-0 bg-surface-inverse font-ui text-caption font-medium text-text-inverse outline-none transition-control hover:opacity-85 active:opacity-80 focus-visible:focus-ring focus-visible:-outline-offset-2 focus-visible:shadow-none',
);

export const listActionIconVariants: StaticVariantFn = cva(
  'inline-flex size-icon-md shrink-0 items-center justify-center [&_svg]:size-icon-md',
);
export const listActionLabelVariants: StaticVariantFn = cva('');

/** Hover tools (rowActions hover): faded in on row hover or focus within; always visible without hover (touch). Above the
 *  stretched trigger. */
export const listToolsVariants: StaticVariantFn = cva(
  'relative flex flex-none items-center gap-icon-buttons opacity-0 transition-control group-hover/row:opacity-100 group-focus-within/row:opacity-100 pointer-coarse:opacity-100',
);

type ListAddVariantAxes = { rowSize?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The add row (ListAddRow): full width, dashed top edge, plus glyph and label in
 * text (the list's one action).
 */
export const listAddVariants: VariantFn<ListAddVariantAxes> = cva(
  [
    // The list clips its corners, so the band sits inside the edge and follows the bottom corners.
    'flex w-full cursor-pointer items-center gap-icon-text rounded-b-[inherit] border-0 border-t border-dashed border-border-subtle bg-transparent px-cell text-start font-ui text-body font-medium text-text outline-none',
    'transition-control hover:bg-fill-hover focus-visible:focus-ring focus-visible:-outline-offset-2 focus-visible:shadow-none',
    '[&_svg]:size-icon-body [&_svg]:flex-none',
  ],
  {
    variants: {
      rowSize: {
        xs: 'min-h-row-xl',
        sm: 'min-h-control-2xl',
        md: 'min-h-list-row',
        lg: 'min-h-64',
      },
    },
    defaultVariants: { rowSize: 'md' },
  },
);

export type ListTint = NonNullable<VariantProps<typeof listTileVariants>['tint']>;

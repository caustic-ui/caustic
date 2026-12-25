import { cva } from 'class-variance-authority';
import { gapClass, radiusClass, type Radius, type Gap } from '../../lib/common-props.ts';
import { optionRowSize } from '../menu/menu.variants.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Rows take the option row scale (optionRowSize, shared with Menu and Select): xs 28, sm 32, md 36,
// lg 40. The landmark publishes the row's inline padding, gap and icon width per size (--nav-pad, --nav-gap, --nav-icon), so
// a nested list indents to the parent label and its guide sits under the parent icon at every size.

export type NavListVariant = 'ghost' | 'soft';

type NavListVariantAxes = {
  kind?: 'navigation' | 'pages' | 'sessions';
  variant?: NavListVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The landmark. kind names what the column holds and sets the row metrics of its parts (read from context): navigation
 * (sidebar pages, the default), pages (a project's canvas pages) or sessions (agent sessions).
 * variant: ghost (default, bare Polar sidebar list with bg-fill-selected active item) or soft (subtle matte bg-surface container).
 * size sets the row scale and publishes the item icon width and inline padding (--nav-icon, --nav-pad, --nav-gap).
 */
export const navListVariants: VariantFn<NavListVariantAxes> = cva(
  // The one column is as wide as the list and not as its longest name, here and in the parts, so a name truncates.
  'grid w-full grid-cols-[minmax(0,1fr)] gap-options',
  {
    variants: {
      kind: { navigation: '', pages: '', sessions: '' },
      variant: {
        ghost: '',
        soft: 'bg-surface p-tray',
      },
      size: {
        xs: '[--nav-icon:var(--cs-icon-small)] [--nav-pad:calc(var(--spacing)*12)] [--nav-gap:calc(var(--spacing)*8)]',
        sm: '[--nav-icon:var(--cs-icon-body)] [--nav-pad:calc(var(--spacing)*12)] [--nav-gap:calc(var(--spacing)*8)]',
        md: '[--nav-icon:var(--cs-icon-body)] [--nav-pad:calc(var(--spacing)*12)] [--nav-gap:calc(var(--spacing)*8)]',
        lg: '[--nav-icon:var(--cs-icon-body)] [--nav-pad:calc(var(--spacing)*16)] [--nav-gap:calc(var(--spacing)*12)]',
      },
    },
    defaultVariants: { kind: 'navigation', variant: emphasisDefault.NavList, size: 'md' },
  },
);

type NavListFrameVariantAxes = { radius?: Radius };

/** Radius of the landmark (BlockRadius); unset = none: the items sit on the sidebar. */
export const navListFrameVariants: VariantFn<NavListFrameVariantAxes> = cva('', {
  variants: { radius: radiusClass },
  defaultVariants: { radius: 'none' },
});

type NavListHeadingVariantAxes = { kind?: 'navigation' | 'pages' | 'sessions' };

/**
 * Section heading. navigation and sessions: it starts 2px before the rows' icons and ends on the row's end padding, so the
 * rows read as sitting one step inside the heading. pages (was page-list): the small "Pages" title row,
 * 11px / 600 tertiary, no padding, the add button at the end with an 8px gap.
 */
export const navListHeading: VariantFn<NavListHeadingVariantAxes> = cva(
  'flex items-center justify-between',
  {
    variants: {
      kind: {
        navigation:
          'pb-8 pt-16 ps-[calc(var(--nav-pad)-2px)] pe-[var(--nav-pad)] font-ui text-caption font-medium uppercase tracking-kicker text-balance text-text-tertiary',
        pages: 'gap-8 text-caption font-medium text-balance text-text-tertiary',
        sessions:
          'pb-8 pt-16 ps-[calc(var(--nav-pad)-2px)] pe-[var(--nav-pad)] font-ui text-caption font-medium uppercase tracking-kicker text-balance text-text-tertiary',
      },
    },
    defaultVariants: { kind: 'navigation' },
  },
);

type NavListHeadingActionVariantAxes = { kind?: 'navigation' | 'pages' | 'sessions' };

/**
 * The heading action wrapper. The IconButton xs box is 28 (control-md) around a 16 glyph, so with the box on the row's end
 * padding the glyph would sit 6px inside the counts and chevrons. The wrapper pulls the box out by that 6px,
 * (control-md − icon-only-small) / 2, and matches the heading's 1lh height so the glyph's end edge lands on the item column without
 * inflating the heading band; the hit area is unchanged.
 * pages keeps page-list's header: the button box ends on the column edge.
 */
/** The end of the heading row: the count and the action, pushed to the end with no class from the consumer. */
export const navListHeadingEnd: StaticVariantFn = cva('ms-auto inline-flex items-center gap-chips');

/** The count in the heading row: quiet, tabular. */
export const navListHeadingCount: StaticVariantFn = cva('tabular-nums');

export const navListHeadingAction: VariantFn<NavListHeadingActionVariantAxes> = cva(
  'inline-flex h-lh items-center',
  {
    variants: {
      kind: {
        navigation: '-me-[calc((var(--cs-control-md)-var(--cs-icon-only-small))/2)]',
        pages: '',
        sessions: '-me-[calc((var(--cs-control-md)-var(--cs-icon-only-small))/2)]',
      },
    },
    defaultVariants: { kind: 'navigation' },
  },
);

type NavListGroupVariantAxes = { kind?: 'navigation' | 'pages' | 'sessions'; gap?: Gap };

/** A run of items. gap sets the space between them; auto is the options role (4px) for every kind. */
export const navListGroup: VariantFn<NavListGroupVariantAxes> = cva(
  'm-0 grid list-none grid-cols-[minmax(0,1fr)] p-0',
  {
    variants: {
      kind: { navigation: '', pages: '', sessions: '' },
      gap: gapClass,
    },
    compoundVariants: [{ gap: 'auto', className: 'gap-options' }],
    defaultVariants: { kind: 'navigation', gap: 'auto' },
  },
);

type NavListItemVariantAxes = { actions?: boolean; disclosure?: boolean };

/**
 * One entry: the row, and the nested list under it. With row actions the row holds two layers in one grid cell, the link and the
 * actions beside it (a button never sits inside a link), so neither adds height. The item says which layer shows its end:
 * --nav-actions-on and --nav-tail-on are 1 or 0. The actions show while the pointer is on the row or on them, while the
 * keyboard is on either, and while a menu they opened is open; without hover (touch) they always show, beside the tail.
 *   --nav-actions-w    first button edge to last glyph edge; --nav-actions (the number of buttons) comes from the component
 *   --nav-actions-end  where the tail text ends: the row's end padding, and the chevron before it on a disclosure
 */
export const navListItemVariants: VariantFn<NavListItemVariantAxes> = cva(
  'grid grid-cols-[minmax(0,1fr)]',
  {
    variants: {
      actions: {
        true: [
          '[&>[data-slot=nav-list-link]]:[grid-area:1/1]',
          '[--nav-actions-w:calc(var(--nav-actions)*var(--cs-control-md)+(var(--nav-actions)-1)*var(--cs-space-icon-buttons)-(var(--cs-control-md)-var(--cs-icon-only-small))/2)]',
          '[--nav-actions-on:0] [--nav-tail-on:1] [@media(hover:none)]:[--nav-actions-on:1]',
          '[@media(hover:hover)]:has-[>:is([data-slot=nav-list-link],[data-slot=nav-list-row-actions]):hover]:[--nav-actions-on:1] [@media(hover:hover)]:has-[>:is([data-slot=nav-list-link],[data-slot=nav-list-row-actions]):hover]:[--nav-tail-on:0]',
          '[@media(hover:hover)]:has-[>[data-slot=nav-list-link]:focus-visible]:[--nav-actions-on:1] [@media(hover:hover)]:has-[>[data-slot=nav-list-link]:focus-visible]:[--nav-tail-on:0]',
          '[@media(hover:hover)]:has-[>[data-slot=nav-list-row-actions]_:is(:focus-visible,[aria-expanded=true])]:[--nav-actions-on:1] [@media(hover:hover)]:has-[>[data-slot=nav-list-row-actions]_:is(:focus-visible,[aria-expanded=true])]:[--nav-tail-on:0]',
          // The row keeps its hover fill under the pointer on an action, and while the menu of the action is open.
          'has-[>[data-slot=nav-list-row-actions]:hover]:[&>[data-slot=nav-list-link]:not([aria-current=page])]:bg-fill-hover has-[>[data-slot=nav-list-row-actions]_[aria-expanded=true]]:[&>[data-slot=nav-list-link]:not([aria-current=page])]:bg-fill-hover',
        ],
        false: '',
      },
      disclosure: { true: '', false: '' },
    },
    compoundVariants: [
      { actions: true, disclosure: false, className: '[--nav-actions-end:var(--nav-pad)]' },
      {
        actions: true,
        disclosure: true,
        className: '[--nav-actions-end:calc(var(--nav-pad)+var(--nav-icon)+var(--nav-gap))]',
      },
    ],
    defaultVariants: { actions: false, disclosure: false },
  },
);

/**
 * The actions of a row: centred on it, over the place of the tail. The glyph of the last IconButton xs, not its box, ends where the
 * tail text ends. The box has no height of its own, so a row is as tall with actions as without.
 */
export const navListRowActions: StaticVariantFn = cva(
  'z-10 me-[calc(var(--nav-actions-end)-(var(--cs-control-md)-var(--cs-icon-only-small))/2)] flex h-0 items-center gap-icon-buttons self-center justify-self-end opacity-(--nav-actions-on) transition-control [grid-area:1/1] forced-colors:peer-aria-[current=page]/nav-link:contrast-selected',
);

/**
 * The end of a row that has actions: the meta and the count. It is never narrower than the actions that take its place, so the label
 * ends before them and does not move when they show. Without hover both show, the tail before the actions.
 */
export const navListTail: StaticVariantFn = cva(
  'flex min-w-(--nav-actions-w) shrink-0 items-center justify-end gap-(--nav-gap) opacity-(--nav-tail-on) transition-control [@media(hover:none)]:me-[calc(var(--nav-actions-w)+var(--nav-gap))] [@media(hover:none)]:min-w-0',
);

type NavListLinkVariantAxes = {
  kind?: 'navigation' | 'pages' | 'sessions';
  variant?: NavListVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * One link. The row scale (optionRowSize) gives its height, inline padding and gap; kind sets the corner and the colour.
 * The current page sits on bg-fill-selected in both ghost and soft variants.
 */
export const navListLink: VariantFn<NavListLinkVariantAxes> = cva(
  [
    'group peer/nav-link flex w-full cursor-pointer items-center text-start font-ui no-underline outline-none ease-out',
    'hover:bg-fill-hover',
    'aria-[current=page]:font-medium aria-[current=page]:text-text',
    'focus-visible:focus-ring',
  ],
  {
    variants: {
      kind: {
        navigation:
          'rounded-md text-text-secondary hover:text-text transition-control [&_svg]:shrink-0',
        pages: 'rounded-sm text-text-secondary hover:text-text transition-control',
        sessions: 'rounded-md text-text-secondary hover:text-text transition-control',
      },
      variant: {
        ghost: 'aria-[current=page]:bg-fill-selected aria-[current=page]:hover:bg-fill-selected',
        soft: 'aria-[current=page]:bg-fill-selected aria-[current=page]:hover:bg-fill-selected',
      },
      size: optionRowSize,
    },
    compoundVariants: [
      { kind: 'navigation', size: 'xs', className: 'text-small font-medium' },
      { kind: 'navigation', size: 'sm', className: 'text-body' },
      { kind: 'navigation', size: 'md', className: 'text-body' },
      { kind: 'navigation', size: 'lg', className: 'text-body font-medium' },
      { kind: 'pages', size: 'xs', className: 'text-caption' },
      { kind: 'pages', size: 'sm', className: 'text-small font-medium' },
      { kind: 'pages', size: 'md', className: 'text-body' },
      { kind: 'pages', size: 'lg', className: 'text-body' },
      { kind: 'sessions', size: 'xs', className: 'text-caption' },
      { kind: 'sessions', size: 'sm', className: 'text-body' },
      { kind: 'sessions', size: 'md', className: 'text-body' },
      { kind: 'sessions', size: 'lg', className: 'text-body' },
    ],
    defaultVariants: { kind: 'navigation', variant: emphasisDefault.NavList, size: 'md' },
  },
);

type NavListIconVariantAxes = {
  kind?: 'navigation' | 'pages' | 'sessions';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** Leading glyph, sized by the row's text: 14 (xs), 16 (sm, md, lg) in the row colour. pages: 14 (xs, sm) and 16 (md, lg) in text-tertiary. */
export const navListIcon: VariantFn<NavListIconVariantAxes> = cva(
  'inline-grid shrink-0 place-items-center [&_svg]:size-full',
  {
    variants: {
      kind: { navigation: '', pages: 'text-text-tertiary', sessions: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: ['navigation', 'sessions'], size: 'xs', className: 'size-icon-small' },
      {
        kind: ['navigation', 'sessions'],
        size: ['sm', 'md', 'lg'],
        className: 'size-icon-body',
      },
      { kind: 'pages', size: ['xs', 'sm'], className: 'size-icon-small' },
      { kind: 'pages', size: ['md', 'lg'], className: 'size-icon-body' },
    ],
    defaultVariants: { kind: 'navigation', size: 'md' },
  },
);

/** Any leading node (an avatar, a custom mark): centred, never shrinks, sized by its content. */
export const navListLeading: StaticVariantFn = cva('inline-grid shrink-0 place-items-center');

type NavListLabelVariantAxes = { status?: 'running' | 'review' | 'failed' | 'done' };

/** Item text; fills the row so the meta and count sit at the end. The running session reads first (medium weight). */
export const navListLabel: VariantFn<NavListLabelVariantAxes> = cva('min-w-0 flex-1 truncate', {
  variants: { status: { running: 'font-medium', review: '', failed: '', done: '' } },
});

/** Meta: trailing time or status word (session "now", "2h"), caption tertiary (steps up to secondary on active muted fill). */
export const navListMeta: StaticVariantFn = cva(
  'shrink-0 text-caption text-text-tertiary group-aria-[current=page]:text-text-secondary',
);

type NavListStatusVariantAxes = { status?: 'running' | 'review' | 'failed' | 'done' };

/** Status column (was session-list): a 16px box; colour carries the status (the small dot is a graphic mark, filled in the status colour). */
export const navListStatus: VariantFn<NavListStatusVariantAxes> = cva(
  'grid size-icon-md shrink-0 place-items-center',
  {
    variants: {
      status: {
        running: 'text-text-tertiary',
        review: 'text-info',
        failed: 'text-danger',
        done: 'text-text-tertiary',
      },
    },
  },
);

type NavListOrbVariantAxes = { status?: 'running' | 'review' | 'failed' | 'done' };

/** The spectrum orb exists only while the agent works on the row (status running). */
export const navListOrb: VariantFn<NavListOrbVariantAxes> = cva('', {
  variants: { status: { running: 'orb orb-sm', review: '', failed: '', done: '' } },
});

export const navListDot: StaticVariantFn = cva('size-radio-dot rounded-full bg-current');

/** Done check: the row's icon size with a heavier stroke (2.5) so it holds its own next to the dots and the orb. */
export const navListCheck: StaticVariantFn = cva('size-icon-body animate-pop stroke-[2.5]');

type NavListCountVariantAxes = {
  hot?: boolean;
  kind?: 'navigation' | 'pages' | 'sessions';
};

/**
 * The count. A hot count is a crisp ink pill (surface-inverse with text-inverse). A plain count is text-tertiary.
 * pages: the frame count is caption tertiary and shows only on the current page, under the pointer and while focused.
 */
export const navListCount: VariantFn<NavListCountVariantAxes> = cva('ms-auto shrink-0 font-ui', {
  variants: {
    hot: {
      true: 'grid h-control-compact-xs min-w-control-compact-xs place-items-center rounded-full bg-surface-inverse px-4 font-medium text-text-inverse',
      false: '',
    },
    kind: {
      navigation: 'text-caption tabular-nums',
      pages: 'text-caption',
      sessions: 'text-caption tabular-nums',
    },
  },
  compoundVariants: [
    {
      hot: false,
      kind: ['navigation', 'sessions'],
      className: 'text-text-tertiary group-aria-[current=page]:text-text-secondary',
    },
    {
      hot: false,
      kind: 'pages',
      className: [
        'font-normal text-text-tertiary opacity-0 transition-control',
        'group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[current=page]:text-text-secondary group-aria-[current=page]:opacity-100 [@media(hover:none)]:opacity-100',
      ],
    },
  ],
  defaultVariants: { hot: false, kind: 'navigation' },
});

type NavListChevronVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const navListChevron: VariantFn<NavListChevronVariantAxes> = cva(
  'ms-auto shrink-0 text-text-tertiary transition-[rotate] duration-base ease-out data-[expanded=true]:rotate-90',
  {
    variants: {
      size: {
        xs: 'size-icon-small',
        sm: 'size-icon-body',
        md: 'size-icon-body',
        lg: 'size-icon-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type NavListSubVariantAxes = { depth?: 2 | 3 };

/**
 * A nested list. Up to three levels: depth 2 under a top-level item, depth 3 under a sub-item. The indent alone shows the
 * level, with no line beside it (Railed Nesting). Depth 2 starts one tree indent before the parent label (the row's
 * padding + gap + icon, less the tree indent), so its rows' text lands under the parent label. Depth 3 rows start one tree
 * indent further.
 */
export const navListSub: VariantFn<NavListSubVariantAxes> = cva(
  'relative m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-options pb-0 pe-0 pt-options',
  {
    variants: {
      depth: {
        2: 'ps-[calc(var(--nav-pad)+var(--nav-gap)+var(--nav-icon,var(--cs-icon-body))-var(--cs-size-tree-indent))]',
        3: 'ps-tree-indent',
      },
    },
    defaultVariants: { depth: 2 },
  },
);

type NavListSubLinkVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  depth?: 2 | 3;
  variant?: NavListVariant;
};

/**
 * A nested link keeps its own scale (24, 28, 30, 32, not the option row scale): text-secondary, the same current surface
 * and fill-hover as a top-level link. The row begins at its list's start padding, right of the guides.
 */
export const navListSubLink: VariantFn<NavListSubLinkVariantAxes> = cva(
  [
    'flex w-full cursor-pointer items-center gap-8 rounded-md pe-12 text-start font-ui text-text-secondary no-underline outline-none',
    'transition-control',
    'hover:bg-fill-hover hover:text-text',
    'aria-[current=page]:font-medium aria-[current=page]:text-text',
    // The opening group clips its sides, so the band sits inside the edge.
    'focus-visible:focus-ring focus-visible:-outline-offset-2 focus-visible:shadow-none',
  ],
  {
    variants: {
      size: {
        xs: 'h-control-sm text-caption',
        sm: 'h-control-md text-small font-medium',
        md: 'h-menu-item text-body',
        lg: 'h-control-lg text-body',
      },
      variant: {
        ghost: 'aria-[current=page]:bg-fill-selected aria-[current=page]:hover:bg-fill-selected',
        soft: 'aria-[current=page]:bg-fill-selected aria-[current=page]:hover:bg-fill-selected',
      },
      // The row begins at its list's start padding (right of the guides); one tree indent inside it the text lands under the
      // parent label on level 2 and one tree indent further on level 3.
      depth: { 2: 'ps-tree-indent', 3: 'ps-tree-indent' },
    },
    defaultVariants: { size: 'md', depth: 2, variant: emphasisDefault.NavList },
  },
);

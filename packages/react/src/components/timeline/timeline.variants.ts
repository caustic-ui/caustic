import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// Timeline (foundation 2.0; round 3 merge of checkpoint-timeline, revision-history and list-activity). One vertical spine with
// one entry per row, newest first. Each entry takes one of three layouts, picked by what it shows:
// - node: a node dot, title and detail, a trailing time (was CheckpointTimeline);
// - row: selectionMode="single" turns the entries into chosen rows of a listbox on a ring spine (was RevisionHistory);
// - marker: an entry with a marker (Avatar) or an icon disc reads as a feed sentence with an optional quote (was ListActivity).
// Colour: ink only. There is no tone and no author: the mark is the same for every entry, and an agent entry is told apart by
// its name and its Avatar marker. itemGap is the space between entries (--timeline-gap, set on the list); the spine bridges it.
// Status marks are DotOrb (D6).

/* ── row layout (selectionMode="single") ───────────────────────────────────────────────────────────────────────────── */

// Rows are separated by --timeline-gap (default 2px) so a chosen or hovered row never touches its neighbour; the spine bridges it.
export const timelineRowListVariants: StaticVariantFn = cva('gap-(--timeline-gap)');

type TimelineRowVariantAxes = {
  rise?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// The chosen row inverts: ink fill, paper text (selected utility), detail and time at 75%. Other rows stay plain and take fill-hover under the pointer.
export const timelineRowVariants: VariantFn<TimelineRowVariantAxes> = cva(
  [
    'transition-control press group relative grid w-full cursor-pointer grid-cols-[calc(var(--spacing)*22)_1fr_auto_auto] items-center gap-8 rounded-sm px-8 text-left font-ui text-text outline-none',
    '[--row-sub:var(--cs-color-text-tertiary)] hover:bg-fill-hover',
    'aria-selected:selected aria-selected:hover:bg-surface-inverse aria-selected:[--row-sub:var(--cs-color-text-inverse-secondary)]',
    'focus-visible:shadow-focus aria-selected:focus-visible:shadow-focus',
  ],
  {
    variants: {
      // rise: as timelineMarkerItemVariants (rows of the first paint stay still).
      rise: { true: 'animate-rise', false: '' },
      // Comfortable vertical rhythm so two-line rows breathe cleanly (md 44, lg 48).
      size: {
        xs: 'min-h-control-md py-4',
        sm: 'min-h-control-lg py-4',
        md: 'min-h-field-lg py-8',
        lg: 'min-h-control-2xl py-8',
      },
    },
    defaultVariants: { size: 'md', rise: true },
  },
);

/** The spine of a row: 1px border through the node centre (8px inset + half the 22px cell), half the item gap past each row edge to
 *  bridge the row gap; the first row starts at its middle and the last ends at its middle. */
export const timelineRowSpineVariants: StaticVariantFn = cva(
  'absolute -top-[calc(var(--timeline-gap)/2)] -bottom-[calc(var(--timeline-gap)/2)] left-[calc(var(--spacing)*19)] w-px -translate-x-1/2 bg-border group-first:top-1/2 group-last:bottom-1/2',
);

export const timelineRowNodeVariants: StaticVariantFn = cva('grid h-full place-items-center');

type TimelineRowTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineRowTitleVariants: VariantFn<TimelineRowTitleVariantAxes> = cva(
  'block truncate font-ui font-medium text-balance text-text',
  {
    variants: { size: { xs: 'text-caption', sm: 'text-small', md: 'text-body', lg: 'text-prose' } },
    defaultVariants: { size: 'md' },
  },
);
type TimelineRowDetailVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// The detail and the time take --row-sub: text-tertiary, or on the inverted (solid) chosen row the inverse text at 75%.
export const timelineRowDetailVariants: VariantFn<TimelineRowDetailVariantAxes> = cva(
  'block font-ui font-normal text-pretty text-(--row-sub) transition-colors duration-quick ease-standard',
  {
    variants: {
      size: { xs: 'text-caption', sm: 'text-caption', md: 'text-small', lg: 'text-small' },
    },
    defaultVariants: { size: 'md' },
  },
);
type TimelineRowTimeVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineRowTimeVariants: VariantFn<TimelineRowTimeVariantAxes> = cva(
  'font-ui font-normal tabular-nums text-(--row-sub) transition-colors duration-quick ease-standard',
  {
    variants: {
      size: { xs: 'text-caption', sm: 'text-caption', md: 'text-small', lg: 'text-small' },
    },
    defaultVariants: { size: 'md' },
  },
);
type TimelineCheckVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Trailing check cell: kept on every row so the times align; the check shows on the chosen entry (text takes the inverted colour). */
export const timelineCheckVariants: VariantFn<TimelineCheckVariantAxes> = cva(
  'inline-grid shrink-0 place-items-center text-text [&_svg]:size-full',
  {
    variants: {
      size: {
        xs: 'size-icon-caption',
        sm: 'size-icon-small',
        md: 'size-icon-body',
        lg: 'size-icon-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/* ── marker layout (an Avatar or an icon disc) ─────────────────────────────────────────────────────────────────────── */

type TimelineMarkerItemVariantAxes = { rise?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/** A feed entry: the marker column and the content column. size steps the marker column (md = 32px), the column gap and the sentence type.
 *  The bottom padding is --timeline-gap (itemGap), so the spine joins the entries. */
// rise: an entry that appears after the list has painted rises in; the entries of the first paint do not (no shimmer on load).
export const timelineMarkerItemVariants: VariantFn<TimelineMarkerItemVariantAxes> = cva(
  'group relative grid items-start pb-(--timeline-gap)',
  {
    variants: {
      rise: { true: 'animate-rise', false: '' },
      size: {
        xs: 'grid-cols-[calc(var(--spacing)*24)_1fr] gap-8',
        sm: 'grid-cols-[calc(var(--spacing)*28)_1fr] gap-12',
        md: 'grid-cols-[calc(var(--spacing)*32)_1fr] gap-12',
        lg: 'grid-cols-[calc(var(--spacing)*40)_1fr] gap-16',
      },
    },
    defaultVariants: { rise: true, size: 'md' },
  },
);

type TimelineMarkerSpineVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The spine of a feed entry: 1px border centred under the marker, from 2px below it to 2px above the entry end; hidden on the last entry. */
export const timelineMarkerSpineVariants: VariantFn<TimelineMarkerSpineVariantAxes> = cva(
  'absolute bottom-2 w-[1px] bg-border-subtle group-last:hidden',
  {
    variants: {
      size: {
        xs: 'left-[calc(var(--spacing)*11.5)] top-[calc(var(--spacing)*26)]',
        sm: 'left-[calc(var(--spacing)*13.5)] top-[calc(var(--spacing)*30)]',
        md: 'left-[calc(var(--spacing)*15.5)] top-[calc(var(--spacing)*34)]',
        lg: 'left-[calc(var(--spacing)*19.5)] top-[calc(var(--spacing)*42)]',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TimelineMarkerVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineMarkerVariants: VariantFn<TimelineMarkerVariantAxes> = cva(
  'inline-grid place-items-center rounded-full',
  {
    variants: {
      size: {
        xs: 'size-control-sm',
        sm: 'size-control-md',
        md: 'size-control-lg',
        lg: 'size-control-xl',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TimelineIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Icon disc of a system event: surface-muted disc with a secondary glyph. */
export const timelineIconVariants: VariantFn<TimelineIconVariantAxes> = cva(
  'grid place-items-center rounded-full bg-surface-muted text-text-secondary',
  {
    variants: {
      size: {
        xs: 'size-control-sm [&>svg]:size-icon-small',
        sm: 'size-control-md [&>svg]:size-icon-small',
        md: 'size-control-lg [&>svg]:size-icon-body',
        lg: 'size-control-xl [&>svg]:size-icon-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TimelineMarkerBodyVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; hasQuote?: boolean };

/** Content column of a feed entry; the top padding centres the first line on the marker. */
export const timelineMarkerBodyVariants: VariantFn<TimelineMarkerBodyVariantAxes> = cva(
  'grid min-w-0 pb-[1px] font-ui text-pretty text-text-secondary',
  {
    variants: {
      size: {
        xs: 'pt-2 text-small',
        sm: 'pt-4 text-small',
        md: 'pt-6 text-body',
        lg: 'pt-8 text-prose',
      },
      hasQuote: {
        true: 'gap-8',
        false: 'gap-4',
      },
    },
    defaultVariants: { size: 'md', hasQuote: false },
  },
);

export const timelineStrongVariants: StaticVariantFn = cva('font-emphasis text-text');

/** A quoted comment: a hairline card with a 2px border-strong rule inside its start edge, so it reads as quoted words. The rule is an
 *  inset shadow (no layout shift) and flips with the direction. The card is opaque surface (2.0 has no translucent faces). */
export const timelineQuoteVariants: StaticVariantFn = cva([
  'max-w-measure-body rounded-md bg-surface px-16 py-12 font-ui text-body text-pretty text-text',
  'shadow-[inset_2px_0_0_var(--cs-color-border-strong),0_0_0_1px_var(--cs-color-border-subtle)]',
  'rtl:shadow-[inset_-2px_0_0_var(--cs-color-border-strong),0_0_0_1px_var(--cs-color-border-subtle)]',
]);

/** The time of a feed entry: on its own line under the sentence or the quote. */
export const timelineMarkerTimeVariants: StaticVariantFn = cva(
  'block font-ui text-caption tabular-nums text-text-tertiary',
);

/* ── node layout (default) ─────────────────────────────────────────────────────────────────────────────────────────── */

type TimelineItemVariantAxes = { rise?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/** One entry: grid node / 1fr / auto (node 18px at md). Carries the title text scale so h-lh wrappers centre node and time on line 1. */
export const timelineItemVariants: VariantFn<TimelineItemVariantAxes> = cva(
  'group relative grid items-start',
  {
    variants: {
      rise: { true: 'animate-rise', false: '' },
      size: {
        xs: 'grid-cols-[calc(var(--spacing)*14)_1fr_auto] gap-8 text-caption',
        sm: 'grid-cols-[calc(var(--spacing)*16)_1fr_auto] gap-8 text-small',
        md: 'grid-cols-[var(--cs-size-check)_1fr_auto] gap-12 text-body',
        lg: 'grid-cols-[calc(var(--spacing)*20)_1fr_auto] gap-12 text-prose',
      },
    },
    defaultVariants: { rise: true, size: 'md' },
  },
);

type TimelineSpineVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The spine: 1px line from below the line-1-centred node to the row bottom, centred under the node; hidden on the last entry. */
export const timelineSpineVariants: VariantFn<TimelineSpineVariantAxes> = cva(
  'absolute bottom-0 left-[calc(var(--spacing)*8.5)] top-[calc(var(--spacing)*19)] w-[1px] bg-border-subtle group-last:hidden',
  {
    variants: {
      size: {
        xs: 'top-[calc(var(--spacing)*15)] left-[calc(var(--spacing)*6.5)]',
        sm: 'top-[calc(var(--spacing)*17)] left-[calc(var(--spacing)*7.5)]',
        md: '',
        lg: 'top-[calc(var(--spacing)*22)] left-[calc(var(--spacing)*9.5)]',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TimelineNodeVariantAxes = {
  selected?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** The node: an 18px cell that holds the dot. A resting node draws nothing itself (the dot is the mark); the selected node draws a crisp 1.5px ink ring around its dot. */
export const timelineNodeVariants: VariantFn<TimelineNodeVariantAxes> = cva(
  'grid size-check place-items-center rounded-full transition-[background-color,box-shadow] duration-quick ease-standard',
  {
    variants: {
      selected: { true: 'shadow-[inset_0_0_0_1.5px_var(--cs-color-text)]', false: '' },
      size: { xs: 'size-14', sm: 'size-16', md: '', lg: 'size-20' },
    },
    defaultVariants: { selected: false, size: 'md' },
  },
);

/** The status mark wrapper for DotOrb. */
export const timelineDotVariants: StaticVariantFn = cva('inline-grid place-items-center');

/** The node body: the item gap (--timeline-gap) is its bottom padding, so the spine runs through it. */
export const timelineBodyVariants: StaticVariantFn = cva(
  'grid min-w-0 gap-title-desc pb-(--timeline-gap)',
);

type TimelineTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineTitleVariants: VariantFn<TimelineTitleVariantAxes> = cva(
  'block font-ui font-medium text-balance text-text',
  {
    variants: { size: { xs: 'text-caption', sm: 'text-small', md: 'text-body', lg: 'text-prose' } },
    defaultVariants: { size: 'md' },
  },
);

type TimelineDetailVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineDetailVariants: VariantFn<TimelineDetailVariantAxes> = cva(
  'block font-ui text-pretty text-text-tertiary',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-caption',
        md: 'text-small',
        lg: 'text-small font-normal',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type TimelineTimeVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const timelineTimeVariants: VariantFn<TimelineTimeVariantAxes> = cva(
  'font-ui tabular-nums text-text-tertiary',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-caption',
        md: 'text-small',
        lg: 'text-small font-normal',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/* ── root (last, so its defaults are the spec defaults) ────────────────────────────────────────────────────────────── */

/** The list: no gap in the node and marker layouts (entries carry their own bottom padding); the row layout adds its 2px gap. */
export const timelineListVariants: StaticVariantFn = cva('m-0 grid list-none gap-0 p-0');

type TimelineVariantAxes = { radius?: Radius };

/** The root: the list. radius shapes the frame (unset: no frame, the spine is the structure);
 *  size is read by every entry through context. */
export const timelineVariants: VariantFn<TimelineVariantAxes> = cva('grid', {
  variants: {
    radius: radiusClass,
  },
  defaultVariants: { radius: 'none' },
});

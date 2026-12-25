import { cva } from 'class-variance-authority';
import {
  gapClass,
  radiusClass,
  sizeNoneClass,
  type Radius,
  type Gap,
  type Size,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { clippedFocusClass } from '../../lib/region-focus.ts';
import { alignedRowsClass } from '../../lib/surface-scope.ts';

// Settings list. A section is a header over a surface; the surface holds rows (label on the left, control on the right)
// and notes. Axes on the list:
//   variant  surface (default, borderless matte bg-surface card with quiet border-subtle dividers) | ghost (bare rows) |
//            bare (the header only: the children render untouched, with no face, inset, divider or clip).
//   radius   a block radius (no full corner); md by default, the List corner.
//   gap      auto (default) keeps the rows flush with a 1px border-subtle divider between them; a token adds space and
//            then drops the dividers.
//   size     xs, sm, md, lg, read by the rows from context; a row may set its own.
// Classes are literal names so Tailwind sees them.

export type SettingsListVariant = 'surface' | 'ghost' | 'bare';

/** Size steps of the list and its rows. */
export type SettingsSize = 'xs' | 'sm' | 'md' | 'lg';

/** Status values of a note. A note has no emphasis axis; neutral reads as the info mark in ink. */
export type SettingsNoteStatus = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

/** The fill-hover overlay as a background image (card.variants.ts OVERLAY_HOVER): the surface colour stays under it. */
const OVERLAY_HOVER =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';
const OVERLAY_FOCUS =
  'focus-within:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';

/** Root of a section: the header and the surface, separated by 16. The page sets the space between sections (gap), not a margin. */
export const settingsListSectionVariants: StaticVariantFn = cva(
  'grid min-w-0 gap-heading-content font-ui text-text',
);

type SettingsListHeaderVariantAxes = { layout?: 'beside' | 'stacked' };

/**
 * Header: title, description and the end action, in this order in the DOM. beside: the action is on the row of the title and
 * the description runs under both. stacked: the action does not fit beside the title, so it follows the description, as in
 * SectionHeader.
 */
export const settingsListHeaderVariants: VariantFn<SettingsListHeaderVariantAxes> = cva(
  'grid min-w-0 gap-x-header-items gap-y-title-desc empty:hidden',
  {
    variants: {
      layout: {
        // The action column has no least width, so the header never holds its parent open and always gets to stack.
        beside: 'grid-cols-[1fr_minmax(0,max-content)]',
        stacked: 'grid-cols-[minmax(0,1fr)]',
      },
    },
    defaultVariants: { layout: 'beside' },
  },
);

/** Title row: at least 28 high. Beside an action the title keeps a least width. */
export const settingsListTitleRowVariants: VariantFn<SettingsListHeaderVariantAxes> = cva(
  'flex min-h-28 items-center',
  {
    variants: { layout: { beside: 'min-w-section-text-min', stacked: 'min-w-0' } },
    defaultVariants: { layout: 'beside' },
  },
);

export const settingsListTitleVariants: StaticVariantFn = cva(
  'm-0 min-w-0 flex-1 font-ui text-title-sm font-medium text-balance text-text',
);

/** The end action. Stacked, it is one header gap under the text above it, on the start line. */
export const settingsListEndVariants: VariantFn<SettingsListHeaderVariantAxes> = cva(
  'flex w-max items-center',
  {
    variants: {
      layout: {
        beside: 'col-start-2 row-start-1 self-center',
        stacked: [
          'mt-[calc(var(--spacing-header-items)-var(--spacing-title-desc))]',
          // The label of a ghost button starts on the line of the title, not its invisible box (AL1).
          '[&>[data-slot=button][data-variant=ghost]:is([data-size=sm],[data-size=md])]:-ms-16',
        ],
      },
    },
    defaultVariants: { layout: 'beside' },
  },
);

export const settingsListDescriptionVariants: StaticVariantFn = cva(
  'col-span-full m-0 min-w-0 max-w-measure-body font-ui text-body text-pretty text-text-tertiary',
);

type SettingsListSurfaceVariantAxes = {
  variant?: SettingsListVariant;
  radius?: Radius;
  gap?: Gap;
  size?: Size;
  aligned?: boolean;
};

/**
 * The surface (rows container). surface (default) is a borderless matte bg-surface card; ghost is transparent.
 * The radius clips the rows and the hover band; the gap sets the dividers or the space between the rows. Children that are not rows
 * (a list, an empty state, a note) take the row inset of the size, so they line up with the row text.
 */
export const settingsListSurfaceVariants: VariantFn<SettingsListSurfaceVariantAxes> = cva(
  'grid min-w-0 w-full font-ui text-text',
  {
    variants: {
      variant: {
        surface: ['overflow-hidden bg-surface contrast-edge', clippedFocusClass],
        ghost: ['overflow-hidden bg-transparent', clippedFocusClass],
        bare: 'bg-transparent',
      },
      radius: radiusClass,
      gap: gapClass,
      size: sizeNoneClass,
      // aligned: bare rows inside another surface (useAlignedRows); children that are not rows take the same 8.
      aligned: {
        true: [alignedRowsClass, '[&>:not([data-slot=settings-list-row])]:px-8'],
        false: '',
      },
    },
    compoundVariants: [
      // gap: auto keeps the rows flush and divides them with the hairline; a token replaces the dividers with space
      {
        gap: 'auto',
        variant: ['surface', 'ghost'],
        className: '[&>*+*]:border-t [&>*+*]:border-border-subtle',
      },
      // children that are not rows take the row inline inset (xs 12, 8; sm 16, 12; md 24, 16; lg 24, 16)
      {
        size: 'xs',
        variant: ['surface', 'ghost'],
        className:
          '[&>:not([data-slot=settings-list-row])]:px-step-12 [&>:not([data-slot=settings-list-row])]:py-step-8',
      },
      {
        size: 'sm',
        variant: ['surface', 'ghost'],
        className:
          '[&>:not([data-slot=settings-list-row])]:px-card-sm [&>:not([data-slot=settings-list-row])]:py-step-12',
      },
      {
        size: 'md',
        variant: ['surface', 'ghost'],
        className:
          '[&>:not([data-slot=settings-list-row])]:px-card [&>:not([data-slot=settings-list-row])]:py-step-16',
      },
      {
        size: 'lg',
        variant: ['surface', 'ghost'],
        className:
          '[&>:not([data-slot=settings-list-row])]:px-card [&>:not([data-slot=settings-list-row])]:py-step-16',
      },
      // The divider of an aligned row runs over the text only; the fill reaches past it.
      {
        gap: 'auto',
        aligned: true,
        className:
          '[&>*+[data-slot=settings-list-row]]:relative [&>*+[data-slot=settings-list-row]]:border-transparent [&>*+[data-slot=settings-list-row]]:before:absolute [&>*+[data-slot=settings-list-row]]:before:inset-x-8 [&>*+[data-slot=settings-list-row]]:before:-top-px [&>*+[data-slot=settings-list-row]]:before:h-px [&>*+[data-slot=settings-list-row]]:before:bg-border-subtle',
      },
    ],
    defaultVariants: {
      variant: emphasisDefault.SettingsList,
      radius: 'md',
      gap: 'auto',
      size: 'md',
      aligned: false,
    },
  },
);

type SettingsRowVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  layout?: 'inline' | 'stacked';
  interactive?: boolean;
  aligned?: boolean;
};

/**
 * One row. Relaxed Polar row heights (32, 40, 48, 56); inline inset 12, 16, 24, 24 and vertical inset
 * 8, 12, 16, 16 (or 12, 16, 16, 24 when stacked). Inline rows keep gap-8 for optional notes; stacked rows
 * step the gap by size (8, 12, 16, 16) to preserve proximity-containment hierarchy over the 4px label/description gap.
 * The vertical steps are density steps: they narrow with the sides in compact density.
 * The hover and focus-within overlay is off on a disabled row (interactive false).
 */
export const settingsRowVariants: VariantFn<SettingsRowVariantAxes> = cva(
  'group/settings-list-row grid min-w-0 font-ui text-text transition-colors duration-quick ease-standard',
  {
    variants: {
      size: {
        xs: 'min-h-control-lg px-step-12',
        sm: 'min-h-40 px-card-sm',
        md: 'min-h-48 px-card',
        lg: 'min-h-56 px-card',
      },
      layout: { inline: 'gap-step-8', stacked: '' },
      interactive: { true: `${OVERLAY_HOVER} ${OVERLAY_FOCUS}`, false: '' },
      // aligned: the label starts on the line of the surface around the list.
      aligned: { true: 'px-8', false: '' },
    },
    compoundVariants: [
      { layout: 'inline', size: 'xs', className: 'py-step-8' },
      { layout: 'inline', size: 'sm', className: 'py-step-12' },
      { layout: 'inline', size: 'md', className: 'py-step-16' },
      { layout: 'inline', size: 'lg', className: 'py-step-16' },
      { layout: 'stacked', size: 'xs', className: 'gap-step-8 py-step-12' },
      { layout: 'stacked', size: 'sm', className: 'gap-step-12 py-step-16' },
      { layout: 'stacked', size: 'md', className: 'gap-step-16 py-step-16' },
      { layout: 'stacked', size: 'lg', className: 'gap-step-16 py-step-24' },
    ],
    defaultVariants: { size: 'md', layout: 'inline', interactive: true, aligned: false },
  },
);

type SettingsRowMainVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The top line: label block and control. Its minimum height is the row's inner height (row minimum minus the vertical inset),
 * so a 28 to 32 high control centres on the one-line label. The gap is 12, 16, 24, 24.
 */
export const settingsRowMainVariants: VariantFn<SettingsRowMainVariantAxes> = cva(
  'flex min-w-0 items-center',
  {
    variants: {
      size: {
        xs: 'min-h-24 gap-12',
        sm: 'min-h-24 gap-16',
        md: 'min-h-28 gap-24',
        lg: 'min-h-32 gap-24',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The label block: the label line and, under it, the description. */
export const settingsRowLabelVariants: StaticVariantFn = cva(
  'flex min-w-0 flex-1 flex-col justify-center gap-title-desc',
);

/** The label line: label and info, then badges, with an 8px gap between items. */
export const settingsRowLineVariants: StaticVariantFn = cva(
  'flex min-w-0 flex-wrap items-center gap-x-chips',
);

/** The label and its info mark, as one pair (4px apart). */
export const settingsRowLabelGroupVariants: StaticVariantFn = cva(
  'inline-flex min-w-0 items-center gap-icon-text-sm',
);

type SettingsRowLabelTextVariantAxes = { disabled?: boolean };

export const settingsRowLabelTextVariants: VariantFn<SettingsRowLabelTextVariantAxes> = cva(
  'min-w-0 font-medium text-body text-balance',
  {
    variants: {
      disabled: { true: 'text-text-disabled', false: 'text-text' },
    },
    defaultVariants: { disabled: false },
  },
);

export const settingsRowInfoVariants: StaticVariantFn = cva('inline-flex items-center');

export const settingsRowBadgesVariants: StaticVariantFn = cva(
  'inline-flex min-w-0 flex-wrap items-center gap-chips',
);

type SettingsRowDescriptionVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; disabled?: boolean };

export const settingsRowDescriptionVariants: VariantFn<SettingsRowDescriptionVariantAxes> = cva(
  'min-w-0 max-w-measure-body text-pretty',
  {
    variants: {
      size: { xs: 'text-small', sm: 'text-body', md: 'text-body', lg: 'text-body' },
      disabled: { true: 'text-text-disabled', false: 'text-text-tertiary' },
    },
    defaultVariants: { size: 'md', disabled: false },
  },
);

/** The end group of the top line: lead, then control (inline). */
export const settingsRowEndVariants: StaticVariantFn = cva(
  'flex flex-none items-center gap-buttons',
);

type SettingsRowLeadVariantAxes = { reveal?: 'always' | 'hover' };

/** The lead slot. reveal hover: hidden until the row is hovered or has focus inside; it stays in the tab order and is always shown where hover does not exist. */
export const settingsRowLeadVariants: VariantFn<SettingsRowLeadVariantAxes> = cva(
  'flex flex-none items-center',
  {
    variants: {
      reveal: {
        always: '',
        hover:
          'opacity-0 transition-opacity duration-quick ease-standard group-focus-within/settings-list-row:opacity-100 group-hover/settings-list-row:opacity-100 [@media(hover:none)]:opacity-100',
      },
    },
    defaultVariants: { reveal: 'always' },
  },
);

type SettingsRowControlVariantAxes = { layout?: 'inline' | 'stacked' };

/** The control: fixed height and centred on the label (inline); full width under the label (stacked). */
export const settingsRowControlVariants: VariantFn<SettingsRowControlVariantAxes> = cva('min-w-0', {
  variants: {
    layout: { inline: 'flex flex-none items-center', stacked: 'min-w-0' },
  },
  defaultVariants: { layout: 'inline' },
});

/** The notes under a row: 4px apart. */
export const settingsRowNotesVariants: StaticVariantFn = cva('grid min-w-0 gap-4 empty:hidden');

/** A note: the icon and text line, then the actions. */
export const settingsNoteVariants: StaticVariantFn = cva('grid min-w-0 gap-8 font-ui');

/**
 * The icon and the text share a line: items-start, the icon box is one line high (h-lh) so the glyph centres on the first
 * line. The text is secondary; only the icon takes the status colour.
 */
export const settingsNoteTextVariants: StaticVariantFn = cva(
  'flex min-w-0 items-start gap-icon-text text-body text-pretty',
);

type SettingsNoteIconVariantAxes = {
  status?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
};

export const settingsNoteIconVariants: VariantFn<SettingsNoteIconVariantAxes> = cva(
  'inline-flex h-lh w-icon-body flex-none items-center justify-center [&_svg]:size-icon-body',
  {
    variants: {
      status: {
        neutral: 'text-text-tertiary',
        success: 'text-success-text',
        warning: 'text-warning-text',
        danger: 'text-danger-text',
        info: 'text-info-text',
      },
    },
    defaultVariants: { status: 'warning' },
  },
);

/** The actions line: indented to the text start (the icon box and the gap, which follow the text scale and the density). */
export const settingsNoteActionVariants: StaticVariantFn = cva(
  'flex flex-wrap items-center gap-buttons ps-icon-text',
);

/** The icon column under the icon of a note. The actions line adds the gap. */
export const settingsNoteUnderVariants: StaticVariantFn = cva('min-w-0 ps-icon-body');

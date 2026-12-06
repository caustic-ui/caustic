import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type GridTracksVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Disabled is a colour, not opacity: the fields and buttons draw their own disabled colours; the quiet labels take disabled text.
export const gridTracksVariants: VariantFn<GridTracksVariantAxes> = cva(
  'group/grid-tracks grid font-ui',
  {
    variants: { size: { xs: 'gap-8', sm: 'gap-8', md: 'gap-12', lg: 'gap-12' } },
    defaultVariants: { size: 'md' },
  },
);

type GridTracksListVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The rows' stack: the gap between rows steps with the size (2 / 4 / 4 / 6). */
export const gridTracksList: VariantFn<GridTracksListVariantAxes> = cva('grid', {
  variants: { size: { xs: 'gap-2', sm: 'gap-4', md: 'gap-4', lg: 'gap-6' } },
  defaultVariants: { size: 'md' },
});

export const gridTracksHeading: StaticVariantFn = cva(
  'text-caption font-medium text-text-tertiary group-aria-disabled/grid-tracks:text-text-disabled',
);

type GridTracksRowVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** One track row: as tall as the field and the unit switch beside it (xs 24, sm 28, md 32, lg 40); the gap between its parts steps 4 / 4 / 6 / 8. */
export const gridTracksRow: VariantFn<GridTracksRowVariantAxes> = cva(
  'animate-rise flex items-center',
  {
    variants: {
      size: {
        xs: 'h-control-sm gap-4',
        sm: 'h-control-md gap-4',
        md: 'h-control-lg gap-6',
        lg: 'h-control-xl gap-6',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type GridTracksIndexVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Left-aligned in its 16px column (owner 2026-10-27: keep the numbers flush left, not centred), inherits the font (no mono), tabular so 1 and 10 share a start.
export const gridTracksIndex: VariantFn<GridTracksIndexVariantAxes> = cva(
  'shrink-0 text-left tabular-nums text-text-tertiary group-aria-disabled/grid-tracks:text-text-disabled',
  {
    variants: {
      size: {
        xs: 'w-12 text-caption',
        sm: 'w-14 text-caption',
        md: 'w-16 text-caption',
        lg: 'w-14 text-small',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type GridTracksFieldBoxVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The size field (a NumberField): the same height as the row, so it is a compact inspector field (24 / 28 / 32 / 40), with the
 * inset (6 / 8 / 10 / 12) and the type (caption / small / body / prose) of its size. The overrides sit on the field box and its input.
 */
export const gridTracksFieldBox: VariantFn<GridTracksFieldBoxVariantAxes> = cva('', {
  variants: {
    size: {
      xs: 'h-control-sm px-6 rounded-sm',
      sm: 'h-control-md px-8 rounded-sm',
      md: 'h-control-lg px-10 rounded-sm',
      lg: 'h-control-xl px-10 rounded-md',
    },
  },
  defaultVariants: { size: 'md' },
});
type GridTracksFieldInputVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Tabular figures, so track sizes line up from row to row (1 and 10 share a width).
export const gridTracksFieldInput: VariantFn<GridTracksFieldInputVariantAxes> = cva(
  'tabular-nums',
  {
    variants: { size: { xs: 'text-caption', sm: 'text-small', md: 'text-body', lg: 'text-prose' } },
    defaultVariants: { size: 'md' },
  },
);

type GridTracksUnitVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// A 32px track (md) so the switch lines up with the NumberField beside it; item radius = track radius - 2px inset (P5).
// The three units share one column width (owner 2026-10-27): equal grid columns, at least the item minimum below, so
// fr, px and Auto are the same size and every row's switch lines up.
export const gridTracksUnit: VariantFn<GridTracksUnitVariantAxes> = cva(
  'inline-grid shrink-0 grid-flow-col auto-cols-fr gap-px bg-fill-pressed p-2',
  {
    variants: {
      size: {
        xs: 'h-control-sm rounded-sm',
        sm: 'h-control-md rounded-sm',
        md: 'h-control-lg rounded-sm',
        lg: 'h-control-xl rounded-md',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type GridTracksUnitItemVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// The chosen unit is the raised segment thumb (control.raised + control.edge), never the selected inversion.
export const gridTracksUnitItem: VariantFn<GridTracksUnitItemVariantAxes> = cva(
  [
    'cursor-pointer whitespace-nowrap bg-transparent px-8 font-ui font-medium text-text-tertiary outline-none',
    'transition-control hover:text-text focus-visible:shadow-focus',
    'aria-checked:bg-surface-raised aria-checked:text-text aria-checked:shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
    'aria-checked:focus-visible:shadow-[inset_0_0_0_1px_var(--cs-color-border),var(--cs-focus)]',
    'disabled:pointer-events-none disabled:text-text-disabled disabled:aria-checked:text-text-disabled',
  ],
  {
    variants: {
      size: {
        xs: 'h-control-xs min-w-28 rounded-xs px-6 text-caption font-medium',
        sm: 'h-control-sm min-w-32 rounded-sm text-caption',
        md: 'h-control-md min-w-40 rounded-sm text-small',
        lg: 'h-control-lg min-w-32 rounded-sm px-6 text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The footer slot: layout space only. The caller places its own Button (for example "Add column") here. */
export const gridTracksFooter: StaticVariantFn = cva('flex min-w-0 items-center');

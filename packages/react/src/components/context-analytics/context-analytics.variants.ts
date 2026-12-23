import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// Foundation 2.0 (D8). The round columns take variant (soft = the track
// (default), outline = a hairline, ghost = no column) and radius (BlockRadius, sm by default). The share figure is text.
// The series colours are category tokens: data. The selected round is ringed in ink (surface-inverse).
export const contextAnalyticsVariants: StaticVariantFn = cva('m-0 grid gap-16 font-ui');

type ContextAnalyticsRoundsVariantAxes = { roundsSize?: 'xs' | 'sm' | 'md' | 'lg' };

/** 12 columns, 4px gap, aligned to the bottom; 80px high at md (48, 64, 80, 80). */
export const contextAnalyticsRounds: VariantFn<ContextAnalyticsRoundsVariantAxes> = cva(
  'grid grid-cols-12 items-end gap-4',
  {
    variants: { roundsSize: { xs: 'h-48', sm: 'h-64', md: 'h-rounds-h', lg: 'h-rounds-h' } },
    defaultVariants: { roundsSize: 'md' },
  },
);

/** The selectable cell of one round: the hit target, bottom-aligned. Focus is drawn on the column inside it. */
export const contextAnalyticsRoundButton: StaticVariantFn = cva(
  'group/round flex h-full w-full cursor-pointer flex-col justify-end border-0 bg-transparent p-0 outline-none focus-visible:shadow-none',
);

type ContextAnalyticsRoundVariantAxes = {
  column?: 'soft' | 'outline' | 'ghost';
  radius?: Radius;
  selected?: boolean;
};

/** One round column. Its height (a percentage of the window) arrives as --ca-h. Selected: a 2px ring in ink (surface-inverse)
 * outside a 1px gap in the surface colour, so the ring reads as one crisp dark edge. The column's fill is data, so it cannot
 * invert and the ring carries the one selection colour. Focused, the band takes its place, twice as wide on the selected round. */
export const contextAnalyticsRound: VariantFn<ContextAnalyticsRoundVariantAxes> = cva(
  'relative block h-[var(--ca-h)] w-full transition-[height,box-shadow] duration-base ease-standard group-focus-visible/round:focus-ring',
  {
    variants: {
      column: {
        soft: 'bg-fill-pressed',
        outline: 'bg-transparent shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      selected: {
        true: 'shadow-[0_0_0_1px_var(--cs-color-surface),0_0_0_calc(var(--spacing)*3)_var(--cs-color-surface-inverse)] group-focus-visible/round:shadow-none group-focus-visible/round:outline-4',
        false: '',
      },
    },
    defaultVariants: { column: 'soft', radius: 'sm', selected: false },
  },
);

/** Output share, filled from the bottom of the column. Its height (a percentage of the column) arrives as --ca-out. */
export const contextAnalyticsRoundOut: StaticVariantFn = cva(
  'absolute inset-x-0 bottom-0 block h-[var(--ca-out)] rounded-[inherit] bg-category-blue transition-[height] duration-base ease-standard',
);

export const contextAnalyticsSummary: StaticVariantFn = cva(
  'flex items-center justify-between gap-8 text-small',
);

export const contextAnalyticsSummaryRound: StaticVariantFn = cva(
  'text-balance tabular-nums text-text-tertiary',
);

export const contextAnalyticsSummaryShare: StaticVariantFn = cva(
  'font-medium tabular-nums text-text',
);

type ContextAnalyticsCompositionVariantAxes = { barSize?: 'xs' | 'sm' | 'md' | 'lg' };

/** Stacked bar: 2px gap, fully rounded, clipped; 10px at md (6, 8, 10, 12). */
export const contextAnalyticsComposition: VariantFn<ContextAnalyticsCompositionVariantAxes> = cva(
  'flex gap-2 overflow-hidden rounded-full',
  {
    variants: { barSize: { xs: 'h-6', sm: 'h-8', md: 'h-10', lg: 'h-12' } },
    defaultVariants: { barSize: 'md' },
  },
);

type ContextAnalyticsSegmentVariantAxes = {
  series?: 'scene' | 'tokens' | 'transcript' | 'tools' | 'free';
};

/** One part of the context; its width (percent of the window) arrives as --ca-w. Free takes the rest. */
export const contextAnalyticsSegment: VariantFn<ContextAnalyticsSegmentVariantAxes> = cva(
  'block h-full transition-[width] duration-base ease-standard',
  {
    variants: {
      series: {
        scene: 'w-[var(--ca-w)] bg-category-blue',
        tokens: 'w-[var(--ca-w)] bg-category-teal',
        transcript: 'w-[var(--ca-w)] bg-category-green',
        tools: 'w-[var(--ca-w)] bg-category-yellow',
        free: 'flex-1 bg-fill-pressed',
      },
    },
    defaultVariants: { series: 'scene' },
  },
);

export const contextAnalyticsLegend: StaticVariantFn = cva(
  'm-0 flex list-none flex-wrap gap-16 p-0 text-caption tabular-nums text-text-secondary',
);

export const contextAnalyticsLegendItem: StaticVariantFn = cva('inline-flex items-center gap-8');

type ContextAnalyticsLegendSwatchVariantAxes = {
  series?: 'scene' | 'tokens' | 'transcript' | 'tools' | 'free';
};

export const contextAnalyticsLegendSwatch: VariantFn<ContextAnalyticsLegendSwatchVariantAxes> = cva(
  'block size-8 rounded-xs',
  {
    variants: {
      series: {
        scene: 'bg-category-blue',
        tokens: 'bg-category-teal',
        transcript: 'bg-category-green',
        tools: 'bg-category-yellow',
        free: 'bg-fill-pressed',
      },
    },
    defaultVariants: { series: 'scene' },
  },
);

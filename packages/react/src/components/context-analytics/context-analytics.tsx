'use client';
import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { type BlockRadius, type Size, type Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  contextAnalyticsComposition,
  contextAnalyticsLegend,
  contextAnalyticsLegendItem,
  contextAnalyticsLegendSwatch,
  contextAnalyticsRound,
  contextAnalyticsRoundButton,
  contextAnalyticsRoundOut,
  contextAnalyticsRounds,
  contextAnalyticsSegment,
  contextAnalyticsSummary,
  contextAnalyticsSummaryRound,
  contextAnalyticsSummaryShare,
  contextAnalyticsVariants,
} from './context-analytics.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** The series of a composition part (its chart colour). */
export type ContextAnalyticsSeries = 'scene' | 'tokens' | 'transcript' | 'tools' | 'free';

/** The chart sizes: the figure has no xl step. */
type ChartSize = Exclude<Size, 'xl'>;

export interface ContextAnalyticsRoundData {
  /** Share of the window used by the round (0-100). */
  total: number;
  /** Output part of it (0-100 of the window); drawn as a share of the column. */
  out: number;
}

export interface ContextAnalyticsSegmentData {
  label: string;
  /** Percent of the window. */
  value: number;
  /** Series colour; scene when series is not given. */
  series?: ContextAnalyticsSeries;
}

/** Column look and corners from the figure's common props. */
const RoundCtx = createContext<{
  variant?: Exclude<Variant, 'solid'> | undefined;
  radius?: BlockRadius | undefined;
}>({});

const COLUMNS = 12;

/**
 * Keys of the round columns. The columns are fixed slots: slot n always holds round n and never reorders, and a focused
 * column must keep its DOM node while the round data changes, so the key is the round number rather than the data.
 */
const COLUMN_KEYS: readonly string[] = Array.from(
  { length: COLUMNS },
  (_, slot) => `round-${slot + 1}`,
);

/** The default aria-label of one round: its 1-based number and its share of the window. */
const defaultRoundLabel = (round: number, percent: number): string =>
  `Round ${round}, ${percent}% of window`;

export interface ContextAnalyticsRoundProps extends Omit<
  ComponentProps<'i'>,
  'children' | 'style'
> {
  /** Share of the window used by the round (0-100); at least 4% is drawn. */
  total: number;
  /** Output part of the round (0-100 of the window). */
  out: number;
  /** Ring in ink (surface-inverse). */
  selected?: boolean;
}

/** The column of one round. Sized by custom properties so heights are runtime data, not classes. */
export function ContextAnalyticsRound({
  total,
  out,
  selected = false,
  className,
  ...props
}: ContextAnalyticsRoundProps): JSX.Element {
  const { variant, radius } = useContext(RoundCtx);
  return (
    <i
      data-slot="context-analytics-round"
      data-selected={selected ? '' : undefined}
      className={cn(contextAnalyticsRound({ column: variant, radius, selected }), className)}
      {...props}
      style={cssVars({
        '--ca-h': `${Math.max(4, total)}%`,
        '--ca-out': `${total ? (out / total) * 100 : 0}%`,
      })}
    >
      <b data-slot="context-analytics-round-out" className={contextAnalyticsRoundOut()} />
    </i>
  );
}

export interface ContextAnalyticsSegmentProps extends Omit<
  ComponentProps<'i'>,
  'children' | 'style'
> {
  /** Series color. */
  series?: ContextAnalyticsSeries;
  /** Percent of the window; Free takes the rest. */
  value?: number;
}

export function ContextAnalyticsSegment({
  series = 'scene',
  value = 0,
  className,
  ...props
}: ContextAnalyticsSegmentProps): JSX.Element {
  return (
    <i
      data-slot="context-analytics-segment"
      data-series={series}
      className={cn(contextAnalyticsSegment({ series }), className)}
      {...props}
      style={cssVars({ '--ca-w': `${value}%` })}
    />
  );
}

/**
 * variant is the round columns (default soft, the neutral track). size steps the rounds height and the composition bar
 * thickness (default md: 80 and 10). radius is the column corners (BlockRadius, default sm). The series colours are data.
 * The share figure on the summary row is text.
 */
export interface ContextAnalyticsProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** Accessible name of the figure. */
  'aria-label': string;
  /** Per round. Fixed 12 columns; missing rounds render as the 4% stub. */
  rounds: ContextAnalyticsRoundData[];
  /** Selected round index (controlled). */
  selectedRound?: number;
  /** Uncontrolled initial selection. */
  defaultSelectedRound?: number;
  onSelectedRoundChange?: (index: number) => void;
  /** Composition in percent of the window. A trailing Free segment is added. */
  segments: ContextAnalyticsSegmentData[];
  /** Series color of the first segment and legend item (fixture convention). */
  series?: ContextAnalyticsSeries;
  /** aria-label of the rounds group. */
  roundsLabel?: string;
  /** aria-label of one selectable round from its 1-based number and its share of the window. */
  roundLabel?: (round: number, percent: number) => string;
  /** Label of the trailing Free segment. */
  freeLabel?: string;
  /** Left summary text. */
  summary?: ReactNode;
  /** Right summary text. */
  share?: ReactNode;
  /** The round columns: subtle (track with an edge), soft (track, default), outline (hairline), ghost (no column). */
  variant?: Exclude<Variant, 'solid'>;
  /** Corner radius of the round columns (default sm). */
  radius?: BlockRadius;
  /** Row size: rounds height and bar thickness. */
  size?: ChartSize;
}

/** How much of the model context window a session uses: rounds, a summary row, the composition bar and its legend. */
export function ContextAnalytics({
  rounds,
  selectedRound,
  defaultSelectedRound,
  onSelectedRoundChange,
  segments,
  series,
  summary,
  share,
  roundsLabel = 'Rounds',
  roundLabel = defaultRoundLabel,
  freeLabel = 'Free',
  variant,
  radius,
  size,
  className,
  'aria-label': ariaLabel,
  ...props
}: ContextAnalyticsProps): JSX.Element {
  const [selected, setSelected] = useControllableState<number | undefined>({
    value: selectedRound,
    defaultValue: defaultSelectedRound,
    onChange: (v) => {
      if (v !== undefined) onSelectedRoundChange?.(v);
    },
  });
  const columns = COLUMN_KEYS.map((key, i) => ({ key, round: rounds[i] ?? { total: 0, out: 0 } }));
  const withData = columns.map(({ round }, i) => (round.total > 0 ? i : -1)).filter((i) => i >= 0);
  const tabbable = selected !== undefined && withData.includes(selected) ? selected : withData[0];

  const parts = segments.map((s, i) => ({
    label: s.label,
    value: s.value,
    series: (i === 0 && series) || s.series || 'scene',
  }));
  const used = parts.reduce((n, s) => n + s.value, 0);
  const all = [
    ...parts,
    { label: freeLabel, value: Math.max(0, 100 - used), series: 'free' as const },
  ];

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = selected === undefined ? -1 : withData.indexOf(selected);
    let next: number | undefined;
    if (e.key === 'ArrowLeft') next = withData[Math.max(0, at <= 0 ? 0 : at - 1)];
    else if (e.key === 'ArrowRight') next = withData[Math.min(withData.length - 1, at + 1)];
    else if (e.key === 'Home') next = withData[0];
    else if (e.key === 'End') next = withData[withData.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus();
  };

  const roundCtx = useMemo(() => ({ variant, radius }), [variant, radius]);
  return (
    <RoundCtx.Provider value={roundCtx}>
      <figure
        data-slot="context-analytics"
        aria-label={ariaLabel}
        className={cn(contextAnalyticsVariants(), className)}
        {...props}
      >
        <div
          data-slot="context-analytics-rounds"
          role="group"
          aria-label={roundsLabel}
          onKeyDown={move}
          className={contextAnalyticsRounds({ roundsSize: size })}
        >
          {columns.map(({ key, round: r }, i) =>
            r.total > 0 ? (
              <button
                key={key}
                type="button"
                data-index={i}
                aria-pressed={selected === i}
                aria-label={roundLabel(i + 1, r.total)}
                tabIndex={tabbable === i ? 0 : -1}
                onClick={() => setSelected(i)}
                className={contextAnalyticsRoundButton()}
              >
                <ContextAnalyticsRound total={r.total} out={r.out} selected={selected === i} />
              </button>
            ) : (
              <ContextAnalyticsRound key={key} aria-hidden="true" total={0} out={0} />
            ),
          )}
        </div>
        <div data-slot="context-analytics-summary" className={contextAnalyticsSummary()}>
          <span
            data-slot="context-analytics-summary-round"
            className={contextAnalyticsSummaryRound()}
          >
            {summary}
          </span>
          <span
            data-slot="context-analytics-summary-share"
            className={contextAnalyticsSummaryShare()}
          >
            {share}
          </span>
        </div>
        <div
          data-slot="context-analytics-composition"
          role="img"
          aria-label={all.map((s) => `${s.label} ${s.value}%`).join(', ')}
          className={contextAnalyticsComposition({ barSize: size })}
        >
          {all.map((s) => (
            <ContextAnalyticsSegment key={s.label} series={s.series} value={s.value} />
          ))}
        </div>
        <ul data-slot="context-analytics-legend" className={contextAnalyticsLegend()}>
          {all.map((s) => (
            <li
              key={s.label}
              data-slot="context-analytics-legend-item"
              className={contextAnalyticsLegendItem()}
            >
              <i
                data-slot="context-analytics-legend-swatch"
                aria-hidden="true"
                className={contextAnalyticsLegendSwatch({ series: s.series })}
              />
              {s.label}
            </li>
          ))}
        </ul>
      </figure>
    </RoundCtx.Provider>
  );
}

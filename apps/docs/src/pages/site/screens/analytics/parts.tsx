import { type JSX, type ReactNode } from 'react';
import { Badge } from '@caustic-ui/react';
import { TrendingDown, TrendingUp } from '@caustic-ui/icons';
import { type Series } from './data.ts';

/*
 * The drawn parts of the analytics screen: the revenue chart, a legend key
 * and one figure of the tray. Marks drawn with theme colours.
 */

const CHART_HEIGHT = 200;
const BAR_STEP = 56;
const BAR_WIDTH = 32;
export const AXIS_STEPS: readonly number[] = [1, 0.75, 0.5, 0.25, 0];

interface RevenueChartProps {
  readonly series: Series;
  readonly label: string;
  /** The bar the readout describes. */
  readonly active: number;
  readonly onHover: (index: number | null) => void;
  readonly onPin: (index: number) => void;
}

/** Stacked bars (subscription under usage) with last period as a line. A bar under the pointer is the active one. */
export function RevenueChart({
  series,
  label,
  active,
  onHover,
  onPin,
}: RevenueChartProps): JSX.Element {
  const width = series.subscription.length * BAR_STEP;
  const offset = (BAR_STEP - BAR_WIDTH) / 2;
  const chartY = (value: number): number => CHART_HEIGHT - (value / series.max) * CHART_HEIGHT;
  const previousPath = series.previous
    .map((value, index) => `${index * BAR_STEP + BAR_STEP / 2},${chartY(value)}`)
    .join(' ');
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      className="h-full w-full"
      onPointerLeave={() => onHover(null)}
    >
      {AXIS_STEPS.map((step) => (
        <line
          key={step}
          x1={0}
          x2={width}
          y1={chartY(series.max * step)}
          y2={chartY(series.max * step)}
          vectorEffect="non-scaling-stroke"
          shapeRendering="crispEdges"
          className="stroke-border-subtle"
        />
      ))}
      {series.subscription.map((subscription, index) => {
        const usage = series.usage[index] ?? 0;
        const on = index === active;
        const slotKey = series.labels[index] ?? `bar-${subscription}`;
        return (
          <g key={slotKey} shapeRendering="crispEdges">
            <rect
              x={index * BAR_STEP + offset}
              y={chartY(subscription)}
              width={BAR_WIDTH}
              height={CHART_HEIGHT - chartY(subscription)}
              className={on ? 'fill-text' : 'fill-text-secondary'}
            />
            <rect
              x={index * BAR_STEP + offset}
              y={chartY(subscription + usage)}
              width={BAR_WIDTH}
              height={chartY(subscription) - chartY(subscription + usage) - 2}
              className={on ? 'fill-text-tertiary' : 'fill-border-strong'}
            />
          </g>
        );
      })}
      <polyline
        points={previousPath}
        fill="none"
        strokeDasharray="4 4"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-text-tertiary"
      />
      {/* One unpainted column per bar, over everything, to take the pointer. */}
      {series.labels.map((slotLabel, index) => (
        <rect
          key={`hit-${slotLabel}`}
          x={index * BAR_STEP}
          y={0}
          width={BAR_STEP}
          height={CHART_HEIGHT}
          className="cursor-pointer fill-transparent"
          onPointerEnter={() => onHover(index)}
          onPointerDown={() => onPin(index)}
        />
      ))}
    </svg>
  );
}

interface LegendKeyProps {
  readonly swatch: ReactNode;
  readonly label: string;
  readonly value: string;
}

export function LegendKey({ swatch, label, value }: LegendKeyProps): JSX.Element {
  return (
    <span className="flex items-center gap-8 text-small">
      {swatch}
      <span className="text-text-secondary">{label}</span>
      <span className="tabular-nums text-text">{value}</span>
    </span>
  );
}

type DeltaTone = 'success' | 'danger';

interface StatTileProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly delta: string;
  readonly tone: DeltaTone;
  readonly rising: boolean;
  readonly note: string;
  readonly trend: readonly number[];
}

const SPARK_STEP = 8;
const SPARK_BAR = 5;
const SPARK_HEIGHT = 32;

/** One figure of the tray: label, value, change against last period, trend. */
export function StatTile({
  label,
  value,
  unit,
  delta,
  tone,
  rising,
  note,
  trend,
}: StatTileProps): JSX.Element {
  const low = Math.min(...trend);
  const high = Math.max(...trend);
  const span = high - low || 1;
  const bars = trend.map((point, step) => ({
    id: `${label}-${step}-${point}`,
    x: step * SPARK_STEP,
    height: 6 + Math.round(((point - low) / span) * (SPARK_HEIGHT - 6)),
    isLast: step === trend.length - 1,
  }));
  return (
    <div className="flex min-w-0 flex-col gap-12 rounded-md bg-surface p-card">
      <span className="truncate text-small text-text-secondary">{label}</span>
      <div className="flex items-end justify-between gap-12">
        <span className="flex items-baseline gap-4">
          <span className="text-stat font-normal tabular-nums text-text">{value}</span>
          {unit ? <span className="text-body text-text-tertiary">{unit}</span> : null}
        </span>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${trend.length * SPARK_STEP - (SPARK_STEP - SPARK_BAR)} ${SPARK_HEIGHT}`}
          shapeRendering="crispEdges"
          className="h-32 w-96 shrink-0"
        >
          {bars.map((bar) => (
            <rect
              key={bar.id}
              x={bar.x}
              y={SPARK_HEIGHT - bar.height}
              width={SPARK_BAR}
              height={bar.height}
              className={bar.isLast ? 'fill-text' : 'fill-border-strong'}
            />
          ))}
        </svg>
      </div>
      <span className="flex items-center gap-8">
        <Badge
          variant="soft"
          tone={tone}
          size="xs"
          icon={rising ? <TrendingUp /> : <TrendingDown />}
        >
          {delta}
        </Badge>
        <span className="truncate text-small text-text-tertiary">{note}</span>
      </span>
    </div>
  );
}

'use client';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import {
  categoryKey,
  categorySolidClass,
  type CategoryIndex,
  type CategoryKind,
} from '../../lib/category.ts';
import type { Tone } from '../../lib/common-props.ts';
import {
  progressIndicator,
  progressRingIndicator,
  progressRingTrack,
  progressVariants,
} from './progress.variants.ts';

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Current amount, 0 to max. For work with no known amount use LoadingIndicator. */
  value: number;
  /** Upper bound (default 100). With kind="meter", a value at or over max reads danger. */
  max?: number | undefined;
  /** progress (default) is work that is running (role progressbar). meter is a measurement against a limit, such as a budget or a quota (role meter); its tone follows low and high unless tone is set. */
  kind?: 'progress' | 'meter' | undefined;
  /** Meter only: a value at or under this reads warning (a quota that is running out). */
  low?: number | undefined;
  /** Meter only: a value at or over this reads warning (a budget half spent). */
  high?: number | undefined;
  /** 'bar' (default) is a horizontal track; 'ring' is a compact arc. */
  layout?: 'bar' | 'ring' | undefined;
  /** Colour of the fill. neutral (default) is the ink; the status tones fill with the status solid; category fills with a category hue chosen by category (what the bar measures, never a status). */
  tone?: Tone | 'category' | undefined;
  /** The hue of tone category: 1 to 9, or a kind (inject, hook, drive, tool, block), as on Badge. Unset is blue. Ignored unless tone is category. */
  category?: CategoryIndex | CategoryKind | undefined;
  /** Bar height 2, 4, 6 or 8 px; ring 12, 14, 20 or 28 px. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | undefined;
  /** Accessible name (aria-label); or use aria-labelledby. */
  label?: string;
  /** Human text for the value (aria-valuetext), e.g. "6.2 of 10 hours". */
  valueText?: string;
  /** aria-hidden with no role; use inside a control that already says it is busy. */
  decorative?: boolean;
}

/** The tone a meter reading has, from the thresholds. */
function meterTone(value: number, max: number, low?: number, high?: number): Tone {
  if (value >= max) return 'danger';
  if (high !== undefined && value >= high) return 'warning';
  if (low !== undefined && value <= low) return 'warning';
  return 'neutral';
}

export function Progress({
  value,
  max = 100,
  kind: kindProp,
  low,
  high,
  layout,
  tone: toneProp,
  category,
  size,
  label,
  valueText,
  decorative = false,
  className,
  ...props
}: ProgressProps): JSX.Element {
  const shape = layout ?? 'bar';
  const ring = shape === 'ring';
  const meter = kindProp === 'meter';
  const isCategory = toneProp === 'category';
  const key = isCategory ? categoryKey(category) : undefined;
  const tone: Tone = isCategory
    ? 'neutral'
    : (toneProp ?? (meter ? meterTone(value, max, low, high) : 'neutral'));
  // The block kind has no hue of its own: it fills with the ink, as neutral does.
  const hueVar =
    key !== undefined && key !== 'block' ? `var(--cs-color-category-${key})` : undefined;
  const clamped = Math.max(0, Math.min(max, value));
  const pct = max > 0 ? (clamped / max) * 100 : 0;
  const fill = cssVars({ '--cs-progress': `${pct}%` });
  const role = meter ? 'meter' : 'progressbar';
  return (
    <div
      role={decorative ? undefined : role}
      data-slot="progress"
      data-kind={meter ? 'meter' : 'progress'}
      data-layout={shape}
      data-tone={isCategory ? 'category' : tone}
      data-category={key}
      data-size={size ?? 'md'}
      aria-label={decorative ? undefined : label}
      aria-valuetext={decorative ? undefined : valueText}
      aria-hidden={decorative || undefined}
      aria-valuemin={decorative ? undefined : 0}
      aria-valuemax={decorative ? undefined : max}
      aria-valuenow={decorative ? undefined : clamped}
      className={cn(progressVariants({ layout: shape, size }), className)}
      {...props}
    >
      {ring ? (
        <>
          <span data-slot="progress-track" className={progressRingTrack({ size: size ?? 'md' })} />
          <span
            data-slot="progress-indicator"
            className={progressRingIndicator({ size: size ?? 'md', tone })}
            style={hueVar === undefined ? fill : { ...fill, borderColor: hueVar }}
          />
        </>
      ) : (
        <span
          data-slot="progress-indicator"
          className={cn(
            progressIndicator({ tone }),
            key !== undefined && key !== 'block' && categorySolidClass[key],
          )}
          style={fill}
        />
      )}
    </div>
  );
}

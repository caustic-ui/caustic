'use client';

import {
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type JSX,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { Button } from '../button/index.ts';
import { Popover } from '../popover/index.ts';
import {
  overflowClusterMeasureVariants,
  overflowClusterPopoverListVariants,
  overflowClusterVariants,
  type OverflowClusterGap,
} from './overflow-cluster.variants.ts';

const GAP_PX: Record<OverflowClusterGap, number> = {
  xs: 4,
  sm: 8,
  md: 12,
};

const defaultOverflowLabel = (count: number): string => `+${count}`;

interface KeyedClusterItem {
  id: string;
  node: ReactNode;
}

export interface OverflowClusterProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Ordered list of inline items (badges, chips, avatars, or tags) to display in a single row. */
  items: readonly ReactNode[];
  /** Gap between adjacent items: xs (4px), sm (8px, default), or md (12px). */
  gap?: OverflowClusterGap;
  /** Formats the visible text on the overflow trigger button. Defaults to `+{count}`. */
  overflowLabel?: (count: number) => string;
  /** Title at the top of the overflow Popover, also announced on the trigger. Default: no title; the Popover and the trigger are named "More items". */
  popoverLabel?: string;
}

/**
 * Single-row horizontal cluster that measures available width via ResizeObserver and collapses
 * overflowing items into an interactive +N Popover trigger.
 */
export function OverflowCluster({
  items,
  gap,
  overflowLabel,
  popoverLabel,
  className,
  ref,
  ...props
}: OverflowClusterProps): JSX.Element {
  const g = gap ?? 'sm';
  const formatLabel = overflowLabel ?? defaultOverflowLabel;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const triggerMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [visibleCount, setVisibleCount] = useState<number | null>(null);

  const keyedItems = useMemo<KeyedClusterItem[]>(() => {
    const seen = new Map<string, number>();
    return items.map((node, position) => {
      const base = isValidElement(node) && node.key !== null ? `k:${node.key}` : `pos:${position}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { id: count === 0 ? base : `${base}:${count}`, node };
    });
  }, [items]);

  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref && 'current' in ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const measure = useCallback(() => {
    const root = rootRef.current;
    const measureEl = measureRef.current;
    if (!root || !measureEl) return;

    const containerWidth = root.clientWidth;
    if (containerWidth <= 0) return;

    const computedGap = Number.parseFloat(getComputedStyle(measureEl).columnGap);
    const gapPx = Number.isFinite(computedGap) ? computedGap : GAP_PX[g];

    const nodes = measureEl.querySelectorAll<HTMLElement>('[data-measure-item]');
    const widths: number[] = [];
    for (const node of nodes) {
      widths.push(node.getBoundingClientRect().width);
    }

    if (widths.length === 0) {
      setVisibleCount(0);
      return;
    }

    const totalWidth =
      widths.reduce((sum, width) => sum + width, 0) + gapPx * Math.max(0, widths.length - 1);
    if (totalWidth <= containerWidth + 0.5) {
      setVisibleCount(widths.length);
      return;
    }

    const triggerWidth = triggerMeasureRef.current?.getBoundingClientRect().width ?? 0;
    let used = 0;
    let fit = 0;
    for (let i = 0; i < widths.length; i += 1) {
      const width = widths[i] ?? 0;
      const nextUsed = used + (i > 0 ? gapPx : 0) + width;
      const requiredWithTrigger = nextUsed + gapPx + triggerWidth;
      if (requiredWithTrigger <= containerWidth + 0.5) {
        used = nextUsed;
        fit = i + 1;
      } else {
        break;
      }
    }
    setVisibleCount(fit);
  }, [g]);

  useEffect(() => {
    if (keyedItems.length === 0) return undefined;
    const frameId = requestAnimationFrame(measure);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measure();
      });
      if (rootRef.current) observer.observe(rootRef.current);
      if (measureRef.current) observer.observe(measureRef.current);
    }
    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
    };
  }, [keyedItems.length, measure]);

  if (keyedItems.length === 0) {
    return (
      <div
        ref={setRootRef}
        data-slot="overflow-cluster"
        data-gap={g}
        data-overflow-count={0}
        className={cn(overflowClusterVariants({ gap: g }), className)}
        {...props}
      />
    );
  }

  const clampedCount =
    visibleCount === null ? keyedItems.length : Math.min(visibleCount, keyedItems.length);
  const visibleItems = keyedItems.slice(0, clampedCount);
  const overflowItems = keyedItems.slice(clampedCount);
  const triggerText = formatLabel(overflowItems.length);
  const popoverName = popoverLabel ?? 'More items';

  return (
    <div
      ref={setRootRef}
      data-slot="overflow-cluster"
      data-gap={g}
      data-overflow-count={overflowItems.length}
      className={cn(overflowClusterVariants({ gap: g }), className)}
      {...props}
    >
      <div
        ref={measureRef}
        aria-hidden="true"
        inert
        className={overflowClusterMeasureVariants({ gap: g })}
      >
        {keyedItems.map((entry) => (
          <div key={entry.id} data-measure-item="" className="shrink-0">
            {entry.node}
          </div>
        ))}
        <span ref={triggerMeasureRef} className="shrink-0">
          <Button type="button" size="xs" variant="soft" tabIndex={-1}>
            {formatLabel(keyedItems.length)}
          </Button>
        </span>
      </div>

      {visibleItems.map((entry) => (
        <div key={entry.id} data-slot="overflow-cluster-item" className="shrink-0">
          {entry.node}
        </div>
      ))}

      {overflowItems.length > 0 && (
        <Popover
          size="sm"
          side="bottom"
          align="end"
          {...(popoverLabel === undefined
            ? { 'aria-label': popoverName }
            : { title: popoverLabel })}
          anchor={
            <Button
              type="button"
              size="xs"
              variant="soft"
              data-slot="overflow-cluster-trigger"
              aria-label={`${triggerText} ${popoverName}`}
              className="shrink-0"
            >
              {triggerText}
            </Button>
          }
        >
          <div
            data-slot="overflow-cluster-list"
            className={overflowClusterPopoverListVariants({ gap: g })}
          >
            {overflowItems.map((entry) => (
              <div key={entry.id} className="shrink-0">
                {entry.node}
              </div>
            ))}
          </div>
        </Popover>
      )}
    </div>
  );
}

'use client';
import { useRef, type ComponentProps, type JSX, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  pageIndicatorBarVariants,
  pageIndicatorCount,
  pageIndicatorMarkVariants,
  pageIndicatorRoot,
  pageIndicatorTrack,
  type PageIndicatorSize,
} from './page-indicator.variants.ts';

export interface PageIndicatorProps extends Omit<ComponentProps<'div'>, 'onChange' | 'children'> {
  /** Number of pages. */
  count: number;
  /** Controlled current page, 0-based. */
  value?: number;
  /** Initial current page when uncontrolled. Default 0. */
  defaultValue?: number;
  /** Fires with the requested page index. */
  onValueChange?: (index: number) => void;
  /** Whether a page is done. Pages may be done in any order. */
  done?: (index: number) => boolean;
  /** Accessible name of each page, one per index. Default "Page n". */
  labels?: readonly string[];
  /** Optional hover tooltip title per bar, one per index. */
  titles?: readonly (string | undefined)[];
  /** Disable all bars and navigation controls. Default false. */
  disabled?: boolean;
  /** Mark size: xs or sm (default). */
  size?: PageIndicatorSize;
  /** Show previous and next buttons around the bars. Needs previousLabel and nextLabel. Default false. */
  showControls?: boolean;
  /** Accessible name of the previous button. */
  previousLabel?: string;
  /** Accessible name of the next button. */
  nextLabel?: string;
  /** Show the "n / total" count after the bars. Default false. */
  showCount?: boolean;
  /** Format the visible count text when showCount is true (receives 1-based current page and total). Default `${current} / ${total}`. */
  countLabel?: (current: number, total: number) => ReactNode;
}

/**
 * A compact page indicator for a card that pages through a few items: one pressable bar per page, the current bar wide,
 * a done bar filled and an open bar hollow, with optional previous and next buttons and an "n / total" count. It does not
 * show linear progress (Stepper does); pages can be done in any order. Arrow keys, Home and End move between pages.
 */
export function PageIndicator({
  count,
  value,
  defaultValue = 0,
  onValueChange,
  done,
  labels,
  titles,
  disabled = false,
  size = 'sm',
  showControls = false,
  previousLabel,
  nextLabel,
  showCount = false,
  countLabel,
  className,
  onKeyDown,
  ...props
}: PageIndicatorProps): JSX.Element {
  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const last = Math.max(0, count - 1);
  const at = Math.min(Math.max(current, 0), last);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (index: number, focus: boolean) => {
    if (disabled) return;
    const next = Math.min(Math.max(index, 0), last);
    setCurrent(next);
    if (focus) refs.current[next]?.focus();
  };
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (disabled || e.defaultPrevented) return;
    const horizontal = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const step =
      e.key === 'ArrowRight'
        ? horizontal
        : e.key === 'ArrowLeft'
          ? -horizontal
          : e.key === 'ArrowDown'
            ? 1
            : e.key === 'ArrowUp'
              ? -1
              : 0;
    if (step !== 0) go(at + step, true);
    else if (e.key === 'Home') go(0, true);
    else if (e.key === 'End') go(last, true);
    else return;
    e.preventDefault();
  };
  const arrows = showControls && previousLabel !== undefined && nextLabel !== undefined;

  return (
    <div
      data-slot="page-indicator"
      data-size={size}
      data-disabled={disabled || undefined}
      role="group"
      className={cn(pageIndicatorRoot, className)}
      {...props}
    >
      {arrows && (
        <IconButton
          data-slot="page-indicator-previous"
          size="xs"
          label={previousLabel}
          disabled={disabled || at <= 0}
          onClick={() => go(at - 1, false)}
        >
          <ChevronLeft />
        </IconButton>
      )}
      <div data-slot="page-indicator-track" className={pageIndicatorTrack} onKeyDown={keys}>
        {Array.from({ length: count }, (_, index) => {
          const isDone = done?.(index) ?? false;
          return (
            <button
              key={index}
              ref={(el) => {
                refs.current[index] = el;
              }}
              type="button"
              disabled={disabled}
              title={titles?.[index]}
              data-slot="page-indicator-bar"
              data-current={index === at || undefined}
              data-done={isDone || undefined}
              aria-label={labels?.[index] ?? `Page ${index + 1}`}
              aria-current={index === at ? 'step' : undefined}
              tabIndex={disabled ? -1 : index === at ? 0 : -1}
              className={pageIndicatorBarVariants({ size })}
              onClick={() => go(index, false)}
            >
              <span
                aria-hidden
                className={pageIndicatorMarkVariants({ size, current: index === at, done: isDone })}
              />
            </button>
          );
        })}
      </div>
      {arrows && (
        <IconButton
          data-slot="page-indicator-next"
          size="xs"
          label={nextLabel}
          disabled={disabled || at >= last}
          onClick={() => go(at + 1, false)}
        >
          <ChevronRight />
        </IconButton>
      )}
      {showCount && (
        <span data-slot="page-indicator-count" className={pageIndicatorCount}>
          {countLabel ? countLabel(at + 1, count) : `${at + 1} / ${count}`}
        </span>
      )}
    </div>
  );
}

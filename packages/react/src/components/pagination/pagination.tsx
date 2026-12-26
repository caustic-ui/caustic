'use client';
import { ChevronLeft, ChevronRight } from '../../icons/index.ts';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  paginationButton,
  paginationGap,
  paginationStepVariants,
  paginationVariants,
  type PaginationVariant,
} from './pagination.variants.ts';

/** variant, radius and size style every page button (the root is a bare row). */
export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> {
  /** Emphasis of every page button: ghost (default) or soft. */
  variant?: PaginationVariant | undefined;
  /** Corner radius of every page button. Unset keeps md. */
  radius?: Radius | undefined;
  /** Page button height step: xs, sm, md (default) and lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Controlled current page, 1-based. */
  value?: number;
  /** Uncontrolled initial page. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Total pages. */
  pageCount?: number;
  /** Page numbers shown on each side of the current page. */
  siblingCount?: number;
  /** Accessible name of the previous button, and its word with stepLabel text. Default name "Previous page". */
  previousLabel?: string;
  /** Accessible name of the next button, and its word with stepLabel text. Default name "Next page". */
  nextLabel?: string;
  /** Accessible name of the other page numbers. Default "Page <n>". */
  pageLabel?: (page: number) => string;
  /** The previous and next buttons as square chevrons (icon, default), or with previousLabel and nextLabel written beside the chevron (text). A button without its label stays a chevron. */
  stepLabel?: 'text' | 'icon';
}

/** A page button, or a gap that stands for the skipped run after the page `gapAfter`. */
type PageSlot = number | { gapAfter: number };

/** Always the first and last page, the current page and its siblings; any skipped run becomes one gap. */
function pageWindow(current: number, count: number, siblings: number): PageSlot[] {
  const keep = new Set<number>([1, count]);
  for (let p = current - siblings; p <= current + siblings; p++)
    if (p >= 1 && p <= count) keep.add(p);
  const sorted = [...keep].toSorted((a, b) => a - b);
  const out: PageSlot[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) out.push({ gapAfter: prev });
    out.push(p);
  });
  return out;
}

const STEP_ICON_CLASS = {
  // Beside the word: the icon size of its text.
  text: {
    xs: 'size-icon-caption',
    sm: 'size-icon-small',
    md: 'size-icon-body',
    lg: 'size-icon-body',
  },
  // Alone: one step more.
  icon: {
    xs: 'size-icon-only-caption',
    sm: 'size-icon-only-small',
    md: 'size-icon-only-body',
    lg: 'size-icon-only-body',
  },
} as const;

const defaultPageLabel = (page: number) => `Page ${page}`;

/** Moves between pages of a long result: numbered pages between a previous and a next button. */
export function Pagination({
  value,
  defaultValue = 1,
  onValueChange,
  pageCount,
  siblingCount = 1,
  previousLabel,
  nextLabel,
  pageLabel = defaultPageLabel,
  stepLabel = 'icon',
  variant,
  radius,
  size,
  'aria-label': ariaLabel = 'Pagination',
  className,
  ...props
}: PaginationProps): JSX.Element {
  const count = Math.max(1, pageCount ?? 1);
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const page = Math.min(Math.max(current, 1), count);
  const go = (next: number) => setCurrent(Math.min(Math.max(next, 1), count));
  const button = cn(paginationButton({ variant, radius, size }));
  // Only a word the app gives is written; a step without one is the square chevron.
  const previousWord = stepLabel === 'text' ? previousLabel : undefined;
  const nextWord = stepLabel === 'text' ? nextLabel : undefined;
  const stepClass = (word: string | undefined) =>
    cn(button, paginationStepVariants({ stepLabel: word ? 'text' : 'icon' }));
  const iconClass = (word: string | undefined) =>
    STEP_ICON_CLASS[word ? 'text' : 'icon'][size ?? 'md'];
  return (
    <nav
      data-slot="pagination"
      data-step-label={stepLabel}
      aria-label={ariaLabel}
      className={cn(paginationVariants(), className)}
      {...props}
    >
      <button
        type="button"
        data-slot="pagination-prev"
        aria-label={previousLabel ?? 'Previous page'}
        disabled={page <= 1}
        className={stepClass(previousWord)}
        onClick={() => go(page - 1)}
      >
        <ChevronLeft className={iconClass(previousWord)} aria-hidden />
        {previousWord}
      </button>
      {pageWindow(page, count, siblingCount).map((slot) =>
        typeof slot === 'number' ? (
          <button
            key={slot}
            type="button"
            data-slot="pagination-page"
            className={button}
            aria-current={slot === page ? 'page' : undefined}
            aria-label={slot === page ? undefined : pageLabel(slot)}
            onClick={() => go(slot)}
          >
            {slot}
          </button>
        ) : (
          <span
            key={`gap-${slot.gapAfter}`}
            data-slot="pagination-gap"
            aria-hidden="true"
            className={paginationGap({ size })}
          >
            …
          </span>
        ),
      )}
      <button
        type="button"
        data-slot="pagination-next"
        aria-label={nextLabel ?? 'Next page'}
        disabled={page >= count}
        className={stepClass(nextWord)}
        onClick={() => go(page + 1)}
      >
        {nextWord}
        <ChevronRight className={iconClass(nextWord)} aria-hidden />
      </button>
    </nav>
  );
}

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type JSX,
  type KeyboardEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from '../../icons/index.ts';
import { useScrollFocus } from '../../hooks/use-scroll-focus.ts';
import { cn } from '../../lib/cn.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { isMotionReduced } from '../../lib/motion-presets.tsx';
import { IconButton } from '../icon-button/index.ts';
import {
  scrollRailContentVariants,
  scrollRailControlVariants,
  scrollRailItemVariants,
  scrollRailTrackVariants,
  scrollRailVariants,
  type ScrollRailGap,
  type ScrollRailItemWidth,
  type ScrollRailSnap,
} from './scroll-rail.variants.ts';

interface ScrollRailContextValue {
  snap: ScrollRailSnap;
}

const ScrollRailContext = createContext<ScrollRailContextValue>({
  snap: 'start',
});

interface OverflowState {
  start: boolean;
  end: boolean;
}

const EDGE_THRESHOLD = 1;
const PAGE_STEP_RATIO = 0.8;

function measureHorizontalOverflow(el: HTMLElement): OverflowState {
  const scrollable = el.scrollWidth > el.clientWidth + EDGE_THRESHOLD;
  if (!scrollable) return { start: false, end: false };
  return {
    start: el.scrollLeft > EDGE_THRESHOLD,
    end: el.scrollLeft + el.clientWidth < el.scrollWidth - EDGE_THRESHOLD,
  };
}

function handleTrackKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
  if (
    e.defaultPrevented ||
    e.target !== e.currentTarget ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey
  ) {
    return;
  }
  const el = e.currentTarget;
  if (e.key === 'Home') {
    e.preventDefault();
    el.scrollLeft = 0;
  } else if (e.key === 'End') {
    e.preventDefault();
    el.scrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
  }
}

export interface ScrollRailProps extends ComponentProps<'div'> {
  /** Scroll-snap alignment applied to items: start (default), center, or none. */
  snap?: ScrollRailSnap;
  /** Spacing between rail items: sm (8px), md (12px), lg (16px, default), or xl (24px). */
  gap?: ScrollRailGap;
  /** Apply automatic gradient fade masks on edges where more items continue. Default true. */
  fadeEdges?: boolean;
  /** Show floating Previous and Next IconButton controls while the rail overflows. Default false. */
  controls?: boolean;
  /** Accessible name for the Previous scroll button. Default "Scroll backward". */
  previousLabel?: string;
  /** Accessible name for the Next scroll button. Default "Scroll forward". */
  nextLabel?: string;
  /** Optional accessible name for the scrollable track region when content overflows. */
  label?: string;
}

/**
 * Horizontal scrolling rail with CSS scroll-snap, automatic overflow fade masks and optional
 * Previous/Next floating controls. Compose with ScrollRailItem.
 */
export function ScrollRail({
  snap,
  gap,
  fadeEdges = true,
  controls = false,
  previousLabel = 'Scroll backward',
  nextLabel = 'Scroll forward',
  label,
  className,
  children,
  ...props
}: ScrollRailProps): JSX.Element {
  const sn = snap ?? 'start';
  const g = gap ?? 'lg';

  const trackRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [overflow, setOverflow] = useState<OverflowState>({ start: false, end: false });
  // A tab stop only while the items overflow and hold nothing operable: with cards that are links, Tab goes to the links.
  const { focusRef, tabIndex } = useScrollFocus();
  const attachTrack = useMergedRefs(trackRef, focusRef);

  const updateOverflow = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const next = measureHorizontalOverflow(el);
    setOverflow((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
  }, []);

  useEffect(() => {
    updateOverflow();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(updateOverflow);
    if (trackRef.current) ro.observe(trackRef.current);
    if (contentRef.current) ro.observe(contentRef.current);
    return () => ro.disconnect();
  }, [updateOverflow]);

  const scrollByPage = useCallback((direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(1, Math.round(el.clientWidth * PAGE_STEP_RATIO)) * direction;
    const reduceMotion =
      isMotionReduced() ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    el.scrollBy({ left: distance, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);

  const ctx = useMemo<ScrollRailContextValue>(() => ({ snap: sn }), [sn]);
  const scrollable = overflow.start || overflow.end;
  const startAttr = overflow.start ? 'true' : 'false';
  const endAttr = overflow.end ? 'true' : 'false';

  return (
    <ScrollRailContext.Provider value={ctx}>
      <div
        data-slot="scroll-rail"
        data-snap={sn}
        data-fade-edges={fadeEdges ? 'true' : 'false'}
        data-can-scroll-start={startAttr}
        data-can-scroll-end={endAttr}
        className={cn(scrollRailVariants({ fadeEdges }), className)}
        {...props}
      >
        <div
          ref={attachTrack}
          data-slot="scroll-rail-track"
          data-can-scroll-start={startAttr}
          data-can-scroll-end={endAttr}
          role={scrollable && label ? 'region' : undefined}
          aria-label={scrollable && label ? label : undefined}
          tabIndex={tabIndex}
          className={scrollRailTrackVariants({ snap: sn, fadeEdges })}
          onScroll={updateOverflow}
          onKeyDown={handleTrackKeyDown}
        >
          <div
            ref={contentRef}
            data-slot="scroll-rail-content"
            className={scrollRailContentVariants({ gap: g })}
          >
            {children}
          </div>
        </div>

        {controls && overflow.start ? (
          <div
            data-slot="scroll-rail-prev"
            className={scrollRailControlVariants({ side: 'start' })}
          >
            <IconButton
              label={previousLabel}
              variant="soft"
              size="sm"
              className="pointer-events-auto border border-border-subtle bg-surface-raised"
              onClick={() => scrollByPage(-1)}
            >
              <ChevronLeft />
            </IconButton>
          </div>
        ) : null}
        {controls && overflow.end ? (
          <div data-slot="scroll-rail-next" className={scrollRailControlVariants({ side: 'end' })}>
            <IconButton
              label={nextLabel}
              variant="soft"
              size="sm"
              className="pointer-events-auto border border-border-subtle bg-surface-raised"
              onClick={() => scrollByPage(1)}
            >
              <ChevronRight />
            </IconButton>
          </div>
        ) : null}
      </div>
    </ScrollRailContext.Provider>
  );
}

export interface ScrollRailItemProps extends ComponentProps<'div'> {
  /** Width preset for the item: auto (default), sm (248px), md (320px), or lg (360px). */
  itemWidth?: ScrollRailItemWidth;
}

/** Item container inside ScrollRail that inherits scroll-snap alignment and locks shrink behavior. */
export function ScrollRailItem({
  itemWidth,
  className,
  ...props
}: ScrollRailItemProps): JSX.Element {
  const { snap } = useContext(ScrollRailContext);
  const w = itemWidth ?? 'auto';
  return (
    <div
      data-slot="scroll-rail-item"
      data-item-width={w}
      className={cn(scrollRailItemVariants({ itemWidth: w, snap }), className)}
      {...props}
    />
  );
}

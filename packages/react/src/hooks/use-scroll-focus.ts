'use client';
import { useEffect, useState, type RefObject } from 'react';

/** Elements that can take keyboard focus. tabIndex, disabled, inert and visibility decide which of them really do. */
const FOCUSABLE =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

/** Attributes that make an element operable, or take that away, without a change of nodes or of size. */
const WATCHED = ['tabindex', 'disabled', 'inert', 'hidden', 'href', 'contenteditable', 'open'];

/** Slack in px before a content size counts as overflow (fractional layout sizes). */
const EDGE = 1;

/** Scroll regions with this hook. One inside another is not something to operate, so it does not count for the outer one. */
const regions = new WeakSet<Element>();

function isOperable(el: HTMLElement): boolean {
  if (el.tabIndex < 0 || regions.has(el)) return false;
  if (el.matches(':disabled') || el.closest('[inert]') !== null) return false;
  return typeof el.checkVisibility === 'function'
    ? el.checkVisibility({ visibilityProperty: true })
    : el.getClientRects().length > 0;
}

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';

const holdsOperable = (el: HTMLElement, counts: (child: HTMLElement) => boolean): boolean =>
  [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].some(counts);

/** A scroll region inside a panel is a tab stop of its own, so for a panel it counts. */
const isTabStop = (el: HTMLElement): boolean =>
  regions.has(el) ? el.tabIndex >= 0 : isOperable(el);

function overflows(el: HTMLElement): boolean {
  const style = getComputedStyle(el);
  return (
    (scrolls(style.overflowY) && el.scrollHeight > el.clientHeight + EDGE) ||
    (scrolls(style.overflowX) && el.scrollWidth > el.clientWidth + EDGE)
  );
}

/**
 * The tabIndex of a scroll container: 0 while its content overflows and holds nothing operable, else undefined. With a
 * control inside, Tab goes straight to that control and the browser scrolls the container from there (arrows, Page Up and
 * Page Down); without one, the container itself must take focus or a keyboard cannot reach the hidden content. It follows
 * content that changes at run time. A container that holds focus keeps it until it blurs, so a control that appears never
 * drops the reader's place.
 */
export function useScrollFocus(ref: RefObject<HTMLElement | null>): 0 | undefined {
  return useContainerFocus(ref, 'scroll');
}

/**
 * The tabIndex of a panel that a control shows (a tab panel): 0 while it holds no tab stop, else undefined. Text alone
 * must stay reachable from the control; with a control inside, Tab goes straight to it and no ring surrounds the panel.
 */
export function usePanelFocus(ref: RefObject<HTMLElement | null>): 0 | undefined {
  return useContainerFocus(ref, 'panel');
}

function useContainerFocus(
  ref: RefObject<HTMLElement | null>,
  kind: 'scroll' | 'panel',
): 0 | undefined {
  const [focusable, setFocusable] = useState(kind === 'panel');

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (kind === 'scroll') regions.add(el);

    const update = () => {
      const needed =
        kind === 'panel'
          ? !holdsOperable(el, isTabStop)
          : overflows(el) && !holdsOperable(el, isOperable);
      setFocusable(needed || el.matches(':focus'));
    };
    update();
    if (typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined')
      return () => {
        regions.delete(el);
      };

    // Streaming text changes many times per frame; one measure per frame is enough.
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    // The container keeps its size when its content grows, so its children are observed too.
    const sizes = new ResizeObserver(schedule);
    const observeSizes = () => {
      sizes.disconnect();
      sizes.observe(el);
      for (const child of el.children) sizes.observe(child);
    };
    observeSizes();
    const nodes = new MutationObserver((records) => {
      if (records.some((r) => r.type === 'childList' && r.target === el)) observeSizes();
      schedule();
    });
    nodes.observe(el, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: WATCHED,
    });
    // A closing section hides its controls when its transition ends, after the last change of size.
    el.addEventListener('transitionend', schedule);
    el.addEventListener('blur', schedule);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      nodes.disconnect();
      el.removeEventListener('transitionend', schedule);
      el.removeEventListener('blur', schedule);
      regions.delete(el);
    };
  }, [ref, kind]);

  return focusable ? 0 : undefined;
}

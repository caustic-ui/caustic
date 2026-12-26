'use client';
import { useCallback, useState, type RefCallback } from 'react';

/** Elements that can take keyboard focus. tabIndex, disabled, inert and visibility decide which of them really do. */
const FOCUSABLE =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

/** Attributes that make an element operable, or take that away, without a change of nodes or of size. */
const WATCHED = ['tabindex', 'disabled', 'inert', 'hidden', 'href', 'contenteditable', 'open'];

/** Slack in px before a content size counts as overflow (fractional layout sizes). */
const EDGE = 1;

/** Scroll regions with this hook. One inside another is not something to operate, so it does not count for the outer one. */
const regions = new WeakSet<Element>();

/** Whether Tab can come to the place of the element: neither it nor anything around it is inert or hidden. */
function isReachable(el: HTMLElement): boolean {
  if (el.closest('[inert]') !== null) return false;
  return typeof el.checkVisibility === 'function'
    ? el.checkVisibility({ visibilityProperty: true })
    : el.getClientRects().length > 0;
}

const isOperable = (el: HTMLElement): boolean =>
  el.tabIndex >= 0 && !regions.has(el) && !el.matches(':disabled') && isReachable(el);

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';

const holdsOperable = (el: HTMLElement, counts: (child: HTMLElement) => boolean): boolean =>
  [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].some(counts);

/** A scroll region inside a panel is a tab stop of its own, so for a panel it counts. */
const isTabStop = (el: HTMLElement): boolean =>
  regions.has(el) ? el.tabIndex >= 0 && isReachable(el) : isOperable(el);

function overflows(el: HTMLElement): boolean {
  const style = getComputedStyle(el);
  return (
    (scrolls(style.overflowY) && el.scrollHeight > el.clientHeight + EDGE) ||
    (scrolls(style.overflowX) && el.scrollWidth > el.clientWidth + EDGE)
  );
}

/**
 * Calls back when something may have shown a hidden element: an attribute of it or of an element around it changed, or a
 * transition around it ended. Returns the function that stops it.
 */
function watchForReveal(el: HTMLElement, onChange: () => void): () => void {
  const attributes = new MutationObserver(onChange);
  for (let at: Element | null = el; at; at = at.parentElement)
    attributes.observe(at, { attributes: true });
  const ended = (e: TransitionEvent) => {
    if (e.target instanceof Node && e.target.contains(el)) onChange();
  };
  document.addEventListener('transitionend', ended, true);
  return () => {
    attributes.disconnect();
    document.removeEventListener('transitionend', ended, true);
  };
}

interface ContainerFocus {
  /** Ref of the container. */
  focusRef: RefCallback<HTMLElement>;
  /** tabIndex of the container. */
  tabIndex: 0 | undefined;
}

/**
 * The tabIndex of a scroll container: 0 while its content overflows and holds nothing operable, else undefined. With a
 * control inside, Tab goes straight to that control and the browser scrolls the container from there (arrows, Page Up and
 * Page Down); without one, the container itself must take focus or a keyboard cannot reach the hidden content. It follows
 * content that changes at run time. A container that holds focus keeps it until it blurs, so a control that appears never
 * drops the reader's place.
 */
export function useScrollFocus(): ContainerFocus {
  return useContainerFocus('scroll');
}

/**
 * The tabIndex of a panel that a control shows (a tab panel): 0 while it holds no tab stop, else undefined. Text alone
 * must stay reachable from the control; with a control inside, Tab goes straight to it and no ring surrounds the panel.
 */
export function usePanelFocus(): ContainerFocus {
  return useContainerFocus('panel');
}

function useContainerFocus(kind: 'scroll' | 'panel'): ContainerFocus {
  const [focusable, setFocusable] = useState(kind === 'panel');

  // A ref and not an effect: the element can come, go and come again while the component stays (a tab panel with asChild).
  const focusRef = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return undefined;
      if (kind === 'scroll') regions.add(el);
      const canObserve =
        typeof ResizeObserver !== 'undefined' && typeof MutationObserver !== 'undefined';

      // Streaming text changes many times per frame; one measure per frame is enough.
      let frame = 0;
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
      };
      let stopWatching: (() => void) | undefined;
      function update() {
        if (!el) return;
        // In a hidden view no control is operable, and Tab does not come here. The last answer stays until the view shows
        // again. Only a hidden container watches the elements around it.
        if (!isReachable(el)) {
          if (canObserve) stopWatching ??= watchForReveal(el, schedule);
          return;
        }
        stopWatching?.();
        stopWatching = undefined;
        const needed =
          kind === 'panel'
            ? !holdsOperable(el, isTabStop)
            : overflows(el) && !holdsOperable(el, isOperable);
        setFocusable(needed || el.matches(':focus'));
      }
      update();
      if (!canObserve)
        return () => {
          regions.delete(el);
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
        stopWatching?.();
        sizes.disconnect();
        nodes.disconnect();
        el.removeEventListener('transitionend', schedule);
        el.removeEventListener('blur', schedule);
        regions.delete(el);
      };
    },
    [kind],
  );

  return { focusRef, tabIndex: focusable ? 0 : undefined };
}

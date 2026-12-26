'use client';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** The least width of the diff for two columns: about 40 characters of code a side at the default size. */
const SPLIT_MIN_WIDTH = 720;

interface SplitLayout {
  /** Ref of the scrolling body, which is as wide as the diff. */
  bodyRef: RefObject<HTMLPreElement | null>;
  /** Whether the diff draws two columns now. False on the server and until the width is known. */
  split: boolean;
}

/**
 * Tells whether a diff that asks for two columns has the room for them. The two layouts order the lines differently, so
 * the change replaces the elements: it waits while focus is in the body and comes when focus leaves it.
 */
export function useSplitLayout(wanted: boolean): SplitLayout {
  const bodyRef = useRef<HTMLPreElement>(null);
  const [split, setSplit] = useState(false);
  const enteredAt = useRef(0);
  const tooNarrow = useRef(0);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el || (!wanted && !split)) return undefined;
    const fit = (first: boolean) => {
      // Layout px, so the answer does not follow the app zoom. A hidden diff has no width and keeps its layout.
      const width = el.offsetWidth;
      if (wanted && width === 0) return;
      if (el.contains(el.ownerDocument.activeElement)) return;
      const next = wanted && width >= SPLIT_MIN_WIDTH && (split || width > tooNarrow.current);
      if (next === split) return;
      // Two columns can be taller than one and bring a scrollbar that takes the room they need. The width at which that
      // happened does not count again, or the layout would go back and forth.
      if (next) enteredAt.current = width;
      else tooNarrow.current = first ? enteredAt.current : 0;
      setSplit(next);
    };
    fit(true);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => fit(false));
    observer.observe(el);
    // The next element has focus only after this event.
    let frame = 0;
    const onFocusOut = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fit(false));
    };
    el.addEventListener('focusout', onFocusOut);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener('focusout', onFocusOut);
    };
  }, [wanted, split]);
  return { bodyRef, split };
}

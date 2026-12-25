'use client';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

interface StackedAction {
  /** Ref of the box that holds the text and the action. */
  rowRef: RefObject<HTMLDivElement | null>;
  /** Ref of the text beside the action. Its min-width in the layout beside the action is the least width it keeps. */
  textRef: RefObject<HTMLDivElement | null>;
  /** Ref of the action. It keeps its own width (w-max) in both layouts, so the answer does not depend on the current one. */
  actionRef: RefObject<HTMLDivElement | null>;
  /** The width of the action when it does not fit beside the text; undefined when it fits. */
  actionWidth: number | undefined;
}

/** Tells when an action no longer fits beside a text that keeps a least width, so the component can put it under the text. */
export function useStackedAction(enabled: boolean): StackedAction {
  const rowRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const [actionWidth, setActionWidth] = useState<number>();
  useLayoutEffect(() => {
    const row = rowRef.current;
    const text = textRef.current;
    const action = actionRef.current;
    if (!enabled || !row || !text || !action || typeof ResizeObserver === 'undefined')
      return undefined;
    let textMin = 0;
    let gap = 0;
    const fit = () => {
      // A text may give up its least width once the action is under it, and the gap may change: the last ones count.
      textMin = Number.parseFloat(getComputedStyle(text).minWidth) || textMin;
      gap = Number.parseFloat(getComputedStyle(row).columnGap) || gap;
      // Layout px (clientWidth, offsetWidth), so the answer does not follow the app zoom. Both are rounded: a row one
      // pixel short still fits, or one that is as wide as its content could go back and forth.
      const width = action.offsetWidth;
      setActionWidth(row.clientWidth + 1 < textMin + gap + width ? width : undefined);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    ro.observe(action);
    return () => ro.disconnect();
  }, [enabled]);
  return { rowRef, textRef, actionRef, actionWidth: enabled ? actionWidth : undefined };
}

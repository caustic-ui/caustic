'use client';
import { useLayoutEffect, useState, type RefObject } from 'react';

export type IndicatorShape = 'squircle' | 'full' | 'none';

export interface IndicatorBox {
  x: number;
  y: number;
  w: number;
  h: number;
  r: string;
  shape: IndicatorShape;
}

/**
 * The box of the selected child in the container's padding-box coordinates (physical, so RTL needs nothing extra),
 * in whole pixels to match how the browser snaps the painted edge. Null until the first measure: render the thumb
 * only when it is not null, so it never slides in on mount. `_key` is the selection. The hook does not read it: the owner
 * re-renders when the selection changes, and the layout pass after that commit measures the new box.
 */
export function useIndicator(
  root: RefObject<HTMLElement | null>,
  items: string,
  selected: string,
  _key: unknown,
): IndicatorBox | null {
  const [box, setBox] = useState<IndicatorBox | null>(null);
  // No dependency list: this runs after every commit of the owner, so the box follows a new selection in the same layout
  // pass that renders it. The observer is rebuilt on each pass, which also observes items mounted since the last one.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const measure = () => {
      const sel = el.querySelector<HTMLElement>(selected);
      if (!sel) {
        setBox(null);
        return;
      }
      // Prefer untransformed offset geometry when the item is a direct offset child of the container so active press
      // scaling (scale: 0.98) on the clicked item never shrinks the measured sliding thumb box.
      const direct = sel.offsetParent === el;
      const c = direct ? null : el.getBoundingClientRect();
      const s = direct ? null : sel.getBoundingClientRect();
      const x = direct
        ? sel.offsetLeft
        : Math.round((s?.left ?? 0) - (c?.left ?? 0) - el.clientLeft);
      const y = direct ? sel.offsetTop : Math.round((s?.top ?? 0) - (c?.top ?? 0) - el.clientTop);
      const w = direct
        ? sel.offsetWidth
        : Math.round((s?.right ?? 0) - (c?.left ?? 0) - el.clientLeft) - x;
      const h = direct
        ? sel.offsetHeight
        : Math.round((s?.bottom ?? 0) - (c?.top ?? 0) - el.clientTop) - y;
      const cs = getComputedStyle(sel);
      const r = cs.borderTopLeftRadius;
      const rPx = Number.parseFloat(r);
      // Detect pill (rounded-full) and square (rounded-none) items so the sliding thumb omits rounded-(--thumb-r) and
      // instead applies rounded-full / rounded-none directly — matching base.css's :not([class~="rounded-full"])
      // corner-shape: squircle exclusion with zero jump between moving and resting states.
      const shape: IndicatorShape =
        sel.classList.contains('rounded-full') || (Number.isFinite(rPx) && rPx >= 900)
          ? 'full'
          : sel.classList.contains('rounded-none') || rPx === 0
            ? 'none'
            : 'squircle';
      // A DOM without layout (jsdom, linkedom) reports undefined offsets, so the box is NaN. NaN never equals itself, so the
      // state would change on every render; no measurable box means no indicator.
      if (![x, y, w, h].every(Number.isFinite)) {
        setBox(null);
        return;
      }
      const next: IndicatorBox = { x, y, w, h, r, shape };
      setBox((prev) =>
        prev &&
        prev.x === next.x &&
        prev.y === next.y &&
        prev.w === next.w &&
        prev.h === next.h &&
        prev.r === next.r &&
        prev.shape === next.shape
          ? prev
          : next,
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll(items).forEach((n) => ro.observe(n));
    return () => ro.disconnect();
  });
  return box;
}

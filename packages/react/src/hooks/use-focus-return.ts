'use client';
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { getFocusableElements, takesFocus } from '../lib/focusable.ts';

/** The trail of each open layer that has no trigger, by the element of the layer. */
const layerTrails = new WeakMap<Element, RefObject<readonly HTMLElement[]>>();

/** A menu, a popover or a dialog that is playing its exit: it leaves the page in a moment. */
const LEAVING = ':is([role=menu], [role=dialog], [role=alertdialog])[data-state=closed]';

/** A tab that is not selected: most tab lists select a tab when it takes the focus. Its list hands the focus to the right one. */
const OTHER_TAB = '[role=tab][aria-selected=false]';

/** The control that opened a menu, a popover or a dialog. Radix ties the two with ids. */
function triggerOf(layer: Element): HTMLElement | null {
  if (!layer.matches('[role=menu], [role=dialog], [role=alertdialog]')) return null;
  const controls = layer.id
    ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(layer.id)}"]`)
    : null;
  if (controls) return controls;
  // A menu that is closing: its trigger controls nothing any more, but still names it.
  const name = layer.role === 'menu' ? layer.getAttribute('aria-labelledby') : null;
  return name ? document.getElementById(name) : null;
}

/**
 * Where focus is now, then every element around it. A layer is in a portal, so from its edge the trail goes on at the
 * control that opened it.
 */
function focusTrail(): readonly HTMLElement[] {
  if (typeof document === 'undefined') return [];
  const trail: HTMLElement[] = [];
  let at = document.activeElement;
  while (at instanceof HTMLElement && at !== document.body && !trail.includes(at)) {
    trail.push(at);
    const known = layerTrails.get(at);
    if (known) return [...trail, ...known.current];
    at = triggerOf(at) ?? at.parentElement;
  }
  return trail;
}

interface FocusReturn {
  /** Ref of the element of the layer. */
  layerRef: (layer: HTMLElement | null) => void;
  /** Call when the layer has closed. True when it moved the focus. */
  returnFocus: () => boolean;
}

/**
 * Gives focus back to the element that had it when the layer opened, also when state opened the layer and no trigger is
 * known. When that element is gone, focus goes to the control that opened the menu or popover it was in, else to the first
 * control of the nearest element around it that is left. Focus that already went somewhere else stays there.
 */
export function useFocusReturn(isOpen: boolean): FocusReturn {
  // Read while rendering: in the commit an autofocus child takes the focus, and the opener may leave the page.
  const [opening, setOpening] = useState(() => ({ isOpen, trail: isOpen ? focusTrail() : [] }));
  if (opening.isOpen !== isOpen)
    setOpening({ isOpen, trail: isOpen ? focusTrail() : opening.trail });

  const trailRef = useRef(opening.trail);
  useLayoutEffect(() => {
    trailRef.current = opening.trail;
  }, [opening.trail]);

  const layerRef = useCallback((layer: HTMLElement | null) => {
    if (layer) layerTrails.set(layer, trailRef);
  }, []);
  const returnFocus = useCallback(() => {
    const active = document.activeElement;
    if (active !== null && active !== document.body) return false;
    return trailRef.current.some(
      (el, i) =>
        el.isConnected &&
        !el.closest(LEAVING) &&
        !el.matches(OTHER_TAB) &&
        (takesFocus(el) || (i > 0 && getFocusableElements(el).some(takesFocus))),
    );
  }, []);
  return { layerRef, returnFocus };
}

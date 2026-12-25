'use client';
import { useCallback, useMemo, useRef } from 'react';

interface KeyReveal {
  /** Call before a key moves the active option. */
  byKey: () => void;
  /** Call when the pointer moves it: the list must not scroll under the pointer. */
  byPointer: () => void;
  /** Ref of the active option only. */
  activeRef: (option: HTMLElement | null) => void;
}

/**
 * Keeps the active option of a list in view while the arrow keys move it. For a list that marks the active option with
 * aria-activedescendant: focus stays in the text field, so the browser does not scroll to the option on its own.
 */
export function useKeyReveal(): KeyReveal {
  const keyed = useRef(false);
  // The ref runs in the commit that makes the option the active one.
  const activeRef = useCallback((option: HTMLElement | null) => {
    if (!option || !keyed.current) return;
    keyed.current = false;
    option.scrollIntoView({ block: 'nearest' });
  }, []);
  return useMemo(
    () => ({
      byKey: () => {
        keyed.current = true;
      },
      byPointer: () => {
        keyed.current = false;
      },
      activeRef,
    }),
    [activeRef],
  );
}

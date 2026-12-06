'use client';

import { useCallback, useLayoutEffect, useRef, type Ref, type RefCallback } from 'react';

/** Assigns a DOM node or handle to a React callback or mutable object ref, returning any cleanup callback. */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): (() => void) | undefined {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : undefined;
  }
  if (ref && typeof ref === 'object') {
    ref.current = value;
  }
  return undefined;
}

/** Combines internal and forwarded React refs into a single callback ref, preserving React 19 cleanup callbacks. */
export function mergeRefs<T>(...refs: readonly (Ref<T> | undefined)[]): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: (() => void)[] = [];
    let hasCleanup = false;
    for (const ref of refs) {
      const cleanup = assignRef(ref, node);
      if (cleanup) {
        hasCleanup = true;
        cleanups.push(cleanup);
      } else if (node !== null && ref) {
        // React 19 skips calling callback(null) when a cleanup is returned, so reset non-cleanup refs here.
        cleanups.push(() => {
          assignRef(ref, null);
        });
      }
    }
    if (!hasCleanup) return undefined;
    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  };
}

/** Returns a stable callback ref across renders that forwards to the latest refs and preserves React 19 cleanups. */
export function useMergedRefs<T>(...refs: readonly (Ref<T> | undefined)[]): RefCallback<T> {
  const refsRef = useRef(refs);
  useLayoutEffect(() => {
    refsRef.current = refs;
  });
  return useCallback((node: T | null) => mergeRefs(...refsRef.current)(node), []);
}

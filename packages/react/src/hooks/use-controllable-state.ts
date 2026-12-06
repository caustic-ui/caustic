'use client';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/** Options of `useControllableState`. */
export interface ControllableStateOptions<T> {
  value?: T | undefined;
  defaultValue: T;
  onChange?: ((next: T) => void) | undefined;
}

/** Sets the state to a value, or to a function of the previous value. */
export type ControllableSetter<T> = (next: T | ((prev: T) => T)) => void;

/** True when the setter got an updater function rather than a value (the test the setter always made). */
function isUpdater<T>(next: T | ((prev: T) => T)): next is (prev: T) => T {
  return typeof next === 'function';
}

/**
 * Controlled/uncontrolled state in one hook.
 * - controlled when `value` is not undefined; `onChange` reports every requested change
 * - uncontrolled otherwise, starting from `defaultValue`
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): readonly [T, ControllableSetter<T>] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = value !== undefined ? value : inner;
  const ref = useRef(current);
  useLayoutEffect(() => {
    ref.current = current;
  });
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = isUpdater(next) ? next(ref.current) : next;
      if (Object.is(resolved, ref.current)) return;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

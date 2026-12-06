'use client';
import { useCallback, useLayoutEffect, useState } from 'react';

export interface PresenceEntry<T> {
  key: string;
  item: T;
  /** False while the item is leaving: render it with `data-state="closed"` and an exit animation. */
  present: boolean;
}

/** No exited keys. One shared empty set, so the first render and the first state agree on it. */
const NO_KEYS: ReadonlySet<string> = new Set<string>();

/**
 * The entries for `items`, plus each entry of `shown` that is no longer an item and has not exited, at the place it had.
 * `shown` is the entry list of the previous render, leaving entries included.
 */
function buildEntries<T>(
  items: readonly T[],
  keyOf: (item: T) => string,
  shown: readonly PresenceEntry<T>[],
  gone: ReadonlySet<string>,
): PresenceEntry<T>[] {
  const keys = new Set(items.map(keyOf));
  const entries: PresenceEntry<T>[] = items.map((item) => ({
    key: keyOf(item),
    item,
    present: true,
  }));
  shown.forEach((entry, i) => {
    if (keys.has(entry.key) || gone.has(entry.key)) return;
    entries.splice(Math.min(i, entries.length), 0, { ...entry, present: false });
  });
  return entries;
}

/** The exited keys that are still in `entries`. A key that has left the list is forgotten, so it can come back as a new item. */
function keepGone<T>(
  gone: ReadonlySet<string>,
  entries: readonly PresenceEntry<T>[],
): ReadonlySet<string> {
  const live = new Set(entries.map((entry) => entry.key));
  const kept = new Set<string>();
  gone.forEach((key) => {
    if (live.has(key)) kept.add(key);
  });
  return kept.size === gone.size ? gone : kept;
}

/**
 * Whether two entry lists hold the same keys, in the same state, with the same items (Object.is). Comparing items keeps
 * `shown` on the latest render, so a leaving entry shows the item it had in the last render before it left.
 */
function sameEntries<T>(a: readonly PresenceEntry<T>[], b: readonly PresenceEntry<T>[]): boolean {
  return (
    a.length === b.length &&
    a.every((entry, i) => {
      const other = b[i];
      return (
        other !== undefined &&
        other.key === entry.key &&
        other.present === entry.present &&
        Object.is(other.item, entry.item)
      );
    })
  );
}

/**
 * Keeps removed items rendered until their exit has played, for lists that unmount items themselves (Radix Presence
 * does this for Radix parts). Returns the items to render: the current ones in order, plus each removed one at the
 * place it had, with `present: false`. Call `exited(key)` from the leaving element's `onAnimationEnd` (check
 * `event.target === event.currentTarget`); a guard drops it after `duration-slow` if no animation ends. Pair with
 * `useFlip` so the rows after it slide up once it is gone.
 *
 * `items` must keep their identity between renders while they do not change (props, state, or `useMemo`). An item object
 * built afresh in every render never matches the last one, and the update this hook makes during render never settles.
 */
export function usePresence<T>(
  items: readonly T[],
  keyOf: (item: T) => string,
): { entries: PresenceEntry<T>[]; exited: (key: string) => void } {
  const [gone, setGone] = useState<ReadonlySet<string>>(NO_KEYS);
  // The entries the last render drew. Kept in state, not in a ref, because this render reads them.
  const [shown, setShown] = useState<PresenceEntry<T>[]>(() =>
    buildEntries(items, keyOf, [], NO_KEYS),
  );
  const entries = buildEntries(items, keyOf, shown, gone);
  const kept = keepGone(gone, entries);
  // Derived state from props: an update made during render runs this function again before the commit. The guards make
  // that second pass match, so it stops after one extra pass.
  if (!sameEntries(entries, shown)) setShown(entries);
  if (kept !== gone) setGone(kept);

  const exited = useCallback((key: string) => {
    setGone((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, []);

  const leaving = entries
    .filter((e) => !e.present)
    .map((e) => e.key)
    .join('\n');
  useLayoutEffect(() => {
    if (!leaving) return undefined;
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--cs-duration-slow')
      .trim();
    const value = Number.parseFloat(raw);
    const wait = Number.isFinite(value)
      ? raw.endsWith('ms')
        ? value
        : raw.endsWith('s')
          ? value * 1000
          : value
      : 400;
    const timer = window.setTimeout(() => leaving.split('\n').forEach(exited), wait + 100);
    return () => window.clearTimeout(timer);
  }, [leaving, exited]);

  return { entries, exited };
}

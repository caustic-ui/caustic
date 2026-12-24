'use client';
import { useCallback, useLayoutEffect, useRef } from 'react';

/** Why the system may open a fold: something in it needs the person (`attention`), or a link or search leads into it (`navigate`). */
export type RevealOn = 'attention' | 'navigate';

/** One fold the system asks to open. */
export interface Reveal {
  readonly id: string;
  readonly reason: RevealOn;
}

/**
 * Reports the folds whose `revealOn` was just set, or changed its reason. It only ever opens: a signal that is cleared
 * reports nothing, and a signal that stays set does not open a fold the person closed. Clear it and set it again to open
 * the fold once more.
 */
export function useReveals(
  folds: readonly { readonly id: string; readonly revealOn?: RevealOn | undefined }[],
  open: (reveals: readonly Reveal[]) => void,
): void {
  const seen = useRef<ReadonlyMap<string, RevealOn>>(new Map());
  useLayoutEffect(() => {
    const before = seen.current;
    const now = new Map<string, RevealOn>();
    for (const { id, revealOn } of folds) if (revealOn !== undefined) now.set(id, revealOn);
    seen.current = now;
    const fresh = [...now].flatMap(([id, reason]) =>
      before.get(id) === reason ? [] : [{ id, reason }],
    );
    if (fresh.length > 0) open(fresh);
  });
}

/** `useReveals` for a component that is one fold. */
export function useReveal(revealOn: RevealOn | undefined, open: (reason: RevealOn) => void): void {
  useReveals([{ id: 'fold', revealOn }], ([reveal]) => {
    if (reveal !== undefined) open(reveal.reason);
  });
}

/**
 * For a root that keeps one list of open folds while each fold reports its own signal: joins the reveals of one commit, so
 * two folds that open together do not overwrite each other. The returned function is stable.
 */
export function useRevealQueue(
  open: (reveals: readonly Reveal[]) => void,
): (id: string, reason: RevealOn) => void {
  const waiting = useRef<Reveal[]>([]);
  const latest = useRef(open);
  useLayoutEffect(() => {
    latest.current = open;
  });
  return useCallback((id: string, reason: RevealOn) => {
    waiting.current.push({ id, reason });
    if (waiting.current.length > 1) return;
    queueMicrotask(() => {
      const reveals = waiting.current;
      waiting.current = [];
      latest.current(reveals);
    });
  }, []);
}

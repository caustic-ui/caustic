'use client';
// Caps how many moving orbs show at once, per kind. The first to join a kind's queue takes a slot.
// When one leaves, the next in line takes it. Orbs past the cap stay still in the same pose.
// The queue lives in this module, so the cap holds across every component.
// With reduced motion, nothing moves.

import { useEffect, useId, useSyncExternalStore } from 'react';
import { useMotionReduced } from '../lib/motion-presets.tsx';

/** Kinds of moving orbs that share a cap: `mark` for a flowing mark, `progress` for a progress orb */
export type AttentionLiveKind = 'mark' | 'progress';

/** Moving orbs allowed at once, per kind */
const ATTENTION_LIVE_LIMIT: Readonly<Record<AttentionLiveKind, number>> = {
  mark: 3,
  progress: 8,
};

const queues: Record<AttentionLiveKind, string[]> = {
  mark: [],
  progress: [],
};
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Puts a token in line for a kind. A token already in line stays where it is. */
function joinAttentionLive(kind: AttentionLiveKind, token: string): void {
  const queue = queues[kind];
  if (queue.includes(token)) return;
  queue.push(token);
  notify();
}

/** Takes a token out of line. The one behind it moves up. */
function leaveAttentionLive(kind: AttentionLiveKind, token: string): void {
  const queue = queues[kind];
  const at = queue.indexOf(token);
  if (at < 0) return;
  queue.splice(at, 1);
  notify();
}

/** Whether a token holds one of the moving slots for its kind */
function isAttentionLive(kind: AttentionLiveKind, token: string): boolean {
  const at = queues[kind].indexOf(token);
  return at >= 0 && at < ATTENTION_LIVE_LIMIT[kind];
}

/** Asks for a moving slot. `wanted` false keeps the orb out of line. Returns true when it may move now. */
export function useAttentionLive(kind: AttentionLiveKind, wanted: boolean): boolean {
  const token = useId();
  const reduced = useMotionReduced();
  const want = wanted && !reduced;
  useEffect(() => {
    if (!want) return undefined;
    joinAttentionLive(kind, token);
    return () => {
      leaveAttentionLive(kind, token);
    };
  }, [kind, token, want]);
  const live = useSyncExternalStore(
    subscribe,
    () => isAttentionLive(kind, token),
    () => false,
  );
  return want && live;
}

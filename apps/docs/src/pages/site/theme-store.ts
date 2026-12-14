import { useSyncExternalStore } from 'react';
import {
  DEFAULT_THEME,
  decodeTheme,
  hasSharedTheme,
  sameInputs,
  sameTheme,
  sanitizeTheme,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';

/*
 * The theme a visitor is shaping, shared by the landing page's teaser and the
 * Theme page. It is one module-level value with subscribers, so a change made
 * on the landing page is already there when the Theme page mounts. It is
 * mirrored to sessionStorage and validated on read, so a reload of either page
 * keeps it for the tab. A share link (?t=...) wins over the stored value.
 * Nothing leaves the browser.
 *
 * The undo history lives here too, in memory only. Changes that carry the same
 * tag and follow each other closely (a drag of one control) count as one step.
 * Only the theme inputs are history: which appearance is shown or edited and
 * what is locked change without a step, and undo leaves them as they are.
 */

const STORAGE_KEY = 'caustic.theme-inputs.v2';
const HISTORY_LIMIT = 100;
const COALESCE_MS = 800;

export interface ThemeSnapshot {
  readonly state: ThemeState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

function readShared(): ThemeState | null {
  try {
    const query = new URLSearchParams(window.location.search);
    return hasSharedTheme(query) ? decodeTheme(query) : null;
  } catch {
    return null;
  }
}

function readStored(): ThemeState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const data: unknown = JSON.parse(raw);
    return sanitizeTheme(data);
  } catch {
    // Storage can be blocked or hold something else; the theme then starts at the defaults.
    return DEFAULT_THEME;
  }
}

function readInitial(): ThemeState {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  return readShared() ?? readStored();
}

let current: ThemeState = readInitial();
let past: readonly ThemeState[] = [];
let future: readonly ThemeState[] = [];
let lastTag: string | undefined;
let lastAt = 0;
let snapshot: ThemeSnapshot = { state: current, canUndo: false, canRedo: false };
const SERVER_SNAPSHOT: ThemeSnapshot = { state: DEFAULT_THEME, canUndo: false, canRedo: false };
const listeners = new Set<() => void>();

function publish(): void {
  snapshot = { state: current, canUndo: past.length > 0, canRedo: future.length > 0 };
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Kept in memory.
  }
  for (const listener of listeners) listener();
}

export function getTheme(): ThemeState {
  return current;
}

/**
 * Re-reads `?t=` / `?uf=` / `?mf=` from the current URL after client-side SPA
 * navigation (e.g. from `/` to `/theme?t=...`). No-op if the URL carries no
 * shared theme or matches the current state.
 */
export function syncSharedThemeFromLocation(): void {
  if (typeof window === 'undefined') return;
  const shared = readShared();
  if (!shared || sameTheme(shared, current)) return;
  current = shared;
  past = [];
  future = [];
  lastTag = undefined;
  publish();
}

/**
 * Set the theme. A tag names the control that changed it: repeated changes
 * with one tag inside a short window are one undo step.
 */
export function updateTheme(next: ThemeState, tag?: string): void {
  if (sameTheme(next, current)) return;
  if (sameInputs(next, current)) {
    current = next;
    publish();
    return;
  }
  const now = Date.now();
  const coalesce =
    tag !== undefined && tag === lastTag && now - lastAt < COALESCE_MS && past.length > 0;
  if (!coalesce) past = [...past, current].slice(-HISTORY_LIMIT);
  future = [];
  lastTag = tag;
  lastAt = now;
  current = next;
  publish();
}

export function undoTheme(): void {
  const previous = past[past.length - 1];
  if (!previous) return;
  past = past.slice(0, -1);
  future = [current, ...future];
  current = withView(previous);
  lastTag = undefined;
  publish();
}

export function redoTheme(): void {
  const next = future[0];
  if (!next) return;
  future = future.slice(1);
  past = [...past, current];
  current = withView(next);
  lastTag = undefined;
  publish();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ThemeSnapshot {
  return snapshot;
}

function getServerSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

/** A history entry with the view of the present: appearance, focus and locks are not undone. */
function withView(entry: ThemeState): ThemeState {
  return { ...entry, appearance: current.appearance, focus: current.focus, locks: current.locks };
}

/** The shared theme with its history flags, for a component on either page. */
export function useTheme(): ThemeSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

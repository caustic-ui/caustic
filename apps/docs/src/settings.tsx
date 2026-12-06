import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
  type JSX,
} from 'react';

// Global display controls: theme and density. They write to <html> so every
// component (and the foundation pages) reacts through tokens, never through props.
export type Theme = 'light' | 'dark';
export function isTheme(v: unknown): v is Theme {
  return v === 'light' || v === 'dark';
}
interface Settings {
  theme: Theme;
  compact: boolean;
}
interface Ctx extends Settings {
  set: (patch: Partial<Settings>) => void;
}

const KEY = 'caustic-docs-settings-polar';
const SETTINGS_EVENT = 'caustic:settings';
const DEFAULT_SETTINGS: Settings = { theme: 'dark', compact: false };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const stored: unknown = JSON.parse(raw);
    if (!isRecord(stored)) return DEFAULT_SETTINGS;
    const { theme, compact } = stored;
    return {
      theme: isTheme(theme) ? theme : DEFAULT_SETTINGS.theme,
      compact: typeof compact === 'boolean' ? compact : DEFAULT_SETTINGS.compact,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

let cachedRaw: string | null = null;
let cachedSnap: Settings = DEFAULT_SETTINGS;

function getClientSnapshot(): Settings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSnap = parseSettings(raw);
    }
    return cachedSnap;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getServerSnapshot(): Settings {
  return DEFAULT_SETTINGS;
}

function subscribeSettings(listener: () => void): () => void {
  const onChange = () => listener();
  window.addEventListener('storage', onChange);
  window.addEventListener(SETTINGS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SETTINGS_EVENT, onChange);
  };
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }): JSX.Element {
  const s = useSyncExternalStore(subscribeSettings, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = s.theme;
    if (s.compact) root.dataset.density = 'compact';
    else delete root.dataset.density;
  }, [s]);

  const set = useCallback((patch: Partial<Settings>) => {
    const next: Settings = { ...getClientSnapshot(), ...patch };
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnap = next;
    try {
      window.localStorage.setItem(KEY, serialized);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }, []);

  const value = useMemo<Ctx>(() => ({ ...s, set }), [s, set]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const c = useContext(SettingsContext);
  if (!c) throw new Error('SettingsProvider missing');
  return c;
}

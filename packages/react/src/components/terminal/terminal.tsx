'use client';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { LoaderCircle } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import { type BlockRadius } from '../../lib/common-props.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { Skeleton } from '../skeleton/skeleton.tsx';
import {
  terminalDotVariants,
  terminalHeaderVariants,
  terminalStatusVariants,
  terminalVariants,
  terminalViewportVariants,
  type TerminalSize,
  type TerminalState,
  type TerminalVariant,
} from './terminal.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Theme palette shape compatible with xterm.js ITheme and canvas/WebGL terminal renderers. */
export interface TerminalTheme {
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selectionBackground: string;
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

const TOKEN_MAP: readonly (readonly [keyof TerminalTheme, string])[] = [
  ['background', '--cs-color-surface'],
  ['foreground', '--cs-color-text'],
  ['cursor', '--cs-color-text'],
  ['cursorAccent', '--cs-color-surface'],
  ['selectionBackground', '--cs-color-terminal-selection'],
  ['black', '--cs-color-terminal-black'],
  ['red', '--cs-color-terminal-red'],
  ['green', '--cs-color-terminal-green'],
  ['yellow', '--cs-color-terminal-yellow'],
  ['blue', '--cs-color-terminal-blue'],
  ['magenta', '--cs-color-terminal-magenta'],
  ['cyan', '--cs-color-terminal-cyan'],
  ['white', '--cs-color-terminal-white'],
  ['brightBlack', '--cs-color-terminal-bright-black'],
  ['brightRed', '--cs-color-terminal-bright-red'],
  ['brightGreen', '--cs-color-terminal-bright-green'],
  ['brightYellow', '--cs-color-terminal-bright-yellow'],
  ['brightBlue', '--cs-color-terminal-bright-blue'],
  ['brightMagenta', '--cs-color-terminal-bright-magenta'],
  ['brightCyan', '--cs-color-terminal-bright-cyan'],
  ['brightWhite', '--cs-color-terminal-bright-white'],
];

const EMPTY_TERMINAL_THEME: TerminalTheme = {
  background: '',
  foreground: '',
  cursor: '',
  cursorAccent: '',
  selectionBackground: '',
  black: '',
  red: '',
  green: '',
  yellow: '',
  blue: '',
  magenta: '',
  cyan: '',
  white: '',
  brightBlack: '',
  brightRed: '',
  brightGreen: '',
  brightYellow: '',
  brightBlue: '',
  brightMagenta: '',
  brightCyan: '',
  brightWhite: '',
};

/** Reads the computed Caustic terminal tokens from an element (or documentElement). */
export function readTerminalTheme(el?: Element | null): TerminalTheme {
  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') {
    return { ...EMPTY_TERMINAL_THEME };
  }
  const node = el ?? document.documentElement;
  const style = getComputedStyle(node);
  const out: TerminalTheme = { ...EMPTY_TERMINAL_THEME };
  for (const [key, cssVar] of TOKEN_MAP) {
    out[key] = style.getPropertyValue(cssVar).trim();
  }
  return out;
}

/**
 * Returns the current Caustic terminal token palette in the xterm.js theme shape.
 * Re-reads whenever the nearest data-theme, data-contrast, or OS color scheme changes.
 */
export function useTerminalTheme(target?: RefObject<HTMLElement | null>): TerminalTheme {
  const [theme, setTheme] = useState<TerminalTheme>(() =>
    readTerminalTheme(target?.current ?? null),
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const refresh = () => {
      const next = readTerminalTheme(target?.current ?? null);
      setTheme((prev) => {
        for (const [key] of TOKEN_MAP) {
          if (prev[key] !== next[key]) return next;
        }
        return prev;
      });
    };
    refresh();

    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-contrast', 'style', 'class'],
    });
    const host = target?.current?.closest('[data-theme], [data-contrast]');
    if (host && host !== document.documentElement) {
      observer.observe(host, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-contrast', 'style', 'class'],
      });
    }

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      mq?.removeEventListener('change', refresh);
    };
  }, [target]);

  return theme;
}

interface TerminalContextValue {
  size: TerminalSize;
  state: TerminalState;
  readOnly: boolean;
}

const TerminalContext = createContext<TerminalContextValue>({
  size: 'md',
  state: 'live',
  readOnly: false,
});

export interface TerminalProps extends ComponentProps<'div'> {
  /** Accessible name of the terminal region. Required. */
  'aria-label': string;
  /** Frame density: md (default, header 36 / pad 12 / status 28) or sm (header 32 / pad 8 / status 24). */
  size?: TerminalSize;
  /** Connection lifecycle state; drives the status dot, viewport dimming and cursor hiding. Default live. */
  state?: TerminalState;
  /** Output-only view: hides cursor and suppresses forwarded input. Default false. */
  readOnly?: boolean;
  /** Frame emphasis: framed (surface + edge + radius, default) or bare (viewport only). */
  variant?: TerminalVariant;
  /** Frame corner radius (BlockRadius, default md). Ignored when variant="bare". */
  radius?: BlockRadius;
}

/**
 * Framed container for an embedded interactive terminal renderer (such as xterm.js).
 * Caustic does not ship a terminal renderer; mount the renderer into TerminalViewport and pass useTerminalTheme().
 */
export function Terminal({
  'aria-label': ariaLabel,
  size = 'md',
  state = 'live',
  readOnly = false,
  variant = emphasisDefault.Terminal,
  radius = 'md',
  className,
  children,
  ...props
}: TerminalProps): JSX.Element {
  const ctx = useMemo<TerminalContextValue>(
    () => ({ size, state, readOnly }),
    [size, state, readOnly],
  );
  return (
    <TerminalContext.Provider value={ctx}>
      <div
        role="group"
        aria-label={ariaLabel}
        data-slot="terminal"
        data-size={size}
        data-state={state}
        data-variant={variant}
        data-readonly={readOnly || undefined}
        className={cn(terminalVariants({ variant, radius }), className)}
        {...props}
      >
        {children}
      </div>
    </TerminalContext.Provider>
  );
}

export interface TerminalHeaderProps extends ComponentProps<'div'> {
  /** Trailing action controls (for example New session / Close icon buttons). */
  actions?: ReactNode;
}

/** Optional header bar of a Terminal, holding session Tabs or a title and trailing actions. */
export function TerminalHeader({
  actions,
  className,
  children,
  ...props
}: TerminalHeaderProps): JSX.Element {
  const { size } = useContext(TerminalContext);
  const hasActions = actions !== null && actions !== undefined && actions !== false;
  return (
    <div
      data-slot="terminal-header"
      className={cn(terminalHeaderVariants({ size }), className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-8">{children}</div>
      {hasActions && (
        <div data-slot="terminal-actions" className="flex shrink-0 items-center gap-4">
          {actions}
        </div>
      )}
    </div>
  );
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function moveFocusOutOfViewport(viewport: HTMLElement, backwards: boolean): void {
  const focusables = [...document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (el) => !viewport.contains(el) && el.offsetParent !== null,
  );
  if (focusables.length === 0) return;
  const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)];
  const currentIdx = all.findIndex((el) => el === viewport || viewport.contains(el));
  if (backwards) {
    for (let i = currentIdx - 1; i >= 0; i -= 1) {
      const candidate = all[i];
      if (candidate && !viewport.contains(candidate) && candidate.offsetParent !== null) {
        candidate.focus();
        return;
      }
    }
    focusables.at(-1)?.focus();
  } else {
    for (let i = currentIdx + 1; i < all.length; i += 1) {
      const candidate = all[i];
      if (candidate && !viewport.contains(candidate) && candidate.offsetParent !== null) {
        candidate.focus();
        return;
      }
    }
    focusables[0]?.focus();
  }
}

export interface TerminalViewportProps extends ComponentProps<'div'> {
  /** Key that moves focus out of the viewport to prevent a keyboard trap (Shift moves backward). Default "F6"; pass null to disable. */
  releaseKey?: string | null;
  /** Fill remaining height inside the Terminal frame. When false, height is derived from rows × 18px. Default true. */
  fill?: boolean;
  /** Visible row count when fill is false (each row is 18px line-height). Default 10. */
  rows?: number;
}

const ROW_HEIGHT_PX = 18;

/** Mount target for the terminal renderer. Forwards ref and handles releaseKey focus escape. */
export function TerminalViewport({
  releaseKey = 'F6',
  fill = true,
  rows = 10,
  className,
  style,
  onKeyDown,
  ref,
  children,
  ...props
}: TerminalViewportProps): JSX.Element {
  const { size, state, readOnly } = useContext(TerminalContext);
  const localRef = useRef<HTMLDivElement | null>(null);
  const attachRef = useMergedRefs(localRef, ref);
  const dimmed = state === 'disconnected' || state === 'exited';
  const padPx = size === 'sm' ? 16 : 24;
  const fixedHeight = fill ? undefined : `${Math.max(1, rows) * ROW_HEIGHT_PX + padPx}px`;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (releaseKey && e.key === releaseKey && localRef.current) {
      e.preventDefault();
      e.stopPropagation();
      moveFocusOutOfViewport(localRef.current, e.shiftKey);
    }
  };

  return (
    <div
      ref={attachRef}
      data-slot="terminal-viewport"
      data-state={state}
      data-readonly={readOnly || undefined}
      data-release-key={releaseKey ?? undefined}
      onKeyDown={handleKeyDown}
      className={cn(terminalViewportVariants({ size, fill, dimmed }), className)}
      style={fixedHeight ? { ...style, height: fixedHeight } : style}
      {...props}
    >
      {state === 'connecting' && (children === undefined || children === null) ? (
        <div className="flex flex-col gap-8" aria-hidden="true">
          <Skeleton className="h-12 w-[55%]" />
          <Skeleton className="h-12 w-[78%]" />
          <Skeleton className="h-12 w-[42%]" />
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export interface TerminalStatusProps extends ComponentProps<'div'> {
  /** Trailing content outside the live region (such as grid size "80×24" or a Reconnect button). */
  end?: ReactNode;
  /** Show the lifecycle status dot (or spinner while connecting). Default true. */
  dot?: boolean;
}

/** Optional status bar of a Terminal. Announces status text via a polite live region while keeping end outside it. */
export function TerminalStatus({
  end,
  dot = true,
  className,
  children,
  ...props
}: TerminalStatusProps): JSX.Element {
  const { size, state } = useContext(TerminalContext);
  const hasEnd = end !== null && end !== undefined && end !== false;
  return (
    <div
      data-slot="terminal-status"
      className={cn(
        terminalStatusVariants({ size, disconnected: state === 'disconnected' }),
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-8">
        {dot &&
          (state === 'connecting' ? (
            <LoaderCircle
              data-slot="terminal-status-dot"
              aria-hidden="true"
              className="size-icon-caption shrink-0 animate-spinner motion-reduce:animate-none"
            />
          ) : (
            <span
              aria-hidden="true"
              data-slot="terminal-status-dot"
              className={terminalDotVariants({ state })}
            />
          ))}
        <span role="status" aria-live="polite" className="min-w-0 truncate">
          {children}
        </span>
      </div>
      {hasEnd && (
        <div
          data-slot="terminal-status-end"
          className="flex shrink-0 items-center gap-8 tabular-nums"
        >
          {end}
        </div>
      )}
    </div>
  );
}

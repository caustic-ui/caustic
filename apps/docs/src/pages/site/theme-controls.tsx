import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type JSX,
  type ReactNode,
} from 'react';
import {
  fontHref,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { FitScreen } from './skin.tsx';
import { cssVars } from './tokens.ts';
import { ensureFontLoaded, getFontsVersion, subscribeFonts, syncUploadedFonts } from './theme-fonts.ts';
import { themeStyle } from './theme-model.ts';

/*
 * The pieces the landing page's teaser and the theme tool share: one real
 * screen themed by the inputs, a live themed region and a group of option
 * buttons. The tool's own scrolling board is here too.
 */

/** Changes when a font stylesheet or an uploaded font file loads, fails or leaves. */
export function useFontsVersion(): number {
  return useSyncExternalStore(subscribeFonts, getFontsVersion, () => 0);
}

/**
 * Loads the fonts the theme names, when it names any: the stylesheet of a
 * library or custom font, and a font face per uploaded file that this page
 * load has the bytes of. Nothing is fetched for the defaults.
 */
export function useThemeFonts(state: ThemeState): void {
  const ui = fontHref(state.uiFont);
  const mono = fontHref(state.monoFont);
  const version = useFontsVersion();
  useEffect(() => {
    ensureFontLoaded(ui);
    ensureFontLoaded(mono);
  }, [ui, mono]);
  const { uiFont, monoFont } = state;
  useEffect(() => {
    syncUploadedFonts([uiFont, monoFont]);
  }, [uiFont, monoFont, version]);
}

/**
 * A real screen in one appearance of the visitor's theme. The wrapper carries
 * the inputs and the derived text and density variables as inline custom
 * properties; FitScreen inside sets data-theme, where the token file resolves
 * every colour and shadow again from those inputs, and `.cx-skin` derives the
 * radii and the Tailwind twins again.
 */
export function ThemedScreen({
  state,
  mode,
  width,
  children,
}: {
  state: ThemeState;
  mode: Mode;
  /** The width the screen is laid out at before it is scaled to the frame. */
  width: number;
  children: ReactNode;
}): JSX.Element {
  useThemeFonts(state);
  return (
    <div className="cx-themed" style={themeStyle(state, mode)}>
      <FitScreen width={width} theme={mode}>
        {children}
      </FitScreen>
    </div>
  );
}

interface BoardFit {
  /** The scale that fits the layout width into the frame. */
  readonly zoom: number;
  /** The frame's height in the layout's own px: the least height the screen is given. */
  readonly rows: number;
}

/** How a layout of `width` by `height` fits the frame it is given. */
function useBoardFit(width: number, height: number): { ref: (node: HTMLDivElement | null) => void; fit: BoardFit } {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [fit, setFit] = useState<BoardFit>({ zoom: 0.5, rows: height });
  const last = useRef<BoardFit>({ zoom: 0.5, rows: height });
  useEffect(() => {
    if (!frame) return undefined;
    const measure = (): void => {
      // The frame keeps its scrollbar gutter, so this width does not change when the board starts to scroll.
      const zoom = Math.min(1, frame.clientWidth / width);
      if (zoom <= 0) return;
      const rows = Math.max(height, Math.floor(frame.clientHeight / zoom));
      if (Math.abs(zoom - last.current.zoom) < 0.0005 && rows === last.current.rows) return;
      last.current = { zoom, rows };
      setFit(last.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frame, width, height]);
  return { ref: setFrame, fit };
}

/** Marks a body-level overlay that a live board opened and that carries the board's theme. */
const LAYER_ATTR = 'data-cx-board-layer';

/** The attributes by which a trigger names the overlay it opened. */
const OPENER_ATTRS = ['aria-controls', 'aria-describedby', 'aria-owns'] as const;

/** The element outside `layer` that names something inside it as its popup, listbox or description. */
function openerOf(layer: HTMLElement): Element | null {
  for (const element of document.querySelectorAll('[aria-controls], [aria-describedby], [aria-owns]')) {
    if (layer.contains(element)) continue;
    for (const attr of OPENER_ATTRS) {
      for (const id of (element.getAttribute(attr) ?? '').split(/\s+/)) {
        if (id === '') continue;
        const target = document.getElementById(id);
        if (target && layer.contains(target)) return element;
      }
    }
  }
  return null;
}

/** The custom properties of a theme style, as name and value pairs. */
function customProps(style: CSSProperties): readonly (readonly [string, string])[] {
  const out: (readonly [string, string])[] = [];
  for (const [name, value] of Object.entries(style)) {
    if (!name.startsWith('--')) continue;
    if (typeof value === 'string' || typeof value === 'number') out.push([name, String(value)]);
  }
  return out;
}

/**
 * Gives the overlays a live board opens the board's theme.
 *
 * Caustic's overlays (Menu, Select, Popover, Tooltip, Dialog, Sheet, DatePicker,
 * Combobox) render through a portal with no container, so they land on the
 * document body, outside the board's skin and in the tool's own dark
 * appearance. The library offers no container prop or context to point them
 * elsewhere. So this watches the body for new children and, when one was
 * opened from inside the board (its trigger names it, or, for an overlay with
 * no trigger such as a controlled dialog, the last click, Enter or Space was in
 * the board), marks it as a layer of the board: data-theme and the same inline
 * inputs as the skin, with the radii and Tailwind twins derived again in
 * theme-tool.css. An overlay opened from such a layer is a layer too. The
 * layers stay on the body, so they are themed but not scaled with the board.
 */
function useBoardLayers(skin: HTMLElement | null, mode: Mode, style: CSSProperties): void {
  const layers = useRef(new Set<HTMLElement>());
  const names = useRef<readonly string[]>([]);
  const theme = useRef({ mode, style });

  // Runs after every render: the theme may have changed under the open layers.
  useLayoutEffect(() => {
    theme.current = { mode, style };
    const props = customProps(style);
    const next = props.map(([name]) => name);
    for (const layer of layers.current) {
      if (!layer.isConnected) {
        layers.current.delete(layer);
        continue;
      }
      layer.setAttribute('data-theme', mode);
      for (const name of names.current) if (!next.includes(name)) layer.style.removeProperty(name);
      for (const [name, value] of props) layer.style.setProperty(name, value);
    }
    names.current = next;
  });

  useEffect(() => {
    if (!skin) return undefined;
    const owned = layers.current;
    let lastPress: Node | null = null;
    const inBoard = (node: Node | null): boolean => {
      if (!node) return false;
      if (skin.contains(node)) return true;
      for (const layer of owned) if (layer.contains(node)) return true;
      return false;
    };
    // Only a press that activates something counts: any other key (a tool shortcut, say) forgets the last one.
    const onPointer = (event: PointerEvent): void => {
      lastPress = event.target instanceof Node ? event.target : null;
    };
    const onKey = (event: KeyboardEvent): void => {
      const activates = event.key === 'Enter' || event.key === ' ';
      lastPress = activates && event.target instanceof Node ? event.target : null;
    };
    const adopt = (layer: HTMLElement): void => {
      const now = theme.current;
      const props = customProps(now.style);
      layer.setAttribute(LAYER_ATTR, '');
      layer.setAttribute('data-theme', now.mode);
      for (const [name, value] of props) layer.style.setProperty(name, value);
      names.current = props.map(([name]) => name);
      owned.add(layer);
    };
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement) || owned.has(node)) continue;
          const opener = openerOf(node);
          if (inBoard(opener ?? lastPress)) adopt(node);
        }
        for (const node of record.removedNodes) {
          if (node instanceof HTMLElement) owned.delete(node);
        }
      }
    });
    observer.observe(document.body, { childList: true });
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('keydown', onKey, true);
      for (const layer of owned) {
        layer.removeAttribute(LAYER_ATTR);
        layer.removeAttribute('data-theme');
        for (const name of names.current) layer.style.removeProperty(name);
      }
      owned.clear();
    };
  }, [skin]);
}

/**
 * One board of the theme tool: a real screen in one appearance of the theme,
 * laid out at `width` and scaled to its frame. Unlike ThemedScreen, the frame
 * scrolls: the screen is at least as tall as the frame, and when a wider font,
 * a larger type scale or a roomier density makes it taller, the rest is reached
 * by scrolling the board, not cut off.
 *
 * A board with nothing to pick is live: the screen inside can be hovered,
 * focused, clicked and typed into, and the frame is a named region that is not
 * a tab stop itself (its content is, and moving focus scrolls it). A board that
 * is a target (`onPick`: the appearance not being edited in Compare) and a
 * thumbnail stay inert, and the frame is the one focusable element.
 *
 * As a thumbnail (`thumb`) the frame does not scroll: it shows the top 16:10 of
 * the screen and is a button that calls `onPick`.
 */
export function BoardScreen({
  state,
  mode,
  width,
  height,
  label,
  thumb = false,
  onPick,
  children,
}: {
  state: ThemeState;
  mode: Mode;
  /** The size the screen is laid out at before it is scaled to the frame. */
  width: number;
  height: number;
  label: string;
  /** A thumbnail: the frame is cut at 16:10 instead of scrolling, and is a button. */
  thumb?: boolean;
  /** A click on the board, or Enter while it has focus. The caller also offers the same action as a button. */
  onPick?: (() => void) | undefined;
  children: ReactNode;
}): JSX.Element {
  const { ref, fit } = useBoardFit(width, height);
  const [skin, setSkin] = useState<HTMLDivElement | null>(null);
  const live = !thumb && onPick === undefined;
  const style = themeStyle(state, mode);
  useBoardLayers(live ? skin : null, mode, style);
  const layout: CSSProperties = {
    ...cssVars({ '--cx-tt-board-h': `${fit.rows}px` }),
    width: fit.zoom < 1 ? width : '100%',
    zoom: fit.zoom,
  };
  return (
    <div
      ref={ref}
      className="cx-tt-board-frame"
      role={thumb ? 'button' : 'region'}
      aria-label={label}
      tabIndex={live ? undefined : 0}
      data-thumb={thumb ? '' : undefined}
      data-pick={onPick ? '' : undefined}
      data-live={live ? '' : undefined}
      onClick={onPick}
      onKeyDown={(event) => {
        if (!onPick || event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || (thumb && event.key === ' ')) {
          event.preventDefault();
          onPick();
        }
      }}
    >
      <div
        ref={setSkin}
        className="cx-skin cx-tt-board-skin"
        data-theme={mode}
        style={style}
        aria-hidden={live ? undefined : true}
        inert={!live}
      >
        <div className="cx-tt-board-fit" style={layout}>
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * A live, interactive region in one appearance of the theme, for content that
 * is not a scaled screen (the component gallery). One element is the token
 * scope: data-theme, the skin and the inline inputs together.
 */
export function ThemeScope({
  state,
  mode,
  className,
  children,
}: {
  state: ThemeState;
  mode: Mode;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  useThemeFonts(state);
  return (
    <div
      className={`cx-skin font-ui text-body text-text${className ? ` ${className}` : ''}`}
      data-theme={mode}
      style={themeStyle(state, mode)}
    >
      {children}
    </div>
  );
}

export interface ChipOption<Id extends string> {
  readonly id: Id;
  readonly label: string;
}

/** One input as a group of toggle buttons. Each is a native button, so Tab and Space or Enter work. */
export function ChipAxis<Id extends string>({
  name,
  options,
  value,
  glyph,
  onPick,
}: {
  name: string;
  options: readonly ChipOption<Id>[];
  /** The chosen option, or undefined when the current theme matches none of them. */
  value: Id | undefined;
  glyph: (id: Id) => ReactNode;
  onPick: (id: Id) => void;
}): JSX.Element {
  return (
    <div className="cx-axis" role="group" aria-label={name}>
      <div className="cx-axis-head">
        <span className="cx-axis-name">{name}</span>
      </div>
      <div className="cx-opts">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="cx-opt"
            aria-pressed={option.id === value}
            onClick={() => onPick(option.id)}
          >
            <span className="cx-opt-glyph" aria-hidden="true">
              {glyph(option.id)}
            </span>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type JSX,
  type ReactNode,
} from 'react';
import { Button, PortalContainerContext } from '@caustic-ui/react';
import { fontHref, type Mode, type ThemeState } from '@caustic-ui/tokens/theme-input';
import { FitScreen } from './skin.tsx';
import { cssVars } from './tokens.ts';
import {
  ensureFontLoaded,
  getFontsVersion,
  subscribeFonts,
  syncUploadedFonts,
} from './theme-fonts.ts';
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
    if (version >= 0) syncUploadedFonts([uiFont, monoFont]);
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
function useBoardFit(
  width: number,
  height: number,
): { ref: (node: HTMLDivElement | null) => void; fit: BoardFit } {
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

/**
 * One board of the theme tool: a real screen in one appearance of the theme,
 * laid out at `width` and scaled to its frame. Unlike ThemedScreen, the frame
 * scrolls: the screen is at least as tall as the frame, and when a wider font,
 * a larger type scale or a roomier density makes it taller, the rest is reached
 * by scrolling the board, not cut off.
 *
 * Overlays opened by a live board (Menu, Select, Popover, Tooltip, Dialog,
 * Sheet) mount into a sibling portal host via PortalContainerContext, carrying
 * the board's data-theme and theme custom properties without being clipped by
 * the board frame or scaled by zoom.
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
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const live = !thumb && onPick === undefined;
  const style = themeStyle(state, mode);
  const layout: CSSProperties = {
    ...cssVars({ '--cx-tt-board-h': `${fit.rows}px` }),
    width: fit.zoom < 1 ? width : '100%',
    zoom: fit.zoom,
  };
  return (
    <>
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
          className="cx-skin cx-tt-board-skin"
          data-theme={mode}
          style={style}
          aria-hidden={live ? undefined : true}
          inert={!live}
        >
          <div className="cx-tt-board-fit" style={layout}>
            <PortalContainerContext value={live ? portalHost : null}>
              {children}
            </PortalContainerContext>
          </div>
        </div>
      </div>
      {live ? (
        <div ref={setPortalHost} className="cx-skin cx-tt-portal" data-theme={mode} style={style} />
      ) : null}
    </>
  );
}

/**
 * A live, interactive region in one appearance of the theme, for content that
 * is not a scaled screen (the component gallery). One element is the token
 * scope: data-theme, the skin and the inline inputs together, plus a scoped
 * portal host so overlays opened from gallery cards stay in the theme.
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
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  useThemeFonts(state);
  const style = themeStyle(state, mode);
  return (
    <div
      className={`cx-skin font-ui text-body text-text${className ? ` ${className}` : ''}`}
      data-theme={mode}
      style={style}
    >
      <PortalContainerContext value={portalHost}>{children}</PortalContainerContext>
      <div ref={setPortalHost} className="cx-skin cx-tt-portal" data-theme={mode} style={style} />
    </div>
  );
}

export interface ChipOption<Id extends string> {
  readonly id: Id;
  readonly label: string;
}

/** One input as a group of Caustic toggle buttons. */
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
          <Button
            key={option.id}
            variant={option.id === value ? 'soft' : 'outline'}
            size="sm"
            aria-pressed={option.id === value}
            iconStart={
              <span className="cx-opt-glyph" aria-hidden="true">
                {glyph(option.id)}
              </span>
            }
            onClick={() => onPick(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

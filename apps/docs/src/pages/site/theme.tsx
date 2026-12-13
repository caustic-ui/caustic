import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type JSX,
} from 'react';
import {
  Columns,
  Download,
  Ellipsis,
  Maximize,
  Minimize2,
  Moon,
  PanelRight,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Undo2,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  EmptyState,
  FloatingBar,
  FloatingBarGroup,
  FloatingBarItem,
  FloatingBarSeparator,
  IconButton,
  Menu,
  MenuGroup,
  MenuItem,
  SegmentedControl,
  SegmentedControlItem,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TokenDiff,
  Tooltip,
  TooltipProvider,
} from '@caustic-ui/react';
import tokens from '@caustic-ui/tokens/tokens';
import {
  HUE_NAMES,
  changesOf,
  colourVars,
  modesOf,
  withAppearance,
  withFocus,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { navigate, SITE_NAV, type SiteNavItem } from '../../router.ts';
import { CausticMark } from '../../brand.tsx';
import { cssVars } from './tokens.ts';
import { SITE_HREF } from './chrome.tsx';
import { ContrastWarning } from './theme-contrast.tsx';
import { BoardScreen, useThemeFonts } from './theme-controls.tsx';
import { ExportDialog } from './theme-export.tsx';
import { Gallery } from './theme-gallery.tsx';
import { HUE_ROLE, randomizeTheme } from './theme-model.ts';
import { ThemePanel, type PanelReveal } from './theme-panel.tsx';
import { THEME_SCREENS } from './theme-screens.tsx';
import {
  getTheme,
  redoTheme,
  syncSharedThemeFromLocation,
  undoTheme,
  updateTheme,
  useTheme,
} from './theme-store.ts';
import './site.css';
import './theme-tool.css';

/*
 * The theme tool: a full-viewport editor. It follows Caustic's contextual
 * product shell (an open work stage beside an inspector rail, under one row of
 * top chrome, each pane with its own scroll): the preview is the stage on the
 * left, the controls are the inspector on the right.
 *
 * The chrome is built from Caustic components and token utilities inside one
 * data-theme="dark" root that keeps the neutral inputs, so the tool is never
 * tinted by the theme being made. Only the preview (boards, gallery, ramps)
 * and the small samples in the panel carry the theme.
 *
 * A theme is a few inputs: a background tint, a text tint and a shadow
 * strength per appearance, and shared hues, corner, type and density.
 * Lightness never moves, so contrast and layout hold. Contrast is measured
 * live for both appearances; the top bar says nothing while every checked pair
 * passes and shows one warning when pairs fail.
 *
 * One choice in the top bar, Light or Dark, sets both what the preview shows
 * and which appearance the colour and depth controls edit. Compare puts both
 * boards side by side and marks the edited one.
 *
 * One screen in one appearance is live: it can be hovered, focused, clicked
 * and typed into (see BoardScreen). In Compare only the edited board is live;
 * the thumbnails of All are not. A "Skip to controls" button before the boards
 * shows on focus and takes the keyboard past the screen.
 *
 * Fullscreen gives the preview the whole window: the top bar goes, the stage's
 * tab row stays, the top bar's tools move into a floating toolbar at the bottom, and the panel becomes an overlay that the Controls button, the
 * keyboard or the pointer at the end edge opens (see ThemePanel).
 */

type ViewId = 'screens' | 'components' | 'ramps' | 'changes';

const MODE_LABEL: Readonly<Record<Mode, string>> = { light: 'Light', dark: 'Dark' };

/** The size every board is laid out at before it is scaled to its frame. */
const BOARD_HEIGHT = 900;

/** The choice of the screen switcher that shows every screen at once. */
const ALL_SCREENS = 'all';

function viewOf(value: string): ViewId | undefined {
  return value === 'screens' || value === 'components' || value === 'ramps' || value === 'changes'
    ? value
    : undefined;
}

function titleCase(text: string): string {
  return text.slice(0, 1).toUpperCase() + text.slice(1);
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Keys that belong to the element they are typed into. */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable ||
    // A listbox, a menu and a closed select match the letters typed on them, and a dialog owns its keys.
    target.closest(
      '[role="menu"], [role="listbox"], [role="combobox"], [role="dialog"], [role="alertdialog"]',
    ) !== null
  );
}

/** The border-box height of an element, kept current; 0 until it is measured. */
function useHeight(): readonly [measureRef: (node: HTMLDivElement | null) => void, height: number] {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!node) return undefined;
    const measure = (): void => setHeight(Math.round(node.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [setNode, height] as const;
}

/** Asks the browser for real fullscreen. It may refuse or not offer it; the tool's own mode does not depend on it. */
function requestBrowserFullscreen(): void {
  try {
    if (!document.fullscreenEnabled || document.fullscreenElement) return;
    document.documentElement.requestFullscreen().catch(() => undefined);
  } catch {
    // No Fullscreen API here: the mode still fills the window.
  }
}

function exitBrowserFullscreen(): void {
  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  } catch {
    // Nothing to leave.
  }
}

function randomize(): void {
  updateTheme(randomizeTheme(getTheme()));
}

function edit(mode: Mode): void {
  updateTheme(withFocus(getTheme(), mode));
}

/**
 * Dialogs, menus, popovers and tooltips are portalled to the document body,
 * outside the tool's own data-theme root. While the tool is mounted the
 * document is dark too, so they match the chrome; the docs app's own choice is
 * put back when the tool unmounts.
 */
function useDarkDocument(): void {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.dataset['theme'];
    root.dataset['theme'] = 'dark';
    return () => {
      if (before === undefined) delete root.dataset['theme'];
      else root.dataset['theme'] = before;
    };
  }, []);
}

// ── Preview views ────────────────────────────────────────────────────────────

/** One screen of the registry. It takes no theme, so a theme change restyles it without rendering it again. */
const ScreenBody = memo(function ScreenBody({ id }: { id: string }): JSX.Element | null {
  const item = THEME_SCREENS.find((entry) => entry.id === id);
  if (!item) return null;
  const { Screen } = item;
  return <Screen />;
});

/** Every screen at once, in the edited appearance: a grid of thumbnails, each a button that opens its screen alone. */
function AllBoards({
  state,
  onOpen,
}: {
  state: ThemeState;
  onOpen: (id: string) => void;
}): JSX.Element {
  return (
    <div className="cx-tt-stagebox">
      <div className="cx-tt-all">
        {THEME_SCREENS.map((item) => (
          <div className="cx-tt-board" key={item.id}>
            <BoardScreen
              state={state}
              mode={state.focus}
              width={item.width}
              height={BOARD_HEIGHT}
              label={`Open the ${item.label} screen`}
              thumb
              onPick={() => onOpen(item.id)}
            >
              <ScreenBody id={item.id} />
            </BoardScreen>
            <div className="flex h-control-sm items-center">
              <span className="text-caption text-text-secondary">{item.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** `fill` (fullscreen): the boards take the whole stage, edge to edge, with no canvas, frame or caption around them. */
function Boards({
  state,
  screen,
  fill,
}: {
  state: ThemeState;
  screen: string;
  fill: boolean;
}): JSX.Element {
  const active = THEME_SCREENS.find((item) => item.id === screen) ?? THEME_SCREENS[0];
  const modes = modesOf(state.appearance);
  const compare = modes.length > 1;
  return (
    <div className="cx-tt-stagebox" data-fill={fill || undefined}>
      <div className="cx-tt-boards" data-count={modes.length}>
        {modes.map((mode) => {
          const edited = state.focus === mode;
          return (
            <div className="cx-tt-board" key={mode} data-edited={(compare && edited) || undefined}>
              <BoardScreen
                state={state}
                mode={mode}
                width={active ? active.width : 1440}
                height={BOARD_HEIGHT}
                label={
                  compare && !edited
                    ? `${active ? active.label : ''} screen, ${mode}. Press Enter to edit this appearance.`
                    : `${active ? active.label : ''} screen, ${mode}, interactive`
                }
                onPick={compare && !edited ? () => edit(mode) : undefined}
              >
                <ScreenBody id={active ? active.id : ''} />
              </BoardScreen>
              <div className="flex h-control-sm items-center gap-8">
                {compare && !edited ? (
                  <Button variant="ghost" size="xs" onClick={() => edit(mode)}>
                    Edit {mode}
                  </Button>
                ) : (
                  <span className="text-caption text-text-secondary">{MODE_LABEL[mode]}</span>
                )}
                {compare && edited ? <Badge>Editing</Badge> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface Ramp {
  readonly label: string;
  readonly note: string;
  /** The primitive family: --cs-<prefix>-<step>. */
  readonly prefix: string;
  /** The appearance whose inputs resolve the ramp. */
  readonly mode: Mode;
  readonly steps: readonly string[];
}

const RAMPS: readonly Ramp[] = [
  {
    label: 'Neutral, light',
    note: 'Background to 400, text from 500',
    prefix: 'gray-light',
    mode: 'light',
    steps: Object.keys(tokens.grayLight),
  },
  {
    label: 'Neutral, dark',
    note: 'Background to 400, text from 500',
    prefix: 'gray-dark',
    mode: 'dark',
    steps: Object.keys(tokens.grayDark),
  },
  ...HUE_NAMES.map((name): Ramp => ({
    label: titleCase(name),
    note: HUE_ROLE[name],
    prefix: name,
    mode: 'light',
    steps: Object.keys(tokens.hues[name]?.[1] ?? {}),
  })),
];

/** The two neutral ladders, each from its own appearance's tints, and the nine shared hue ramps, resolved live. */
function Ramps({ state }: { state: ThemeState }): JSX.Element {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-bg p-24">
      <div className="mx-auto flex max-w-page-lg flex-col gap-16">
        {RAMPS.map((ramp) => (
          <div className="flex flex-wrap items-start gap-x-16 gap-y-8" key={ramp.prefix}>
            <div className="flex w-(--cs-size-section-text-min) flex-none flex-col">
              <span className="text-body font-medium text-text">{ramp.label}</span>
              <span className="text-caption text-text-tertiary">{ramp.note}</span>
            </div>
            <div
              className="flex min-w-(--cs-size-popover-sm) flex-1 flex-col gap-4"
              role="group"
              aria-label={`${ramp.label} steps`}
            >
              {/* Only the swatches sit in the ramp's own appearance; the labels stay in the tool's. */}
              <div
                className="flex gap-2"
                aria-hidden="true"
                data-theme={ramp.mode}
                style={cssVars(colourVars(state, ramp.mode))}
              >
                {ramp.steps.map((step) => (
                  <i
                    key={step}
                    className="h-32 min-w-0 flex-1 rounded-xs bg-(--cx-swatch) shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]"
                    style={cssVars({ '--cx-swatch': `var(--cs-${ramp.prefix}-${step})` })}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                {ramp.steps.map((step) => (
                  <span
                    key={step}
                    className="min-w-0 flex-1 truncate text-center text-caption tabular-nums text-text-tertiary"
                  >
                    {step}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The inputs that differ from the defaults. */
function Changes({ state }: { state: ThemeState }): JSX.Element {
  const rows = changesOf(state).map((change) => ({
    name: change.name,
    from: change.from,
    to: change.to,
  }));
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-bg p-24">
      <div className="mx-auto flex max-w-page-md flex-col">
        {rows.length > 0 ? (
          <TokenDiff rows={rows} aria-label="Changed inputs" />
        ) : (
          <EmptyState size="sm" title="No changes" description="These are the Caustic defaults." />
        )}
      </div>
    </div>
  );
}

/** The site pages the top bar links to. The brand link covers the product page. */
const SITE_LINKS: readonly SiteNavItem[] = SITE_NAV.filter(
  (item) => item.id === 'docs' || item.id === 'pricing',
);

// ── Page ─────────────────────────────────────────────────────────────────────

export function ThemePage(): JSX.Element {
  const { state, canUndo, canRedo } = useTheme();
  const [view, setView] = useState<ViewId>('screens');
  const [screen, setScreen] = useState(THEME_SCREENS[0]?.id ?? '');
  const [exporting, setExporting] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [reveal, setReveal] = useState<PanelReveal>('closed');
  const [tabRowRef, tabRowHeight] = useHeight();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const enterRef = useRef<HTMLSpanElement | null>(null);
  const exitRef = useRef<HTMLDivElement | null>(null);
  // Under this width the panel is a sheet over the preview and the top bar takes two rows.
  const drawer = useMediaQuery('(max-width: 900px)');
  useEffect(() => {
    syncSharedThemeFromLocation();
  }, []);
  useThemeFonts(state);
  useDarkDocument();

  const compare = state.appearance === 'both';
  const changeCount = changesOf(state).length;

  // The button that switches the mode leaves with its bar. When it held keyboard focus, focus goes to the button
  // that switches back; a pointer or a bare F leaves focus where it was.
  const refocus = useRef(false);
  const enterFullscreen = useCallback((): void => {
    refocus.current = (enterRef.current?.querySelector(':focus-visible') ?? null) !== null;
    setFullscreen(true);
    setReveal('closed');
    requestBrowserFullscreen();
  }, []);
  const leaveFullscreen = useCallback((): void => {
    refocus.current = (exitRef.current?.querySelector(':focus-visible') ?? null) !== null;
    setFullscreen(false);
    setReveal('closed');
    exitBrowserFullscreen();
  }, []);

  // Leaving the browser's fullscreen (its own Esc, a system gesture) leaves the mode.
  useEffect(() => {
    const onChange = (): void => {
      if (!document.fullscreenElement) {
        setFullscreen(false);
        setReveal('closed');
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      exitBrowserFullscreen();
    };
  }, []);

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (fullscreen ? exitRef : enterRef).current
      ?.querySelector<HTMLButtonElement>(fullscreen ? 'button[data-exit]' : 'button')
      ?.focus();
  }, [fullscreen]);

  // Undo, redo, Randomize and fullscreen from the keyboard, unless the keys belong to a text field or a dialog or
  // sheet is open.
  const overlay = exporting || (drawer && panelOpen);
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (overlay || isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === 'escape') {
        // An open menu, select, popover or tooltip takes Escape first and marks the event.
        if (!fullscreen || event.defaultPrevented) return;
        if (reveal !== 'closed') setReveal('closed');
        else leaveFullscreen();
        return;
      }
      if ((event.metaKey || event.ctrlKey) && !event.altKey && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) redoTheme();
        else undoTheme();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (key === 'r') {
        event.preventDefault();
        randomize();
      } else if (event.repeat) {
        // A held F or P switches once.
      } else if (key === 'f') {
        event.preventDefault();
        if (fullscreen) leaveFullscreen();
        else enterFullscreen();
      } else if (key === 'p' && fullscreen) {
        // Controls: the sheet on a narrow window, the overlay panel otherwise.
        event.preventDefault();
        if (drawer) setPanelOpen(true);
        else setReveal(reveal === 'closed' ? 'pinned' : 'closed');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, fullscreen, reveal, drawer, enterFullscreen, leaveFullscreen]);

  // Past the live screen to the controls: the sheet on a narrow window, the overlay panel in fullscreen (the panel
  // takes focus when it opens), the docked panel's chosen tab otherwise.
  const skipToControls = (): void => {
    if (drawer) setPanelOpen(true);
    else if (fullscreen) setReveal('pinned');
    else
      rootRef.current
        ?.querySelector<HTMLElement>('.cx-tt-panel-body [role="tab"][aria-selected="true"]')
        ?.focus();
  };

  const brand = (
    <div className="flex min-w-0 items-center gap-8">
      <Button asChild variant="ghost" size="sm">
        <a
          href={SITE_HREF.landing}
          aria-label="Caustic, to the product page"
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            )
              return;
            event.preventDefault();
            navigate(SITE_HREF.landing);
          }}
        >
          <CausticMark size={16} />
          Caustic
        </a>
      </Button>
      <Separator orientation="vertical" />
      <h1 className="m-0 truncate px-8 text-body font-medium text-text">Customize</h1>
      {/* The rest of the site: links when the bar has one row, a menu when it has two. */}
      {drawer ? (
        <Menu
          align="start"
          size="sm"
          trigger={
            <IconButton label="Site pages" size="sm">
              <Ellipsis />
            </IconButton>
          }
        >
          <MenuGroup>
            {SITE_LINKS.map((item) => (
              <MenuItem key={item.id} onSelect={() => navigate(item.href)}>
                {item.label}
              </MenuItem>
            ))}
          </MenuGroup>
        </Menu>
      ) : (
        <nav aria-label="Site" className="flex items-center gap-2">
          {SITE_LINKS.map((item) => (
            <Button key={item.id} asChild variant="ghost" size="sm">
              <a
                href={item.href}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  )
                    return;
                  event.preventDefault();
                  navigate(item.href);
                }}
              >
                {item.label}
              </a>
            </Button>
          ))}
        </nav>
      )}
    </div>
  );

  const tools = (
    <div className="flex flex-wrap items-center gap-x-12 gap-y-8">
      <div className="flex items-center gap-4" role="group" aria-label="History">
        <Tooltip content="Undo (Ctrl or Cmd Z)">
          <IconButton label="Undo" size="sm" disabled={!canUndo} onClick={undoTheme}>
            <Undo2 />
          </IconButton>
        </Tooltip>
        <Tooltip content="Redo (Shift Ctrl or Cmd Z)">
          <IconButton label="Redo" size="sm" disabled={!canRedo} onClick={redoTheme}>
            <Redo2 />
          </IconButton>
        </Tooltip>
        <Tooltip content="Randomize every unlocked value" shortcut="R">
          {drawer ? (
            <IconButton label="Randomize unlocked values" size="sm" onClick={randomize}>
              <Sparkles />
            </IconButton>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              iconStart={<Sparkles />}
              aria-keyshortcuts="R"
              onClick={randomize}
            >
              Randomize
            </Button>
          )}
        </Tooltip>
      </div>

      <SegmentedControl
        aria-label="Appearance to preview and edit"
        size="sm"
        value={state.focus}
        onValueChange={(value) => {
          if (value === 'light' || value === 'dark') edit(value);
        }}
      >
        <SegmentedControlItem value="light" icon={<Sun />}>
          Light
        </SegmentedControlItem>
        <SegmentedControlItem value="dark" icon={<Moon />}>
          Dark
        </SegmentedControlItem>
      </SegmentedControl>

      <div className="flex items-center gap-8">
        <Switch
          size="sm"
          aria-labelledby="cx-tt-compare"
          checked={compare}
          onCheckedChange={(next) => {
            const now = getTheme();
            updateTheme(withAppearance(now, next ? 'both' : now.focus));
          }}
        />
        <span id="cx-tt-compare" className="text-small text-text-secondary">
          Compare
        </span>
      </div>
    </div>
  );

  const actions = (
    <div className="flex flex-none items-center gap-8">
      <ContrastWarning state={state} />
      <span ref={enterRef} className="flex">
        <Tooltip content="Fullscreen" shortcut="F">
          <IconButton label="Fullscreen" size="sm" aria-keyshortcuts="F" onClick={enterFullscreen}>
            <Maximize />
          </IconButton>
        </Tooltip>
      </span>
      <Button
        size="sm"
        iconStart={<Download />}
        aria-haspopup="dialog"
        onClick={() => setExporting(true)}
      >
        Export
      </Button>
    </div>
  );

  return (
    <TooltipProvider>
      <div
        ref={rootRef}
        className="cx-site flex h-dvh min-h-0 flex-col overflow-clip bg-bg font-ui text-body text-text"
        data-theme="dark"
      >
        {fullscreen ? null : drawer ? (
          <header className="flex flex-none flex-col gap-8 border-b border-border-subtle px-12 py-8">
            <div className="flex items-center justify-between gap-12">
              {brand}
              {actions}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-8">
              {tools}
              <Button
                variant="soft"
                size="sm"
                iconStart={<SlidersHorizontal />}
                aria-haspopup="dialog"
                aria-expanded={panelOpen}
                onClick={() => setPanelOpen(true)}
              >
                Controls
              </Button>
            </div>
          </header>
        ) : (
          <header className="flex h-shell-header-h flex-none items-center justify-between gap-16 border-b border-border-subtle px-12">
            {brand}
            <div className="flex items-center gap-16">
              {tools}
              <Separator orientation="vertical" />
              {actions}
            </div>
          </header>
        )}

        <div className="relative flex min-h-0 flex-1">
          <main className="flex min-w-0 flex-1 flex-col" aria-label="Preview">
            <Tabs
              aria-label="Preview"
              variant="soft"
              size="sm"
              gap="none"
              value={view}
              onValueChange={(value) => {
                const next = viewOf(value);
                if (next) setView(next);
              }}
              className="min-h-0 flex-1"
            >
              <div
                ref={tabRowRef}
                className="flex flex-none flex-wrap items-center justify-between gap-x-16 gap-y-8 border-b border-border-subtle px-12 py-8"
              >
                <TabsList aria-label="Preview">
                  <TabsTrigger value="screens">Screens</TabsTrigger>
                  <TabsTrigger value="components">Components</TabsTrigger>
                  <TabsTrigger value="ramps">Ramps</TabsTrigger>
                  <TabsTrigger value="changes" count={changeCount > 0 ? changeCount : undefined}>
                    Changes
                  </TabsTrigger>
                </TabsList>
                {view === 'screens' ? (
                  <SegmentedControl
                    aria-label="Screen"
                    size="xs"
                    value={screen}
                    onValueChange={setScreen}
                  >
                    <SegmentedControlItem value={ALL_SCREENS}>All</SegmentedControlItem>
                    {THEME_SCREENS.map((item) => (
                      <SegmentedControlItem key={item.id} value={item.id}>
                        {item.label}
                      </SegmentedControlItem>
                    ))}
                  </SegmentedControl>
                ) : null}
              </div>

              <TabsContent value="screens" className="cx-tt-canvas relative flex min-h-0 flex-1">
                {screen === ALL_SCREENS ? (
                  <AllBoards state={state} onOpen={setScreen} />
                ) : (
                  <>
                    {/* The screen is live, so Tab walks through it. This comes first and goes past it. */}
                    <div className="cx-tt-skip">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-haspopup={drawer ? 'dialog' : undefined}
                        onClick={skipToControls}
                      >
                        Skip to controls
                      </Button>
                    </div>
                    <Boards state={state} screen={screen} fill={fullscreen} />
                  </>
                )}
              </TabsContent>
              <TabsContent value="components" className="flex min-h-0 flex-1 flex-col">
                <Gallery state={state} mode={state.focus} />
              </TabsContent>
              <TabsContent value="ramps" className="flex min-h-0 flex-1 flex-col">
                <Ramps state={state} />
              </TabsContent>
              <TabsContent value="changes" className="flex min-h-0 flex-1 flex-col">
                <Changes state={state} />
              </TabsContent>
            </Tabs>
          </main>

          <ThemePanel
            state={state}
            drawer={drawer}
            open={panelOpen}
            onOpenChange={setPanelOpen}
            fullscreen={fullscreen}
            reveal={reveal}
            onReveal={setReveal}
            top={tabRowHeight}
          />

          {fullscreen ? (
            <div ref={exitRef} className="cx-tt-toolbar">
              <FloatingBar label="Customize tools" size="md">
                <FloatingBarGroup>
                  <FloatingBarItem
                    aria-label="Undo"
                    icon={<Undo2 />}
                    disabled={!canUndo}
                    onClick={undoTheme}
                  />
                  <FloatingBarItem
                    aria-label="Redo"
                    icon={<Redo2 />}
                    disabled={!canRedo}
                    onClick={redoTheme}
                  />
                  <FloatingBarItem
                    aria-label="Randomize unlocked values"
                    icon={<Sparkles />}
                    shortcut="R"
                    onClick={randomize}
                  />
                </FloatingBarGroup>
                <FloatingBarSeparator />
                <FloatingBarGroup>
                  <FloatingBarItem
                    aria-label="Light"
                    icon={<Sun />}
                    active={state.focus === 'light'}
                    onClick={() => edit('light')}
                  />
                  <FloatingBarItem
                    aria-label="Dark"
                    icon={<Moon />}
                    active={state.focus === 'dark'}
                    onClick={() => edit('dark')}
                  />
                  <FloatingBarItem
                    aria-label="Compare light and dark"
                    icon={<Columns />}
                    pressed={compare}
                    onPressedChange={(next) => {
                      const now = getTheme();
                      updateTheme(withAppearance(now, next ? 'both' : now.focus));
                    }}
                  />
                </FloatingBarGroup>
                <FloatingBarSeparator />
                <FloatingBarGroup>
                  <FloatingBarItem
                    aria-label="Controls"
                    icon={<PanelRight />}
                    shortcut="P"
                    pressed={drawer ? panelOpen : reveal === 'pinned'}
                    onPressedChange={(next) => {
                      if (drawer) setPanelOpen(next);
                      else setReveal(next ? 'pinned' : 'closed');
                    }}
                  />
                  <FloatingBarItem
                    aria-label="Export"
                    icon={<Download />}
                    aria-haspopup="dialog"
                    onClick={() => setExporting(true)}
                  />
                  <FloatingBarItem
                    data-exit=""
                    aria-label="Exit fullscreen"
                    icon={<Minimize2 />}
                    shortcut="F"
                    aria-keyshortcuts="Escape F"
                    onClick={leaveFullscreen}
                  />
                </FloatingBarGroup>
              </FloatingBar>
            </div>
          ) : null}
        </div>

        <ExportDialog state={state} open={exporting} onClose={() => setExporting(false)} />
      </div>
    </TooltipProvider>
  );
}

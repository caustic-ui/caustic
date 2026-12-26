'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type JSX,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import { IconButton, type IconButtonProps } from '../icon-button/icon-button.tsx';
import { Sheet } from '../sheet/sheet.tsx';
import {
  appShellAsideSlotVariants,
  appShellAsideVariants,
  appShellHeaderVariants,
  appShellMainVariants,
  appShellRailVariants,
  appShellSidebarHeaderVariants,
  appShellSidebarVariants,
  appShellFrameVariants,
  appShellVariants,
  type AppShellAsideWidth,
  type AppShellHeaderSpan,
  type AppShellSidebarWidth,
  type AppShellVariant,
} from './app-shell.variants.ts';

export interface AppShellContextValue {
  variant: AppShellVariant;
  headerSpan: AppShellHeaderSpan;
  sidebarWidth: AppShellSidebarWidth;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  asideOpen: boolean;
  setAsideOpen: (open: boolean) => void;
  toggleAside: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  mobileNavTitle: string;
  trafficLightInset: boolean;
  contained: boolean;
}

const AppShellContext = createContext<AppShellContextValue>({
  variant: 'flat',
  headerSpan: 'stage',
  sidebarWidth: 'sm',
  sidebarOpen: true,
  setSidebarOpen: () => {},
  toggleSidebar: () => {},
  asideOpen: true,
  setAsideOpen: () => {},
  toggleAside: () => {},
  mobileNavOpen: false,
  setMobileNavOpen: () => {},
  mobileNavTitle: 'Navigation',
  trafficLightInset: false,
  contained: false,
});

/** Tracks when sidebar children are rendered inside the mobile Sheet drawer. */
const AppShellSheetContext = createContext(false);

/** The title the app gave to the mobile navigation sheet; without one the sheet hides its default title. */
const AppShellGivenTitleContext = createContext<string | undefined>(undefined);

/** Internal host element ref used to scope the mobile navigation Sheet inside contained shells. */
const AppShellFrameElementContext = createContext<HTMLDivElement | null>(null);

/** Read the current AppShell layout state and panel toggle actions from any nested slot or control. */
export function useAppShell(): AppShellContextValue {
  return useContext(AppShellContext);
}

export interface AppShellProps extends ComponentProps<'div'> {
  /** Frame treatment: flat (hairline dividers, default), inset (rounded stage on sunken shell) or connected (desktop continuous sunken chrome). */
  variant?: AppShellVariant;
  /** Header span: stage (above main and aside, default) or full (spans the entire top row over rail and sidebar). */
  headerSpan?: AppShellHeaderSpan;
  /** Width of the desktop sidebar rail: sm (220px, default) or md (248px). */
  sidebarWidth?: AppShellSidebarWidth;
  /** Controlled open state of the desktop sidebar at 900px and wider. */
  sidebarOpen?: boolean;
  /** Initial uncontrolled open state of the desktop sidebar. Default true. */
  defaultSidebarOpen?: boolean;
  /** Fires when the desktop sidebar opens or closes. */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Controlled open state of the trailing aside at 1280px and wider. */
  asideOpen?: boolean;
  /** Initial uncontrolled open state of the trailing aside. Default true. */
  defaultAsideOpen?: boolean;
  /** Fires when the trailing aside opens or closes. */
  onAsideOpenChange?: (open: boolean) => void;
  /** Controlled open state of the mobile navigation sheet below 900px. */
  mobileNavOpen?: boolean;
  /** Initial uncontrolled open state of the mobile navigation sheet. Default false. */
  defaultMobileNavOpen?: boolean;
  /** Fires when the mobile navigation sheet opens or closes. */
  onMobileNavOpenChange?: (open: boolean) => void;
  /** Title of the mobile navigation sheet. Default: none shown; the sheet is named "Navigation". */
  mobileNavTitle?: string;
  /** Reserve macOS traffic-light safe leading padding on the active top-left header band. Default false. */
  trafficLightInset?: boolean;
  /** Constrain height to the parent container (h-full) instead of full viewport (min-h-dvh). Default false. */
  contained?: boolean;
}

/**
 * Application and desktop workspace shell with an optional 60px leading icon rail, collapsible sidebar,
 * sticky 48px header, fluid main stage and optional collapsible trailing aside.
 */
export function AppShell({
  variant,
  headerSpan,
  sidebarWidth,
  sidebarOpen,
  defaultSidebarOpen = true,
  onSidebarOpenChange,
  asideOpen,
  defaultAsideOpen = true,
  onAsideOpenChange,
  mobileNavOpen,
  defaultMobileNavOpen = false,
  onMobileNavOpenChange,
  mobileNavTitle: givenTitle,
  trafficLightInset = false,
  contained = false,
  className,
  children,
  ...props
}: AppShellProps): JSX.Element {
  const v = variant ?? 'flat';
  const span = headerSpan ?? 'stage';
  const sw = sidebarWidth ?? 'sm';
  const mobileNavTitle = givenTitle ?? 'Navigation';

  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);

  const [isSidebarOpen, setSidebarOpen] = useControllableState({
    value: sidebarOpen,
    defaultValue: defaultSidebarOpen,
    onChange: onSidebarOpenChange,
  });

  const [isAsideOpen, setAsideOpen] = useControllableState({
    value: asideOpen,
    defaultValue: defaultAsideOpen,
    onChange: onAsideOpenChange,
  });

  const [isMobileNavOpen, setMobileNavOpen] = useControllableState({
    value: mobileNavOpen,
    defaultValue: defaultMobileNavOpen,
    onChange: onMobileNavOpenChange,
  });

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(!isSidebarOpen);
  }, [isSidebarOpen, setSidebarOpen]);

  const toggleAside = useCallback(() => {
    setAsideOpen(!isAsideOpen);
  }, [isAsideOpen, setAsideOpen]);

  const ctx = useMemo<AppShellContextValue>(
    () => ({
      variant: v,
      headerSpan: span,
      sidebarWidth: sw,
      sidebarOpen: isSidebarOpen,
      setSidebarOpen,
      toggleSidebar,
      asideOpen: isAsideOpen,
      setAsideOpen,
      toggleAside,
      mobileNavOpen: isMobileNavOpen,
      setMobileNavOpen,
      mobileNavTitle,
      trafficLightInset,
      contained,
    }),
    [
      v,
      span,
      sw,
      isSidebarOpen,
      setSidebarOpen,
      toggleSidebar,
      isAsideOpen,
      setAsideOpen,
      toggleAside,
      isMobileNavOpen,
      setMobileNavOpen,
      mobileNavTitle,
      trafficLightInset,
      contained,
    ],
  );

  return (
    <AppShellContext.Provider value={ctx}>
      <AppShellGivenTitleContext.Provider value={givenTitle}>
        <AppShellFrameElementContext.Provider value={frameEl}>
          <div
            ref={setFrameEl}
            data-slot="app-shell-frame"
            className={appShellFrameVariants({ contained })}
          >
            <div
              data-slot="app-shell"
              data-variant={v}
              data-header-span={span}
              data-sidebar-width={sw}
              data-sidebar-state={isSidebarOpen ? 'open' : 'closed'}
              data-aside-state={isAsideOpen ? 'open' : 'closed'}
              data-traffic-light-inset={trafficLightInset || undefined}
              data-contained={contained || undefined}
              className={cn(appShellVariants({ variant: v, contained }), className)}
              {...props}
            >
              {children}
            </div>
          </div>
        </AppShellFrameElementContext.Provider>
      </AppShellGivenTitleContext.Provider>
    </AppShellContext.Provider>
  );
}

export interface AppShellRailProps extends ComponentProps<'nav'> {
  /** Accessible name for the workspace or module switcher rail. Default "Workspaces". */
  label?: string;
}

/** Optional far-left 60px workspace icon rail. Hidden below 900px and collapses to 0px when omitted. */
export function AppShellRail({
  label = 'Workspaces',
  className,
  ...props
}: AppShellRailProps): JSX.Element {
  const { variant, headerSpan, contained, trafficLightInset } = useContext(AppShellContext);

  return (
    <nav
      data-slot="app-shell-rail"
      data-variant={variant}
      data-header-span={headerSpan}
      aria-label={label}
      className={cn(
        appShellRailVariants({ variant, headerSpan, contained, trafficLightInset }),
        className,
      )}
      {...props}
    />
  );
}

export interface AppShellSidebarHeaderProps extends ComponentProps<'div'> {
  /** Mark the sidebar header band as a desktop window drag region while keeping controls clickable. Default false. */
  draggable?: boolean;
}

/** 48px header band at the top of AppShellSidebar matching AppShellHeader rhythm and traffic-light padding. */
export function AppShellSidebarHeader({
  draggable = false,
  className,
  ...props
}: AppShellSidebarHeaderProps): JSX.Element {
  const { variant, headerSpan, sidebarOpen, trafficLightInset } = useContext(AppShellContext);
  const inSheet = useContext(AppShellSheetContext);
  const applyInset = !inSheet && trafficLightInset && sidebarOpen && headerSpan === 'stage';
  const applyDrag = !inSheet && draggable;

  return (
    <div
      data-slot="app-shell-sidebar-header"
      data-variant={variant}
      data-traffic-light-inset={applyInset || undefined}
      data-draggable={applyDrag || undefined}
      className={cn(
        appShellSidebarHeaderVariants({
          variant,
          trafficLightInset: applyInset,
          draggable: applyDrag,
        }),
        className,
      )}
      {...props}
    />
  );
}

export interface AppShellSidebarProps extends ComponentProps<'aside'> {
  /** Optional width override for the desktop sidebar: sm (220px) or md (248px). Inherits from AppShell when omitted. */
  width?: AppShellSidebarWidth;
  /** Accessible name for the sidebar region. */
  label?: string;
  /** Accessible name of the close button of the mobile navigation sheet. Default "Close". */
  closeLabel?: string;
}

/**
 * Leading navigation sidebar in an AppShell. Docks at 900px and wider when sidebarOpen is true,
 * and opens inside a left Sheet below 900px when mobileNavOpen is true.
 */
export function AppShellSidebar({
  width,
  label = 'Primary navigation',
  closeLabel = 'Close',
  className,
  children,
  ...props
}: AppShellSidebarProps): JSX.Element {
  const {
    variant,
    headerSpan,
    sidebarWidth,
    sidebarOpen,
    contained,
    mobileNavOpen,
    setMobileNavOpen,
    mobileNavTitle,
  } = useContext(AppShellContext);
  const givenTitle = useContext(AppShellGivenTitleContext);
  const frameEl = useContext(AppShellFrameElementContext);
  const w = width ?? sidebarWidth;

  return (
    <>
      <aside
        data-slot="app-shell-sidebar"
        data-variant={variant}
        data-header-span={headerSpan}
        data-width={w}
        data-state={sidebarOpen ? 'open' : 'closed'}
        aria-label={label}
        className={cn(
          appShellSidebarVariants({ variant, headerSpan, width: w, contained, open: sidebarOpen }),
          className,
        )}
        {...props}
      >
        {children}
      </aside>
      <Sheet
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        container={contained ? frameEl : undefined}
        placement="left"
        size="sm"
        title={givenTitle ?? <span className="sr-only">{mobileNavTitle}</span>}
        closeLabel={closeLabel}
      >
        <AppShellSheetContext.Provider value={true}>{children}</AppShellSheetContext.Provider>
      </Sheet>
    </>
  );
}

export interface AppShellHeaderProps extends ComponentProps<'header'> {
  /** Mark the header band as a desktop window drag region while keeping interactive controls clickable. Default false. */
  draggable?: boolean;
}

/** Sticky 48px header band at the top of the AppShell stage or across the full desktop window width. */
export function AppShellHeader({
  draggable = false,
  className,
  ...props
}: AppShellHeaderProps): JSX.Element {
  const { variant, headerSpan, sidebarOpen, trafficLightInset } = useContext(AppShellContext);
  const applyInset = trafficLightInset && (!sidebarOpen || headerSpan === 'full');

  return (
    <header
      data-slot="app-shell-header"
      data-variant={variant}
      data-header-span={headerSpan}
      data-traffic-light-inset={applyInset || undefined}
      data-draggable={draggable || undefined}
      className={cn(
        appShellHeaderVariants({
          variant,
          headerSpan,
          trafficLightInset: applyInset,
          draggable,
        }),
        className,
      )}
      {...props}
    />
  );
}

export type AppShellMainProps = ComponentProps<'main'>;

/** Primary workspace stage inside an AppShell. Owns vertical scroll when contained is true. */
export function AppShellMain({ className, ...props }: AppShellMainProps): JSX.Element {
  const { variant, contained } = useContext(AppShellContext);
  return (
    <main
      data-slot="app-shell-main"
      data-variant={variant}
      className={cn(appShellMainVariants({ variant, contained }), className)}
      {...props}
    />
  );
}

export interface AppShellAsideProps extends ComponentProps<'aside'> {
  /** Width of the trailing aside at 1280px and wider: toc (200px, default) or inspector (320px). */
  width?: AppShellAsideWidth;
  /** Accessible name for the complementary region. */
  label?: string;
}

/** Trailing contextual rail in an AppShell. Shown at 1280px and wider when asideOpen is true. */
export function AppShellAside({
  width,
  label = 'Contextual panel',
  className,
  ...props
}: AppShellAsideProps): JSX.Element {
  const { variant, asideOpen, contained } = useContext(AppShellContext);
  const w = width ?? 'toc';

  return (
    <div className={appShellAsideSlotVariants({ variant, contained, open: asideOpen })}>
      <aside
        data-slot="app-shell-aside"
        data-variant={variant}
        data-width={w}
        data-state={asideOpen ? 'open' : 'closed'}
        aria-label={label}
        className={cn(appShellAsideVariants({ variant, width: w, contained }), className)}
        {...props}
      />
    </div>
  );
}

export interface AppShellSidebarTriggerProps extends Omit<
  IconButtonProps,
  'label' | 'children' | 'tone' | 'pressed' | 'defaultPressed' | 'onPressedChange'
> {
  /** Accessible name for the trigger button. Defaults to "Close sidebar" or "Open sidebar". */
  label?: string;
  /** Optional custom trigger icon. Defaults to PanelLeftClose / PanelLeftOpen. */
  children?: ReactNode;
}

/**
 * Standalone IconButton that toggles the desktop sidebar at 900px and wider and the mobile
 * navigation Sheet below 900px. Can be placed anywhere inside AppShell.
 */
export function AppShellSidebarTrigger({
  label,
  className,
  children,
  onClick,
  ...props
}: AppShellSidebarTriggerProps): JSX.Element {
  const { sidebarOpen, toggleSidebar, mobileNavOpen, setMobileNavOpen } =
    useContext(AppShellContext);
  const accessibleLabel = label ?? (sidebarOpen ? 'Close sidebar' : 'Open sidebar');

  return (
    <IconButton
      data-slot="app-shell-sidebar-trigger"
      data-state={sidebarOpen ? 'open' : 'closed'}
      size="sm"
      variant="ghost"
      radius="sm"
      label={accessibleLabel}
      aria-expanded={sidebarOpen}
      className={className}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        // The breakpoint follows the shell's own width (a container query), so a scaled root or an embedded shell agrees with the CSS.
        const frame = e.currentTarget.closest('[data-slot="app-shell-frame"]');
        if (frame ? frame.clientWidth >= 900 : false) {
          toggleSidebar();
        } else {
          setMobileNavOpen(!mobileNavOpen);
        }
      }}
      {...props}
    >
      {children ?? (sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />)}
    </IconButton>
  );
}

export interface AppShellAsideTriggerProps extends Omit<
  IconButtonProps,
  'label' | 'children' | 'tone' | 'pressed' | 'defaultPressed' | 'onPressedChange'
> {
  /** Accessible name for the trigger button. Defaults to "Close side panel" or "Open side panel". */
  label?: string;
  /** Optional custom trigger icon. Defaults to PanelRightClose / PanelRightOpen. */
  children?: ReactNode;
}

/** Standalone IconButton that toggles the trailing AppShellAside from anywhere inside AppShell. */
export function AppShellAsideTrigger({
  label,
  className,
  children,
  onClick,
  ...props
}: AppShellAsideTriggerProps): JSX.Element {
  const { asideOpen, toggleAside } = useContext(AppShellContext);
  const accessibleLabel = label ?? (asideOpen ? 'Close side panel' : 'Open side panel');

  return (
    <IconButton
      data-slot="app-shell-aside-trigger"
      data-state={asideOpen ? 'open' : 'closed'}
      size="sm"
      variant="ghost"
      radius="sm"
      label={accessibleLabel}
      aria-expanded={asideOpen}
      className={className}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        toggleAside();
      }}
      {...props}
    >
      {children ?? (asideOpen ? <PanelRightClose /> : <PanelRightOpen />)}
    </IconButton>
  );
}

export interface AppShellMobileTriggerProps extends Omit<
  IconButtonProps,
  'label' | 'children' | 'tone' | 'pressed' | 'defaultPressed' | 'onPressedChange'
> {
  /** Accessible name for the trigger button. Default "Open navigation". */
  label?: string;
  /** Optional custom trigger icon. Defaults to Menu. */
  children?: ReactNode;
}

/** Button shown below 900px inside AppShellHeader to toggle the mobile navigation Sheet. */
export function AppShellMobileTrigger({
  label = 'Open navigation',
  className,
  children,
  onClick,
  ...props
}: AppShellMobileTriggerProps): JSX.Element {
  const { mobileNavOpen, setMobileNavOpen } = useContext(AppShellContext);
  return (
    <IconButton
      data-slot="app-shell-mobile-trigger"
      size="sm"
      variant="ghost"
      radius="sm"
      label={label}
      aria-expanded={mobileNavOpen}
      className={cn('@min-[900px]:hidden', className)}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        setMobileNavOpen(!mobileNavOpen);
      }}
      {...props}
    >
      {children ?? <Menu />}
    </IconButton>
  );
}

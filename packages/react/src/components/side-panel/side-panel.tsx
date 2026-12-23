'use client';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { PanelLeft, PanelRight } from '../../icons/index.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { ResizeHandle } from '../resize-handle/resize-handle.tsx';
import { ScrollArea } from '../scroll-area/scroll-area.tsx';
import {
  sidePanelFooterVariants,
  sidePanelHeaderVariants,
  sidePanelTitleVariants,
  sidePanelVariants,
  sidePanelWidthClass,
  type SidePanelSize,
} from './side-panel.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

/** Default width in px (the shell pane width token) and the range the panel can be resized or set to. */
const DEFAULT_WIDTH = 352;
const BOUNDS = { min: 240, max: 480 };

export interface SidePanelProps extends Omit<ComponentProps<'aside'>, 'title' | 'children'> {
  /** Accessible name of the landmark, supplied by the app so it can be translated. */
  label: string;
  /** Region the panel sits in: start (the left column of the stage) or end (the right column). Default start. */
  placement?: 'start' | 'end';
  /** Structure, not a look: false (default) floats the panel inset from the stage; true sits it flush with the wall (no radius, no shadow, one hairline on the stage edge). */
  attached?: boolean;
  /** Part of an inset shell's frame: the panel takes the sunken frame fill, sits flush (no radius, no shadow) and draws no hairline on the stage edge, so frame and panel read as one. Use it beside the stage of `AppShell variant="inset"`. */
  frame?: boolean;
  /** Corner radius. Default md when floating, none when attached. */
  radius?: BlockRadius;
  /** Elevation shadow: none (default), sm, md or lg. */
  shadow?: Shadow;
  /** Density of the header and footer (xs, sm, md = default, lg with 56px header and normal-weight title). */
  size?: SidePanelSize;
  /** Controlled width in px, clamped to 240-480. */
  width?: number;
  /** Uncontrolled initial width in px; 352 when omitted. */
  defaultWidth?: number;
  /** Show the resize handle. Needs resizeLabel; without it no handle is rendered. */
  resizable?: boolean;
  /** Accessible name of the resize handle. */
  resizeLabel?: string;
  /** aria-valuetext builder passed to the handle. */
  formatWidthText?: (width: number) => string;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Uncontrolled initial collapsed state. */
  defaultCollapsed?: boolean;
  /** Render the collapse button. It needs collapseLabel; without it no button is rendered. */
  collapsible?: boolean;
  /** aria-label of the collapse button. */
  collapseLabel?: string;
  /** Key combination that toggles collapse while focus is inside the panel, for example "Alt+[". */
  shortcut?: string;
  /** Header title. Use header instead for tabs. */
  title?: ReactNode;
  /** Header content in place of title (panel tabs, a segmented control). */
  header?: ReactNode;
  /** Header actions. */
  actions?: ReactNode;
  /** Footer content. */
  footer?: ReactNode;
  /** Hairlines: true (default) draws both, false none, "header" only the line under the header and "footer" only the line above the footer. The header hairline shows only once the body has scrolled. */
  dividers?: boolean | 'header' | 'footer';
  /** Region label for the body scroller when it is a primary reading surface. */
  scrollLabel?: string;
  /** Collapse was requested (button, shortcut): true to collapse, false to expand. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The resize handle changed the width (clamped px). */
  onWidthChange?: (width: number) => void;
  children?: ReactNode;
}

/** Two key names are the same key: single characters ignore case, named keys (Escape, ArrowUp) compare exactly. */
const same = (a: string, b: string) =>
  a.length === 1 && b.length === 1 ? a.toLowerCase() === b.toLowerCase() : a === b;

/** True when a KeyboardEvent matches a "Mod+Mod+Key" combination exactly. */
function matchesShortcut(e: KeyboardEvent, shortcut: string) {
  const parts = shortcut.split('+');
  const key = parts.pop() ?? '';
  const mods = new Set(parts.map((m) => m.toLowerCase()));
  return (
    e.altKey === mods.has('alt') &&
    e.ctrlKey === mods.has('ctrl') &&
    e.metaKey === mods.has('meta') &&
    e.shiftKey === mods.has('shift') &&
    same(e.key, key)
  );
}

/** Frame of a studio side region: labelled landmark, header, scrolling body, optional footer, resize and collapse. Holds no content logic. */
export function SidePanel({
  label,
  placement,
  attached = false,
  frame = false,
  radius,
  shadow,
  size,
  width,
  defaultWidth,
  resizable = false,
  resizeLabel,
  formatWidthText,
  collapsed,
  defaultCollapsed = false,
  collapsible = true,
  collapseLabel,
  shortcut,
  title,
  header,
  actions,
  footer,
  dividers = true,
  scrollLabel,
  onCollapsedChange,
  onWidthChange,
  id,
  className,
  style,
  children,
  onKeyDown,
  ref: forwardedRef,
  ...props
}: SidePanelProps): JSX.Element {
  const generated = useId();
  const panelId = id ?? generated;
  const edge = placement ?? 'start';
  const headerDivider = dividers === true || dividers === 'header';
  const footerDivider = dividers === true || dividers === 'footer';
  const ref = useRef<HTMLElement | null>(null);

  // The header hairline separates it from content that slid under it: it shows only once the body is scrolled.
  const [scrolled, setScrolled] = useState(false);
  // A drag, or a key step on the handle, is direct manipulation: the width follows at once (no transition).
  const [resizing, setResizing] = useState(false);
  const [isCollapsed, setCollapsed] = useControllableState({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const [raw, setWidth] = useControllableState({
    value: width,
    defaultValue: defaultWidth ?? DEFAULT_WIDTH,
    onChange: onWidthChange,
  });
  const current = Math.round(Math.min(BOUNDS.max, Math.max(BOUNDS.min, raw)));

  // Collapsing makes the content inert; hand focus to the external toggle (or the body) before it is lost.
  useLayoutEffect(() => {
    const panel = ref.current;
    if (!isCollapsed || !panel || !panel.contains(document.activeElement)) return;
    const toggle = Array.from(document.querySelectorAll<HTMLElement>('[aria-controls]')).find(
      (el) => !panel.contains(el) && el.getAttribute('aria-controls')?.split(' ').includes(panelId),
    );
    if (toggle) toggle.focus();
    else if (
      document.activeElement instanceof HTMLElement ||
      document.activeElement instanceof SVGElement
    )
      document.activeElement.blur();
  }, [isCollapsed, panelId]);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || !shortcut || !matchesShortcut(e, shortcut)) return;
    e.preventDefault();
    setCollapsed(!isCollapsed);
  };

  // The width token supplies the default until the panel is resized or given a custom width.
  const customWidth = current !== DEFAULT_WIDTH ? `${current}px` : undefined;
  const hasHeader =
    (title !== null && title !== undefined) || (header !== null && header !== undefined);
  const mergedRef = useMergedRefs(ref, forwardedRef);

  return (
    <aside
      id={panelId}
      data-slot="side-panel"
      data-placement={edge}
      data-attached={attached || undefined}
      data-frame={frame || undefined}
      data-state={isCollapsed ? 'collapsed' : 'expanded'}
      data-resizing={resizing || undefined}
      aria-label={label}
      inert={isCollapsed}
      className={cn(
        sidePanelVariants({
          placement: edge,
          attached,
          frame,
          radius: radius ?? null,
          shadow: shadow ?? 'none',
        }),
        sidePanelWidthClass,
        // The handle sits half outside the panel: lift the panel so the neighbouring stage does not cover the outer half.
        resizable && resizeLabel !== undefined && 'z-10',
        isCollapsed ? 'invisible w-0 overflow-hidden opacity-0' : 'w-(--side-panel-w)',
        className,
      )}
      {...props}
      ref={mergedRef}
      style={
        customWidth === undefined
          ? style
          : { ...cssVars({ '--side-panel-w': customWidth }), ...style }
      }
      onKeyDown={handleKeyDown}
    >
      <div
        data-slot="side-panel-header"
        data-scrolled={scrolled || undefined}
        data-divider={headerDivider || undefined}
        className={sidePanelHeaderVariants({ dividers: headerDivider && scrolled, size })}
      >
        {header !== null && header !== undefined && (
          <div data-slot="side-panel-header-content" className="min-w-0 flex-1">
            {header}
          </div>
        )}
        {(header === null || header === undefined) && title !== null && title !== undefined && (
          <h2 data-slot="side-panel-title" className={sidePanelTitleVariants({ size })}>
            {title}
          </h2>
        )}
        {!hasHeader && <span aria-hidden className="flex-1" />}
        {actions !== null && actions !== undefined && (
          <div
            data-slot="side-panel-actions"
            className="flex flex-none items-center gap-icon-buttons"
          >
            {actions}
          </div>
        )}
        {collapsible && collapseLabel !== undefined && (
          <IconButton
            data-slot="side-panel-collapse"
            size={size === 'lg' ? 'sm' : 'xs'}
            label={collapseLabel}
            aria-expanded={!isCollapsed}
            aria-controls={panelId}
            onClick={() => setCollapsed(true)}
          >
            {edge === 'end' ? <PanelRight /> : <PanelLeft />}
          </IconButton>
        )}
      </div>
      <ScrollArea
        data-slot="side-panel-body"
        label={scrollLabel}
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
        className={cn(
          'flex-1 rounded-t-none text-pretty',
          footer !== null && footer !== undefined && 'rounded-b-none',
        )}
      >
        <SurfaceScopeContext value={true}>{children}</SurfaceScopeContext>
      </ScrollArea>
      {footer !== null && footer !== undefined && (
        <div
          data-slot="side-panel-footer"
          data-divider={footerDivider || undefined}
          className={sidePanelFooterVariants({ dividers: footerDivider, size })}
        >
          {footer}
        </div>
      )}
      {resizable && resizeLabel !== undefined && (
        <ResizeHandle
          data-slot="side-panel-handle"
          label={resizeLabel}
          min={BOUNDS.min}
          max={BOUNDS.max}
          value={current}
          resetValue={DEFAULT_WIDTH}
          reverse={edge === 'end'}
          formatValueText={formatWidthText}
          controls={panelId}
          onValueChange={setWidth}
          onResizeStart={() => setResizing(true)}
          onResizeEnd={() => setResizing(false)}
          onKeyDown={() => setResizing(true)}
          onKeyUp={() => setResizing(false)}
          onBlur={() => setResizing(false)}
          className={cn('absolute inset-y-0 z-10', edge === 'end' ? '-left-4' : '-right-4')}
        />
      )}
    </aside>
  );
}

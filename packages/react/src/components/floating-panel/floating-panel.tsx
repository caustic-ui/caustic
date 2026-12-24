'use client';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronUp, X } from '../../icons/index.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { ToneScopeContext } from '../../lib/tone-scope.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  floatingPanelBody,
  floatingPanelFooter,
  floatingPanelHeaderVariants,
  floatingPanelVariants,
  type FloatingPanelDock,
  type FloatingPanelEscapeBehavior,
  type FloatingPanelSize,
} from './floating-panel.variants.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

export interface FloatingPanelPosition {
  x: number;
  y: number;
}

export interface FloatingPanelProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. Defaults to true so standalone panels render immediately. */
  defaultOpen?: boolean;
  /** Fires when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible panel title rendered in the header. */
  title: ReactNode;
  /** Optional secondary description shown under the title. */
  description?: ReactNode;
  /** Optional leading icon in the header. */
  icon?: ReactNode;
  /** Extra header controls rendered before collapse and close buttons. */
  actions?: ReactNode;
  /** Optional footer band (hidden when collapsed). */
  footer?: ReactNode;
  /** Controlled collapsed state (header-only bar when true). */
  collapsed?: boolean;
  /** Uncontrolled initial collapsed state. */
  defaultCollapsed?: boolean;
  /** Fires when collapsed state toggles. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the collapse/expand header toggle. Automatically enabled when collapsed props are provided. */
  collapsible?: boolean;
  /** Show the close header button. Default true. */
  showClose?: boolean;
  /** Accessible label of the close button. Default "Close". */
  closeLabel?: string;
  /** Accessible label of the collapse button. Default "Collapse". */
  collapseLabel?: string;
  /** Accessible label of the expand button. Default "Expand". */
  expandLabel?: string;
  /** Escape key behavior when focus is inside the panel. Default "close". */
  onEscape?: FloatingPanelEscapeBehavior;
  /** Allow dragging the panel by its header. */
  draggable?: boolean;
  /** Controlled top-left coordinates in pixels. Overrides dock. */
  position?: FloatingPanelPosition;
  /** Initial uncontrolled top-left coordinates in pixels. Overrides dock. */
  defaultPosition?: FloatingPanelPosition;
  /** Fires as the user drags the panel to a new position. */
  onPositionChange?: (position: FloatingPanelPosition) => void;
  /** Corner anchor used when position is unset and inline is false. Default "top-right". */
  dock?: FloatingPanelDock;
  /** Optional container element to portal and scope absolute positioning within. */
  container?: HTMLElement | null | undefined;
  /** Render in place without portal or fixed positioning (docs, previews, embedded layouts). */
  inline?: boolean;
  /** Optional element to focus when the panel opens. */
  initialFocus?: RefObject<HTMLElement | null>;
  /**
   * Restore focus on Escape or close button when focus is inside the panel.
   * Pass true (default) to return to the opener, false to leave focus alone, or a RefObject target.
   */
  returnFocus?: boolean | RefObject<HTMLElement | null>;
  /** Width step: sm 280, md 320 (default), lg 380. */
  size?: FloatingPanelSize;
  /** Surface corner radius. Default md. */
  radius?: BlockRadius;
  /** Elevation shadow. Default lg. */
  shadow?: Shadow;
  /** Panel body content (hidden while collapsed). */
  children?: ReactNode;
}

interface DragOrigin {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return (
    target.closest(
      'button, a, input, select, textarea, [role="button"], [contenteditable="true"]',
    ) !== null
  );
}

function ensurePositionedContainer(container: HTMLElement): () => void {
  const prevPosition = container.style.position;
  let changedPosition = false;
  if (typeof window !== 'undefined' && window.getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
    changedPosition = true;
  }
  return () => {
    if (changedPosition) container.style.position = prevPosition;
  };
}

/**
 * Non-modal floating overlay panel for inspectors, tool palettes, and canvas controls.
 * Renders without a backdrop or focus trap so the underlying canvas remains interactive.
 */
export function FloatingPanel({
  open,
  defaultOpen = true,
  onOpenChange,
  title,
  description,
  icon,
  actions,
  footer,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible,
  showClose = true,
  closeLabel = 'Close',
  collapseLabel = 'Collapse',
  expandLabel = 'Expand',
  onEscape = 'close',
  draggable = false,
  position,
  defaultPosition,
  onPositionChange,
  dock,
  container,
  inline = false,
  initialFocus,
  returnFocus = true,
  size = 'md',
  radius = 'md',
  shadow = 'lg',
  className,
  style,
  onKeyDown,
  children,
  ...props
}: FloatingPanelProps): JSX.Element | null {
  const portalContainer = usePortalContainer();
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<DragOrigin | null>(null);

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [isCollapsed, setIsCollapsed] = useControllableState<boolean>({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });

  const [pos, setPos] = useControllableState<FloatingPanelPosition | undefined>({
    value: position,
    defaultValue: defaultPosition,
    onChange: (next) => {
      if (next !== undefined) onPositionChange?.(next);
    },
  });

  const showCollapse =
    collapsible ??
    (collapsed !== undefined ||
      defaultCollapsed ||
      onCollapsedChange !== undefined ||
      onEscape === 'collapse');

  const restoreFocus = useCallback(() => {
    if (returnFocus === false) return;
    if (typeof returnFocus === 'object' && returnFocus !== null) {
      returnFocus.current?.focus();
      return;
    }
    const opener = openerRef.current;
    if (opener && opener.isConnected) opener.focus();
  }, [returnFocus]);

  const closePanel = useCallback(() => {
    const hadFocus =
      typeof document !== 'undefined' &&
      panelRef.current !== null &&
      panelRef.current.contains(document.activeElement);
    setIsOpen(false);
    if (hadFocus) restoreFocus();
  }, [restoreFocus, setIsOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      if (!panelRef.current?.contains(document.activeElement)) {
        openerRef.current = document.activeElement;
      }
    }
    if (initialFocus?.current) {
      initialFocus.current.focus();
    }
  }, [isOpen, initialFocus]);

  const hasExplicitContainer = container !== undefined && container !== null;

  useEffect(() => {
    if (!isOpen || inline || !hasExplicitContainer) return undefined;
    return ensurePositionedContainer(container);
  }, [isOpen, inline, hasExplicitContainer, container]);

  if (!isOpen) return null;

  const hasPosition = pos !== undefined;
  const resolvedDock: FloatingPanelDock = inline || hasPosition ? 'none' : (dock ?? 'top-right');
  const positioning: 'fixed' | 'absolute' | 'relative' = inline
    ? 'relative'
    : hasExplicitContainer
      ? 'absolute'
      : 'fixed';

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.key !== 'Escape') return;
    if (onEscape === 'none') return;
    e.preventDefault();
    e.stopPropagation();
    if (onEscape === 'collapse') {
      setIsCollapsed(true);
    } else {
      closePanel();
    }
  };

  const handleHeaderPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable || inline || e.button !== 0 || isInteractiveTarget(e.target)) return;
    const panel = panelRef.current;
    if (!panel) return;
    const originX = pos ? pos.x : panel.offsetLeft;
    const originY = pos ? pos.y : panel.offsetTop;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX,
      originY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleHeaderPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    setPos({
      x: Math.round(drag.originX + (e.clientX - drag.startX)),
      y: Math.round(drag.originY + (e.clientY - drag.startY)),
    });
  };

  const handleHeaderPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const positionedStyle =
    !inline && hasPosition
      ? {
          ...style,
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }
      : style;

  const hasDescription = description !== null && description !== undefined;
  const hasFooter = footer !== null && footer !== undefined;

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      data-slot="floating-panel"
      data-size={size}
      data-dock={resolvedDock}
      data-collapsed={isCollapsed ? 'true' : undefined}
      data-draggable={draggable && !inline ? 'true' : undefined}
      onKeyDown={handleKeyDown}
      style={positionedStyle}
      className={cn(
        floatingPanelVariants({
          size,
          radius,
          shadow,
          positioning,
          dock: resolvedDock,
        }),
        className,
      )}
      {...props}
    >
      <ToneScopeContext value={null}>
        <div
          data-slot="floating-panel-header"
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onPointerCancel={handleHeaderPointerUp}
          className={floatingPanelHeaderVariants({
            draggable: draggable && !inline,
            collapsed: isCollapsed,
          })}
        >
          {icon !== null && icon !== undefined && (
            <span
              data-slot="floating-panel-icon"
              aria-hidden="true"
              className="inline-flex shrink-0 items-center text-text-secondary [&_svg]:size-icon-small"
            >
              {icon}
            </span>
          )}
          <div className="grid min-w-0 flex-1 gap-title-desc">
            <h2
              id={titleId}
              data-slot="floating-panel-title"
              className="truncate text-small font-medium text-text"
            >
              {title}
            </h2>
            {hasDescription && !isCollapsed && (
              <p
                id={descriptionId}
                data-slot="floating-panel-description"
                className="truncate text-caption text-text-secondary"
              >
                {description}
              </p>
            )}
          </div>
          <div
            data-slot="floating-panel-actions"
            className="flex shrink-0 items-center gap-icon-buttons"
          >
            {actions}
            {showCollapse && (
              <IconButton
                data-slot="floating-panel-collapse"
                size="xs"
                label={isCollapsed ? expandLabel : collapseLabel}
                aria-expanded={!isCollapsed}
                onClick={() => setIsCollapsed((prev) => !prev)}
              >
                {isCollapsed ? <ChevronDown /> : <ChevronUp />}
              </IconButton>
            )}
            {showClose && (
              <IconButton
                data-slot="floating-panel-close"
                size="xs"
                label={closeLabel}
                onClick={closePanel}
              >
                <X />
              </IconButton>
            )}
          </div>
        </div>
        {!isCollapsed && children !== null && children !== undefined && (
          <div data-slot="floating-panel-body" className={floatingPanelBody}>
            <SurfaceScopeContext value="inset">{children}</SurfaceScopeContext>
          </div>
        )}
        {!isCollapsed && hasFooter && (
          <div data-slot="floating-panel-footer" className={floatingPanelFooter}>
            {footer}
          </div>
        )}
      </ToneScopeContext>
    </div>
  );

  if (inline || typeof document === 'undefined') return panel;
  const target = hasExplicitContainer ? container : (portalContainer ?? document.body);
  return createPortal(panel, target);
}

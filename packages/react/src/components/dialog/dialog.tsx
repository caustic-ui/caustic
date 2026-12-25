'use client';
import * as D from '@radix-ui/react-dialog';
import { X } from '../../icons/index.ts';
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { markAutomaticFocus } from '../../lib/automatic-focus.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFocusReturn } from '../../hooks/use-focus-return.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { getFocusableElements, takesFocus } from '../../lib/focusable.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { ToneScopeContext } from '../../lib/tone-scope.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  dialogBodyVariants,
  dialogDescriptionVariants,
  dialogFooterVariants,
  dialogHeaderVariants,
  dialogTitleVariants,
  dialogVariants,
  type EdgePad,
} from './dialog.variants.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

type DialogPlacement = 'center' | 'right' | 'left' | 'bottom';
/** Inset step. Dialog compact frame: sm 10, md 12 (default), lg 16. Dialog sectioned frame: sm 12, md 16 (default), lg 20. Sheet: sm 12, md 16, lg 20 (unset follows size). */
type DialogPadding = 'sm' | 'md' | 'lg';
const edgePadStep: Record<DialogPadding, EdgePad> = { sm: '12', md: '16', lg: '20' };
const compactPadStep: Record<DialogPadding, EdgePad> = { sm: '10', md: '12', lg: '16' };
const sizePad: Record<DialogSize, EdgePad> = { xs: '10', sm: '12', md: '14', lg: '16' };
const sheetWidthClass: Record<DialogSize, string> = {
  xs: 'w-popover-md',
  sm: 'w-dialog-sm',
  md: 'w-sheet-md',
  lg: 'w-dialog-md',
};
type DialogSize = 'xs' | 'sm' | 'md' | 'lg';

type Frame = 'compact' | 'sectioned';

interface DialogContextValue {
  placement: DialogPlacement;
  frame: Frame;
  size: DialogSize;
  /** Undefined = the frame default (centre) or the size step (edge). */
  pad: EdgePad | undefined;
  dividers: boolean;
  icon: ReactNode;
  showClose: boolean;
  closeLabel: string | undefined;
}
const DialogContext = createContext<DialogContextValue>({
  placement: 'center',
  frame: 'compact',
  size: 'md',
  pad: undefined,
  dividers: false,
  icon: null,
  showClose: false,
  closeLabel: undefined,
});

export interface DialogProps extends Omit<ComponentProps<typeof D.Content>, 'children' | 'title'> {
  /**
   * The width step (compact xs 280 with a 16px inset, sm 320; sectioned xs 320, sm 380; md 480, lg 640).
   * On a Sheet it also steps the inset and the title.
   */
  size?: DialogSize | undefined;
  /**
   * Inset of the surface: sm 16, md 24, lg 32. The space between the parts follows it: header to body 12, 20, 28 and body
   * to footer 8, 12, 16. Unset = md; a compact xs dialog takes sm.
   */
  padding?: DialogPadding | undefined;
  /** Corner radius of every corner; unset keeps lg (a bottom Sheet xl on top and lg below). */
  radius?: BlockRadius | undefined;
  /** Height shadow of the surface; unset = lg. */
  shadow?: Shadow | undefined;
  /** Hairlines under the header and above the footer of the sectioned frame (off by default). */
  dividers?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Modal dialogs trap focus and hide the page from assistive tech. */
  modal?: boolean;
  /**
   * Mount and scope the dialog inside this container element instead of the viewport.
   * When set with modal (default), only sibling children of container become inert while the rest of the page stays interactive.
   */
  container?: HTMLElement | null | undefined;
  /** Element that opens the dialog (rendered with asChild). */
  trigger?: ReactNode;
  /** Header title. Given, the dialog renders the sectioned frame: header band, scrolling body, footer band. */
  title?: ReactNode;
  /** Header supporting text (with title). */
  description?: ReactNode;
  /** Icon in the muted tile before the title. */
  icon?: ReactNode;
  /** Footer content (buttons, an optional flex-1 spacer). */
  footer?: ReactNode;
  /** Render in place, open, without portal and overlay (docs, previews, embedded flows). */
  inline?: boolean;
  /** Show the close button (top-right in the compact frame, at the end of the header otherwise). */
  showClose?: boolean;
  /** aria-label of the close button; supply it whenever showClose (no built-in text). */
  closeLabel?: string | undefined;
  /** Body content (with title), or the parts of a custom layout. */
  children?: ReactNode;
}

/** The scrim: a fade with the content (enter gentle, exit quick). Radix keeps it mounted until the exit has run. */
const overlayClass =
  'fixed inset-0 z-60 bg-scrim data-[state=open]:animate-enter-dialog data-[state=closed]:animate-exit';
const scopedOverlayClass =
  'absolute inset-0 z-60 bg-scrim data-[state=open]:animate-enter-dialog data-[state=closed]:animate-exit';

function lockScopedContainer(container: HTMLElement, layer: HTMLElement | null): () => void {
  const prevPosition = container.style.position;
  let changedPosition = false;
  if (typeof window !== 'undefined' && window.getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
    changedPosition = true;
  }

  const savedSiblings: Array<{
    el: HTMLElement;
    prevInert: boolean;
    prevAriaHidden: string | null;
  }> = [];

  for (const child of Array.from(container.children)) {
    if (child instanceof HTMLElement && child !== layer) {
      savedSiblings.push({
        el: child,
        prevInert: child.inert,
        prevAriaHidden: child.getAttribute('aria-hidden'),
      });
      child.inert = true;
      child.setAttribute('aria-hidden', 'true');
    }
  }

  return () => {
    for (const { el, prevInert, prevAriaHidden } of savedSiblings) {
      el.inert = prevInert;
      if (prevAriaHidden === null) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', prevAriaHidden);
    }
    if (changedPosition) container.style.position = prevPosition;
  };
}

/**
 * Opaque raised dialog, centred. Without title it is the compact stack you compose with DialogHeader/Title/Description/Footer.
 * With title it is sectioned: header band, scrolling DialogBody, footer band.
 */
export function Dialog(props: DialogProps): JSX.Element {
  return <DialogSurface {...props} placement="center" />;
}

export interface DialogSurfaceProps extends DialogProps {
  placement?: DialogPlacement;
}

const keep = (e: Event) => e.preventDefault();

/** Focuses the element marked data-autofocus, or the first control inside it. The text of an input is selected. */
function focusMarked(root: HTMLElement): boolean {
  const marked = root.querySelector<HTMLElement>('[data-autofocus]');
  if (!marked || !(takesFocus(marked) || getFocusableElements(marked).some(takesFocus)))
    return false;
  if (document.activeElement instanceof HTMLInputElement) document.activeElement.select();
  return true;
}

/**
 * Initial focus: the element marked data-autofocus. Without one, an alert dialog starts on the first enabled footer button
 * (the safe, cancelling action by convention), and any other dialog on its first control (the default of Radix).
 */
function focusStart(e: Event, alert: boolean): void {
  const root = e.target;
  if (!(root instanceof HTMLElement)) return;
  const safe = alert
    ? root.querySelector<HTMLElement>('[data-slot="dialog-footer"] button:not(:disabled)')
    : null;
  if (focusMarked(root) || (safe && takesFocus(safe))) e.preventDefault();
}

/** The shared surface behind Dialog (centre) and Sheet (right, left, bottom). Not part of the public API: use Dialog or Sheet. */
export function DialogSurface({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  container,
  placement = 'center',
  trigger,
  size,
  padding,
  radius,
  shadow,
  dividers = false,
  title,
  description,
  icon,
  footer,
  inline = false,
  showClose = false,
  closeLabel,
  className,
  children,
  onKeyDown,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onFocusOutside,
  onInteractOutside,
  onPointerDownOutside,
  ref,
  ...props
}: DialogSurfaceProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const hasExplicitContainer = container !== undefined && container !== null;
  const mountContainer = container !== undefined ? container : portalContainer;
  const isScoped = !inline && hasExplicitContainer;
  const isScopedModal = isScoped && modal;
  const portalLayerRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? (inline && open === undefined),
    onChange: onOpenChange,
  });

  const { layerRef, returnFocus } = useFocusReturn(isOpen);
  const contentRef = useMergedRefs(layerRef, ref);

  useEffect(() => {
    if (!isScopedModal || !isOpen || !container) return undefined;
    return lockScopedContainer(container, portalLayerRef.current);
  }, [isScopedModal, isOpen, container]);

  const frame: Frame =
    placement !== 'center' || (title !== null && title !== undefined) ? 'sectioned' : 'compact';
  const edge = placement !== 'center';
  const pad: EdgePad | undefined = edge
    ? padding !== null && padding !== undefined
      ? edgePadStep[padding]
      : sizePad[size ?? 'md']
    : padding !== null && padding !== undefined
      ? frame === 'compact'
        ? compactPadStep[padding]
        : edgePadStep[padding]
      : undefined;
  const ctx = useMemo<DialogContextValue>(
    () => ({ placement, frame, size: size ?? 'md', pad, dividers, icon, showClose, closeLabel }),
    [placement, frame, size, pad, dividers, icon, showClose, closeLabel],
  );
  // An inline dialog is part of the page: it does not steal focus on mount and does not close when focus or pointer
  // moves elsewhere. Escape and close controls still close it.
  const Close = D.Close;

  const handleContentKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || !isScopedModal || e.key !== 'Tab') return;
    const focusables = getFocusableElements(e.currentTarget);
    if (focusables.length === 0) {
      e.preventDefault();
      e.currentTarget.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === e.currentTarget || !e.currentTarget.contains(active)) {
        e.preventDefault();
        last?.focus();
      }
    } else if (active === last || !e.currentTarget.contains(active)) {
      e.preventDefault();
      first?.focus();
    }
  };

  const sideWidth = sheetWidthClass[size ?? 'md'];
  const surface = {
    'data-placement': placement,
    'data-size': size ?? 'md',
    ...(isScoped ? { 'data-scoped': 'true' } : {}),
    ...(isScopedModal ? { 'aria-modal': true } : {}),
    ...(title !== null && title !== undefined && (description === null || description === undefined)
      ? { 'aria-describedby': undefined }
      : {}),
    className: cn(
      dialogVariants({
        placement,
        frame,
        size,
        radius,
        shadow,
        pad,
      }),
      placement === 'center' &&
        (inline
          ? 'relative'
          : isScoped
            ? 'absolute left-1/2 top-1/2 z-60 w-[calc(100%-var(--cs-space-32))] max-h-[calc(100%-var(--cs-space-32))] -translate-x-1/2 -translate-y-1/2'
            : 'fixed left-1/2 top-1/2 z-60 w-[calc(100%-var(--cs-space-32))] max-h-[calc(100%-var(--cs-space-32))] -translate-x-1/2 -translate-y-1/2'),
      edge && (inline || isScoped ? 'absolute' : 'fixed'),
      (placement === 'right' || placement === 'left') &&
        cn(sideWidth, 'max-w-[calc(100%-var(--cs-space-16))]'),
      className,
    ),
    ...props,
  };
  const content = (
    <DialogContext value={ctx}>
      {placement === 'bottom' && (
        <span
          data-slot="dialog-grabber"
          aria-hidden
          className="mx-auto h-4 w-grabber-w shrink-0 rounded-xs bg-fill-pressed forced-colors:bg-text"
        />
      )}
      {title !== null && title !== undefined && (
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description !== null && description !== undefined && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
      )}
      {title !== null && title !== undefined && children !== null && children !== undefined ? (
        <DialogBody>{children}</DialogBody>
      ) : (
        children
      )}
      {footer !== null && footer !== undefined && <DialogFooter>{footer}</DialogFooter>}
      {frame === 'compact' && showClose && (
        <Close
          data-slot="dialog-close"
          {...(closeLabel !== undefined ? { 'aria-label': closeLabel } : {})}
          className={cn(
            'absolute inline-grid size-control-md place-items-center rounded-sm text-text-secondary outline-none transition-control press-sm hover:bg-fill-hover hover:text-text focus-visible:focus-ring [&_svg]:size-icon-only-small',
            pad === '16'
              ? 'right-32 top-32'
              : pad === '10' || (pad === undefined && size === 'xs')
                ? 'right-16 top-16'
                : 'right-24 top-24',
          )}
        >
          <X />
        </Close>
      )}
    </DialogContext>
  );

  // role="alertdialog": a decision that must be answered. An outside press does not dismiss it (Escape still closes) and
  // focus starts on the safe action. The handlers you pass still run first; they cannot re-enable the dismissal.
  const alert = props.role === 'alertdialog';
  const body = (
    <D.Content
      ref={contentRef}
      data-slot="dialog"
      onKeyDown={handleContentKeyDown}
      onOpenAutoFocus={(e) => {
        markAutomaticFocus();
        if (onOpenAutoFocus) onOpenAutoFocus(e);
        else if (inline) keep(e);
        else focusStart(e, alert);
      }}
      onCloseAutoFocus={(e) => {
        markAutomaticFocus();
        onCloseAutoFocus?.(e);
        // Radix returns focus to a trigger only, and most dialogs are opened by state.
        if (!e.defaultPrevented && returnFocus()) e.preventDefault();
      }}
      {...defined({
        onFocusOutside: isScopedModal
          ? (e: Parameters<NonNullable<DialogProps['onFocusOutside']>>[0]) => {
              onFocusOutside?.(e);
              keep(e);
            }
          : (onFocusOutside ?? (inline ? keep : undefined)),
        onInteractOutside: alert
          ? (e: Parameters<NonNullable<DialogProps['onInteractOutside']>>[0]) => {
              onInteractOutside?.(e);
              keep(e);
            }
          : isScopedModal
            ? (e: Parameters<NonNullable<DialogProps['onInteractOutside']>>[0]) => {
                onInteractOutside?.(e);
                const target = e.target;
                if (!(target instanceof Node) || !container?.contains(target)) keep(e);
              }
            : (onInteractOutside ?? (inline ? keep : undefined)),
        onPointerDownOutside: alert
          ? (e: Parameters<NonNullable<DialogProps['onPointerDownOutside']>>[0]) => {
              onPointerDownOutside?.(e);
              keep(e);
            }
          : isScopedModal
            ? (e: Parameters<NonNullable<DialogProps['onPointerDownOutside']>>[0]) => {
                onPointerDownOutside?.(e);
                const target = e.target;
                if (!(target instanceof Node) || !container?.contains(target)) keep(e);
              }
            : onPointerDownOutside,
      })}
      {...surface}
    >
      <ToneScopeContext value={null}>
        <SurfaceScopeContext value="inset">{content}</SurfaceScopeContext>
      </ToneScopeContext>
    </D.Content>
  );
  return (
    <D.Root
      open={isOpen}
      onOpenChange={(next) => setIsOpen(next)}
      modal={inline || isScopedModal ? false : modal}
    >
      {trigger !== null && trigger !== undefined && <D.Trigger asChild>{trigger}</D.Trigger>}
      {inline ? (
        body
      ) : isScopedModal ? (
        <D.Portal container={mountContainer}>
          <div ref={portalLayerRef} data-slot="dialog-scoped-layer" className="contents">
            {isOpen && (
              <div
                data-slot="dialog-overlay"
                data-state="open"
                aria-hidden="true"
                className={scopedOverlayClass}
                onClick={() => {
                  if (!alert) setIsOpen(false);
                }}
              />
            )}
            {body}
          </div>
        </D.Portal>
      ) : (
        <D.Portal container={mountContainer}>
          <D.Overlay
            data-slot="dialog-overlay"
            className={isScoped ? scopedOverlayClass : overlayClass}
          />
          {body}
        </D.Portal>
      )}
    </D.Root>
  );
}

/** Closes the dialog. Wrap a footer Button with asChild. */
export function DialogClose(props: ComponentProps<typeof D.Close>): JSX.Element {
  return <D.Close {...props} />;
}

/**
 * Title and description. Compact frame: a 4px stack. Sectioned frame: the header band, holding the icon tile, the
 * heading (its children) and the close button.
 */
export function DialogHeader({
  className,
  children,
  ...props
}: ComponentProps<'div'>): JSX.Element {
  const ctx = use(DialogContext);
  if (ctx.frame === 'compact')
    return (
      <div data-slot="dialog-header" className={cn('grid gap-title-desc', className)} {...props}>
        {children}
      </div>
    );
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        dialogHeaderVariants({
          placement: ctx.placement,
          dividers: ctx.dividers,
          size: ctx.size,
          pad: ctx.pad,
        }),
        className,
      )}
      {...props}
    >
      {ctx.icon !== null && ctx.icon !== undefined && (
        <span
          data-slot="dialog-icon"
          aria-hidden
          className={
            'inline-grid size-control-xl shrink-0 place-items-center rounded-md bg-surface-muted text-text-secondary [&_svg]:size-icon-lg'
          }
        >
          {ctx.icon}
        </span>
      )}
      <div data-slot="dialog-heading" className="grid min-w-0 flex-1 gap-title-desc">
        {children}
      </div>
      {ctx.showClose && (
        <span
          className={cn(
            dialogTitleVariants({ placement: ctx.placement, frame: ctx.frame, size: ctx.size }),
            'inline-flex h-lh shrink-0 items-center',
          )}
        >
          <DialogClose asChild>
            <IconButton
              data-slot="dialog-close"
              label={ctx.closeLabel ?? ''}
              size={ctx.placement === 'center' || ctx.size === 'lg' ? 'sm' : 'xs'}
            >
              <X />
            </IconButton>
          </DialogClose>
        </span>
      )}
    </div>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof D.Title>): JSX.Element {
  const ctx = use(DialogContext);
  return (
    <D.Title
      data-slot="dialog-title"
      className={cn(
        dialogTitleVariants({ placement: ctx.placement, frame: ctx.frame, size: ctx.size }),
        className,
      )}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof D.Description>): JSX.Element {
  const ctx = use(DialogContext);
  return (
    <D.Description
      data-slot="dialog-description"
      className={cn(
        dialogDescriptionVariants({ placement: ctx.placement, frame: ctx.frame }),
        className,
      )}
      {...props}
    />
  );
}

/** Scrolling body between the header and the footer. */
export function DialogBody({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  const ctx = use(DialogContext);
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        dialogBodyVariants({
          placement: ctx.placement,
          frame: ctx.frame,
          dividers: ctx.dividers,
          size: ctx.size,
          pad: ctx.pad,
        }),
        className,
      )}
      {...props}
    />
  );
}

/** Actions, end-aligned with an 8px gap. A flex-1 empty element keeps one secondary action on the start edge. */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  const ctx = use(DialogContext);
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        dialogFooterVariants({
          placement: ctx.placement,
          frame: ctx.frame,
          dividers: ctx.dividers,
          size: ctx.size,
          pad: ctx.pad,
        }),
        className,
      )}
      {...props}
    />
  );
}

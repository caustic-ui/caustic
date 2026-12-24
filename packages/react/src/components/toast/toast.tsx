'use client';
import { Check, CircleAlert, Info, TriangleAlert, X } from '../../icons/index.ts';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { useFlip } from '../../hooks/use-flip.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  toastMain,
  toastMark,
  toastVariants,
  toastViewport,
  type ToastTone,
  type ToastVariant,
} from './toast.variants.ts';
import { getServerSnapshot, getSnapshot, subscribe, toast } from './toast.store.ts';
import { DismissTimer } from './toast.timer.ts';

export interface ToastProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Status: success (default), info, warning or danger (role alert, never auto-dismisses). neutral is plain text with no glyph. */
  tone?: ToastTone | undefined;
  /** Panel look: solid (default, matte raised surface) or soft (muted status wash). */
  variant?: ToastVariant | undefined;
  /** Corner radius of the panel; unset is md (14). */
  radius?: BlockRadius | undefined;
  /** Height shadow of the floating panel: sm (default), md, lg for a larger one, or none. */
  shadow?: Shadow | undefined;
  /** xs / sm / md / lg: type, padding and glyph step together. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | undefined;
  /** Vertical alignment of the leading glyph: start (default) centres it on the first text line (the title), center centres it on the whole text block (title and detail). No effect without a description or on neutral. */
  iconAlign?: 'start' | 'center' | undefined;
  title: ReactNode;
  /** One line of detail. */
  description?: ReactNode;
  /** Label of the action button (ghost xs Button, calls onAction); omit for none. */
  actionLabel?: string;
  /** A custom action element in place of the actionLabel button (a link, a split button); it sits before the close button. */
  action?: ReactNode;
  /** aria-label of a trailing close button (IconButton xs, after the action); omit for none. Clicking it calls onDismiss. */
  dismissLabel?: string;
  /** Milliseconds before auto-dismiss; 0 keeps it until dismissed. Default 4000, or 8000 for warning and for a toast with an action. Paused while the pointer moves over it or focus is inside. A danger toast never auto-dismisses. */
  duration?: number;
  /** Hidden status word read before the title ("Failed"); use it with tone="danger". */
  statusLabel?: string;
  /** Render in place without auto-dismiss (docs and tests). */
  inline?: boolean;
  onAction?: () => void;
  onDismiss?: () => void;
}

// neutral is plain news and reads as text only: no glyph.
const glyph = {
  success: <Check />,
  info: <Info />,
  warning: <TriangleAlert />,
  danger: <CircleAlert />,
} as const;

/** The auto-dismiss time when none is given: longer for a warning or a toast with an action (time to read and act). */
export function toastDuration(tone: ToastTone, hasAction: boolean): number {
  if (tone === 'danger') return 0;
  return tone === 'warning' || hasAction ? 8000 : 4000;
}

/** Transient confirmation on a raised panel. Rises in (gentle), auto-dismisses, pauses while the pointer moves over it or focus is inside. A failure (tone danger) stays until dismissed. */
export function Toast({
  tone,
  variant,
  radius,
  shadow,
  size,
  iconAlign,
  title,
  description,
  actionLabel,
  action,
  dismissLabel,
  statusLabel,
  duration: durationProp,
  inline = false,
  onAction,
  onDismiss,
  className,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: ToastProps): JSX.Element {
  const t = tone ?? 'success';
  const z = size ?? 'md';
  const hasDescription =
    description !== null &&
    description !== undefined &&
    description !== false &&
    description !== '';
  const hasAction =
    (actionLabel !== null && actionLabel !== undefined) ||
    (action !== null && action !== undefined);
  const duration = durationProp ?? toastDuration(t, hasAction);
  // The countdown calls the latest onDismiss; a parent that re-renders with a new function does not restart it.
  const dismissRef = useRef(onDismiss);
  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
  });
  const timer = useRef<DismissTimer | null>(null);
  // Whether the pointer or focus holds the countdown. A countdown that starts while it is held stays paused until release.
  const pointerHeldRef = useRef(false);
  const focusHeldRef = useRef(false);
  const isHeld = () => pointerHeldRef.current || focusHeldRef.current;
  const syncHold = () => {
    if (isHeld()) timer.current?.pause();
    else timer.current?.start();
  };
  const armed = !inline && t !== 'danger' && duration > 0;
  useEffect(() => {
    if (!armed) return undefined;
    const clock = new DismissTimer(duration, () => dismissRef.current?.());
    timer.current = clock;
    if (!pointerHeldRef.current && !focusHeldRef.current) clock.start();
    return () => {
      clock.stop();
      timer.current = null;
    };
  }, [armed, duration]);
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && e.key === 'Escape') onDismiss?.();
  };
  return (
    <div
      role={t === 'danger' ? 'alert' : 'status'}
      tabIndex={-1}
      data-slot="toast"
      data-tone={t}
      className={cn(
        toastVariants({
          variant,
          tone: t,
          action: hasAction || (dismissLabel !== null && dismissLabel !== undefined),
          size: z,
          radius,
          shadow,
        }),
        className,
      )}
      {...props}
      onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(e);
        if (e.movementX !== 0 || e.movementY !== 0) {
          pointerHeldRef.current = true;
          syncHold();
        }
      }}
      onPointerLeave={(e: PointerEvent<HTMLDivElement>) => {
        onPointerLeave?.(e);
        pointerHeldRef.current = false;
        syncHold();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        focusHeldRef.current = true;
        syncHold();
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) {
          focusHeldRef.current = false;
          syncHold();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div data-slot="toast-main" className={toastMain({ size: z })}>
        {t === 'neutral' ? null : (
          <span
            data-slot="toast-icon"
            aria-hidden="true"
            className={toastMark({
              tone: t,
              align: hasDescription ? (iconAlign ?? 'start') : 'start',
              size: z,
            })}
          >
            {glyph[t]}
          </span>
        )}
        <div
          data-slot="toast-title"
          className={cn(
            t === 'neutral' ? 'col-span-full' : 'col-start-2',
            z === 'lg'
              ? 'text-body font-medium'
              : z === 'xs'
                ? 'text-small font-medium'
                : 'text-body font-medium',
            'text-balance text-text',
          )}
        >
          {statusLabel !== null && statusLabel !== undefined && (
            <span className="sr-only">{statusLabel}: </span>
          )}
          {title}
        </div>
        {description !== null && description !== undefined && (
          <div
            data-slot="toast-description"
            className={cn(
              t === 'neutral' ? 'col-span-full' : 'col-start-2',
              'max-w-measure-narrow text-small font-normal text-pretty',
              t === 'danger' ? 'text-danger-text' : 'text-text-secondary',
            )}
          >
            {description}
          </div>
        )}
      </div>
      {(hasAction || (dismissLabel !== null && dismissLabel !== undefined)) && (
        <div className="flex flex-none items-center gap-buttons-sm">
          {action !== null && action !== undefined && (
            <div data-slot="toast-action" className="flex flex-none items-center">
              {action}
            </div>
          )}
          {(action === null || action === undefined) &&
            actionLabel !== null &&
            actionLabel !== undefined && (
              <Button
                data-slot="toast-action"
                size="xs"
                variant="ghost"
                onClick={() => onAction?.()}
              >
                {actionLabel}
              </Button>
            )}
          {dismissLabel !== null && dismissLabel !== undefined && (
            <IconButton
              data-slot="toast-close"
              size="xs"
              variant="ghost"
              label={dismissLabel}
              onClick={() => onDismiss?.()}
            >
              <X />
            </IconButton>
          )}
        </div>
      )}
    </div>
  );
}

export interface ToastViewportProps extends Omit<ComponentProps<'div'>, 'aria-label'> {
  /** aria-label of the region; supplied by the consumer (no built-in text). */
  label: string;
}

export interface ToasterProps extends ToastViewportProps {
  /** Most open toasts at once (3). A newer one closes the oldest open toast that is not danger. */
  max?: number;
}

/** The fixed region that stacks toasts at the bottom end: a polite live region named by `label`. */
export function ToastViewport({ label, className, ...props }: ToastViewportProps): JSX.Element {
  return (
    <div
      role="region"
      aria-label={label}
      aria-live="polite"
      data-slot="toast-viewport"
      className={cn(toastViewport(), className)}
      {...props}
    />
  );
}

/** Mount once near the app root; toast() feeds it. Newest at the bottom, at most `max` open; a new or removed toast slides the others to their new place (useFlip). */
export function Toaster({ max = 3, ref, ...props }: ToasterProps): JSX.Element {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const region = useRef<HTMLDivElement>(null);
  // Over the limit: close the oldest open toast that is not a failure (a failure stays until it is dismissed).
  useEffect(() => {
    const open = items.filter((i) => i.open);
    if (open.length <= max) return;
    const oldest = open.find((i) => i.tone !== 'danger');
    if (oldest) toast.dismiss(oldest.id);
  }, [items, max]);
  // A closing toast stays in its place until its exit has played: it is left out, so its exit translate is not read as movement.
  useFlip(region, '[data-toast-id]:not([data-state="closed"])', 'toastId');
  const mergedRef = useMergedRefs(region, ref);
  return (
    <ToastViewport {...props} ref={mergedRef}>
      {items.map(({ id, open, ...item }) => (
        <Toast
          key={id}
          data-toast-id={id}
          data-state={open ? 'open' : 'closed'}
          {...item}
          onDismiss={() => toast.dismiss(id)}
        />
      ))}
    </ToastViewport>
  );
}

export { toast };

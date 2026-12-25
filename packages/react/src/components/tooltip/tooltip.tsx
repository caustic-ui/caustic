'use client';
import * as T from '@radix-ui/react-tooltip';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type JSX,
} from 'react';
import { isAutomaticFocus } from '../../lib/automatic-focus.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import type { Size } from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { Kbd } from '../kbd/kbd.tsx';
import { tooltipArrow, tooltipVariants } from './tooltip.variants.ts';

const TooltipProviderContext = createContext(false);

export interface TooltipProviderProps {
  /** Hover delay in ms before opening any nested Tooltip (250 by default). */
  delayDuration?: number;
  /** After one tooltip closes, ms during which the next tooltip opens with no delay (300 by default). */
  skipDelayDuration?: number;
  /** Disables hoverable content so moving the pointer over the tooltip closes it. */
  disableHoverableContent?: boolean;
  /** Tooltips and application content sharing one skip-delay scope. */
  children?: ReactNode;
}

/** Shares one hover skip-delay timer across nested Tooltip instances. */
export function TooltipProvider({
  delayDuration = 250,
  skipDelayDuration = 300,
  disableHoverableContent,
  children,
}: TooltipProviderProps): JSX.Element {
  return (
    <TooltipProviderContext.Provider value={true}>
      <T.Provider
        delayDuration={delayDuration}
        skipDelayDuration={skipDelayDuration}
        {...defined({ disableHoverableContent })}
      >
        {children}
      </T.Provider>
    </TooltipProviderContext.Provider>
  );
}

interface CloseSnapshot {
  seq: number;
  at: number;
}

const EMPTY_CLOSE: CloseSnapshot = { seq: 0, at: 0 };
let closeSeq = 0;
let lastClose: CloseSnapshot = EMPTY_CLOSE;
let skipTimer: ReturnType<typeof setTimeout> | undefined;
const skipListeners = new Set<() => void>();

function notifySkip(): void {
  for (const listener of skipListeners) listener();
}

function subscribeSkip(listener: () => void): () => void {
  skipListeners.add(listener);
  return () => {
    skipListeners.delete(listener);
  };
}

function markTooltipClosed(skipMs: number): void {
  lastClose = { seq: ++closeSeq, at: Date.now() };
  notifySkip();
  if (skipTimer !== undefined) clearTimeout(skipTimer);
  if (skipMs > 0) {
    skipTimer = setTimeout(() => {
      lastClose = EMPTY_CLOSE;
      skipTimer = undefined;
      notifySkip();
    }, skipMs);
  }
}

export interface TooltipProps extends Omit<
  ComponentProps<typeof T.Content>,
  'content' | 'children'
> {
  /** The text. */
  content: ReactNode;
  /** Chord shown in a Kbd after the text, e.g. ⌘Z. */
  shortcut?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  /** Show the 8px arrow (off by default: the bubble sits close to its trigger instead). */
  arrow?: boolean;
  /** Distance between trigger and bubble in px: 6 without the arrow, 10 with it (includes the 4px arrow). */
  sideOffset?: number;
  /** Hover delay in ms before opening (250; was 400). Moving to a neighbouring tooltip within skipDelayDuration opens it at once. */
  delayDuration?: number;
  /** After one tooltip closes, ms during which the next tooltip opens with no delay. */
  skipDelayDuration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Render the bubble in place without a portal (docs, previews). */
  inline?: boolean;
  /** Height and type of the bubble: xs and sm 24, md 28, lg 32. */
  size?: Exclude<Size, 'xl'>;
  /** The trigger element. */
  children: ReactElement;
}

/** Inverse ink bubble that names an icon-only control. Wraps its trigger; never interactive. */
export function Tooltip({
  content,
  shortcut,
  side = 'top',
  align = 'center',
  arrow = false,
  sideOffset = arrow ? 10 : 6,
  delayDuration = 250,
  skipDelayDuration = 300,
  open,
  defaultOpen = false,
  onOpenChange,
  inline = false,
  size,
  className,
  children,
  ...props
}: TooltipProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const hasProvider = useContext(TooltipProviderContext);
  const closed = useSyncExternalStore(
    subscribeSkip,
    () => (hasProvider ? EMPTY_CLOSE : lastClose),
    () => EMPTY_CLOSE,
  );
  const [expiredSeq, setExpiredSeq] = useState(0);
  useEffect(() => {
    if (hasProvider || closed.seq <= 0 || skipDelayDuration <= 0) return undefined;
    const remaining = skipDelayDuration - (Date.now() - closed.at);
    const timer = setTimeout(() => setExpiredSeq(closed.seq), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [hasProvider, closed, skipDelayDuration]);
  const withinSkip =
    !hasProvider && closed.seq > 0 && skipDelayDuration > 0 && expiredSeq !== closed.seq;
  const effectiveDelay = hasProvider ? delayDuration : withinSkip ? 0 : delayDuration;
  const handleOpenChange = (next: boolean) => {
    if (!hasProvider && !next && skipDelayDuration > 0) markTooltipClosed(skipDelayDuration);
    onOpenChange?.(next);
  };
  const bubble = (
    <T.Content
      data-slot="tooltip"
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={cn(tooltipVariants({ size }), className)}
      {...props}
    >
      {content}
      {/* The chord steps down to the caption role so the name leads (owner 2026-10-28). The 2.0 palette has no inverse plate, so it sits as text. */}
      {shortcut ? (
        <Kbd
          data-slot="tooltip-shortcut"
          className="border-transparent bg-transparent px-0 text-caption font-medium text-text-inverse-secondary shadow-none"
        >
          {shortcut}
        </Kbd>
      ) : null}
      {arrow ? (
        <T.Arrow asChild width={8} height={8}>
          <span data-slot="tooltip-arrow" className={tooltipArrow()} />
        </T.Arrow>
      ) : null}
    </T.Content>
  );
  const root = (
    <T.Root
      {...defined({ open, defaultOpen })}
      onOpenChange={handleOpenChange}
      delayDuration={effectiveDelay}
    >
      <T.Trigger
        asChild
        data-slot="tooltip-trigger"
        onFocus={(e) => {
          // Radix opens on every focus that is not prevented here. The focus itself still moves.
          if (isAutomaticFocus()) e.preventDefault();
        }}
      >
        {children}
      </T.Trigger>
      {inline ? bubble : <T.Portal container={portalContainer}>{bubble}</T.Portal>}
    </T.Root>
  );
  if (hasProvider) return root;
  return (
    <T.Provider delayDuration={effectiveDelay} skipDelayDuration={skipDelayDuration}>
      {root}
    </T.Provider>
  );
}

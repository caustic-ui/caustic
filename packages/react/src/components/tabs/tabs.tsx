'use client';
import * as T from '@radix-ui/react-tabs';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { regionFocusClass } from '../../lib/region-focus.ts';
import type { Radius, Gap } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useIndicator } from '../../hooks/use-indicator.ts';
import { usePanelFocus } from '../../hooks/use-scroll-focus.ts';
import {
  tabsCountVariants,
  tabsIndicatorVariants,
  tabsListVariants,
  tabsThumbVariants,
  tabsTriggerVariants,
  tabsRootClass,
  type TabsSize,
  type TabsVariant,
} from './tabs.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

interface Ctx {
  disabled: boolean;
  gap?: Gap | undefined;
  variant?: TabsVariant | undefined;
  radius?: Radius | undefined;
  size?: TabsSize | undefined;
  value?: string | undefined;
}
const TabsCtx = createContext<Ctx>({ disabled: false });

/** The snappy duration in ms (--cs-duration-snappy, read from the stylesheet; 210 when none defines it). */
function snappyMs(): number {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--cs-duration-snappy')
    .trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value)
    ? raw.endsWith('ms')
      ? value
      : raw.endsWith('s')
        ? value * 1000
        : value
    : 210;
}

export interface TabsProps extends Omit<
  ComponentProps<typeof T.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'dir'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Disables every trigger. */
  disabled?: boolean;
  /** underline (default): text tabs on a hairline with a 1.5px bar under the selected one; soft: soft-filled Polar tabs. */
  variant?: TabsVariant;
  /** Soft tab corner by radius token (default md; pass radius="full" for pills). Underline tabs draw none. */
  radius?: Radius;
  /** Trigger height and type: sm 28, md 34 (default), lg 40. */
  size?: TabsSize;
  /** Space between triggers: auto (underline 20, pills 4) or a gap token none / xs 4 / sm 8 / md 12 / lg 16 / xl 24. */
  gap?: Gap;
}

/** Underlined text tabs (or pill tabs, see variant). Compose with TabsList, TabsTrigger and TabsContent. */
export function Tabs({
  value,
  defaultValue = '',
  onValueChange,
  disabled = false,
  variant,
  radius,
  size,
  gap,
  className,
  ...props
}: TabsProps): JSX.Element {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const look = variant ?? 'underline';
  const ctx = useMemo<Ctx>(
    () => ({ disabled, gap, variant: look, radius, size, value: current }),
    [disabled, gap, look, radius, size, current],
  );
  return (
    <TabsCtx.Provider value={ctx}>
      <T.Root
        data-slot="tabs"
        data-variant={look}
        value={current}
        onValueChange={setCurrent}
        className={cn(tabsRootClass, className)}
        {...props}
      />
    </TabsCtx.Provider>
  );
}

export function TabsList({
  className,
  children,
  onPointerDownCapture,
  onKeyDownCapture,
  ref: forwardedRef,
  ...props
}: ComponentProps<typeof T.List>): JSX.Element {
  const ctx = useContext(TabsCtx);
  const ref = useRef<HTMLDivElement>(null);
  const variant = ctx.variant ?? 'underline';
  // The selected tab's box. The thumb is drawn in the list under the triggers once measured; null until then.
  const box = useIndicator(ref, '[role="tab"]', '[role="tab"][data-state="active"]', ctx.value);
  // A pointer press flags the next selection as a pointer move, which slides the thumb (data-moving on the list). A keyboard
  // press clears the flag. Ghost tabs have no fill to slide, so they never move.
  const [picked, setPicked] = useState(false);
  const [moves, setMoves] = useState(0);
  // The selection and the look the last render drew. A change of either while a press is waiting counts as the pointer move,
  // in the render where it happens (the press and this copy are state, so no effect is needed).
  const [seen, setSeen] = useState({ value: ctx.value, variant });
  if (seen.value !== ctx.value || seen.variant !== variant) {
    setSeen({ value: ctx.value, variant });
    if (picked) {
      setPicked(false);
      setMoves((n) => n + 1);
    }
  }
  // Each pointer move re-arms the guard: the thumb is done after its translate transition, or after snappy + 50 ms.
  useEffect(() => {
    if (!moves) return undefined;
    const timer = window.setTimeout(() => setMoves(0), snappyMs() + 50);
    return () => window.clearTimeout(timer);
  }, [moves]);
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <T.List
      data-slot="tabs-list"
      data-moving={moves ? '' : undefined}
      className={cn(tabsListVariants({ variant, gap: ctx.gap ?? 'auto' }), className)}
      {...props}
      ref={mergedRef}
      onPointerDownCapture={(e) => {
        onPointerDownCapture?.(e);
        setPicked(true);
      }}
      onKeyDownCapture={(e) => {
        onKeyDownCapture?.(e);
        setPicked(false);
      }}
    >
      {box && (
        <span
          aria-hidden
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && e.propertyName === 'translate') setMoves(0);
          }}
          className={tabsThumbVariants({
            look: variant,
            shape:
              variant === 'soft'
                ? ctx.radius === 'none'
                  ? 'none'
                  : ctx.radius === 'full'
                    ? 'full'
                    : box.shape
                : 'full',
          })}
          style={cssVars({
            '--thumb-x': `${box.x}px`,
            '--thumb-y': `${box.y}px`,
            '--thumb-w': `${box.w}px`,
            '--thumb-h': `${box.h}px`,
            '--thumb-r': box.r,
          })}
        />
      )}
      {children}
    </T.List>
  );
}

export interface TabsTriggerProps extends ComponentProps<typeof T.Trigger> {
  /** Small tabular count after the label, in a fill-pressed pill. */
  count?: ReactNode;
}

export function TabsTrigger({
  count,
  disabled,
  className,
  children,
  ...props
}: TabsTriggerProps): JSX.Element {
  const ctx = useContext(TabsCtx);
  const variant = ctx.variant ?? 'underline';
  return (
    <T.Trigger
      data-slot="tabs-trigger"
      disabled={disabled || ctx.disabled}
      className={cn(
        tabsTriggerVariants({
          variant,
          size: ctx.size,
          radius: variant === 'underline' ? 'none' : (ctx.radius ?? 'md'),
        }),
        className,
      )}
      {...props}
    >
      {children}
      {count !== null && count !== undefined && (
        <span data-slot="tabs-count" className={tabsCountVariants()}>
          {count}
        </span>
      )}
      <span
        data-slot="tabs-indicator"
        aria-hidden="true"
        className={tabsIndicatorVariants({ variant })}
      />
    </T.Trigger>
  );
}

/** The panel of one tab. It is a tab stop only while it holds nothing operable, so Tab goes from the tabs to its first control. */
export function TabsContent({
  ref,
  className,
  ...props
}: ComponentProps<typeof T.Content>): JSX.Element {
  const panel = useRef<HTMLDivElement | null>(null);
  const attach = useMergedRefs(panel, ref);
  const tabIndex = usePanelFocus(panel);
  return (
    <T.Content
      ref={attach}
      data-slot="tabs-panel"
      tabIndex={tabIndex}
      className={cn('animate-rise', regionFocusClass, className)}
      {...props}
    />
  );
}

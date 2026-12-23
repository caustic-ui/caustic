'use client';
import * as R from '@radix-ui/react-radio-group';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useIndicator } from '../../hooks/use-indicator.ts';
import type { Radius, Size } from '../../lib/common-props.ts';
import {
  segmentedControlVariants,
  segmentedItemVariants,
  segmentedThumbVariants,
  type SegmentedControlVariant,
} from './segmented-control.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type Orientation = 'horizontal' | 'vertical';
/** The segment has no xl step. */
type SegmentSize = Exclude<Size, 'xl'>;

interface Ctx {
  variant: SegmentedControlVariant;
  radius: Radius;
  size: SegmentSize;
  orientation: Orientation;
}
const SegCtx = createContext<Ctx>({
  variant: 'soft',
  radius: 'md',
  size: 'md',
  orientation: 'horizontal',
});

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

export interface SegmentedControlProps extends Omit<
  ComponentProps<typeof R.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'orientation' | 'dir'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Track and selection treatment: soft (default, recessed track), outline (bordered transparent track), or ghost (bare trackless tabs). */
  variant?: SegmentedControlVariant;
  /** Track radius (none, xs, sm, md, lg, xl or full). md is the default. */
  radius?: Radius;
  size?: SegmentSize;
  orientation?: Orientation;
  disabled?: boolean;
}

/** A radio group drawn as a segmented track. Compose with SegmentedControlItem. */
export function SegmentedControl({
  value,
  defaultValue = '',
  onValueChange,
  onKeyDown,
  size = 'md',
  variant = emphasisDefault.SegmentedControl,
  radius = 'md',
  orientation = 'horizontal',
  disabled = false,
  className,
  children,
  onPointerDownCapture,
  onKeyDownCapture,
  ref: forwardedRef,
  ...props
}: SegmentedControlProps): JSX.Element {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  // The checked segment's box. The thumb is drawn there once measured; null until then, so nothing slides in on mount.
  const box = useIndicator(ref, '[role="radio"]', '[role="radio"][data-state="checked"]', current);
  // A pointer press flags the next selection as a pointer move, which slides the thumb (data-moving on the track). A
  // keyboard press clears the flag, so keyboard selections stay as they are.
  const pointer = useRef(false);
  const [moves, setMoves] = useState(0);
  // The selection this effect handled last. Comparing with it makes the effect read the value it is keyed on.
  const handled = useRef(current);
  useLayoutEffect(() => {
    if (handled.current === current) return;
    handled.current = current;
    if (!pointer.current) return;
    pointer.current = false;
    setMoves((n) => n + 1);
  }, [current]);
  // Each pointer move re-arms the guard: the thumb is done after its translate transition, or after snappy + 50 ms.
  useEffect(() => {
    if (!moves) return undefined;
    const timer = window.setTimeout(() => setMoves(0), snappyMs() + 50);
    return () => window.clearTimeout(timer);
  }, [moves]);
  // Arrow keys and Home/End select synchronously, so the selection never lags behind roving focus.
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (disabled) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step && e.key !== 'Home' && e.key !== 'End') return;
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    if (!items.length) return;
    const i = items.findIndex((el) => el === document.activeElement);
    const next =
      e.key === 'Home'
        ? items[0]
        : e.key === 'End'
          ? items[items.length - 1]
          : items[(i + (step ?? 0) + items.length) % items.length];
    e.preventDefault();
    next?.focus();
    if (next?.dataset.value !== undefined) setCurrent(next.dataset.value);
  };
  const segCtx = useMemo<Ctx>(
    () => ({ variant, radius, size, orientation }),
    [variant, radius, size, orientation],
  );
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <SegCtx.Provider value={segCtx}>
      <R.Root
        data-slot="segmented-control"
        data-size={size}
        data-variant={variant}
        data-moving={moves ? '' : undefined}
        value={current}
        onValueChange={setCurrent}
        orientation={orientation}
        disabled={disabled}
        className={cn(
          segmentedControlVariants({ variant, size, orientation, radius }),
          'relative group/seg',
          className,
        )}
        {...props}
        ref={mergedRef}
        onKeyDown={handleKeyDown}
        onPointerDownCapture={(e) => {
          onPointerDownCapture?.(e);
          pointer.current = true;
        }}
        onKeyDownCapture={(e) => {
          onKeyDownCapture?.(e);
          pointer.current = false;
        }}
      >
        {box && (
          <span
            aria-hidden
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget && e.propertyName === 'translate') setMoves(0);
            }}
            className={segmentedThumbVariants({
              variant,
              shape: radius === 'full' ? 'full' : radius === 'none' ? 'none' : box.shape,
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
      </R.Root>
    </SegCtx.Provider>
  );
}

export interface SegmentedControlItemProps extends Omit<ComponentProps<typeof R.Item>, 'children'> {
  /** Leading icon (@caustic-ui/react/icons). */
  icon?: ReactNode;
  /** Trailing count, pushed to the end of a vertical item. */
  count?: ReactNode;
  children?: ReactNode;
}

export function SegmentedControlItem({
  icon,
  count,
  className,
  children,
  ...props
}: SegmentedControlItemProps): JSX.Element {
  const ctx = useContext(SegCtx);
  // An icon-only segment (an icon and no children) takes the compact inline padding and an icon one step larger.
  const compact =
    icon !== null && icon !== undefined && (children === null || children === undefined);
  return (
    <R.Item
      data-slot="segmented-control-item"
      data-value={props.value}
      className={cn(
        segmentedItemVariants({
          variant: ctx.variant,
          size: ctx.size,
          orientation: ctx.orientation,
          radius: ctx.radius,
        }),
        compact && 'px-8',
        compact &&
          (ctx.size === 'xs' ? '[&_svg]:size-icon-only-small' : '[&_svg]:size-icon-only-body'),
        className,
      )}
      {...props}
    >
      {icon !== null && icon !== undefined && (
        <span
          data-slot="segmented-control-icon"
          aria-hidden
          className="inline-grid place-items-center"
        >
          {icon}
        </span>
      )}
      {children}
      {count !== null && count !== undefined && (
        <span
          data-slot="segmented-control-count"
          className="ms-auto text-caption font-normal tabular-nums text-text-tertiary"
        >
          {count}
        </span>
      )}
    </R.Item>
  );
}

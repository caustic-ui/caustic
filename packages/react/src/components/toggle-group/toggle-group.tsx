'use client';
import * as G from '@radix-ui/react-toggle-group';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import type { Radius, Size } from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useIndicator } from '../../hooks/use-indicator.ts';
import { Tooltip } from '../tooltip/tooltip.tsx';
import {
  toggleGroupItem,
  toggleGroupThumb,
  toggleGroupVariants,
  type ToggleGroupVariant,
} from './toggle-group.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Control heights of the items: 2.0 sizes without xl. */
type ToggleGroupSize = Exclude<Size, 'xl'>;

const ItemCtx = createContext<{
  size?: ToggleGroupSize | undefined;
  radius?: Radius | undefined;
  current?: string | string[] | undefined;
}>({});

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

type Common = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'dir'> & {
  /** Track: soft (default, recessed bg-bg-sunken track) or ghost (bare trackless). */
  variant?: ToggleGroupVariant | undefined;
  /** Track corner (none, xs, sm, md, lg, xl or full). Default: md. */
  radius?: Radius | undefined;
  /** Control height of the items: xs, sm, md (default) or lg. */
  size?: ToggleGroupSize | undefined;
};

export type ToggleGroupProps = Common & {
  /** single keeps exactly one item on (never deselects); multiple lets any combination be on. */
  type?: 'single' | 'multiple';
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  children: ReactNode;
};

/** A row of icon toggles in an inset track. Compose with ToggleGroupItem. It holds state only; a row of plain actions is a ButtonGroup. */
export function ToggleGroup({
  type = 'multiple',
  value,
  defaultValue,
  onValueChange,
  variant,
  radius,
  size,
  orientation = 'horizontal',
  disabled,
  className,
  children,
  onPointerDownCapture,
  onKeyDownCapture,
  ref: forwardedRef,
  ...props
}: ToggleGroupProps): JSX.Element {
  const [current, setCurrent] = useControllableState<string | string[]>({
    value,
    defaultValue: defaultValue ?? (type === 'single' ? '' : []),
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, forwardedRef);
  const single = type === 'single';
  // Single groups only: the on item's box, where the thumb is drawn once measured; null until then.
  const box = useIndicator(
    ref,
    '[data-slot="toggle-group-item"]',
    '[data-slot="toggle-group-item"][data-state="on"]',
    current,
  );
  // A pointer press flags the next change as a pointer move, which slides the thumb (data-moving on the group). A keyboard
  // press (arrows only move focus here; Space and Enter toggle) clears the flag. Multiple groups have no thumb: no moves.
  const [picked, setPicked] = useState(false);
  const [moves, setMoves] = useState(0);
  // The selection and the type the last render drew. A change of either while a press is waiting counts as the pointer move,
  // in the render where it happens (the press and this copy are state, so no effect is needed).
  const [seen, setSeen] = useState({ current, single });
  if (seen.current !== current || seen.single !== single) {
    setSeen({ current, single });
    if (picked) {
      setPicked(false);
      if (single) setMoves((n) => n + 1);
    }
  }
  // Each pointer move re-arms the guard: the thumb is done after its translate transition, or after snappy + 50 ms.
  useEffect(() => {
    if (!moves) return undefined;
    const timer = window.setTimeout(() => setMoves(0), snappyMs() + 50);
    return () => window.clearTimeout(timer);
  }, [moves]);
  const look = variant ?? emphasisDefault.ToggleGroup;
  const trackRadius: Radius = radius ?? 'md';
  const root = cn(
    toggleGroupVariants({ variant: look, orientation, radius: trackRadius }),
    className,
  );
  const common = {
    'data-variant': look,
    orientation,
    ...defined({ disabled }),
    className: root,
    'data-moving': moves ? '' : undefined,
    ...props,
    ref: mergedRef,
    onPointerDownCapture: (e: PointerEvent<HTMLDivElement>) => {
      onPointerDownCapture?.(e);
      setPicked(true);
    },
    onKeyDownCapture: (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDownCapture?.(e);
      setPicked(false);
    },
  };
  const thumb = single && box && (
    <span
      aria-hidden
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'translate') setMoves(0);
      }}
      className={toggleGroupThumb({
        shape: trackRadius === 'full' ? 'full' : trackRadius === 'none' ? 'none' : box.shape,
      })}
      style={cssVars({
        '--thumb-x': `${box.x}px`,
        '--thumb-y': `${box.y}px`,
        '--thumb-w': `${box.w}px`,
        '--thumb-h': `${box.h}px`,
        '--thumb-r': box.r,
      })}
    />
  );
  const itemCtx = useMemo(
    () => ({ size, radius: trackRadius, current }),
    [size, trackRadius, current],
  );
  const items = (
    <ItemCtx.Provider value={itemCtx}>
      {thumb}
      {children}
    </ItemCtx.Provider>
  );
  if (single) {
    // Radix lets the on item turn off (value ''); a single group keeps one item on.
    return (
      <G.Root
        data-slot="toggle-group"
        role="group"
        type="single"
        value={typeof current === 'string' ? current : ''}
        onValueChange={(v: string) => {
          if (v !== '') setCurrent(v);
        }}
        {...common}
      >
        {items}
      </G.Root>
    );
  }
  return (
    <G.Root
      data-slot="toggle-group"
      role="group"
      type="multiple"
      value={Array.isArray(current) ? current : []}
      onValueChange={(v: string[]) => setCurrent(v)}
      {...common}
    >
      {items}
    </G.Root>
  );
}

export interface ToggleGroupItemProps extends ComponentProps<typeof G.Item> {
  /** Icon (14 / 16 / 16 / 20px by group size). */
  icon?: ReactNode;
  /** Name of an icon-only item: rendered as aria-label and shown in a Tooltip on hover and focus. */
  label?: string;
}

export function ToggleGroupItem({
  icon,
  label,
  value,
  className,
  children,
  ...props
}: ToggleGroupItemProps): JSX.Element {
  const look = useContext(ItemCtx);
  const on = Array.isArray(look.current) ? look.current.includes(value) : look.current === value;
  const item = (
    <G.Item
      data-slot="toggle-group-item"
      value={value}
      // Stated here as well as by Radix: a Tooltip trigger would otherwise write its own data-state (closed / open) onto the item.
      data-state={on ? 'on' : 'off'}
      {...(label !== undefined ? { 'aria-label': label } : {})}
      className={cn(toggleGroupItem({ size: look.size, radius: look.radius }), className)}
      {...props}
    >
      {icon !== null && icon !== undefined && (
        <span data-slot="toggle-group-icon" aria-hidden className="inline-grid place-items-center">
          {icon}
        </span>
      )}
      {children}
    </G.Item>
  );
  return label !== undefined ? <Tooltip content={label}>{item}</Tooltip> : item;
}

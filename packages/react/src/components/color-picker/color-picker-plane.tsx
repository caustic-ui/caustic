'use client';
import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { clamp, round } from '../../lib/color-math.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  colorPickerPlaneThumbVariants,
  colorPickerPlaneVariants,
} from './color-picker-plane.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface PlaneValue {
  s: number;
  v: number;
}

/**
 * Common props this part supports (lib/common-props.ts): variant = the frame (default outline: 1px inset edge), size = the
 * thumb (xs 12, sm 14, md 16, lg 20; the plane stays 150 high), radius = corners (default md).
 */
export interface ColorPickerPlaneProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Frame around the paint: outline (default, a 1px inset edge), solid (2px edge), soft (3px mat) or ghost (none). */
  variant?: Exclude<Variant, 'subtle'>;
  /** Corner radius, by radius token (default md). */
  radius?: BlockRadius;
  /** Thumb size: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'>;
  /** aria-label of the thumb ("Saturation and brightness"). Required; no built-in default. */
  label: string;
  /** aria-valuetext from the rounded percentages. Without it the thumb has no aria-valuetext. */
  valueText?: ((saturation: number, brightness: number) => string) | undefined;
  /** Controlled saturation and brightness, both 0-1. */
  value?: PlaneValue;
  /** Uncontrolled initial saturation and brightness, both 0-1. */
  defaultValue?: PlaneValue;
  /** Hue in degrees (0-360). */
  hue?: number;
  /** CSS color at the current value, painted inside the thumb. */
  pickedColor?: string;
  /** Disables dragging and keyboard adjustments on the plane. */
  disabled?: boolean;
  /** Called as saturation or brightness changes. */
  onValueChange?: (value: PlaneValue) => void;
  /** Called when a drag or keyboard adjustment finishes. */
  onValueCommit?: (value: PlaneValue) => void;
}

const keys = new Set(['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End']);
const DEFAULT_VALUE: PlaneValue = { s: 0, v: 1 };

/**
 * ColorPicker.Plane: saturation (horizontal) and brightness (vertical) of one hue; drag the thumb or use the arrow keys.
 * ColorPicker renders it for the plane section; it also works on its own.
 */
export function ColorPickerPlane({
  label,
  valueText,
  value,
  defaultValue = DEFAULT_VALUE,
  hue = 0,
  pickedColor,
  disabled = false,
  onValueChange,
  onValueCommit,
  variant,
  radius,
  size,
  className,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: ColorPickerPlaneProps): JSX.Element {
  const [current, setCurrent] = useControllableState<PlaneValue>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const latest = useRef(current);
  useLayoutEffect(() => {
    latest.current = current;
  });
  const dragging = useRef(false);
  const set = (next: PlaneValue) => {
    latest.current = next;
    setCurrent(next);
  };
  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    set({
      s: round(clamp((e.clientX - rect.left) / rect.width, 0, 1), 3),
      v: round(1 - clamp((e.clientY - rect.top) / rect.height, 0, 1), 3),
    });
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    fromPointer(e);
    e.currentTarget.querySelector<HTMLElement>('[role="slider"]')?.focus({ preventScroll: true });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(e);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    onValueCommit?.(latest.current);
  };
  const keyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const d = e.shiftKey ? 0.1 : 0.01;
    const { s, v } = latest.current;
    let next: PlaneValue | null = null;
    if (e.key === 'ArrowRight') next = { s: round(clamp(s + d, 0, 1)), v };
    else if (e.key === 'ArrowLeft') next = { s: round(clamp(s - d, 0, 1)), v };
    else if (e.key === 'ArrowUp') next = { s, v: round(clamp(v + d, 0, 1)) };
    else if (e.key === 'ArrowDown') next = { s, v: round(clamp(v - d, 0, 1)) };
    else if (e.key === 'Home') next = { s: 0, v };
    else if (e.key === 'End') next = { s: 1, v };
    if (!next) return;
    e.preventDefault();
    set(next);
  };
  const keyUp = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (!disabled && keys.has(e.key)) onValueCommit?.(latest.current);
  };
  const vars = {
    ...style,
    ...cssVars({
      '--plane-color': `hsl(${Math.round(hue * 100) / 100} 100% 50%)`,
      '--plane-x': `${current.s * 100}%`,
      '--plane-y': `${(1 - current.v) * 100}%`,
      ...(pickedColor ? { '--plane-picked': pickedColor } : {}),
    }),
  };
  return (
    <div
      data-slot="color-picker-plane"
      data-disabled={disabled || undefined}
      className={cn(colorPickerPlaneVariants({ frame: variant, radius }), className)}
      {...props}
      style={vars}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!e.defaultPrevented) down(e);
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!e.defaultPrevented) move(e);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        if (!e.defaultPrevented) up(e);
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        if (!e.defaultPrevented) up(e);
      }}
    >
      <span
        data-slot="color-picker-plane-thumb"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(current.s * 100)}
        aria-disabled={disabled || undefined}
        aria-valuetext={valueText?.(Math.round(current.s * 100), Math.round(current.v * 100))}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        className={colorPickerPlaneThumbVariants({ thumbSize: size })}
      />
    </div>
  );
}

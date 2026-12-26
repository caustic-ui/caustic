'use client';
import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { clamp } from '../../lib/color-math.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import {
  gradientStripBarVariants,
  gradientStripFrameVariants,
  gradientStripStemVariants,
  gradientStripStopVariants,
  gradientStripSwatchVariants,
  gradientStripVariants,
} from './gradient-editor-strip.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface GradientStop {
  position: number;
  color: string;
}

export interface GradientEditorStripProps extends Omit<
  ComponentProps<'div'>,
  'onChange' | 'children'
> {
  /** Emphasis of the bar edge: outline (default), soft or ghost. subtle is deprecated and renders like soft. */
  variant?: Exclude<Variant, 'solid'> | undefined;
  /** Corner radius of the strip; the bar follows it. Unset keeps sm. */
  radius?: BlockRadius | undefined;
  /** Bar height step: xs, sm, md (default) and lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Accessible name of the group of stops; unset, the group has none (each handle is named by stopLabel). */
  'aria-label'?: string;
  /** aria-label of the stop handle index (1-based). Required; no built-in default. */
  stopLabel: (index: number) => string;
  /** Color stops: position 0-100 (whole percent) and a CSS color. */
  stops: GradientStop[];
  /** Index of the selected stop (data-selected on its handle; no visual mark, the owner shows the selection elsewhere). */
  selected?: number;
  /** Disables adding, moving, and selecting stops. */
  disabled?: boolean;
  /** Called when stops are added or repositioned. */
  onStopsChange?: (stops: GradientStop[]) => void;
  /** Called when the selected stop index changes. */
  onSelectedChange?: (index: number) => void;
}

/**
 * GradientEditor.Strip: the color-stop track of a gradient; press the bar to add a stop, drag a handle to move it.
 * GradientEditor renders it under the preview; it also works on its own.
 */
export function GradientEditorStrip({
  variant,
  radius,
  size,
  stopLabel,
  stops,
  selected,
  disabled = false,
  onStopsChange,
  onSelectedChange,
  className,
  style,
  onPointerDown,
  ref,
  ...props
}: GradientEditorStripProps): JSX.Element {
  const [current, setCurrent] = useControllableState<number | undefined>({
    value: selected,
    defaultValue: undefined,
    onChange: (i) => {
      if (i !== undefined) onSelectedChange?.(i);
    },
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const latest = useRef(stops);
  useLayoutEffect(() => {
    latest.current = stops;
  });
  const ordered = stops
    .map((stop, index) => ({ stop, index }))
    .toSorted((a, b) => a.stop.position - b.stop.position);
  const ramp = `linear-gradient(90deg, ${ordered.map(({ stop }) => `${stop.color} ${stop.position}%`).join(', ')})`;
  const positionAt = (clientX: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100);
  };
  const move = (index: number, position: number) => {
    const next = latest.current.map((s, i) => (i === index ? { ...s, position } : s));
    latest.current = next;
    onStopsChange?.(next);
  };
  const addAt = (e: PointerEvent<HTMLDivElement>) => {
    if (
      disabled ||
      e.button !== 0 ||
      (e.target instanceof Element &&
        e.target.closest('[data-slot="gradient-editor-strip-stop"]') !== null)
    )
      return;
    e.preventDefault();
    const next = [
      ...latest.current,
      { position: positionAt(e.clientX), color: 'var(--cs-color-media-on)' },
    ];
    latest.current = next;
    onStopsChange?.(next);
    setCurrent(next.length - 1);
  };
  const stopDown = (index: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    drag.current = index;
    setCurrent(index);
  };
  const stopMove = (index: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current !== index) return;
    const position = positionAt(e.clientX);
    if (position !== latest.current[index]?.position) move(index, position);
  };
  const stopUp = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const stopKey = (index: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    // Slider keys: arrows step 1 (Shift 10), PageUp / PageDown step 10, Home / End go to 0 / 100.
    const at = latest.current[index]?.position ?? 0;
    const step = e.shiftKey ? 10 : 1;
    const targets: Record<string, number> = {
      ArrowRight: at + step,
      ArrowUp: at + step,
      ArrowLeft: at - step,
      ArrowDown: at - step,
      PageUp: at + 10,
      PageDown: at - 10,
      Home: 0,
      End: 100,
    };
    const target = targets[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const position = clamp(target, 0, 100);
    if (position !== at) move(index, position);
  };
  const mergedRef = useMergedRefs(rootRef, ref);
  return (
    <div
      role="group"
      data-slot="gradient-editor-strip"
      data-disabled={disabled || undefined}
      className={cn(
        gradientStripVariants({ barSize: size }),
        gradientStripFrameVariants({ stripRadius: radius }),
        className,
      )}
      {...props}
      ref={mergedRef}
      style={{ ...cssVars({ '--gradient': ramp }), ...style }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!e.defaultPrevented) addAt(e);
      }}
    >
      <div
        data-slot="gradient-editor-strip-bar"
        aria-hidden
        className={gradientStripBarVariants({ barVariant: variant })}
      />
      {ordered.map(({ stop, index }) => (
        <button
          key={index}
          type="button"
          role="slider"
          data-slot="gradient-editor-strip-stop"
          data-selected={current === index || undefined}
          aria-disabled={disabled || undefined}
          aria-label={stopLabel(index + 1)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stop.position}
          aria-valuetext={`${stop.position} %, ${stop.color}`}
          onPointerDown={stopDown(index)}
          onPointerMove={stopMove(index)}
          onPointerUp={stopUp}
          onPointerCancel={stopUp}
          onKeyDown={stopKey(index)}
          onFocus={() => {
            if (current !== index) setCurrent(index);
          }}
          className={gradientStripStopVariants()}
          style={cssVars({ '--stop-pos': `${stop.position}%`, '--stop-color': stop.color })}
        >
          <span
            data-slot="gradient-editor-strip-stem"
            aria-hidden
            className={gradientStripStemVariants()}
          />
          <span
            data-slot="gradient-editor-strip-swatch"
            aria-hidden
            className={gradientStripSwatchVariants()}
          />
        </button>
      ))}
    </div>
  );
}

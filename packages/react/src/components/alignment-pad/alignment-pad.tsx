'use client';
import { useRef, type ComponentProps, type KeyboardEvent, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  alignmentPadCell,
  alignmentPadMark,
  alignmentPadVariants,
} from './alignment-pad.variants.ts';

export type AlignmentPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

/** One aria-label per position. The optional `position` marker only exposes the literal union to the type check; label maps never carry it. */
export type AlignmentCellLabels = Record<AlignmentPosition, string> & {
  position?: AlignmentPosition;
};

const POSITIONS: AlignmentPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'middle-center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

/** Arrow key to the step it moves the focus by: column, row. */
const KEY_STEPS: Record<string, readonly [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

/** Narrows a string (an auto-layout align value) to a position of the pad. */
export const isAlignmentPosition = (value: string): value is AlignmentPosition =>
  POSITIONS.some((p) => p === value);

/** Common props: variant and radius style the well, size sets the pad box. */
export interface AlignmentPadProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'dir'
> {
  /** soft (default) = the neutral well with its hairline; outline = the edge only; ghost = no well. */
  variant?: Exclude<Variant, 'subtle' | 'solid'> | undefined;
  /** Corner of the well. Unset keeps md. */
  radius?: BlockRadius | undefined;
  /** Pad box: lg (default, 96px), md 72, sm 64, xs 48. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** aria-label of the group ("Alignment"). Required; no built-in default. */
  label: string;
  /** aria-label of each cell ("Top left" ...). Required; no built-in default. */
  cellLabels: AlignmentCellLabels;
  /** Controlled position. `null` selects no cell, for a value that differs across a multi-selection (B23). */
  value?: AlignmentPosition | null;
  /** Uncontrolled initial position. */
  defaultValue?: AlignmentPosition;
  onValueChange?: (value: AlignmentPosition) => void;
  /** Direction of the selected glyph: row = vertical bars, column = horizontal bars. */
  orientation?: 'row' | 'column';
  disabled?: boolean;
}

/** 3×3 radio grid that picks where children sit inside an auto-layout frame. */
export function AlignmentPad({
  label,
  cellLabels,
  value,
  defaultValue = 'middle-left',
  onValueChange,
  orientation = 'row',
  disabled = false,
  variant,
  radius,
  size,
  className,
  onKeyDown,
  ...props
}: AlignmentPadProps): JSX.Element {
  const [current, setCurrent] = useControllableState<AlignmentPosition | null>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
  });
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (disabled || e.defaultPrevented) return;
    const delta = KEY_STEPS[e.key];
    if (!delta) return;
    e.preventDefault();
    const [dx, dy] = delta;
    const at = current === null ? 0 : Math.max(0, POSITIONS.indexOf(current));
    const col = Math.min(2, Math.max(0, (at % 3) + dx));
    const row = Math.min(2, Math.max(0, Math.floor(at / 3) + dy));
    const next = row * 3 + col;
    cells.current[next]?.focus();
    const position = POSITIONS[next];
    if (position !== undefined) setCurrent(position);
  };
  return (
    <div
      data-slot="alignment-pad"
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-orientation={orientation}
      className={cn(alignmentPadVariants({ variant, radius, size }), className)}
      onKeyDown={move}
      {...props}
    >
      {POSITIONS.map((position, i) => {
        const checked = position === current;
        return (
          <button
            key={position}
            ref={(el) => {
              cells.current[i] = el;
            }}
            type="button"
            role="radio"
            data-slot="alignment-pad-cell"
            data-state={checked ? 'on' : 'off'}
            aria-checked={checked}
            aria-label={cellLabels[position]}
            disabled={disabled}
            tabIndex={checked || (current === null && i === 0) ? 0 : -1}
            className={alignmentPadCell()}
            onClick={() => setCurrent(position)}
          >
            <span
              data-slot="alignment-pad-mark"
              aria-hidden
              className={cn(alignmentPadMark({ checked, orientation }))}
            />
          </button>
        );
      })}
    </div>
  );
}

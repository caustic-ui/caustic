'use client';
import { Check, MoveHorizontal, MoveVertical } from '../../icons/index.ts';
import {
  useId,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import {
  constraintsBoxVariants,
  constraintsColumnVariants,
  constraintsControlVariants,
  constraintsFrameVariants,
  constraintsGlyphVariants,
  constraintsListboxVariants,
  constraintsNoteVariants,
  constraintsOptionVariants,
  constraintsPinVariants,
} from './constraints-control.variants.ts';

export type HorizontalConstraint = 'left' | 'right' | 'left-right' | 'center' | 'scale';
export type VerticalConstraint = 'top' | 'bottom' | 'top-bottom' | 'center' | 'scale';
/** One constraint per axis; null is a mixed axis (the selection has several values). */
export interface Constraints {
  horizontal: HorizontalConstraint | null;
  vertical: VerticalConstraint | null;
}
export type ConstraintsAxis = 'horizontal' | 'vertical';
export type ConstraintsAxisFlags = Partial<Record<ConstraintsAxis, boolean>>;
export interface ConstraintsControlLabels {
  /** aria-label of the group. */
  group: string;
  pins: Record<'top' | 'bottom' | 'left' | 'right' | 'centerX' | 'centerY', string>;
  /** aria-label of the horizontal select. */
  horizontal: string;
  /** aria-label of the vertical select. */
  vertical: string;
  horizontalOptions: Record<HorizontalConstraint, string>;
  verticalOptions: Record<VerticalConstraint, string>;
  mixed: string;
}

/** Toggle one edge pin of an axis: edges combine, the center pin is exclusive with them. A mixed axis starts from scale. */
function toggleEdge<T extends string>(
  current: T | null,
  start: T,
  end: T,
  both: T,
  scale: T,
  edge: 'start' | 'end',
): T {
  const has = {
    start: current === start || current === both,
    end: current === end || current === both,
  };
  has[edge] = !has[edge];
  return has.start && has.end ? both : has.start ? start : has.end ? end : scale;
}

const DEFAULT_CONSTRAINTS: Constraints = { horizontal: 'scale', vertical: 'scale' };
const HORIZONTAL_CONSTRAINTS: readonly HorizontalConstraint[] = [
  'left',
  'right',
  'left-right',
  'center',
  'scale',
];
const VERTICAL_CONSTRAINTS: readonly VerticalConstraint[] = [
  'top',
  'bottom',
  'top-bottom',
  'center',
  'scale',
];
const isHorizontalConstraint = (key: string): key is HorizontalConstraint =>
  HORIZONTAL_CONSTRAINTS.some((c) => c === key);
const isVerticalConstraint = (key: string): key is VerticalConstraint =>
  VERTICAL_CONSTRAINTS.some((c) => c === key);

const flagged = (flags: boolean | ConstraintsAxisFlags | undefined, axis: ConstraintsAxis) =>
  flags === true || (typeof flags === 'object' && flags[axis] === true);
/** Attributes of a control whose axis is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;

/**
 * Common props (lib/common-props.ts): variant = the box (default soft: the sunken well with the subtle hairline), size = the
 * edge pin stroke (xs 2px, sm 3px, md 4px, lg 5px), radius = box corners (default md). The on pins are solid neutral ink.
 */
export interface ConstraintsControlProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** Box emphasis: soft (default, the sunken well with a hairline), outline or ghost. */
  variant?: Exclude<Variant, 'subtle' | 'solid'> | undefined;
  /** Box corner radius, by radius token (default md). */
  radius?: BlockRadius | undefined;
  /** Edge pin stroke: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Controlled constraints. */
  value?: Constraints | undefined;
  /** Uncontrolled initial constraints. */
  defaultValue?: Constraints | undefined;
  onValueChange?: ((value: Constraints) => void) | undefined;
  /** Footnote under the selects. */
  note?: ReactNode;
  /** true disables pins and selects; a record disables one axis. */
  disabled?: boolean | ConstraintsAxisFlags | undefined;
  /** Axes whose selection values differ: pins are aria-pressed "mixed" and the select shows labels.mixed. */
  mixed?: ConstraintsAxisFlags | undefined;
  /** Axes being written or held by another window. */
  readOnly?: ConstraintsAxisFlags | undefined;
  /** Every text and accessible name; no English default. */
  labels: ConstraintsControlLabels;
}

/** Pins a frame to its parent: six pins in a 96px box plus two selects that name the same choice. */
export function ConstraintsControl({
  value,
  defaultValue = DEFAULT_CONSTRAINTS,
  onValueChange,
  note,
  disabled = false,
  mixed,
  readOnly,
  labels,
  variant,
  radius,
  size,
  className,
  ...props
}: ConstraintsControlProps): JSX.Element {
  const [current, setCurrent] = useControllableState<Constraints>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const { horizontal: h, vertical: v } = current;
  const hMixed = h === null || flagged(mixed, 'horizontal');
  const vMixed = v === null || flagged(mixed, 'vertical');
  const pins: {
    pin: 'top' | 'bottom' | 'left' | 'right' | 'center-x' | 'center-y';
    label: string;
    axis: ConstraintsAxis;
    on: boolean;
    next: Constraints;
  }[] = [
    {
      pin: 'top',
      label: labels.pins.top,
      axis: 'vertical',
      on: v === 'top' || v === 'top-bottom',
      next: {
        horizontal: h,
        vertical: toggleEdge<VerticalConstraint>(
          v,
          'top',
          'bottom',
          'top-bottom',
          'scale',
          'start',
        ),
      },
    },
    {
      pin: 'bottom',
      label: labels.pins.bottom,
      axis: 'vertical',
      on: v === 'bottom' || v === 'top-bottom',
      next: {
        horizontal: h,
        vertical: toggleEdge<VerticalConstraint>(v, 'top', 'bottom', 'top-bottom', 'scale', 'end'),
      },
    },
    {
      pin: 'left',
      label: labels.pins.left,
      axis: 'horizontal',
      on: h === 'left' || h === 'left-right',
      next: {
        horizontal: toggleEdge<HorizontalConstraint>(
          h,
          'left',
          'right',
          'left-right',
          'scale',
          'start',
        ),
        vertical: v,
      },
    },
    {
      pin: 'right',
      label: labels.pins.right,
      axis: 'horizontal',
      on: h === 'right' || h === 'left-right',
      next: {
        horizontal: toggleEdge<HorizontalConstraint>(
          h,
          'left',
          'right',
          'left-right',
          'scale',
          'end',
        ),
        vertical: v,
      },
    },
    {
      pin: 'center-x',
      label: labels.pins.centerX,
      axis: 'horizontal',
      on: h === 'center',
      next: { horizontal: h === 'center' ? 'scale' : 'center', vertical: v },
    },
    {
      pin: 'center-y',
      label: labels.pins.centerY,
      axis: 'vertical',
      on: v === 'center',
      next: { horizontal: h, vertical: v === 'center' ? 'scale' : 'center' },
    },
  ];
  const hOptions = Object.entries(labels.horizontalOptions).flatMap(([key, name]) =>
    isHorizontalConstraint(key) ? [[key, name] as const] : [],
  );
  const vOptions = Object.entries(labels.verticalOptions).flatMap(([key, name]) =>
    isVerticalConstraint(key) ? [[key, name] as const] : [],
  );
  return (
    <div
      data-slot="constraints-control"
      role="group"
      aria-label={labels.group}
      aria-disabled={disabled === true || undefined}
      className={cn(constraintsControlVariants(), className)}
      {...props}
    >
      <div
        data-slot="constraints-control-box"
        className={cn(constraintsBoxVariants({ variant, radius }))}
      >
        <span
          data-slot="constraints-control-frame"
          aria-hidden
          className={constraintsFrameVariants()}
        />
        {pins.map((p) => {
          const isReadOnly = flagged(readOnly, p.axis);
          return (
            <button
              key={p.pin}
              type="button"
              data-slot="constraints-control-pin"
              data-pin={p.pin}
              aria-label={p.label}
              aria-pressed={(p.axis === 'horizontal' ? hMixed : vMixed) ? 'mixed' : p.on}
              disabled={flagged(disabled, p.axis)}
              className={constraintsPinVariants({ pin: p.pin, stroke: size })}
              onClick={() => {
                if (!isReadOnly) setCurrent(p.next);
              }}
              {...(isReadOnly ? busy : {})}
            />
          );
        })}
      </div>
      <div data-slot="constraints-control-column" className={constraintsColumnVariants()}>
        <ConstraintSelect
          slot="horizontal"
          label={labels.horizontal}
          icon={<MoveHorizontal className={constraintsGlyphVariants()} />}
          options={hOptions}
          value={h}
          mixed={hMixed}
          mixedLabel={labels.mixed}
          disabled={flagged(disabled, 'horizontal')}
          readOnly={flagged(readOnly, 'horizontal')}
          onPick={(x) => setCurrent({ horizontal: x, vertical: v })}
        />
        <ConstraintSelect
          slot="vertical"
          label={labels.vertical}
          icon={<MoveVertical className={constraintsGlyphVariants()} />}
          options={vOptions}
          value={v}
          mixed={vMixed}
          mixedLabel={labels.mixed}
          disabled={flagged(disabled, 'vertical')}
          readOnly={flagged(readOnly, 'vertical')}
          onPick={(x) => setCurrent({ horizontal: h, vertical: x })}
        />
        {note !== null && note !== undefined && (
          <p data-slot="constraints-control-note" className={constraintsNoteVariants()}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

interface ConstraintSelectProps<T extends string> {
  slot: ConstraintsAxis;
  label: string;
  icon: ReactNode;
  options: readonly (readonly [T, string])[];
  value: T | null;
  mixed: boolean;
  mixedLabel: string;
  disabled: boolean;
  readOnly: boolean;
  onPick: (value: T) => void;
}

/** A soft (inspector) PickerTrigger with a small in-place listbox. */
function ConstraintSelect<T extends string>({
  slot,
  label,
  icon,
  options,
  value,
  mixed,
  mixedLabel,
  disabled,
  readOnly,
  onPick,
}: ConstraintSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const text = mixed ? mixedLabel : (options.find(([v]) => v === value)?.[1] ?? '');
  const isOpen = open && !readOnly;
  // The list stays mounted while it exits (data-state closed, inert), then leaves the DOM.
  const presence = usePresence(isOpen ? [listId] : [], (id) => id);
  const list = presence.entries[0];
  const blur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    // Listbox pattern: the arrow keys move between the options of the open list.
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]')];
    if (!step || !items.length) return;
    e.preventDefault();
    const at = items.findIndex((el) => el === document.activeElement);
    items[
      at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length
    ]?.focus();
  };
  const shell = { className: 'relative', onBlur: blur, onKeyDown: key, ...(readOnly ? busy : {}) };
  const body = (
    <>
      <PickerTrigger
        variant="outline"
        trailing={<PickerTriggerChevron kind="dropdown" />}
        aria-label={`${label}, ${text}`}
        aria-controls={isOpen ? listId : undefined}
        leading={icon}
        open={isOpen}
        disabled={disabled}
        onClick={() => {
          if (!readOnly) setOpen((o) => !o);
        }}
      >
        {text}
      </PickerTrigger>
      {list && (
        <div
          id={listId}
          data-slot="constraints-control-listbox"
          role="listbox"
          aria-label={label}
          data-state={list.present ? 'open' : 'closed'}
          inert={!list.present || undefined}
          aria-hidden={!list.present || undefined}
          onAnimationEnd={(e) => {
            if (!list.present && e.target === e.currentTarget) presence.exited(list.key);
          }}
          className={constraintsListboxVariants()}
        >
          {options.map(([v, name]) => (
            <button
              key={v}
              type="button"
              data-slot="constraints-control-option"
              role="option"
              aria-selected={!mixed && v === value}
              className={constraintsOptionVariants()}
              onClick={() => {
                onPick(v);
                setOpen(false);
              }}
            >
              {name}
              {!mixed && v === value && (
                <Check
                  data-slot="constraints-control-option-check"
                  aria-hidden
                  className="size-icon-small shrink-0 stroke-[1.75] animate-pop"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  );
  return slot === 'horizontal' ? (
    <div data-slot="constraints-control-horizontal" {...shell}>
      {body}
    </div>
  ) : (
    <div data-slot="constraints-control-vertical" {...shell}>
      {body}
    </div>
  );
}

'use client';
import {
  createContext,
  useContext,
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
import type { Gap, Size, Tone } from '../../lib/common-props.ts';
import {
  radioGroupVariants,
  radioIndicatorVariants,
  radioItemVariants,
  radioLabelVariants,
  radioNameVariants,
} from './radio-group.variants.ts';

/** The circle has no xl step. */
type RadioSize = Exclude<Size, 'xl'>;

/** stop: value of the one item in the Tab order (the checked enabled item, else the first enabled one); undefined before layout. */
interface Ctx {
  value: string;
  select: (v: string) => void;
  disabled: boolean;
  stop: string | null | undefined;
  tone: Tone | undefined;
  size: RadioSize | undefined;
}
const RadioCtx = createContext<Ctx | null>(null);

/** tone and size apply to every item: tone colours the checked circle, size steps it. */
export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue'> {
  /** Space between items: auto (the size's own gap) or a gap token none / xs 4 / sm 8 / md 12 / lg 16 / xl 24. */
  gap?: Gap;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  /** Colour of the checked circle. neutral is ink; a status tone takes the status colour. */
  tone?: Tone;
  size?: RadioSize;
}

export function RadioGroup({
  value,
  defaultValue = '',
  onValueChange,
  disabled = false,
  orientation = 'vertical',
  tone,
  size,
  gap,
  className,
  children,
  onKeyDown: userOnKeyDown,
  ref: forwardedRef,
  ...props
}: RadioGroupProps): JSX.Element {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  // One Tab stop (WAI-ARIA radio group): the checked enabled item, or the first enabled item
  // while nothing is checked. Read from the DOM after every render so it follows items being added, removed or disabled.
  const [stop, setStop] = useState<string | null | undefined>(undefined);
  // The DOM can change without this group's props changing (the parent swaps items), so the check runs after every commit.
  // measure sets the stop only when it differs, so the render it causes finds nothing to change.
  const measure = () => {
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    const next =
      (items.find((el) => el.dataset.value === current) ?? items[0])?.dataset.value ?? null;
    if (next !== stop) setStop(next);
  };
  useLayoutEffect(() => {
    measure();
  });
  // Arrow keys move selection between items (roving tabindex).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    userOnKeyDown?.(e);
    if (e.defaultPrevented) return;
    const keys =
      orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const alt =
      orientation === 'horizontal' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const dir = [keys[0], alt[0]].includes(e.key) ? -1 : [keys[1], alt[1]].includes(e.key) ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    const i = items.findIndex((el) => el === document.activeElement);
    const next = items[(i + dir + items.length) % items.length];
    next?.focus();
    if (next?.dataset.value) setCurrent(next.dataset.value);
  };
  const context = useMemo(
    () => ({ value: current, select: setCurrent, disabled, stop, tone, size }),
    [current, setCurrent, disabled, stop, tone, size],
  );
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <RadioCtx.Provider value={context}>
      <div
        role="radiogroup"
        data-slot="radio-group"
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        className={cn(radioGroupVariants({ orientation, size, gap }), className)}
        {...props}
        ref={mergedRef}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>
    </RadioCtx.Provider>
  );
}

export interface RadioGroupItemProps extends Omit<ComponentProps<'button'>, 'value' | 'children'> {
  /** Option value submitted when selected. */
  value: string;
  /** Option label content. */
  children?: ReactNode;
  /** Quiet second line under the label; the circle aligns to the first line and the label wraps over several lines. */
  description?: ReactNode;
}

export function RadioGroupItem({
  value,
  disabled,
  className,
  children,
  description,
  onClick: userOnClick,
  ...props
}: RadioGroupItemProps): JSX.Element {
  const ctx = useContext(RadioCtx);
  const checked = ctx?.value === value;
  const off = disabled || ctx?.disabled;
  // Before the group has measured (server render, first pass) fall back to the checked item, else every enabled item.
  const tabStop =
    ctx?.stop !== undefined ? ctx.stop === value && !off : checked || (!ctx?.value && !off);
  const radio = (
    <button
      type="button"
      role="radio"
      data-slot="radio-group-item"
      data-value={value}
      data-state={checked ? 'checked' : 'unchecked'}
      aria-checked={checked}
      tabIndex={tabStop ? 0 : -1}
      disabled={off}
      className={cn(radioItemVariants({ tone: ctx?.tone, size: ctx?.size }), className)}
      {...props}
      onClick={(e) => {
        userOnClick?.(e);
        if (!e.defaultPrevented) ctx?.select(value);
      }}
    >
      {checked && (
        <span
          data-slot="radio-group-indicator"
          aria-hidden
          className={radioIndicatorVariants({ size: ctx?.size })}
        />
      )}
    </button>
  );
  if (!children) return radio;
  const wrappedRadio = <span className="inline-flex h-lh shrink-0 items-center">{radio}</span>;
  if (description === null || description === undefined)
    return (
      <label data-slot="radio-group-label" className={radioLabelVariants({ size: ctx?.size })}>
        {wrappedRadio}
        {children}
      </label>
    );
  return (
    <label
      data-slot="radio-group-label"
      data-checked={checked || undefined}
      className={radioLabelVariants({ size: ctx?.size, multiline: true })}
    >
      {wrappedRadio}
      <span data-slot="radio-group-text" className="grid min-w-0 gap-title-desc">
        <span data-slot="radio-group-name" className={radioNameVariants({ checked })}>
          {children}
        </span>
        <span
          data-slot="radio-group-description"
          className="text-small text-pretty text-text-secondary has-disabled:text-text-disabled"
        >
          {description}
        </span>
      </span>
    </label>
  );
}

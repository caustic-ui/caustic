'use client';
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContext } from '../field/field-context.ts';
import {
  otpBoxVariants,
  otpCaretVariants,
  otpCellVariants,
  type OtpInputVariant,
} from './otp-input.variants.ts';

export interface OtpInputProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Face of every cell: soft (default, recessed cells) or outline (matte squircle with a quiet border). */
  variant?: OtpInputVariant;
  /** Corner radius of every cell (default md). */
  radius?: Radius;
  /** Cell box and type: xs 32 x 40, sm 40 x 48, md 44 x 52 (default), lg 48 x 64. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Number of cells. */
  length?: number;
  /** Controlled code (characters, no separators). */
  value?: string;
  defaultValue?: string;
  /** Insert the dash after this many cells (3 for a 3–3 split). */
  separatorAfter?: number;
  /** numeric accepts digits only; text accepts letters and digits. */
  inputMode?: 'numeric' | 'text';
  invalid?: boolean;
  disabled?: boolean;
  /** Focuses the first empty cell on mount. */
  autoFocus?: boolean;
  /** Called with the whole code whenever it changes. */
  onValueChange?: (value: string) => void;
  /** Called with the whole code when every cell is filled. */
  onComplete?: (value: string) => void;
  /** Accessible name of the group of cells. Default "Verification code". */
  'aria-label'?: string;
  /** aria-label of each cell from its 0-based index and the length. Default `Digit ${index + 1}`. */
  cellLabel?: (index: number, length: number) => string;
}

const DIGIT = /^[0-9]$/,
  ALNUM = /^[0-9A-Za-z]$/;

/** Motion plays unless the system or the document root asks for reduced motion (the same two switches base.css reads). */
const motionOk = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  document.documentElement.dataset['motion'] !== 'reduce';

const digitCellLabel = (index: number) => `Digit ${index + 1}`;

/** One character per cell. Typing advances, Backspace steps back, pasting fills the cells. */
export function OtpInput({
  length = 6,
  value,
  defaultValue = '',
  separatorAfter,
  inputMode = 'numeric',
  invalid,
  disabled,
  autoFocus = false,
  onValueChange,
  onComplete,
  cellLabel = digitCellLabel,
  variant,
  radius,
  size: sizeProp,
  className,
  'aria-label': ariaLabel = 'Verification code',
  ...props
}: OtpInputProps): JSX.Element {
  const field = useFieldContext();
  const size =
    sizeProp ??
    (field?.size === 'sm' || field?.size === 'md' || field?.size === 'lg' ? field.size : undefined);
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const [code, setCode] = useControllableState<string>({
    value,
    defaultValue,
    onChange: (v) => {
      onValueChange?.(v);
      if (v.length === length) onComplete?.(v);
    },
  });
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const accepts = (ch: string) => (inputMode === 'numeric' ? DIGIT : ALNUM).test(ch);
  const focusCell = (i: number) => cells.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  // The autofocus is read once, on mount: the initial values are kept so the effect does not run again as the code grows.
  const [mountValues] = useState(() => ({ autoFocus, codeLength: code.length, length }));
  useEffect(() => {
    if (mountValues.autoFocus)
      cells.current[Math.min(mountValues.codeLength, mountValues.length - 1)]?.focus();
  }, [mountValues]);

  // Motion. A character that lands pops its cell (a short overshoot); a code that turns invalid shakes the row, cell by
  // cell with a small stagger, so it reads as a wave. Neither plays on first paint or under reduced motion.
  // Both refs start from the first render's values, so the first effect pass (and StrictMode's second one) sees no change
  // and plays nothing: only a later growth of the code, or isInvalid turning from false to true, animates.
  const shown = useRef(code.length);
  const wasInvalid = useRef(isInvalid);
  useEffect(() => {
    const before = shown.current;
    shown.current = code.length;
    if (!motionOk()) return;
    for (let i = before; i < code.length; i++) {
      cells.current[i]?.animate(
        [
          { transform: 'scale(0.9)' },
          { transform: 'scale(1.05)', offset: 0.55 },
          { transform: 'scale(1)' },
        ],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
  }, [code.length]);
  useEffect(() => {
    const was = wasInvalid.current;
    wasInvalid.current = isInvalid;
    if (was || !isInvalid || !motionOk()) return;
    cells.current.forEach((cell, i) => {
      cell?.parentElement?.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-4px)', offset: 0.2 },
          { transform: 'translateX(3px)', offset: 0.45 },
          { transform: 'translateX(-2px)', offset: 0.7 },
          { transform: 'translateX(0)' },
        ],
        { duration: 360, delay: i * 24, easing: 'ease-out' },
      );
    });
  }, [isInvalid]);

  // Codes are kept compact: a character always lands in the first empty cell at or before the one pressed.
  const write = (i: number, ch: string) => {
    const at = Math.min(i, code.length);
    setCode((code.slice(0, at) + ch + code.slice(at + 1)).slice(0, length));
    focusCell(at + 1);
  };
  const remove = (i: number) => {
    setCode(code.slice(0, i) + code.slice(i + 1));
  };
  const keyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (i < code.length) remove(i);
      else if (i > 0) {
        remove(i - 1);
        focusCell(i - 1);
      }
    } else if (e.key === 'Delete') {
      e.preventDefault();
      if (i < code.length) remove(i);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusCell(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusCell(i + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusCell(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusCell(length - 1);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (accepts(e.key)) write(i, e.key);
    }
  };
  const paste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').split('').filter(accepts).join('');
    if (!text) return;
    const at = Math.min(i, code.length);
    const next = (code.slice(0, at) + text).slice(0, length);
    setCode(next);
    focusCell(Math.min(next.length, length - 1));
  };
  // Fallback for input methods that skip key events (mobile keyboards, autofill): take the last accepted character.
  const change = (i: number, raw: string) => {
    const ch = raw.split('').findLast(accepts);
    if (ch) write(i, ch);
  };

  const items = [];
  for (let i = 0; i < length; i++) {
    items.push(
      <span key={`cell-${i}`} data-slot="otp-input-box" className={otpBoxVariants()}>
        <input
          ref={(node) => {
            cells.current[i] = node;
          }}
          data-slot="otp-input-cell"
          data-filled={i < code.length || undefined}
          data-current={(i === code.length && !isDisabled) || undefined}
          data-inverted={(i < code.length && !isDisabled) || undefined}
          data-invalid={isInvalid || undefined}
          aria-label={cellLabel(i, length)}
          aria-invalid={isInvalid || undefined}
          inputMode={inputMode}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={isDisabled}
          value={code[i] ?? ''}
          className={cn(otpCellVariants({ variant, radius, size }))}
          onChange={(e) => change(i, e.target.value)}
          onKeyDown={(e) => keyDown(i, e)}
          onPaste={(e) => paste(i, e)}
          onFocus={(e) => e.currentTarget.select()}
        />
        {i === code.length && !isDisabled ? (
          <span data-slot="otp-input-caret" aria-hidden className={otpCaretVariants({ size })} />
        ) : null}
      </span>,
    );
    if (separatorAfter !== undefined && i + 1 === separatorAfter && i + 1 < length)
      items.push(
        <span
          key="separator"
          data-slot="otp-input-separator"
          aria-hidden
          className="h-2 w-8 shrink-0 rounded-xs bg-border-strong"
        />,
      );
  }
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-describedby={field?.describedBy}
      data-slot="otp-input"
      className={cn('flex items-center gap-8', className)}
      {...props}
    >
      {items}
    </div>
  );
}

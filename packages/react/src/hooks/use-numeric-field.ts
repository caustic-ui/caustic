'use client';
import type { FocusEvent, KeyboardEvent } from 'react';
import {
  useCommittedValue,
  type CommittedValueDraft,
  type CommittedValueResult,
} from './use-committed-value.ts';

/** The value-model props every numeric field (NumberField, NumberStepper) takes. */
export interface NumericFieldOptions {
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  onValueChange?: ((value: number) => void) | undefined;
  onDraftChange?: ((draft: CommittedValueDraft<number>) => void) | undefined;
  parse?: ((text: string) => number | null) | undefined;
  formatValue?: ((value: number) => string) | undefined;
  step?: number | undefined;
  min?: number | undefined;
  max?: number | undefined;
  commitMode?: 'live' | 'release' | undefined;
  mixed?: boolean | undefined;
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  /** An empty field starts a step from min (the stepper) instead of 0. */
  startFromMin?: boolean | undefined;
  onKeyDown?: ((e: KeyboardEvent<HTMLInputElement>) => void) | undefined;
  onBlur?: ((e: FocusEvent<HTMLInputElement>) => void) | undefined;
}

export const clampNumber = (v: number, min: number = -Infinity, max: number = Infinity): number =>
  Math.min(max, Math.max(min, v));
/** The decimal places of a number as written ("0.25" is 2, "1e-7" is 7). */
const decimalsOf = (n: number): number => {
  const [mantissa = '', exponent = '0'] = String(n).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent));
};
/** `a + b` without float noise (0.1 + 0.2 is 0.3): rounded to the finer of the two decimal counts. */
const addExact = (a: number, b: number): number => {
  const places = Math.min(12, Math.max(decimalsOf(a), decimalsOf(b)));
  return Number((a + b).toFixed(places));
};
export const parseNumber = (text: string): number | null => {
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
};

/** The props the numeric fields spread on their input. */
interface NumericInputProps {
  'aria-invalid': 'true' | 'false';
  readOnly: boolean;
  'aria-readonly': true | undefined;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
}

export interface NumericFieldResult {
  cv: CommittedValueResult<number>;
  current: number | null;
  step: number;
  min: number | undefined;
  max: number | undefined;
  format: (value: number) => string;
  stepBy: (by: number) => void;
  inputProps: (preview?: number | null) => NumericInputProps;
}

/**
 * The numeric value model shared by the numeric fields: the draft and commit model (useCommittedValue), the min and max
 * clamp, arrow-key and button steps, and the input props that are the same in every field. The look stays in each component.
 */
export function useNumericField(o: NumericFieldOptions): NumericFieldResult {
  const {
    step = 1,
    min,
    max,
    mixed = false,
    readOnly = false,
    startFromMin = false,
    onKeyDown,
    onBlur,
  } = o;
  const format = o.formatValue ?? String;
  const cv = useCommittedValue<number>({
    value: o.value,
    defaultValue: o.defaultValue,
    onValueChange: o.onValueChange,
    onDraftChange: o.onDraftChange,
    parse: o.parse ?? parseNumber,
    format,
    check: (v) => !((min !== undefined && v < min) || (max !== undefined && v > max)),
    normalize: (v) => clampNumber(v, min, max),
    commitMode: o.commitMode,
    mixed,
    readOnly,
    disabled: o.disabled,
    invalid: o.invalid,
  });
  const current = cv.current;
  /** A discrete step (arrow key or stepper button). */
  const stepBy = (by: number) =>
    cv.commitValue(clampNumber(addExact(current ?? (startFromMin ? (min ?? 0) : 0), by), min, max));
  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (cv.inert) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(
        (e.key === 'ArrowUp' ? 1 : -1) *
          Number((step * (e.shiftKey ? 10 : e.altKey ? 0.1 : 1)).toPrecision(12)),
      );
    }
    cv.keyDown(e);
  };
  /** The props of the input, the same in every numeric field. `value` is the draft text unless a preview replaces it. */
  const inputProps = (preview: number | null = null) => ({
    'aria-invalid': cv.invalid ? ('true' as const) : ('false' as const),
    readOnly: readOnly,
    'aria-readonly': readOnly || undefined,
    value: preview !== null ? format(preview) : cv.text,
    onChange: (e: { target: { value: string } }) => cv.change(e.target.value),
    onKeyDown: keyDown,
    onBlur: (e: FocusEvent<HTMLInputElement>) => {
      onBlur?.(e);
      cv.blur();
    },
  });
  return { cv, current, step, min, max, format, stepBy, inputProps };
}

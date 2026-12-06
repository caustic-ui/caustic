'use client';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { useCommittedValue } from './use-committed-value.ts';

/** Hex digits as the field takes them: 3, 4, 6 or 8 digits, uppercase; null for anything else. */
const parseHexDigits = (text: string): string | null =>
  /^[0-9a-fA-F]+$/.test(text) && [3, 4, 6, 8].includes(text.length) ? text.toUpperCase() : null;

/** Typed text as the field keeps it: no leading #, only hex digits, at most 8. */
const sanitizeHexDigits = (text: string): string =>
  text
    .replace(/^#/, '')
    .replace(/[^0-9a-fA-F]/g, '')
    .slice(0, 8);

/** The class that sets a field's text in the mono hex look; put it on the Input (its control). */
export const hexInputClass = 'uppercase tabular-nums';

/** What the owner is told about the text of a hex field. */
export interface HexInputDraft {
  text: string;
  /** Normalized uppercase digits, or null when the text is not valid. */
  value: string | null;
  /** empty: blank on a field that is not mixed; syntax: not 3, 4, 6 or 8 hex digits. */
  error: 'empty' | 'syntax' | null;
  dirty: boolean;
}

export interface HexInputOptions {
  /** Hex digits without #, uppercase ("E2763F"). */
  value?: string | undefined;
  defaultValue?: string | undefined;
  /** Committed with Enter or blur when the text is 3, 4, 6 or 8 hex digits (uppercase). */
  onValueChange?: ((value: string) => void) | undefined;
  /** The text changed (typing, paste, Escape) or a commit cleared it. */
  onDraftChange?: ((draft: HexInputDraft) => void) | undefined;
  /** Differing values in a selection: the field is blank (the caller shows its own placeholder). */
  mixed?: boolean | undefined;
  /** Another window holds the value: read-only, no commit. */
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  /** live (default): an invalid text is reverted on Enter or blur. release: it stays, is marked invalid and reported. */
  commitMode?: 'live' | 'release' | undefined;
}

/** The props to spread on the hex Input. */
interface HexInputFieldProps {
  value: string;
  readOnly: boolean;
  spellCheck: boolean;
  autoComplete: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: () => void;
}

export interface HexInputResult {
  invalid: boolean;
  dirty: boolean;
  inputProps: HexInputFieldProps;
}

/**
 * The hex digits model of a colour field: the draft and commit model of the numeric fields (useCommittedValue) with the
 * hex parser and sanitizer. It is not a component: spread `inputProps` on an Input with prefix="#" and add `hexInputClass`.
 * `invalid` is the Input's invalid flag (the passed flag or an invalid draft in release mode).
 */
export function useHexInput(o: HexInputOptions): HexInputResult {
  const { onDraftChange } = o;
  const cv = useCommittedValue<string>({
    value: o.value,
    defaultValue: o.defaultValue ?? '',
    onValueChange: o.onValueChange,
    onDraftChange:
      onDraftChange &&
      ((d) => onDraftChange({ ...d, error: d.error === 'range' ? null : d.error })),
    parse: parseHexDigits,
    format: String,
    sanitize: sanitizeHexDigits,
    commitMode: o.commitMode,
    mixed: o.mixed ?? false,
    readOnly: o.readOnly ?? false,
    disabled: o.disabled ?? false,
    invalid: o.invalid ?? false,
  });
  return {
    invalid: cv.invalid,
    dirty: cv.dirty,
    inputProps: {
      value: cv.text,
      readOnly: o.readOnly ?? false,
      spellCheck: false,
      autoComplete: 'off',
      onChange: (e: ChangeEvent<HTMLInputElement>) => cv.change(e.target.value),
      onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => cv.keyDown(e),
      onBlur: () => cv.blur(),
    },
  };
}

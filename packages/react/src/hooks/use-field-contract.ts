'use client';
import { useLayoutEffect, useRef, useState, type FocusEvent } from 'react';

/**
 * The K2e field contract shared by the composite inspector parts (spec: number-field usage). It owns the rejection, invalid, dirty
 * and focus state of the fields of one part: onFieldCommit returning false rejects a commit, which marks that field invalid until the
 * next edit, Escape or a new value.
 * A field key is the field name, or `name:index` for an indexed field (a gradient stop); a record entry under the plain name applies
 * to every index.
 */
/**
 * A handler type that compares its parameter bivariantly (the method form). A field key reaches the hook as a plain string, so the
 * hook can only hand the handler a string; the owner's `Field` union is what the keys it passes are drawn from.
 */
type FieldHandler<E> = { bivarianceHack(event: E): void }['bivarianceHack'];

export interface FieldContractOptions<
  Change extends { field: string },
  Field extends string = string,
> {
  invalid?: Partial<Record<string, boolean>> | undefined;
  describedBy?: Partial<Record<string, string>> | undefined;
  onFieldFocus?: FieldHandler<{ field: Field; index?: number }> | undefined;
  onFieldBlur?: FieldHandler<{ field: Field; index?: number; dirty: boolean }> | undefined;
  onFieldCommit?: ((change: Change) => boolean | void) | undefined;
}

const plain = (key: string) => key.split(':')[0] ?? key;
const indexOf = (key: string) => {
  const i = key.split(':')[1];
  return i === undefined ? undefined : Number(i);
};
function fromRecord<T>(rec: Partial<Record<string, T>> | undefined, key: string): T | undefined {
  return rec?.[key] ?? rec?.[plain(key)];
}
/** The marks the handlers read without a render: rejected, dirty, just rejected and focused, per field key. */
interface FieldLive {
  rejected: Record<string, boolean>;
  dirty: Record<string, boolean>;
  just: Record<string, boolean>;
  focused: Record<string, boolean>;
}

/** The data attributes every element of a field carries. */
interface FieldAttrs {
  'data-field': string;
  'data-invalid': true | undefined;
  'data-dirty': true | undefined;
  'aria-describedby': string | undefined;
}

/** The attributes of a field's slot wrapper: the field state without aria-describedby, plus focus reporting. */
interface FieldWrapAttrs {
  'data-field': string;
  'data-invalid': true | undefined;
  'data-dirty': true | undefined;
  tabIndex: number;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: (e: FocusEvent<HTMLElement>) => void;
}

/** The props `inputProps` returns for an input based field. */
interface FieldInputProps extends FieldAttrs {
  invalid: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onScrubStart: () => void;
}

export interface FieldContractResult<Change extends { field: string }> {
  /** True while the owner marked the field invalid or a commit of it was rejected. */
  isInvalid: (key: string) => boolean;
  /** The dirty state right now (refs), for a blur report that runs after the commit. */
  dirtyNow: (key: string) => boolean;
  isDirty: (key: string) => boolean;
  describedBy: (key: string) => string | undefined;
  /** Raises onFieldCommit for one field. Returns true when it was accepted; `apply` runs only then (the part own state and onValueChange). */
  commit: (key: string, change: Change, apply?: () => void) => boolean;
  /** Feed every draft report of a typed field here. A commit that was just rejected keeps its mark; any other change clears it. */
  draft: (key: string, d: { dirty: boolean }) => void;
  focus: (key: string, scrub?: boolean) => void;
  blur: (key: string) => void;
  /** Attributes for any element of a field (an input, a toggle, a select). */
  attrs: (key: string) => FieldAttrs;
  /**
   * Attributes for the slot wrapper of a field: the same state without aria-describedby. The wrapper is focusable by a script
   * or a press on its padding and then reports the field itself; report also forwards the focus of everything inside it
   * (a composite field such as a track list).
   */
  wrapAttrs: (key: string, report?: boolean) => FieldWrapAttrs;
  /** Props to spread onto a NumberField (or any input based field): the invalid state, attributes and focus, blur and scrub hooks. */
  inputProps: (key: string, inert?: boolean) => FieldInputProps;
}

export function useFieldContract<Change extends { field: string }, Field extends string = string>(
  options: FieldContractOptions<Change, Field>,
): FieldContractResult<Change> {
  const [rejected, setRejected] = useState<Record<string, boolean>>({});
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const live = useRef<FieldLive>({ rejected: {}, dirty: {}, just: {}, focused: {} });
  const opts = useRef<FieldContractOptions<Change>>(options);
  useLayoutEffect(() => {
    opts.current = options;
  });

  const markRejected = (key: string, on: boolean) => {
    live.current.rejected[key] = on;
    setRejected((r) => (r[key] === on || (!on && !r[key]) ? r : { ...r, [key]: on }));
  };
  const markDirty = (key: string, on: boolean) => {
    live.current.dirty[key] = on;
    setDirty((d) => (d[key] === on || (!on && !d[key]) ? d : { ...d, [key]: on }));
  };

  const api = {
    /** True while the owner marked the field invalid or a commit of it was rejected. */
    isInvalid: (key: string) => fromRecord(options.invalid, key) === true || rejected[key] === true,
    /** The dirty state right now (refs), for a blur report that runs after the commit. */
    dirtyNow: (key: string) =>
      live.current.dirty[key] === true || live.current.rejected[key] === true,
    isDirty: (key: string) => dirty[key] === true || rejected[key] === true,
    describedBy: (key: string) => fromRecord(options.describedBy, key),
    /** Raises onFieldCommit for one field. Returns true when it was accepted; `apply` runs only then (the part own state and onValueChange). */
    commit: (key: string, change: Change, apply?: () => void): boolean => {
      const result = opts.current.onFieldCommit?.(change);
      if (result === false) {
        live.current.just[key] = true;
        markRejected(key, true);
        return false;
      }
      live.current.just[key] = false;
      markRejected(key, false);
      apply?.();
      return true;
    },
    /** Feed every draft report of a typed field here. A commit that was just rejected keeps its mark; any other change clears it. */
    draft: (key: string, d: { dirty: boolean }) => {
      if (live.current.just[key]) live.current.just[key] = false;
      else if (live.current.rejected[key]) markRejected(key, false);
      markDirty(key, d.dirty);
    },
    focus: (key: string, scrub = false) => {
      // One report per focus session: a focus forwarded from the slot wrapper reaches the input as well.
      if (!scrub) {
        if (live.current.focused[key]) return;
        live.current.focused[key] = true;
      }
      const index = indexOf(key);
      opts.current.onFieldFocus?.({ field: plain(key), ...(index === undefined ? {} : { index }) });
    },
    blur: (key: string) => {
      live.current.focused[key] = false;
      // The commit of the same blur runs after this handler, so the state is read one microtask later.
      queueMicrotask(() => {
        const index = indexOf(key);
        opts.current.onFieldBlur?.({
          field: plain(key),
          ...(index === undefined ? {} : { index }),
          dirty: live.current.dirty[key] === true || live.current.rejected[key] === true,
        });
      });
    },
    /** Attributes for any element of a field (an input, a toggle, a select). */
    attrs: (key: string) => ({
      'data-field': plain(key),
      'data-invalid': api.isInvalid(key) || undefined,
      'data-dirty': api.isDirty(key) || undefined,
      'aria-describedby': api.describedBy(key),
    }),
    /** Attributes for the slot wrapper of a field: the same state without aria-describedby. The wrapper is focusable by a script or a press on its padding and then reports the field itself; report also forwards the focus of everything inside it (a composite field such as a track list). */
    wrapAttrs: (key: string, report = false) => ({
      'data-field': plain(key),
      'data-invalid': api.isInvalid(key) || undefined,
      'data-dirty': api.isDirty(key) || undefined,
      tabIndex: -1,
      onFocus: (e: FocusEvent<HTMLElement>) => {
        if (report || e.target === e.currentTarget) api.focus(key);
      },
      onBlur: (e: FocusEvent<HTMLElement>) => {
        if (report || e.target === e.currentTarget) api.blur(key);
      },
    }),
    /** Props to spread onto a NumberField (or any input based field): the invalid state, attributes and focus, blur and scrub hooks. */
    inputProps: (key: string, inert = false) => ({
      ...api.attrs(key),
      invalid: api.isInvalid(key),
      onFocus: () => {
        if (!inert) api.focus(key);
      },
      onBlur: () => {
        if (!inert) api.blur(key);
      },
      onScrubStart: () => {
        if (!inert) api.focus(key, true);
      },
    }),
  };
  return api;
}

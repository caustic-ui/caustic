'use client';
import {
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useScrub } from '../../hooks/use-scrub.ts';
import { useFieldContext } from '../field/field-context.ts';
import type { FieldSize } from '../input/input.variants.ts';
import type { CommittedValueDraft } from '../../hooks/use-committed-value.ts';
import { clampNumber, useNumericField } from '../../hooks/use-numeric-field.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import {
  numberFieldAffixVariants,
  numberFieldControlVariants,
  numberFieldVariants,
} from './number-field.variants.ts';

/** Field emphasis: soft (default, recessed matte fill), ghost (bare inline field), or outline (matte surface with a subtle edge, for a surface of the same lightness). */
export type NumberFieldVariant = FieldVariant;

/** What the owner is told about the text of the field. error range is release mode only. */
export type NumberFieldDraft = CommittedValueDraft<number>;

/** Attributes for the root element (data-*, focus and blur, a ref); a preset passes the rest of its own props here. */
export type NumberFieldContainerProps = HTMLAttributes<HTMLElement> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

export interface NumberFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'prefix' | 'size' | 'disabled'
> {
  /** Field emphasis: soft (default), ghost, or outline. */
  variant?: NumberFieldVariant | undefined;
  /** Field height 32, 36, 40 (sm, md, lg), the field family. Default md. */
  size?: FieldSize | undefined;
  /** The number, or null for no value. null with a `placeholder` is a selection whose values differ (shown as the placeholder, a blank edit keeps it); null without a placeholder is an empty field, so a blank edit is the empty error. */
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  /** The commit: a step, a scrub (live: every step, release: once on release) or a committed edit. */
  onValueChange?: ((value: number) => void) | undefined;
  /** Text to value, replacing the format's parser; return null for unreadable text. */
  parse?: ((text: string) => number | null) | undefined;
  /** Value to text, replacing the format's formatter. */
  formatValue?: ((value: number) => string) | undefined;
  /** Optional scrub handle: a short label ("X", "W") or an icon. */
  label?: ReactNode;
  /** Leading content after the scrub label: an icon or a short text such as "$". Nothing by default. */
  prefix?: ReactNode;
  /** Trailing content: a unit or symbol ("px", "%", "°"), an icon, or a clear button. Nothing by default. */
  suffix?: ReactNode;
  step?: number | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /** live (default): typed text is clamped on commit. release: typed text is a draft that is reported and never clamped or dropped; a scrub commits once on release. */
  commitMode?: 'live' | 'release' | undefined;
  /** Edited elsewhere (another window holds the reservation). */
  locked?: boolean | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  /** The text of the field changed (typing, paste, Escape) or a commit cleared it. */
  onDraftChange?: ((draft: NumberFieldDraft) => void) | undefined;
  /** release mode: a scrub is moving the value (not a commit); null when it ends or is cancelled. */
  onPreviewChange?: ((value: number | null) => void) | undefined;
  /** A pointer press on the scrub label starts (before any movement). */
  onScrubStart?: (() => void) | undefined;
  /** Class names for the outer container. */
  containerClassName?: string | undefined;
  /** Attributes for the outer container. */
  containerProps?: NumberFieldContainerProps | undefined;
}

/** The plain numeric input: drag the optional label to scrub, arrows step, Enter commits. The − and + buttons are NumberStepper; a percent is `suffix="%"`. */
export function NumberField({
  value,
  defaultValue = null,
  onValueChange,
  parse,
  formatValue,
  label,
  prefix,
  suffix,
  step = 1,
  min,
  max,
  commitMode = 'live',
  locked = false,
  readOnly = false,
  disabled,
  invalid,
  onDraftChange,
  onPreviewChange,
  onScrubStart,
  variant,
  size: sizeProp,
  id,
  className,
  containerClassName,
  containerProps,
  onKeyDown,
  onBlur,
  ...props
}: NumberFieldProps): ReactNode {
  // The Field context (id, description ids, required, invalid, disabled and the face) wires the input inside a Field.
  const field = useFieldContext();
  const size = sizeProp ?? field?.size;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const { cv, current, format, inputProps } = useNumericField({
    value,
    defaultValue,
    onValueChange,
    onDraftChange,
    parse,
    formatValue,
    step,
    min,
    max,
    commitMode,
    mixed: value === null && props.placeholder !== null && props.placeholder !== undefined,
    readOnly,
    disabled: isDisabled,
    invalid: invalid ?? field?.invalid ?? false,
    onKeyDown,
    onBlur,
  });
  const [preview, setPreview] = useState<number | null>(null);
  const latest = useRef<number | null>(null);

  const { scrubbing, handlers } = useScrub(
    () => current ?? 0,
    (v) => {
      const n = clampNumber(v, min, max);
      if (cv.release) {
        latest.current = n;
        setPreview(n);
        onPreviewChange?.(n);
      } else cv.setCurrent(n);
    },
    step,
    {
      onEnd: (moved) => {
        if (!cv.release) return;
        const n = latest.current;
        latest.current = null;
        setPreview(null);
        if (moved && n !== null) {
          cv.setCurrent(n);
          cv.setDraft(format(n));
        }
        onPreviewChange?.(null);
      },
      onCancel: () => {
        latest.current = null;
        setPreview(null);
        if (cv.release) onPreviewChange?.(null);
      },
    },
  );
  const control = {
    ...inputProps(preview),
    id: id ?? field?.id,
    'aria-describedby': field?.describedBy,
    'aria-required': field?.required || undefined,
  };

  return (
    <div
      data-slot="number-field"
      aria-disabled={isDisabled || undefined}
      data-invalid={cv.invalid || undefined}
      data-locked={locked || undefined}
      data-scrubbing={scrubbing || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={isDisabled || undefined}
      data-dirty={cv.dirty || undefined}
      className={cn(
        numberFieldVariants({ variant: variant ?? field?.variant, size }),
        containerClassName,
      )}
      {...containerProps}
    >
      {label !== null && label !== undefined && (
        <span
          data-slot="number-field-label"
          aria-hidden
          {...(locked || cv.inert
            ? {}
            : {
                ...handlers,
                onPointerDown: (e: PointerEvent<HTMLElement>) => {
                  if (e.button !== 0) return;
                  onScrubStart?.();
                  handlers.onPointerDown(e);
                },
              })}
          className={cn(
            'grid h-full min-w-16 shrink-0 cursor-ew-resize select-none place-items-center text-caption font-medium text-text-tertiary transition-control hover:text-text in-data-[scrubbing]:text-text in-data-[disabled]:text-text-disabled',
            // An icon in the label slot sits beside the value, so it takes the value's icon size.
            size === 'lg' ? '[&_svg]:size-icon-prose' : '[&_svg]:size-icon-body',
            // The drag cue: a 2px dotted border-strong underline under a live label on hover (not while locked, read-only or disabled).
            !(locked || cv.inert) &&
              'decoration-border-strong decoration-dotted decoration-2 underline-offset-3 hover:underline in-data-[scrubbing]:underline',
          )}
        >
          {label}
        </span>
      )}
      {prefix !== null && prefix !== undefined && (
        <span data-slot="number-field-prefix" className={numberFieldAffixVariants({ size })}>
          {prefix}
        </span>
      )}
      <input
        data-slot="number-field-control"
        inputMode="decimal"
        disabled={locked || isDisabled}
        {...control}
        className={cn(numberFieldControlVariants({ size }), className)}
        {...props}
      />
      {suffix !== null && suffix !== undefined && (
        <span data-slot="number-field-suffix" className={numberFieldAffixVariants({ size })}>
          {suffix}
        </span>
      )}
      {locked && (
        <span
          data-slot="number-field-lock"
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] outline-1 -outline-offset-1 outline-dashed outline-border-strong"
        />
      )}
    </div>
  );
}

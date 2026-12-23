'use client';
import { Check, CircleAlert, TriangleAlert } from '../../icons/index.ts';
import { useId, useMemo, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import { FieldContext } from './field-context.ts';
import {
  fieldHintVariants,
  fieldIconVariants,
  fieldLabelVariants,
  fieldMessageVariants,
  fieldVariants,
  type FieldSize,
} from './field.variants.ts';

interface FieldBaseProps extends Omit<ComponentProps<'div'>, 'children'> {
  label?: ReactNode;
  hint?: ReactNode;
  /** Icon before the hint text. Success and error add their own icon. */
  hintIcon?: ReactNode;
  /** Error message with a circle-alert icon. Marks the control invalid and replaces the hint. */
  error?: ReactNode;
  /** Warning message with a triangle-alert icon. Replaces the hint without marking the control invalid; ignored when error is set. */
  warning?: ReactNode;
  /** Success message with a check icon. Replaces the hint; ignored when error or warning is set. */
  success?: ReactNode;
  /** Trailing label-row content, e.g. a character count. */
  count?: ReactNode;
  /** Colours the count as an error when the limit is exceeded. */
  overLimit?: boolean;
  /** The field labels a set of controls (OTP cells, radios, a pair of inputs) instead of one control: the root becomes role="group" named by the label, and no single control id is wired. */
  multiControl?: boolean;
  disabled?: boolean;
  /** Control id; generated when omitted. */
  controlId?: string;
  /** Form control or control group wrapped by the field. */
  children?: ReactNode;
  /** Face of the control inside the field: soft (default, recessed matte fill), ghost (bare inline field), or outline (matte surface with a subtle edge, for a surface of the same lightness). Unset = each control's own default. */
  variant?: FieldVariant | undefined;
  /** Size of the whole field: the gap and label type (sm uses the caption label, md and lg the body label) and the control inside (an Input, Textarea, Select, NumberField... without its own size takes it). Unset = each control keeps its default size. */
  size?: FieldSize | undefined;
}

/** Whether the field is required or optional: one choice, never both. required adds a danger-coloured * and aria-required; optional adds the optionalLabel text. */
type FieldNecessity =
  | { necessity?: undefined; optionalLabel?: undefined; optionalPlacement?: undefined }
  | { necessity: 'required'; optionalLabel?: undefined; optionalPlacement?: undefined }
  | {
      necessity: 'optional';
      /** Text of the optional mark, e.g. "Optional". */
      optionalLabel: string;
      /** Where the optional mark sits: inside the label element (default, read as part of the label) or beside it in the label row, outside the label, so the control's name stays the label alone. */
      optionalPlacement?: 'label' | 'row' | undefined;
    };

export type FieldProps = FieldBaseProps & FieldNecessity;

const message = fieldMessageVariants();
const icon = fieldIconVariants();

export function Field({
  label,
  hint,
  hintIcon,
  error,
  warning,
  success,
  necessity,
  optionalLabel,
  optionalPlacement = 'label',
  count,
  overLimit = false,
  multiControl = false,
  disabled = false,
  controlId,
  variant,
  size,
  className,
  children,
  ...props
}: FieldProps): JSX.Element {
  const auto = useId();
  const id = controlId ?? `field-${auto}`;
  const labelId = `${id}-label`;
  const showWarning = !error && !!warning;
  const showSuccess = !error && !showWarning && !!success;
  const messageId = error
    ? `${id}-error`
    : showWarning
      ? `${id}-warning`
      : showSuccess
        ? `${id}-success`
        : hint
          ? `${id}-hint`
          : undefined;
  const required = necessity === 'required';
  const optional = necessity === 'optional';
  const describedBy = multiControl ? undefined : messageId;
  const invalid = !!error;
  const contextValue = useMemo(
    () =>
      multiControl
        ? { describedBy, invalid, disabled, required, variant, size }
        : { id, describedBy, invalid, disabled, required, variant, size },
    [multiControl, id, describedBy, invalid, disabled, required, variant, size],
  );
  return (
    <FieldContext.Provider value={contextValue}>
      <div
        data-slot="field"
        role={multiControl ? 'group' : undefined}
        aria-labelledby={multiControl && label ? labelId : undefined}
        aria-describedby={multiControl ? messageId : undefined}
        className={cn(fieldVariants({ size }), className)}
        {...props}
      >
        {(label || count) && (
          <div className="flex items-baseline justify-between gap-8">
            {label &&
              (multiControl ? (
                <span
                  data-slot="field-label"
                  id={labelId}
                  className={cn(fieldLabelVariants({ size }))}
                >
                  {label}
                  {marks(required, optional && optionalPlacement === 'label', optionalLabel)}
                </span>
              ) : (
                <label
                  data-slot="field-label"
                  id={labelId}
                  htmlFor={id}
                  className={cn(fieldLabelVariants({ size }))}
                >
                  {label}
                  {marks(required, optional && optionalPlacement === 'label', optionalLabel)}
                </label>
              ))}
            {label && optional && optionalPlacement === 'row' && (
              <span
                data-slot="field-optional-mark"
                className="me-auto text-caption text-text-tertiary"
              >
                {optionalLabel}
              </span>
            )}
            {count && (
              <span
                data-slot="field-count"
                className={cn(
                  'text-caption tabular-nums text-text-tertiary transition-colors duration-quick ease-standard',
                  overLimit && 'text-danger-text',
                )}
              >
                {count}
              </span>
            )}
          </div>
        )}
        {children}
        {error ? (
          <span
            data-slot="field-error"
            role="alert"
            id={`${id}-error`}
            className={cn(message, 'text-danger-text')}
          >
            <span data-slot="field-icon" aria-hidden className={icon}>
              <CircleAlert />
            </span>
            {error}
          </span>
        ) : showWarning ? (
          <span
            data-slot="field-warning"
            id={`${id}-warning`}
            className={cn(message, 'text-warning-text')}
          >
            <span data-slot="field-icon" aria-hidden className={icon}>
              <TriangleAlert />
            </span>
            {warning}
          </span>
        ) : showSuccess ? (
          <span
            data-slot="field-success"
            id={`${id}-success`}
            className={cn(message, 'text-success-text')}
          >
            <span data-slot="field-icon" aria-hidden className={icon}>
              <Check />
            </span>
            {success}
          </span>
        ) : hint ? (
          <span data-slot="field-hint" id={`${id}-hint`} className={cn(fieldHintVariants())}>
            {hintIcon !== null && hintIcon !== undefined && (
              <span data-slot="field-icon" aria-hidden className={icon}>
                {hintIcon}
              </span>
            )}
            {hint}
          </span>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

function marks(required: boolean, optional: boolean, optionalLabel: string | undefined) {
  return (
    <>
      {required && (
        <span data-slot="field-required-mark" aria-hidden className="font-medium text-danger-text">
          *
        </span>
      )}
      {optional && (
        <span data-slot="field-optional-mark" className="text-caption text-text-tertiary">
          {optionalLabel}
        </span>
      )}
    </>
  );
}

'use client';
import { Minus, Plus } from '../../icons/index.ts';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import { useFieldContext } from '../field/field-context.ts';
import type { FieldSize } from '../input/input.variants.ts';
import type { CommittedValueDraft } from '../../hooks/use-committed-value.ts';
import { useNumericField } from '../../hooks/use-numeric-field.ts';
import {
  numberStepperButtonVariants,
  numberStepperControlVariants,
  numberStepperVariants,
} from './number-stepper.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export interface NumberStepperProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'prefix' | 'size' | 'disabled' | 'min' | 'max' | 'step'
> {
  /** Field emphasis: soft (default, recessed matte fill), ghost (bare inline field), or outline (matte surface with a subtle edge, for a surface of the same lightness). */
  variant?: FieldVariant | undefined;
  /** Field height 32, 36, 40 (sm, md, lg), the field family. Default md. */
  size?: FieldSize | undefined;
  /** The number, or null for no value. null with a `placeholder` is a selection whose values differ (shown as the placeholder, a blank edit keeps it); null without a placeholder is an empty field, so a blank edit is the empty error. */
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  /** The commit: a button or arrow step, or a committed edit. */
  onValueChange?: ((value: number) => void) | undefined;
  /** Text to value; null for unreadable text. Pass parsePercent for a percent value. */
  parse?: ((text: string) => number | null) | undefined;
  /** Value to text. Pass formatPercent for a percent value. */
  formatValue?: ((value: number) => string) | undefined;
  /** What each − and + press (and each arrow key) adds or takes away. Default 1; a decimal step (0.1, 0.25) keeps exact decimals. The result stays inside min and max. */
  step?: number | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /** live (default): typed text is clamped on commit. release: typed text is a draft that is reported and never clamped or dropped. */
  commitMode?: 'live' | 'release' | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  onDraftChange?: ((draft: CommittedValueDraft<number>) => void) | undefined;
  /** aria-label of the minus button. Default "Decrease". */
  decrementLabel?: string | undefined;
  /** aria-label of the plus button. Default "Increase". */
  incrementLabel?: string | undefined;
  /** Class names for the outer group. */
  containerClassName?: string | undefined;
  /** Attributes for the outer group. */
  containerProps?:
    | (HTMLAttributes<HTMLElement> & {
        [key: `data-${string}`]: string | number | boolean | undefined;
      })
    | undefined;
}

/** − value +: the quantity field with step buttons. An empty field starts stepping from min. */
export function NumberStepper({
  value,
  defaultValue = null,
  onValueChange,
  parse,
  formatValue,
  step = 1,
  min,
  max,
  commitMode = 'live',
  readOnly = false,
  disabled,
  invalid,
  onDraftChange,
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  variant,
  size: sizeProp,
  id,
  className,
  containerClassName,
  containerProps,
  onKeyDown,
  onBlur,
  ...props
}: NumberStepperProps): ReactNode {
  const field = useFieldContext();
  const size = sizeProp ?? field?.size;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const { cv, current, stepBy, inputProps } = useNumericField({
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
    startFromMin: true,
    onKeyDown,
    onBlur,
  });
  const button = numberStepperButtonVariants({ size });
  return (
    <div
      data-slot="number-stepper"
      role="group"
      data-size={size ?? 'md'}
      data-invalid={cv.invalid || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={isDisabled || undefined}
      data-dirty={cv.dirty || undefined}
      className={cn(
        numberStepperVariants({
          variant: variant ?? field?.variant ?? emphasisDefault.NumberStepper,
          size,
        }),
        containerClassName,
      )}
      {...containerProps}
    >
      <button
        type="button"
        tabIndex={-1}
        data-slot="number-stepper-decrement"
        aria-label={decrementLabel}
        disabled={
          isDisabled || readOnly || (min !== undefined && current !== null && current <= min)
        }
        className={button}
        onClick={() => stepBy(-step)}
      >
        <Minus aria-hidden />
      </button>
      <input
        data-slot="number-stepper-control"
        role="spinbutton"
        inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-describedby={field?.describedBy}
        aria-required={field?.required || undefined}
        disabled={isDisabled}
        className={cn(numberStepperControlVariants({ size }), className)}
        {...props}
        {...inputProps()}
        id={id ?? field?.id}
      />
      <button
        type="button"
        tabIndex={-1}
        data-slot="number-stepper-increment"
        aria-label={incrementLabel}
        disabled={
          isDisabled || readOnly || (max !== undefined && current !== null && current >= max)
        }
        className={button}
        onClick={() => stepBy(step)}
      >
        <Plus aria-hidden />
      </button>
    </div>
  );
}

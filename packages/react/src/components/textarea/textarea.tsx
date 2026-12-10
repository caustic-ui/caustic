'use client';
import { type ComponentProps, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { useFieldContext } from '../field/field-context.ts';
import type { FieldSize } from '../input/input.variants.ts';
import {
  textareaControlVariants,
  textareaVariants,
  type TextareaVariant,
} from './textarea.variants.ts';

export interface TextareaProps extends Omit<
  ComponentProps<'textarea'>,
  'size' | 'value' | 'defaultValue'
> {
  /** Field size: md and lg are form fields, sm the inspector size. */
  size?: FieldSize;
  /** Field emphasis: outline (default), soft, or ghost. bare draws no face, edge, focus halo or padding in any state (disabled, invalid and forced colors included), for a Textarea placed inside another focusable box that owns the face, the focus ring and those states. */
  variant?: TextareaVariant;
  value?: string;
  defaultValue?: string;
  invalid?: boolean;
  /** Called with the new string value on every edit. */
  onValueChange?: (value: string) => void;
  /** Class names for the outer container. */
  containerClassName?: string;
}

/** Multi-line text entry for forms. The container owns the fill, edge and focus ring. Enter inserts a line break. A chat prompt box with send, attach and mode controls is Composer. */
export function Textarea({
  variant: variantProp,
  size: sizeProp,
  rows = 3,
  invalid,
  disabled,
  readOnly,
  id,
  onChange,
  onValueChange,
  className,
  containerClassName,
  ...props
}: TextareaProps): JSX.Element {
  const field = useFieldContext();
  const variant = variantProp ?? field?.variant;
  const size = sizeProp ?? field?.size;
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  return (
    <div
      data-slot="textarea"
      data-size={size ?? 'md'}
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      data-readonly={readOnly || undefined}
      className={cn(textareaVariants({ variant, size }), containerClassName)}
    >
      <textarea
        data-slot="textarea-control"
        id={id ?? field?.id}
        rows={rows}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.describedBy}
        aria-required={field?.required || undefined}
        disabled={isDisabled}
        readOnly={readOnly}
        className={cn(textareaControlVariants({ size, bare: variant === 'bare' }), className)}
        onChange={(e) => {
          onChange?.(e);
          onValueChange?.(e.target.value);
        }}
        {...props}
      />
    </div>
  );
}

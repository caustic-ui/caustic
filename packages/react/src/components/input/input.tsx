'use client';
import { useRef, type ComponentProps, type ReactNode, type JSX } from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { useFieldContext } from '../field/field-context.ts';
import {
  inputAddonVariants,
  inputPrefixVariants,
  inputSuffixClass,
  inputVariants,
  type FieldSize,
} from './input.variants.ts';
import { IconEmphasisProvider } from '../../icons/index.ts';

import type { FieldVariant } from '../../lib/field-face.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Field emphasis: soft (default, recessed matte fill), ghost (bare inline field), or outline (matte surface with a subtle edge, for a surface of the same lightness). Inside a Field the Field's variant is the default. */
type InputVariant = FieldVariant;

export interface InputProps extends Omit<ComponentProps<'input'>, 'size' | 'prefix' | 'value'> {
  /** The text. null is a mixed or empty value: the field is blank and shows its placeholder. */
  value?: string | number | readonly string[] | null | undefined;
  /** Field height 32, 36, 40 (sm, md, lg). */
  size?: FieldSize;
  /** Field emphasis: soft (default), ghost, or outline. Unset inside a Field = the Field's variant. */
  variant?: InputVariant;
  /** Leading content: an icon or a short text such as "$". */
  prefix?: ReactNode;
  /** Trailing content: a unit, a clear button or a Kbd hint. */
  suffix?: ReactNode;
  /** Add-on mode: prefix and suffix become full-height segments set off by a hairline divider ("https://" … ".co"), for a fixed scheme, host or unit the user must not retype. */
  addons?: boolean | undefined;
  /** Marks the field invalid with a danger edge. */
  invalid?: boolean;
  /** Called with the new string value on every edit. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Class names for the outer field container. */
  containerClassName?: string;
}

export function Input({
  size: sizeProp,
  variant: variantProp,
  prefix,
  suffix,
  addons = false,
  invalid,
  disabled,
  readOnly,
  id,
  value,
  onChange,
  onValueChange,
  className,
  containerClassName,
  ref: forwardedRef,
  ...props
}: InputProps): JSX.Element {
  const field = useFieldContext();
  const variant = variantProp ?? field?.variant;
  const size = sizeProp ?? field?.size;
  const ref = useRef<HTMLInputElement>(null);
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <div
      data-slot="input"
      data-size={size ?? 'md'}
      data-variant={variant ?? emphasisDefault.Input}
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      data-readonly={readOnly || undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(inputVariants({ variant, size, addons }), containerClassName)}
      // A press focuses the control; an add-on may hold its own control (a Copy button), which keeps its press.
      onMouseDown={(e) => {
        if (
          e.target !== ref.current &&
          !(
            addons &&
            e.target instanceof Element &&
            e.target.closest('button,a,input,select,textarea,[role=button]')
          )
        ) {
          e.preventDefault();
          ref.current?.focus();
        }
      }}
    >
      {prefix !== null && prefix !== undefined && (
        <span
          data-slot="input-prefix"
          className={
            addons
              ? cn(inputAddonVariants({ side: 'start', size }))
              : inputPrefixVariants({ variant, size })
          }
        >
          {addons ? prefix : <IconEmphasisProvider value="muted">{prefix}</IconEmphasisProvider>}
        </span>
      )}
      <input
        data-slot="input-control"
        id={id ?? field?.id}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.describedBy}
        aria-required={field?.required || undefined}
        disabled={isDisabled}
        readOnly={readOnly}
        {...(value === undefined ? {} : { value: value ?? '' })}
        className={cn(
          'h-full w-full min-w-0 flex-1 border-0 bg-transparent px-2 text-text outline-none placeholder:text-text-placeholder in-data-[readonly]:not-disabled:text-text-secondary disabled:text-text-disabled disabled:placeholder:text-text-disabled',
          addons && 'px-12',
          className,
        )}
        onChange={(e) => {
          onChange?.(e);
          onValueChange?.(e.target.value);
        }}
        {...props}
        ref={mergedRef}
      />
      {suffix !== null && suffix !== undefined && (
        <span
          data-slot="input-suffix"
          className={
            addons
              ? cn(inputAddonVariants({ side: 'end', size }))
              : cn(inputSuffixClass, size === 'lg' && '[:where(&)_svg]:size-icon-prose')
          }
        >
          {suffix}
        </span>
      )}
    </div>
  );
}

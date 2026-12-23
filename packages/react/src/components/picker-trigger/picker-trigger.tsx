'use client';
import { Slot } from '@radix-ui/react-slot';
import { ChevronDown, ChevronsUpDown } from '../../icons/index.ts';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius } from '../../lib/common-props.ts';
import {
  pickerTriggerVariants,
  type PickerTriggerSize,
  type PickerTriggerVariant,
} from './picker-trigger.variants.ts';

export interface PickerTriggerProps extends Omit<ComponentProps<'button'>, 'placeholder'> {
  /** soft (default): recessed matte fill; outline: matte field face with a subtle edge, for a surface of the same lightness; ghost: bare inline trigger; bare: no face or edge (Select brings the field look). */
  variant?: PickerTriggerVariant;
  /** Corner radius. Unset keeps the field corner (md). */
  radius?: Radius;
  /** Field height: sm 32, md 36 (default), lg 40. */
  size?: PickerTriggerSize;
  /** Slot before the value: any icon or chip. The box is one text line high and centres its content. */
  leading?: ReactNode;
  /** Slot after the value: any icon, a quiet detail (a day count), or both. Callers pass the chevron themselves (PickerTriggerChevron). The box is one text line high and centres its content. */
  trailing?: ReactNode;
  /** Shown, in the placeholder color, when there are no children. */
  placeholder?: ReactNode;
  /** Mirrors the popup state: aria-expanded and data-state="open". */
  open?: boolean;
  /** Danger trigger edge and aria-invalid state. */
  invalid?: boolean | undefined;
  /** Render the child element (a Radix Trigger) with trigger styling. */
  asChild?: boolean;
}

/** The usual trailing icon: chevrons-up-down for a list choice (select), chevron-down for a dropdown panel (turns over while open). */
export function PickerTriggerChevron({
  kind = 'select',
}: {
  /** Icon shape: select (chevrons-up-down, default) or dropdown (chevron-down). */
  kind?: 'select' | 'dropdown';
}): JSX.Element {
  return kind === 'dropdown' ? (
    <ChevronDown
      data-slot="picker-trigger-chevron"
      className="transition-[rotate] duration-snappy ease-snappy group-data-[state=open]:rotate-180"
    />
  ) : (
    <ChevronsUpDown data-slot="picker-trigger-chevron" />
  );
}

/**
 * The field-looking button that opens a picker. It carries no popup logic. variant="soft" is the inspector appearance
 * (the sunken 32px well of an inspector row; was InspectorSelect).
 */
export function PickerTrigger({
  variant,
  radius,
  size,
  leading,
  trailing,
  placeholder,
  open = false,
  invalid,
  disabled,
  asChild = false,
  id,
  className,
  children,
  type,
  ...props
}: PickerTriggerProps): JSX.Element {
  const Comp = asChild ? Slot : 'button';
  const hasValue =
    children !== null && children !== undefined && children !== false && children !== '';
  return (
    <Comp
      data-slot="picker-trigger"
      data-state={open ? 'open' : 'closed'}
      data-invalid={invalid || undefined}
      type={asChild ? undefined : (type ?? 'button')}
      id={id}
      aria-expanded={open}
      aria-haspopup={props['aria-haspopup'] ?? 'listbox'}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      className={cn(pickerTriggerVariants({ variant, size, radius }), className)}
      {...props}
    >
      {leading !== null && leading !== undefined && (
        <span
          data-slot="picker-trigger-leading"
          aria-hidden="true"
          className="inline-flex h-[1lh] shrink-0 items-center text-text-tertiary [&_svg]:size-icon-md"
        >
          {leading}
        </span>
      )}
      {hasValue ? (
        <span data-slot="picker-trigger-value" className="min-w-0 flex-1 truncate">
          {children}
        </span>
      ) : (
        <span
          data-slot="picker-trigger-placeholder"
          className="min-w-0 flex-1 truncate text-text-tertiary"
        >
          {placeholder}
        </span>
      )}
      {trailing !== null && trailing !== undefined && (
        <span
          data-slot="picker-trigger-trailing"
          aria-hidden="true"
          className={cn(
            'inline-flex h-[1lh] shrink-0 items-center gap-8 text-small text-text-tertiary',
            size === 'sm' ? '[&_svg]:size-icon-sm' : '[&_svg]:size-icon-md',
          )}
        >
          {trailing}
        </span>
      )}
    </Comp>
  );
}

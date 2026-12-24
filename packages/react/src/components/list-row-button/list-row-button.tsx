'use client';
import { Slot, Slottable } from '@radix-ui/react-slot';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { ChevronRight } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius } from '../../lib/common-props.ts';
import type { OptionRowSize } from '../menu/menu.variants.ts';
import {
  listRowButtonVariants,
  listRowIconVariants,
  listRowPartVariants,
  type ListRowButtonVariant,
} from './list-row-button.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export interface ListRowButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'value'> {
  /** Lead icon or tile, in a 16px box. */
  icon?: ReactNode;
  /** Lead content that is wider than an icon (a Badge, a kind chip): auto width, before the title and after any icon. It is read by assistive tech, unlike the decorative icon. */
  lead?: ReactNode;
  /** The title: one line, truncates. */
  children?: ReactNode;
  /** Small text after the title, tertiary. Truncates. */
  meta?: ReactNode;
  /** Trailing value text, tertiary. Does not shrink. */
  value?: ReactNode;
  /** Trailing ChevronRight for a row that opens a deeper view. */
  chevron?: boolean;
  /** The current row: fill-selected, data-selected and aria-current="true". */
  selected?: boolean;
  /** Destructive row: the title and icon take danger-text, and a transparent row takes danger-wash under the pointer. */
  danger?: boolean;
  /** Emphasis of the face, strongest first. Default ghost. */
  variant?: ListRowButtonVariant;
  /** The option-row scale: xs 32 (default), sm 36, md 40, lg 44. */
  size?: OptionRowSize;
  /** Corner radius. Default sm. */
  radius?: BlockRadius;
  /** Render the child element as the row. Its children become the title, which is then not wrapped, so it does not truncate. */
  asChild?: boolean;
}

export function ListRowButton({
  icon,
  lead,
  children,
  meta,
  value,
  chevron = false,
  selected = false,
  danger = false,
  variant = emphasisDefault.ListRowButton,
  size = 'md',
  radius = 'sm',
  type = 'button',
  disabled = false,
  asChild = false,
  className,
  ...props
}: ListRowButtonProps): JSX.Element {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="list-row-button"
      data-danger={danger ? '' : undefined}
      data-variant={variant}
      data-size={size}
      data-selected={selected ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      aria-current={selected ? 'true' : undefined}
      type={asChild ? undefined : type}
      disabled={asChild ? undefined : disabled}
      aria-disabled={asChild && disabled ? true : undefined}
      className={cn(listRowButtonVariants({ danger, variant, size, radius }), className)}
      {...props}
    >
      {icon ? (
        <span
          data-slot="list-row-button-icon"
          aria-hidden
          className={listRowIconVariants({ danger })}
        >
          {icon}
        </span>
      ) : null}
      {lead ? (
        <span data-slot="list-row-button-lead" className={listRowPartVariants.lead}>
          {lead}
        </span>
      ) : null}
      {asChild ? (
        <Slottable>{children}</Slottable>
      ) : (
        <span
          data-slot="list-row-button-title"
          className={meta ? listRowPartVariants.title : listRowPartVariants.titleFill}
        >
          {children}
        </span>
      )}
      {meta ? (
        <span data-slot="list-row-button-meta" className={listRowPartVariants.meta}>
          {meta}
        </span>
      ) : null}
      {value ? (
        <span data-slot="list-row-button-value" className={listRowPartVariants.value}>
          {value}
        </span>
      ) : null}
      {chevron ? (
        <span
          data-slot="list-row-button-chevron"
          aria-hidden
          className={listRowPartVariants.chevron}
        >
          <ChevronRight aria-hidden />
        </span>
      ) : null}
    </Comp>
  );
}

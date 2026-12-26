'use client';
import * as Popover from '@radix-ui/react-popover';
import { Calendar as CalendarIcon } from '../../icons/index.ts';
import { useRef, type ComponentProps, type KeyboardEvent, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { defined } from '../../lib/defined.ts';
import { ANCHOR_GAP, EDGE_GAP } from '../../lib/floating.ts';
import type { Radius, Shadow, Size } from '../../lib/common-props.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import { DEFAULT_LOCALE, formatValue, parseIso, type DateValue } from '../../lib/calendar-date.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import {
  Calendar,
  type CalendarLabels,
  type CalendarProps,
  type CalendarShortcut,
} from '../calendar/calendar.tsx';
import { useFieldContext } from '../field/field-context.ts';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import { datePickerLengthVariants, datePickerVariants } from './date-picker.variants.ts';

const defaultRangeLength = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`;

export interface DatePickerProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'placeholder'
> {
  /** One date or a start–end range. */
  mode?: 'single' | 'range';
  /** Controlled value: ISO date (single) or { from, to } (range). */
  value?: DateValue;
  defaultValue?: DateValue;
  /** Controlled panel visibility. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Shown in the trigger until a value exists. Default "Select a date": without it an empty trigger has no text and, outside a Field, no name. */
  placeholder?: ReactNode;
  /** Language of the dates in the trigger and of the Calendar, as a BCP 47 tag ("ko-KR"). Default "en-US". */
  locale?: string | undefined;
  /** Accessible name of the calendar panel. Default "Choose dates", or "Choose a date" in single mode. */
  panelLabel?: string | undefined;
  /** Texts of the Calendar: its accessible names and the footer presets. */
  labels?: Partial<CalendarLabels> | undefined;
  /** Passed to the Calendar footer: true (default) shows the presets that have a text in `labels`. */
  shortcuts?: boolean | CalendarShortcut[];
  /** Override of today (ISO date). */
  today?: string;
  disabled?: boolean;
  invalid?: boolean;
  /**
   * Range length after a complete range, at the right end of the trigger just left of the chevron, in tertiary
   * (“7 days”). Receives the day count (both ends included). Default: “N days” (“1 day”); false hides it.
   */
  formatRangeLength?: ((days: number) => ReactNode) | false | undefined;
  /** Form field name (ISO value; a range posts name-from / name-to). */
  name?: string;
  /** Render the Calendar in place under the trigger, open, without portal or positioning. */
  inline?: boolean;
  onValueChange?: (value: DateValue) => void;
  onOpenChange?: (open: boolean) => void;
  /** Emphasis of the trigger (PickerTrigger variant): soft (default), ghost, or outline. */
  variant?: FieldVariant | undefined;
  /** Elevation of the calendar panel (the floating popup); unset keeps the panel's own elevation. */
  shadow?: Shadow | undefined;
  /** Corner radius of the trigger; unset keeps the field corner (md). */
  radius?: Radius | undefined;
  /** Trigger height step (PickerTrigger size); also the gap to the inline panel (sm 12, md and lg 16). */
  size?: Extract<Size, 'sm' | 'md' | 'lg'> | undefined;
}

/** Field-looking trigger that opens a Calendar panel. Wrap in Field for the label. */
export function DatePicker({
  mode = 'range',
  value,
  defaultValue,
  open,
  defaultOpen,
  placeholder = 'Select a date',
  locale = DEFAULT_LOCALE,
  panelLabel,
  labels,
  shortcuts,
  today,
  disabled,
  invalid,
  name,
  inline = false,
  formatRangeLength = defaultRangeLength,
  onValueChange,
  onOpenChange,
  variant,
  radius,
  shadow,
  size: sizeProp,
  className,
  onKeyDown,
  ...props
}: DatePickerProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const field = useFieldContext();
  const size = sizeProp ?? field?.size;
  const [val, setVal] = useControllableState<DateValue | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: (v) => {
      if (v !== null && v !== undefined) onValueChange?.(v);
    },
  });
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Inline: the calendar stays mounted while it exits (data-state closed, inert), then leaves the DOM.
  const presence = usePresence(inline && isOpen ? ['calendar'] : [], (key) => key);
  const panel = presence.entries[0];

  const text = formatValue(val, locale);
  const complete = (v: DateValue) =>
    mode === 'single' || typeof v === 'string' || v.to !== undefined;
  const choose = (v: DateValue) => {
    setVal(v);
    if (complete(v)) {
      setOpen(false);
      if (inline) triggerRef.current?.focus();
    }
  };
  const range = val !== null && val !== undefined && typeof val !== 'string' ? val : null;
  const single = typeof val === 'string' ? val : null;
  const days =
    range?.to !== null && range?.to !== undefined && range.to !== range.from
      ? Math.round((parseIso(range.to).getTime() - parseIso(range.from).getTime()) / 86_400_000) + 1
      : null;
  const length =
    days !== null && days !== undefined && formatRangeLength ? formatRangeLength(days) : null;

  const trigger = (
    <PickerTrigger
      ref={triggerRef}
      data-slot="date-picker-trigger"
      {...defined({ variant: variant ?? field?.variant, radius, size, placeholder })}
      leading={<CalendarIcon />}
      trailing={
        <>
          {text && length !== null && length !== undefined ? (
            <span data-slot="date-picker-length" className={datePickerLengthVariants()}>
              {length}
            </span>
          ) : null}
          <PickerTriggerChevron kind="dropdown" />
        </>
      }
      open={isOpen}
      {...defined({
        invalid: invalid ?? field?.invalid,
        disabled: disabled ?? field?.disabled,
        id: field?.id,
      })}
      aria-haspopup="dialog"
      {...defined({ 'aria-describedby': field?.describedBy })}
      {...defined({ 'aria-labelledby': field?.id ? `${field.id}-label ${field.id}` : undefined })}
      {...defined({ onClick: inline ? () => setOpen(!isOpen) : undefined })}
    >
      {text || undefined}
    </PickerTrigger>
  );
  const calendar = (extra: Partial<CalendarProps> & { 'data-state'?: string } = {}) => (
    <Calendar
      mode={mode}
      value={val ?? undefined}
      today={today}
      locale={locale}
      labels={labels}
      shortcuts={shortcuts}
      onValueChange={choose}
      {...(shadow !== undefined ? { shadow } : {})}
      {...extra}
    />
  );
  const label = panelLabel ?? (mode === 'single' ? 'Choose a date' : 'Choose dates');
  const hidden =
    name &&
    (range ? (
      <>
        <input type="hidden" name={`${name}-from`} value={range.from} />
        <input type="hidden" name={`${name}-to`} value={range.to ?? ''} />
      </>
    ) : (
      <input type="hidden" name={name} value={single ?? ''} />
    ));

  const onRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (inline && isOpen && e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  if (inline) {
    return (
      <div
        data-slot="date-picker"
        className={cn(datePickerVariants({ size }), className)}
        onKeyDown={onRootKeyDown}
        {...props}
      >
        {trigger}
        {panel &&
          calendar({
            role: 'dialog',
            'aria-label': label,
            className:
              'data-[state=open]:animate-enter data-[state=closed]:animate-exit data-[state=closed]:pointer-events-none enter-scale origin-top',
            'data-state': panel.present ? 'open' : 'closed',
            inert: !panel.present || undefined,
            'aria-hidden': !panel.present || undefined,
            onAnimationEnd: (e) => {
              if (!panel.present && e.target === e.currentTarget) presence.exited(panel.key);
            },
          })}
        {hidden}
      </div>
    );
  }
  return (
    <div
      data-slot="date-picker"
      className={cn(datePickerVariants({ size }), className)}
      onKeyDown={onKeyDown}
      {...props}
    >
      <Popover.Root open={isOpen} onOpenChange={setOpen}>
        <Popover.Trigger asChild>{trigger}</Popover.Trigger>
        <Popover.Portal container={portalContainer}>
          <Popover.Content
            ref={panelRef}
            aria-label={label}
            side="bottom"
            align="start"
            sideOffset={ANCHOR_GAP}
            collisionPadding={EDGE_GAP}
            className="z-60 origin-(--radix-popover-content-transform-origin) outline-none data-[state=open]:animate-enter data-[state=closed]:animate-exit enter-scale enter-from-side"
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              panelRef.current
                ?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')
                ?.focus();
            }}
          >
            {calendar({
              shadow: shadow ?? 'lg',
              // The calendar is the surface, so it takes the bound: a window shorter than the month scrolls it.
              className:
                'max-h-(--radix-popover-content-available-height) overflow-y-auto overscroll-contain',
            })}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {hidden}
    </div>
  );
}

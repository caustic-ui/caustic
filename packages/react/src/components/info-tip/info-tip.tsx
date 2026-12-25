'use client';
import type { ComponentProps, JSX, ReactNode } from 'react';
import { Info } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import { controlFocusClass } from '../../lib/region-focus.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Popover, PopoverDescription } from '../popover/popover.tsx';

export type InfoTipButtonSize = 'xs' | 'sm' | 'inline';
export type InfoTipTriggerProps = Omit<
  ComponentProps<typeof IconButton>,
  'label' | 'size' | 'children'
> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

export interface InfoTipProps extends Omit<
  ComponentProps<typeof Popover>,
  'anchor' | 'children' | 'showClose' | 'closeLabel' | 'arrow'
> {
  /** Accessible name of the info button, for example "About retention". Required. */
  label: string;
  /** The help text. A string renders as a description; pass nodes for richer content. */
  children: ReactNode;
  /** Hit target of the info button: xs (28, default), sm (32), or inline (20 visual box with expanded 24 hit target for tight label lines). */
  buttonSize?: InfoTipButtonSize;
  /** Extra props forwarded to the trigger button (such as disabled, id, className, or data-*). */
  triggerProps?: InfoTipTriggerProps;
}

const INLINE_TRIGGER_CLASS = cn(
  'relative inline-flex size-20 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-text-tertiary outline-none transition-control hover:bg-fill-hover hover:text-text active:bg-fill-pressed disabled:cursor-not-allowed disabled:text-text-disabled before:absolute before:-inset-2 before:content-[""] [&_svg]:size-icon-only-small',
  controlFocusClass,
);

/**
 * A small info button that opens a short help panel on press: <InfoTip label="About retention">Kept for 30 days.</InfoTip>.
 * Built from IconButton and Popover, so it opens on press and focus stays on the button; a hover never opens it (a
 * popover is not a tooltip). Escape and an outside press close it. Use it for help beside a label, a SettingsRow
 * (`info`) or a SectionHeader slot.
 */
export function InfoTip({
  label,
  children,
  buttonSize = 'xs',
  triggerProps,
  side = 'top',
  align = 'start',
  ...props
}: InfoTipProps): JSX.Element {
  const {
    className: triggerClassName,
    variant: triggerVariant,
    tone: triggerTone,
    radius: triggerRadius,
    ...buttonTriggerProps
  } = triggerProps ?? {};
  const anchor =
    buttonSize === 'inline' ? (
      <button
        type="button"
        data-slot="info-tip"
        data-button-size="inline"
        aria-label={label}
        {...buttonTriggerProps}
        className={cn(INLINE_TRIGGER_CLASS, triggerClassName)}
      >
        <Info aria-hidden="true" />
      </button>
    ) : (
      <IconButton
        data-slot="info-tip"
        data-button-size={buttonSize}
        label={label}
        size={buttonSize}
        radius={triggerRadius ?? 'full'}
        {...(triggerVariant !== undefined ? { variant: triggerVariant } : {})}
        {...(triggerTone !== undefined ? { tone: triggerTone } : {})}
        {...buttonTriggerProps}
        className={triggerClassName}
      >
        <Info />
      </IconButton>
    );

  return (
    <Popover
      aria-label={props.title === undefined ? label : undefined}
      side={side}
      align={align}
      anchor={anchor}
      {...props}
    >
      {typeof children === 'string' ? (
        <PopoverDescription>{children}</PopoverDescription>
      ) : (
        children
      )}
    </Popover>
  );
}

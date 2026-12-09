'use client';
import type { ComponentProps, JSX, ReactNode } from 'react';
import { Info } from '../../icons/index.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Popover, PopoverDescription } from '../popover/popover.tsx';

export interface InfoTipProps extends Omit<
  ComponentProps<typeof Popover>,
  'anchor' | 'children' | 'showClose' | 'closeLabel' | 'arrow'
> {
  /** Accessible name of the info button, for example "About retention". Required. */
  label: string;
  /** The help text. A string renders as a description; pass nodes for richer content. */
  children: ReactNode;
  /** Hit target of the info button: xs (28, default) or sm (32). */
  buttonSize?: 'xs' | 'sm';
}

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
  side = 'top',
  align = 'start',
  ...props
}: InfoTipProps): JSX.Element {
  return (
    <Popover
      aria-label={props.title === undefined ? label : undefined}
      side={side}
      align={align}
      anchor={
        <IconButton data-slot="info-tip-trigger" label={label} size={buttonSize} radius="full">
          <Info />
        </IconButton>
      }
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

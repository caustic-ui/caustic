'use client';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Tone } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { switchThumb, switchVariants } from './switch.variants.ts';

export interface SwitchProps extends Omit<
  ComponentProps<'button'>,
  'onChange' | 'value' | 'defaultValue'
> {
  /** Colour of the on state. neutral is charcoal, the default; the status tones colour the on state only. */
  tone?: Tone;
  /** Track size: xs, sm, md (default) or lg. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** Track sizes xs to lg (md is 40 × 24) with a capsule thumb that widens while pressed. */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  tone,
  size,
  disabled,
  className,
  onClick,
  ...props
}: SwitchProps): JSX.Element {
  const [on, setOn] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const state = on ? 'checked' : 'unchecked';
  return (
    <button
      type="button"
      role="switch"
      data-slot="switch"
      data-state={state}
      data-size={size ?? 'md'}
      aria-checked={on}
      disabled={disabled}
      className={cn(switchVariants({ tone, size }), className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOn(!on);
      }}
      {...props}
    >
      <span data-slot="switch-thumb" data-state={state} className={switchThumb({ size })} />
    </button>
  );
}

'use client';
import type { ComponentProps, MouseEvent, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size, Tone } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { scopedFace, scopedTone, useToneScope } from '../../lib/tone-scope.ts';
import {
  iconButtonFrameVariants,
  iconButtonIconVariants,
  iconButtonInsetVariants,
  iconButtonToggleVariants,
  iconButtonVariants,
  type IconButtonInset,
  type IconButtonVariant,
} from './icon-button.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Accessible name; rendered as aria-label. */
  label: string;
  /** Status colour of the emphasis. */
  tone?: Tone;
  /** Emphasis: ghost (default, quiet), soft, outline or solid (neutral solid is the ink action). */
  variant?: IconButtonVariant;
  /** Corner radius; defaults to md (pass radius="full" for a circle). */
  radius?: Radius;
  /** Hit target 28, 32, 36 or 40. */
  size?: Exclude<Size, 'xl'>;
  /** Ghost only, not on a toggle: the glyph sits on this edge of the parent and the hover plate reaches outward. Default none. */
  inset?: IconButtonInset;
  /** Controlled on state. Makes the button a toggle (aria-pressed, data-state). */
  pressed?: boolean;
  /** Uncontrolled initial on state. Also makes the button a toggle. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
  /** The icon. */
  children: ReactNode;
}

/**
 * Square, frameless icon action. Pair with Tooltip for the name and shortcut. With pressed / defaultPressed it is a toggle
 * (aria-pressed): a ghost toggle rests on the neutral well and inverts when on. A toggle defaults to
 * sm (32px, 20px icon, md radius); a plain IconButton keeps md. Dense inspector
 * rows pass size="xs".
 */
export function IconButton({
  label,
  tone: toneProp,
  variant: variantProp,
  radius,
  size,
  inset: insetProp = 'none',
  pressed,
  defaultPressed,
  onPressedChange,
  disabled = false,
  className,
  children,
  onClick,
  ...props
}: IconButtonProps): JSX.Element {
  const toggle = pressed !== undefined || defaultPressed !== undefined;
  const [on, setOn] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed ?? false,
    onChange: onPressedChange,
  });
  // Inside a coloured container (Alert) an icon button without its own tone takes the container's tone (lib/tone-scope.ts).
  // On a solid container an icon button keeps its own look (the dismiss stays as it was).
  const scopeAll = useToneScope();
  const scope = scopeAll?.variant === 'solid' ? null : scopeAll;
  const scoped = scopedTone<IconButtonVariant>(scope, toneProp, variantProp, 'ghost');
  const tone = scoped.tone;
  const variant = scoped.variant;
  const sized = size ?? (toggle ? 'sm' : undefined);
  // A visible face belongs on the edge itself: only a ghost button moves outward, and a toggle rests on a well.
  const inset: IconButtonInset = (variant ?? 'ghost') === 'ghost' && !toggle ? insetProp : 'none';
  return (
    <button
      type="button"
      data-slot="icon-button"
      data-tone={tone ?? 'neutral'}
      data-variant={variant ?? emphasisDefault.IconButton}
      data-size={sized ?? 'md'}
      data-inset={inset === 'none' ? undefined : inset}
      data-state={toggle ? (on ? 'on' : 'off') : undefined}
      aria-label={label}
      aria-pressed={toggle ? on : undefined}
      disabled={disabled}
      className={cn(
        iconButtonVariants({ tone, variant, size: sized }),
        toggle && iconButtonToggleVariants({ variant }),
        iconButtonFrameVariants({ radius }),
        iconButtonInsetVariants({ inset, size: sized }),
        scopedFace(scope, tone ?? 'neutral', variant),
        className,
      )}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (toggle) setOn(!on);
      }}
      {...props}
    >
      <span
        data-slot="icon-button-icon"
        aria-hidden
        className={iconButtonIconVariants({ size: sized, variant })}
      >
        {children}
      </span>
    </button>
  );
}

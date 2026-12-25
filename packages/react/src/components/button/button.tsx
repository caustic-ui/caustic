'use client';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { LoaderCircle } from '../../icons/index.ts';
import type { ComponentProps, KeyboardEvent, MouseEvent, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size, Tone } from '../../lib/common-props.ts';
import { TONES } from '../../lib/common-props.ts';
import { scopedFace, scopedTone, useToneScope } from '../../lib/tone-scope.ts';
import {
  buttonFrameVariants,
  buttonInsetVariants,
  buttonVariants,
  type ButtonInset,
  type ButtonVariant,
} from './button.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Narrows a scope tone (1.0 union) to a 2.0 tone; accent and agent read as neutral. */
const tone2 = (t: Tone | undefined): Tone | undefined =>
  TONES.find((x) => x === t) ?? (t === undefined ? undefined : 'neutral');

const blockClick = (e: MouseEvent<HTMLButtonElement>) => {
  e.preventDefault();
  e.stopPropagation();
};

export interface ButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Status colour. Emphasis is the variant: solid neutral is the ink (primary) button. */
  tone?: Tone;
  /** Emphasis: solid (default), soft, outline or ghost. */
  variant?: ButtonVariant;
  /** Corner radius; defaults to md (pass radius="full" for a pill). */
  radius?: Radius;
  /** Control height 28, 32, 36 or 40. */
  size?: Exclude<Size, 'xl'>;
  /** Ghost only: the label sits on this edge of the parent and the hover plate reaches outward by the side padding. Default none. */
  inset?: ButtonInset;
  /** Kept for compatibility; default heights already match the control/field scale (28, 32, 36, 40). */
  fieldHeight?: boolean;
  /** Shows a spinner, sets aria-busy and blocks activation. */
  loading?: boolean;
  /** Render the child element (e.g. a link) with button styling. */
  asChild?: boolean;
  /** Leading icon rendered before the label. */
  iconStart?: ReactNode;
  /** Trailing icon rendered after the label. */
  iconEnd?: ReactNode;
  /** Button label. */
  children?: ReactNode;
}

export function Button({
  tone: toneProp,
  variant: variantProp,
  radius,
  size,
  inset: insetProp = 'none',
  fieldHeight = false,
  loading = false,
  disabled = false,
  asChild = false,
  iconStart,
  iconEnd,
  className,
  children,
  onClick,
  onKeyDown,
  type,
  ...props
}: ButtonProps): JSX.Element {
  // Inside a coloured container (Alert) a button without its own tone takes the container's tone (lib/tone-scope.ts).
  const scope = useToneScope();
  const scoped = scopedTone<ButtonVariant>(scope, toneProp, variantProp, 'soft');
  const tone: Tone = tone2(scoped.tone) ?? 'neutral';
  const variant: ButtonVariant = scoped.variant ?? emphasisDefault.Button;
  // A visible face belongs on the edge itself, so only a ghost button moves outward.
  const inset: ButtonInset = variant === 'ghost' ? insetProp : 'none';
  const Comp = asChild ? Slot : 'button';
  const inert = disabled || loading;
  const blockKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
    } else if (!asChild) {
      onKeyDown?.(e);
    }
  };
  return (
    <Comp
      data-slot="button"
      data-tone={tone}
      data-variant={variant}
      data-size={size ?? 'md'}
      data-inset={inset === 'none' ? undefined : inset}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled}
      aria-disabled={asChild && inert ? true : undefined}
      type={asChild ? undefined : loading ? 'button' : type}
      className={cn(
        buttonVariants({ tone, variant, size, fieldHeight }),
        buttonFrameVariants({ radius }),
        buttonInsetVariants({ inset, size }),
        scopedFace(scope, tone, variant),
        className,
      )}
      {...props}
      {...(asChild && inert
        ? {
            onClickCapture: blockClick,
            onClick: blockClick,
            onKeyDownCapture: blockKeyDown,
            onKeyDown: blockKeyDown,
          }
        : inert
          ? {
              onClick: blockClick,
              onKeyDown: blockKeyDown,
            }
          : {
              onClick,
              onKeyDown,
            })}
    >
      {loading ? (
        <span
          data-slot="button-spinner"
          className="inline-flex animate-enter [animation-duration:var(--cs-duration-quick)]"
        >
          <LoaderCircle className="animate-spinner" aria-hidden />
        </span>
      ) : iconStart ? (
        <span data-slot="button-icon" aria-hidden className="inline-flex">
          {iconStart}
        </span>
      ) : null}
      <Slottable>{children}</Slottable>
      {iconEnd ? (
        <span data-slot="button-icon" aria-hidden className="inline-flex">
          {iconEnd}
        </span>
      ) : null}
    </Comp>
  );
}

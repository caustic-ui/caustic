'use client';
import { Check, X } from '../../icons/index.ts';
import { DotOrb } from '../../icons/dot-orb.tsx';
import type { ComponentProps, MouseEvent, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { radiusClass, type Radius, type Tone } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { categoryKey, type CategoryIndex, type CategoryKind } from '../../lib/category.ts';
import {
  chipCategoryClass,
  chipCheckVariants,
  chipCountVariants,
  chipIconVariants,
  chipLabelVariants,
  chipPartFocus,
  chipRemoveVariants,
  chipVariants,
  type ChipVariant,
} from './chip.variants.ts';

/** Height: xs 24px, sm 28px, md 32px, lg 36px. */
type ChipSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ChipProps extends Omit<ComponentProps<'button'>, 'children' | 'onToggle'> {
  /** Emphasis: soft (default, matte surface-muted fill) or outline (hairline border). */
  variant?: ChipVariant;
  /** Status hue. Emphasis is ink, so neutral (default) carries no status. category takes one of the nine category hues, chosen with category, for a plugin kind or group; never for a status. */
  tone?: Tone | 'category';
  /** The hue of tone category: 1 to 9 (1 green … 9 pink), or a kind: inject cobalt, hook yellow, drive purple, tool green, block neutral. Unset is blue. Ignored unless tone is category. */
  category?: CategoryIndex | CategoryKind;
  /** Corner radius. full (default) is the pill; any smaller radius is the token form (sm: removable references). */
  radius?: Radius;
  /** Height: xs 24px, sm 28px (default), md 32px, lg 36px. */
  size?: ChipSize;
  /** Leading icon. */
  icon?: ReactNode;
  /** Leading status dot (in the text color). With live it is the live orb of a running item. */
  dot?: boolean;
  /** A running item: the label shimmers, the root is aria-busy, and a dot becomes the live orb. */
  live?: boolean;
  /** Trailing count, inside the chip (a filter with a number). */
  count?: ReactNode;
  /** Controlled on state. Makes the chip a toggle button (aria-pressed). */
  pressed?: boolean;
  /** Uncontrolled initial on state. Also makes the chip a toggle. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Shows the × button. Ignored on toggle chips (pressed/defaultPressed): a chip is a toggle or removable, never both. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** aria-label of the × button; the chip label is appended. */
  removeLabel?: string;
  children: ReactNode;
}

function toSize(size: ChipSize | undefined): ChipSize {
  return size ?? 'sm';
}

/** The one chip: filter, quick option, toggle or removable reference. A button only when interactive. */
export function Chip({
  variant,
  tone,
  category,
  radius,
  size,
  icon,
  dot = false,
  live = false,
  count,
  pressed,
  defaultPressed,
  onPressedChange,
  onRemove,
  removeLabel = 'Remove',
  className,
  children,
  onClick,
  ...props
}: ChipProps): JSX.Element {
  const toggle = pressed !== undefined || defaultPressed !== undefined;
  const [on, setOn] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed ?? false,
    onChange: onPressedChange,
  });
  // A chip is a toggle OR removable, never both: a toggle chip ignores onRemove (a button cannot contain the × button).
  const removable = onRemove !== undefined && !toggle;
  const clickableWithRemove = removable && onClick !== undefined;
  const interactive = toggle || (onClick !== undefined && !removable);
  const hue: Tone | 'category' = tone ?? 'neutral';
  const corner: Radius = radius ?? 'full';
  // The token form is any corner below full (the removable reference). The pill is full.
  const token = corner !== 'full';
  const sz = toSize(size);
  const emphasis: ChipVariant = variant ?? 'soft';
  // Category: the hue of the index or kind (blue when unset). block is the neutral kind, so it takes the neutral classes.
  const key = hue === 'category' ? categoryKey(category) : undefined;
  const hueClass =
    key !== undefined && key !== 'block' ? chipCategoryClass(emphasis, key, interactive) : '';
  const colour: Tone | 'category' = hue === 'category' && hueClass === '' ? 'neutral' : hue;

  const body = (
    <>
      {/* The on state is carried by aria-pressed and this check, never by the fill alone. */}
      {toggle && on ? (
        <span data-slot="chip-check" aria-hidden className={chipCheckVariants({ size: sz })}>
          <Check aria-hidden />
        </span>
      ) : null}
      {icon ? (
        <span data-slot="chip-icon" aria-hidden className={chipIconVariants({ size: sz, token })}>
          {icon}
        </span>
      ) : null}
      {dot ? (
        <span
          data-slot="chip-dot"
          aria-hidden
          className="inline-flex size-icon-xs shrink-0 items-center justify-center"
        >
          {/* A running item moves: the live orb. Otherwise the still mark. */}
          {live ? (
            <DotOrb state="working" tone="current" kind="progress" size={12} />
          ) : (
            <DotOrb state="listening" tone="current" kind="mark" size={12} live={false} />
          )}
        </span>
      ) : null}
      <span data-slot="chip-label" className={chipLabelVariants({ live })}>
        {children}
      </span>
      {count !== undefined && count !== null ? (
        <span data-slot="chip-count" className={chipCountVariants()}>
          {count}
        </span>
      ) : null}
    </>
  );

  const removeButton = removable ? (
    <button
      type="button"
      data-slot="chip-remove"
      aria-label={typeof children === 'string' ? `${removeLabel} ${children}` : removeLabel}
      disabled={props.disabled}
      className={chipRemoveVariants({ size: sz, token })}
      onClick={onRemove}
    >
      <X aria-hidden />
    </button>
  ) : null;

  const content = (
    <>
      {clickableWithRemove ? (
        <button
          type="button"
          data-slot="chip-action"
          disabled={props.disabled}
          className={cn(
            'inline-flex min-w-0 cursor-pointer items-center gap-[inherit] rounded-[inherit] outline-none disabled:pointer-events-none',
            chipPartFocus,
          )}
          onClick={onClick}
        >
          {body}
        </button>
      ) : (
        body
      )}
      {removeButton}
    </>
  );

  const common = {
    'data-variant': emphasis,
    'data-tone': hue,
    'data-category': key,
    'data-radius': corner,
    'data-size': sz,
    'data-live': live || undefined,
    'aria-busy': live || undefined,
    className: cn(
      chipVariants({ variant: emphasis, tone: colour, size: sz, removable, token, interactive }),
      hueClass,
      radiusClass[corner],
      className,
    ),
  };

  if (interactive) {
    return (
      <button
        type="button"
        data-slot="chip"
        {...common}
        aria-pressed={toggle ? on : undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (toggle) setOn(!on);
        }}
        {...props}
      >
        {content}
      </button>
    );
  }
  return (
    <span
      data-slot="chip"
      data-disabled={props.disabled || undefined}
      {...common}
      {...props}
      onClick={clickableWithRemove ? undefined : onClick}
    >
      {content}
    </span>
  );
}

'use client';
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { concentricInnerRadius, type Radius, type Size } from '../../lib/common-props.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  buttonGroupItemVariants,
  buttonGroupSeparatorVariants,
  buttonGroupVariants,
  type ButtonGroupVariant,
} from './button-group.variants.ts';

type GroupSize = Exclude<Size, 'xl'>;

const GroupCtx = createContext<{ size: GroupSize }>({ size: 'md' });

const itemSlot = { 'data-slot': 'button-group-item' };

/** Common props: variant and radius style the track; size steps the items and the separator. */
export interface ButtonGroupProps extends ComponentProps<'div'> {
  /** The track: soft (default, recessed bg-bg-sunken track) or ghost (bare row, no track). */
  variant?: ButtonGroupVariant | undefined;
  /** Corner of the track (none, xs, sm, md, lg, xl or full). Unset keeps md. */
  radius?: Radius | undefined;
  /** Steps the items that set no size of their own, and the separator. Unset keeps md. */
  size?: GroupSize | undefined;
  /** Names the group (aria-label), e.g. "Align". */
  'aria-label'?: string;
  /** IconButton or Button elements, with ButtonGroupSeparator between runs. */
  children: ReactNode;
}

/**
 * Inset track holding a row of plain actions (IconButtons or Buttons). It keeps no state: each item runs its own
 * action. For a row of toggles use ToggleGroup; for one choice among modes use SegmentedControl.
 */
export function ButtonGroup({
  variant,
  radius,
  size,
  className,
  children,
  ...props
}: ButtonGroupProps): JSX.Element {
  const step = size ?? 'md';
  const trackRadius: Radius = radius ?? 'md';
  const innerRadius: Radius = concentricInnerRadius[trackRadius];
  const groupCtx = useMemo(() => ({ size: step }), [step]);
  // Items take the group slot and, unless they set their own, the group size and concentric inner radius. Wrapped items
  // (a Tooltip around an IconButton) keep their own props and still get the track's hover through the direct-child rule.
  const items = Children.map(children, (child) => {
    if (!isValidElement<ComponentProps<typeof IconButton>>(child)) return child;
    if (child.type !== IconButton && child.type !== Button) return child;
    const itemSize = child.props.size ?? step;
    const kind = child.type === IconButton ? 'icon' : 'button';
    return cloneElement(child, {
      ...itemSlot,
      size: itemSize,
      radius: child.props.radius ?? innerRadius,
      className: cn(buttonGroupItemVariants({ size: itemSize, kind }), child.props.className),
    });
  });
  return (
    <GroupCtx.Provider value={groupCtx}>
      <div
        data-slot="button-group"
        role="group"
        className={cn(buttonGroupVariants({ variant, radius: trackRadius, size: step }), className)}
        {...props}
      >
        {items}
      </div>
    </GroupCtx.Provider>
  );
}

export type ButtonGroupSeparatorProps = ComponentProps<'span'>;

/** Vertical hairline between two runs of actions (left, center, right | top, middle, bottom). */
export function ButtonGroupSeparator({
  className,
  ...props
}: ButtonGroupSeparatorProps): JSX.Element {
  const { size } = useContext(GroupCtx);
  return (
    <span
      data-slot="button-group-separator"
      aria-hidden
      className={cn(buttonGroupSeparatorVariants({ size }), className)}
      {...props}
    />
  );
}

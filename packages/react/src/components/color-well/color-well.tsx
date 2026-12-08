'use client';
import {
  cloneElement,
  isValidElement,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { radiusClass, type Radius, type Size, type Variant } from '../../lib/common-props.ts';
import { colorWellPaintVariants, colorWellVariants } from './color-well.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/**
 * Common props this swatch supports (lib/common-props.ts): variant = the swatch edge (default outline: the 1px hairline;
 * soft a 3px mat, ghost none), size = 16, 20, 32, 40 (default md), radius = corners (default md: the size
 * sets its own corner). The paint never changes.
 */
export interface ColorWellProps extends Omit<ComponentProps<'span'>, 'color'> {
  variant?: Exclude<Variant, 'subtle' | 'solid'>;
  radius?: Radius;
  size?: Exclude<Size, 'xl'>;
  /** CSS color or gradient to paint, drawn over a checkerboard so a translucent paint reads. Runtime data, set as a custom property.
   *  null = a selection with differing paints: a hatch instead of a color. */
  color?: string | null | undefined;
  /** This swatch is the active one: a 2px ink outline set 2px off the swatch. As a button it also reports aria-pressed. */
  selected?: boolean;
  /** Render the child (a popover trigger) with swatch styling. */
  asChild?: boolean;
}

/** The swatch of a paint: flat color, gradient or alpha over a checkerboard. A button when it has an onClick (or asChild). */
export function ColorWell({
  size,
  variant,
  radius,
  color,
  selected = false,
  asChild = false,
  className,
  style,
  children,
  onClick,
  ...props
}: ColorWellProps): JSX.Element {
  const mixed = color === null;
  const interactive = asChild || (onClick !== null && onClick !== undefined);
  const vars = { ...style, ...cssVars(color ? { '--well-color': color } : {}) };
  const inner: ReactNode = (
    <span
      data-slot="color-well-paint"
      aria-hidden
      className={colorWellPaintVariants({ mixed, edge: variant })}
    />
  );
  const className2 = cn(
    colorWellVariants({ size, interactive }),
    radius && radiusClass[radius],
    className,
  );
  const state = {
    'data-size': size ?? 'md',
    'data-selected': selected || undefined,
    'data-mixed': mixed || undefined,
  };
  if (asChild && isValidElement<Record<string, unknown>>(children)) {
    const childClass = children.props.className;
    return cloneElement(
      children,
      {
        ...props,
        ...state,
        'data-slot': 'color-well',
        className: cn(className2, typeof childClass === 'string' ? childClass : undefined),
        style: vars,
      },
      inner,
    );
  }
  const press = onClick
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-pressed': selected || undefined,
        onClick,
        onKeyDown: (e: KeyboardEvent<HTMLSpanElement>) => {
          props.onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.currentTarget.click();
          }
        },
      }
    : props['aria-label'] !== undefined
      ? { role: 'img' }
      : {};
  return (
    <span
      {...props}
      {...press}
      data-slot="color-well"
      {...state}
      className={className2}
      style={vars}
    >
      {inner}
    </span>
  );
}

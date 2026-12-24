'use client';

import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import {
  switcherVariants,
  type SwitcherAlign,
  type SwitcherGap,
  type SwitcherThreshold,
} from './switcher.variants.ts';

export interface SwitcherProps extends ComponentProps<'div'> {
  /** Container width at which children switch from stacked column to horizontal row: xs (384px), sm (480px), md (640px, default), or lg (768px). */
  threshold?: SwitcherThreshold;
  /** Spacing between items: sm (8px), md (12px), lg (16px, default), or xl (24px). */
  gap?: SwitcherGap;
  /** Cross-axis alignment of children: stretch (default), start, or center. */
  align?: SwitcherAlign;
  /** Give every child an equal share of the row. Stacked, each child keeps its own height. Defaults to true. */
  equalWidth?: boolean;
  /** Line up the parts of the items in the row: header with header, body with body, footer with footer, whatever wraps in one of them. For items with the same 2 to 6 parts in the same order, such as Cards. Columns then share the width and align does not apply. Defaults to false. */
  alignParts?: boolean;
}

/**
 * Container-query responsive layout switcher that flips directly between a vertical stack and a
 * horizontal row based on its own container width rather than the viewport.
 */
export function Switcher({
  threshold,
  gap,
  align,
  equalWidth,
  alignParts = false,
  className,
  children,
  ...props
}: SwitcherProps): JSX.Element {
  const t = threshold ?? 'md';
  const g = gap ?? 'lg';
  const a = align ?? 'stretch';
  const eq = equalWidth ?? true;

  return (
    <div
      data-slot="switcher"
      data-threshold={t}
      data-gap={g}
      data-align={a}
      data-equal-width={eq ? 'true' : 'false'}
      data-align-parts={alignParts || undefined}
      className={cn('@container w-full min-w-0', className)}
      {...props}
    >
      <div
        data-slot="switcher-track"
        className={switcherVariants({ threshold: t, gap: g, align: a, equalWidth: eq, alignParts })}
      >
        {children}
      </div>
    </div>
  );
}

'use client';

import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import {
  wellCardFooterVariants,
  wellCardHeaderVariants,
  wellCardPanelVariants,
  wellCardVariants,
  type WellCardSize,
  type WellCardVariant,
} from './well-card.variants.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

export interface WellCardProps extends ComponentProps<'div'> {
  /** Shell appearance: surface (default, recessed bg-bg-sunken shell with hairline) or outline (transparent shell with hairline), both framing a matte bg-surface panel. */
  variant?: WellCardVariant;
  /** Corner radius of the shell: none, xs, sm, md, lg (default) or xl. The panel radius follows it (shell radius less the bezel). */
  radius?: BlockRadius;
  /** Elevation: none (default), sm, md or lg. */
  shadow?: Shadow;
  /** Bezel, paddings and type together: xs, sm, md (default), lg. */
  size?: WellCardSize;
}

/**
 * The double bezel: a recessed outer shell with a WellCardPanel inside that holds the content (a figure, a chart, a list of rows).
 * The title and the footer sit on the shell, around the matte inner panel. Use it
 * for one figure or one short list that should read as a nested shell; use Card for general content.
 */
export function WellCard({
  variant,
  radius,
  shadow,
  size,
  className,
  ...props
}: WellCardProps): JSX.Element {
  const s = size ?? 'md';
  const v = variant ?? 'surface';
  return (
    <div
      data-slot="well-card"
      data-variant={v}
      data-size={s}
      className={cn(
        wellCardVariants({ variant: v, radius: radius ?? 'lg', shadow: shadow ?? 'none', size: s }),
        className,
      )}
      {...props}
    />
  );
}

/** Shell header: the CardTitle (lighter, flexible), optionally a CardMeta, CardTrailing or a Badge at the end. */
export function WellCardHeader({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="well-card-header"
      className={cn(wellCardHeaderVariants(), className)}
      {...props}
    />
  );
}

export interface WellCardPanelProps extends ComponentProps<'div'> {
  /** No padding and no gap: list rows run to the panel's 1px line and the panel clips them inside it. */
  flush?: boolean;
}

/** The inner panel holding the content (a body grid). Its padding steps with the size and is the same on every side. */
export function WellCardPanel({ flush, className, ...props }: WellCardPanelProps): JSX.Element {
  return (
    <SurfaceScopeContext value={flush ? 'edge' : 'inset'}>
      <div
        data-slot="well-card-panel"
        className={cn(wellCardPanelVariants({ flush: flush ?? false }), className)}
        {...props}
      />
    </SurfaceScopeContext>
  );
}

/** Shell footer: CardMeta lines and a CardSpacer, on the shell under the panel. */
export function WellCardFooter({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="well-card-footer"
      className={cn(wellCardFooterVariants(), className)}
      {...props}
    />
  );
}

'use client';

import { Slot } from '@radix-ui/react-slot';
import { createElement, useContext, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import {
  cardFooterVariants,
  cardHeaderVariants,
  cardIconVariants,
  cardTitleVariants,
  cardVariants,
  type CardFooterVariantProps,
  type CardHeaderVariantProps,
  type CardSize,
  type CardVariant,
} from './card.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { SurfaceScopeContext, useContainerVariant } from '../../lib/surface-scope.ts';

export interface CardProps extends ComponentProps<'div'> {
  /** Emphasis: surface (default on the page, borderless matte fill), ghost (default inside another surface: no fill, edge or inset) or outline (transparent container with a 1px edge, for a boundary on a surface of the same lightness). */
  variant?: CardVariant;
  /** Corner radius: none, xs, sm, md (default), lg or xl. */
  radius?: BlockRadius;
  /** Elevation: none (default), sm, md or lg. */
  shadow?: Shadow;
  /** Inset, and the space between the parts as a share of it: xs, sm, md (default, 24 with 20 under the header and 12 above the footer) or lg. */
  size?: CardSize;
  /** No inset and no gap: rows or media run to the card edge and the card clips them inside the 1px line (a list card). */
  flush?: boolean;
  /** A 1px border-subtle hairline between the direct children (rows of a list card). */
  divided?: boolean;
  /** Render the child element as the card (an li in a list, an article, a link target's wrapper) instead of a div. Its children are the card content. */
  asChild?: boolean;
}

/**
 * A static card: header, body and footer parts on one of the skins. It is a div, or the child element with asChild (an li in a ul). A card that is one target is an
 * AppTile, a figure in a double bezel is a WellCard, and one option of a set is a ChoiceGroup card item.
 */
export function Card({
  variant,
  size,
  radius,
  shadow,
  flush,
  divided,
  asChild = false,
  className,
  ...props
}: CardProps): JSX.Element {
  const v = useContainerVariant('Card', variant, emphasisDefault.Card);
  const outer = useContext(SurfaceScopeContext);
  // A ghost card has no inset of its own, so its content keeps the one of the surface around it.
  const scope = v === 'ghost' ? (outer ?? 'inset') : flush ? 'edge' : 'inset';
  const s = size ?? 'md';
  const cls = cardVariants({
    variant: v,
    size: s,
    radius: radius ?? 'md',
    shadow: shadow ?? 'none',
    flush: flush ?? false,
    divided: divided ?? false,
  });
  const Root = asChild ? Slot : 'div';
  return (
    <SurfaceScopeContext value={scope}>
      <Root
        data-slot="card"
        data-variant={v}
        data-size={s}
        className={cn(cls, className)}
        {...props}
      />
    </SurfaceScopeContext>
  );
}

export interface CardHeaderProps extends ComponentProps<'div'>, CardHeaderVariantProps {
  /** One short badge at the end of the row. Long labels belong in the body, not here. */
  badge?: ReactNode;
}

/** Row: optional leading CardIcon, a CardHeading (flexible) and an optional CardTrailing. Use headerAlign="center" with a tile, badge or switch. */
export function CardHeader({
  headerAlign,
  badge,
  className,
  children,
  ...props
}: CardHeaderProps): JSX.Element {
  const align = headerAlign ?? 'start';
  return (
    <div
      data-slot="card-header"
      data-align={align}
      className={cn(cardHeaderVariants({ headerAlign: align }), className)}
      {...props}
    >
      {children}
      {badge !== null && badge !== undefined && (
        <span data-slot="card-badge" className="flex flex-none items-center">
          {badge}
        </span>
      )}
    </div>
  );
}

export type CardIconProps = ComponentProps<'span'>;

/** Leading tile for an 18px icon glyph. Decorative, so it is hidden from assistive technology. */
export function CardIcon({ className, ...props }: CardIconProps): JSX.Element {
  return (
    <span
      aria-hidden
      data-slot="card-icon"
      className={cn(cardIconVariants(), className)}
      {...props}
    />
  );
}

/** Grid that stacks title and description with a 4px gap. */
export function CardHeading({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="card-heading"
      className={cn('grid min-w-0 flex-1 gap-title-desc', className)}
      {...props}
    />
  );
}

export interface CardTitleProps extends ComponentProps<'span'> {
  /** Element to render. Pass a heading level only when the card should appear in the outline. */
  as?: 'span' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

/** Card title: title-sm, in the header or the body. */
export function CardTitle({ as, className, ...props }: CardTitleProps): JSX.Element {
  return createElement(as ?? 'span', {
    'data-slot': 'card-title',
    className: cn(cardTitleVariants(), className),
    ...props,
  });
}

/** One sentence under the title. */
export function CardDescription({ className, ...props }: ComponentProps<'span'>): JSX.Element {
  return (
    <span
      data-slot="card-description"
      className={cn(
        'block max-w-measure-body font-ui text-body text-pretty text-text-secondary [&_:is(b,strong)]:text-text',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Direct control in a header: IconButton sm, Badge or Switch. Centred inside headerAlign="center" and WellCardHeader;
 * anchored to the 24px first line of CardTitle inside headerAlign="start".
 */
export function CardTrailing({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="card-trailing"
      className={cn(
        'flex flex-none items-center group-data-[align=start]/card-header:h-24',
        className,
      )}
      {...props}
    />
  );
}

/** Secondary-colored content grid. Bleed rows with a negative inline margin equal to the inset. */
export function CardBody({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="card-body"
      className={cn(
        // Emphasis inside a paragraph takes primary ink with its weight (TL5).
        'grid min-w-0 gap-blocks font-ui text-body text-pretty text-text-secondary [&_p]:m-0 [&>p_:is(b,strong)]:text-text',
        className,
      )}
      {...props}
    />
  );
}

export interface CardFooterProps extends ComponentProps<'div'>, CardFooterVariantProps {}

/** Row of actions or meta. footer: start (free), end (actions right), divided (hairline above) or block (full-width button). */
export function CardFooter({ footer, className, ...props }: CardFooterProps): JSX.Element {
  return (
    <div
      data-slot="card-footer"
      data-layout={footer ?? 'start'}
      className={cn(cardFooterVariants({ footer }), className)}
      {...props}
    />
  );
}

export interface CardMetaProps extends ComponentProps<'span'> {
  /** Renders a link instead of a span. */
  href?: string;
}

/** Tertiary 12px line with an optional 14px icon. Valid in a footer or a header. */
export function CardMeta({ href, className, ...props }: CardMetaProps): JSX.Element {
  const cls = cn(
    'inline-flex items-center gap-icon-text-sm font-ui text-small font-normal text-text-tertiary [&_svg]:size-icon-small',
    className,
  );
  if (href !== null && href !== undefined)
    return createElement('a', {
      'data-slot': 'card-meta',
      href,
      className: cn(
        cls,
        'outline-none focus-visible:focus-ring focus-visible:shadow-none focus-visible:outline-offset-0',
      ),
      ...props,
    });
  return <span data-slot="card-meta" className={cls} {...props} />;
}

/** Flexible filler that pushes what follows to the end of a footer. */
export function CardSpacer({ className, ...props }: ComponentProps<'span'>): JSX.Element {
  return (
    <span aria-hidden data-slot="card-spacer" className={cn('flex-1', className)} {...props} />
  );
}

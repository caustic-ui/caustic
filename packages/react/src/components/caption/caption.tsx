'use client';

import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { captionVariants } from './caption.variants.ts';

export interface CaptionProps extends ComponentProps<'p'> {
  /** Colour. false is text-secondary, the description of a control; true is text-tertiary, for meta and hints. Default false. */
  muted?: boolean;
  /** Type size: md 14 / 20 (body, default), sm 13 / 18 (small). */
  size?: 'sm' | 'md';
  /** Caps the line length at 60 characters. Use it on a long description; leave it off a one-line label. Default false. */
  maxWidth?: boolean;
  /** Element to render. Default p. */
  as?: 'p' | 'div' | 'span';
}

/** One or two sentences of description: under a section title, beside a control, or as a hint. */
export function Caption({
  as = 'p',
  muted,
  size,
  maxWidth,
  className,
  ...props
}: CaptionProps): JSX.Element {
  const Tag = as;
  return (
    <Tag
      data-slot="caption"
      className={cn(captionVariants({ muted, size, maxWidth }), className)}
      {...props}
    />
  );
}

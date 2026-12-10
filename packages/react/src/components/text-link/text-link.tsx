'use client';
import { Slot } from '@radix-ui/react-slot';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { textLinkVariants } from './text-link.variants.ts';

export interface TextLinkProps extends ComponentProps<'button'> {
  /** Render the child element (an anchor, a router link) instead of a button, and give it the link styling. */
  asChild?: boolean;
  /** Keep the colour of the surrounding text at rest instead of text-secondary. Default false. */
  quiet?: boolean;
}

/**
 * An inline text link for an action inside a sentence: <TextLink onClick={open}>Refactor the parser</TextLink>.
 * It is a <button type="button"> by default; with asChild it styles the child (an <a href>, a router link).
 * Not a Button: it has no box, height or padding, so it keeps the line height and baseline of the text around it.
 */
export function TextLink({
  asChild = false,
  quiet = false,
  className,
  type,
  ...props
}: TextLinkProps): JSX.Element {
  const classes = cn(textLinkVariants({ quiet }), className);
  if (asChild) return <Slot data-slot="text-link" className={classes} {...props} />;
  return <button data-slot="text-link" type={type ?? 'button'} className={classes} {...props} />;
}

'use client';
import type { ReactNode, JSX } from 'react';
import type { RevealOn } from '../../hooks/use-reveal.ts';
import type { BlockRadius, Size } from '../../lib/common-props.ts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion.tsx';

export interface DisclosureProps {
  /** The header text. */
  title: ReactNode;
  /** A count or short value after the title, tertiary. Plain text, not a badge. */
  count?: ReactNode;
  /** Leading icon before the title (after the chevron). */
  icon?: ReactNode;
  /** Controlled open state. */
  open?: boolean | undefined;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Opens the section when it is set: `attention` for something that waits for the person or failed, `navigate` for a link or a search result inside. It never closes it; from there the person decides. */
  revealOn?: RevealOn | undefined;
  /** Header row height and type: xs 28, sm 32 (default), md 48, lg 56 with larger type. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Corner radius of the header hover fill. Default sm. */
  radius?: BlockRadius | undefined;
  disabled?: boolean | undefined;
  /** The folded content. Animated with the Collapse motion; unmounted while closed. */
  children?: ReactNode;
  /** Extra classes for the disclosure container. */
  className?: string | undefined;
}

/**
 * One bare folding section: a single-item Accordion with the chevron before the title and a count after it.
 * Use it for "advanced" fields, a group of rows or a thinking block that the person can fold.
 */
export function Disclosure({
  title,
  count,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  revealOn,
  size = 'sm',
  radius = 'sm',
  disabled,
  children,
  className,
}: DisclosureProps): JSX.Element {
  const controlled = open === undefined ? undefined : open ? 'item' : '';
  return (
    <Accordion
      type="single"
      collapsible
      variant="flush"
      size={size}
      radius={radius}
      disabled={disabled ?? false}
      className={className}
      {...(controlled !== undefined
        ? { value: controlled }
        : { defaultValue: defaultOpen || revealOn !== undefined ? 'item' : '' })}
      onValueChange={(next) => onOpenChange?.(next === 'item')}
    >
      <AccordionItem value="item" revealOn={disabled ? undefined : revealOn} className="border-b-0">
        <AccordionTrigger
          chevron="start"
          icon={icon}
          accessory={
            count !== null && count !== undefined ? (
              <span className="text-text-tertiary tabular-nums">{count}</span>
            ) : undefined
          }
        >
          {title}
        </AccordionTrigger>
        <AccordionContent>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

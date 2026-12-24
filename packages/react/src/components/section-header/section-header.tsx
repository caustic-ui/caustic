'use client';
import { ChevronRight } from '../../icons/index.ts';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import {
  sectionHeaderCount,
  sectionHeaderDescription,
  sectionHeaderEyebrow,
  sectionHeaderTitle,
  sectionHeaderVariants,
} from './section-header.variants.ts';

/** Header sizes: lg for a page, md for a section, sm for a list group or a dense panel. */
export type SectionHeaderSize = 'sm' | 'md' | 'lg';

export interface SectionHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  /** Heading element level, independent of size. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Kicker above the title. Always muted. */
  eyebrow?: ReactNode;
  /** One sentence, under the title and the action. */
  description?: ReactNode;
  /** Count after the title as muted text (a number or short text), on the title baseline. Not a badge. */
  count?: ReactNode;
  /** Slot right after the title (and count) for an InfoTip or any small help control. */
  info?: ReactNode;
  /** One action on the right of the title, on its baseline: a Button, a SegmentedControl, a Badge or a SectionHeaderLink. */
  action?: ReactNode;
  /** Bottom hairline (shadow-divider), 24px under the text. */
  divided?: boolean;
  /** Title, count and description steps: lg for a page, md for a section, sm (default) for a list group or dense panel. */
  size?: SectionHeaderSize;
}

const headingTags = { 1: 'h1', 2: 'h2', 3: 'h3', 4: 'h4', 5: 'h5', 6: 'h6' } as const;

/** Title, one-sentence description and one action that open a page, section or grouped list. */
export function SectionHeader({
  size,
  title,
  headingLevel = 2,
  eyebrow,
  count,
  info,
  description,
  action,
  divided = false,
  className,
  ...props
}: SectionHeaderProps): JSX.Element {
  const Heading = headingTags[headingLevel];
  return (
    <div
      data-slot="section-header"
      data-size={size ?? 'sm'}
      data-divided={divided || undefined}
      className={cn(sectionHeaderVariants({ divided }), className)}
      {...props}
    >
      <div data-slot="section-header-text" className="flex min-w-0 flex-1 flex-col gap-title-desc">
        {eyebrow !== null && eyebrow !== undefined && (
          <span data-slot="section-header-eyebrow" className={sectionHeaderEyebrow()}>
            {eyebrow}
          </span>
        )}
        <div
          data-slot="section-header-row"
          className="flex flex-wrap items-center gap-x-header-items gap-y-4"
        >
          <div
            data-slot="section-header-heading"
            className="flex min-w-section-text-min flex-1 items-baseline gap-x-chips"
          >
            <Heading
              data-slot="section-header-title"
              className={cn(sectionHeaderTitle({ size }), 'min-w-0')}
            >
              {title}
            </Heading>
            {count !== null && count !== undefined && (
              <span data-slot="section-header-count" className={sectionHeaderCount({ size })}>
                {count}
              </span>
            )}
            {info !== null && info !== undefined && (
              <span
                data-slot="section-header-info"
                className="inline-flex flex-none items-center self-center"
              >
                {info}
              </span>
            )}
          </div>
          {action !== null && action !== undefined && (
            <div
              data-slot="section-header-action"
              className="flex flex-none items-center self-center"
            >
              {action}
            </div>
          )}
        </div>
        {description !== null && description !== undefined && (
          <span
            data-slot="section-header-description"
            className={sectionHeaderDescription({ size })}
          >
            {description}
          </span>
        )}
      </div>
    </div>
  );
}

export interface SectionHeaderLinkProps extends ComponentProps<'a'> {
  /** Trailing chevron. */
  chevron?: boolean;
}

/** Text link for the SectionHeader action. Ink, medium weight, with the chevron in a centred icon box. */
export function SectionHeaderLink({
  chevron = true,
  className,
  children,
  ...props
}: SectionHeaderLinkProps): JSX.Element {
  return (
    <a
      data-slot="section-header-link"
      className={cn(
        'inline-flex items-center gap-icon-text-sm whitespace-nowrap rounded-xs font-ui text-body font-medium text-text no-underline underline-offset-2 outline-none transition-control hover:underline focus-visible:focus-ring focus-visible:shadow-none focus-visible:outline-offset-0',
        className,
      )}
      {...props}
    >
      {children}
      {chevron && (
        <span
          data-slot="section-header-link-chevron"
          aria-hidden
          className="inline-flex size-icon-body shrink-0 items-center justify-center"
        >
          <ChevronRight className="size-full" />
        </span>
      )}
    </a>
  );
}

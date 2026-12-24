'use client';
import { ChevronRight } from '../../icons/index.ts';
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import {
  sectionHeaderCount,
  sectionHeaderDescription,
  sectionHeaderEyebrow,
  sectionHeaderRow,
  sectionHeaderText,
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
  /** One action on the right of the title: a Button, a SegmentedControl, a Badge or a SectionHeaderLink. In a header too narrow for both it goes under the description. */
  action?: ReactNode;
  /** Bottom hairline (shadow-divider), 24px under the text. */
  divided?: boolean;
  /** Title, count and description steps: lg for a page, md for a section, sm (default) for a list group or dense panel. */
  size?: SectionHeaderSize;
}

const headingTags = { 1: 'h1', 2: 'h2', 3: 'h3', 4: 'h4', 5: 'h5', 6: 'h6' } as const;

/**
 * The width of the action when it no longer fits beside the title, which keeps a least width of its own; undefined when it
 * fits. The action has its own width in both layouts, so the answer does not depend on the current one.
 */
function useStackedAction(enabled: boolean) {
  const rowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const [actionWidth, setActionWidth] = useState<number>();
  useLayoutEffect(() => {
    const row = rowRef.current;
    const heading = headingRef.current;
    const action = actionRef.current;
    if (!enabled || !row || !heading || !action || typeof ResizeObserver === 'undefined')
      return undefined;
    const fit = () => {
      const titleMin = Number.parseFloat(getComputedStyle(heading).minWidth) || 0;
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
      // Layout px (clientWidth, offsetWidth), so the answer does not follow the app zoom. Both are rounded: a header one
      // pixel short still fits, or one that is as wide as its content could go back and forth.
      const width = action.offsetWidth;
      setActionWidth(row.clientWidth + 1 < titleMin + gap + width ? width : undefined);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    ro.observe(action);
    return () => ro.disconnect();
  }, [enabled]);
  return { rowRef, headingRef, actionRef, actionWidth: enabled ? actionWidth : undefined };
}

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
  const hasEyebrow = eyebrow !== null && eyebrow !== undefined;
  const hasAction = action !== null && action !== undefined;
  const { rowRef, headingRef, actionRef, actionWidth } = useStackedAction(hasAction);
  const stacked = actionWidth !== undefined;
  const layout = hasAction && !stacked ? 'beside' : 'stacked';
  return (
    <div
      data-slot="section-header"
      data-size={size ?? 'sm'}
      data-divided={divided || undefined}
      data-stacked={stacked || undefined}
      className={cn(sectionHeaderVariants({ divided }), className)}
      {...props}
    >
      <div
        ref={rowRef}
        data-slot="section-header-row"
        className={sectionHeaderRow({ layout })}
        style={stacked ? cssVars({ '--section-header-action': `${actionWidth}px` }) : undefined}
      >
        <div data-slot="section-header-text" className={sectionHeaderText({ layout })}>
          {hasEyebrow && (
            <span data-slot="section-header-eyebrow" className={sectionHeaderEyebrow()}>
              {eyebrow}
            </span>
          )}
          <div
            ref={headingRef}
            data-slot="section-header-heading"
            className="flex min-w-section-text-min items-baseline gap-x-chips"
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
          {description !== null && description !== undefined && (
            <span
              data-slot="section-header-description"
              className={sectionHeaderDescription({ size })}
            >
              {description}
            </span>
          )}
        </div>
        {hasAction && (
          <div
            ref={actionRef}
            data-slot="section-header-action"
            className={cn(
              'flex w-max items-center',
              stacked ? 'col-span-full' : 'col-start-2 self-center',
              !stacked && (hasEyebrow ? 'row-start-2' : 'row-start-1'),
            )}
          >
            {action}
          </div>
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

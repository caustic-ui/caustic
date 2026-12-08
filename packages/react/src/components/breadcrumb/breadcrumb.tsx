'use client';
import { ChevronRight, Ellipsis } from '../../icons/index.ts';
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size } from '../../lib/common-props.ts';
import { IconButton, type IconButtonProps } from '../icon-button/icon-button.tsx';
import {
  breadcrumbCurrent,
  breadcrumbIcon,
  breadcrumbItem,
  breadcrumbSeparator,
  breadcrumbVariants,
  type BreadcrumbVariant,
} from './breadcrumb.variants.ts';

type TrailProps = { radius?: Radius | undefined; size?: Exclude<Size, 'xl'> | undefined };
const TrailCtx = createContext<TrailProps>({});

/** Common props: variant styles the whole row (ghost = bare, default; soft = subtle soft trail), radius the item corners, size type and padding. */
export interface BreadcrumbProps extends Omit<ComponentProps<'nav'>, 'aria-label'> {
  /** Landmark label; supplied by the consumer (no built-in text). */
  'aria-label': string;
  /** The face of the whole row: ghost (default, bare) or soft (subtle soft trail). */
  variant?: BreadcrumbVariant | undefined;
  /** Corner of the items. Unset keeps sm on ghost and md on soft. */
  radius?: Radius | undefined;
  /** Type and padding. Unset keeps md. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** The trail: BreadcrumbItem, BreadcrumbEllipsis and one BreadcrumbCurrent. */
  children?: ReactNode;
}

/**
 * Keys for the trail entries. An element keeps the key Children.toArray gave it; a text entry takes its own text. An entry
 * whose base key repeats an earlier one gets the next occurrence number, so every key is unique.
 */
function trailKeys(entries: ReactNode[]): { key: string; entry: ReactNode }[] {
  const seen = new Map<string, number>();
  return entries.map((entry) => {
    const base = isValidElement(entry)
      ? (entry.key ?? '')
      : typeof entry === 'string' || typeof entry === 'number'
        ? String(entry)
        : '';
    const occurrence = seen.get(base) ?? 0;
    seen.set(base, occurrence + 1);
    return { key: `${base}#${occurrence}`, entry };
  });
}

/** Where the current page sits in a hierarchy. Separators are inserted between entries. */
export function Breadcrumb({
  'aria-label': ariaLabel,
  variant,
  radius,
  size,
  className,
  children,
  ...props
}: BreadcrumbProps): JSX.Element {
  const entries = Children.toArray(children);
  const keyed = trailKeys(entries);
  const resolvedRadius = radius ?? (variant === 'soft' ? 'md' : undefined);
  const trail = useMemo<TrailProps>(
    () => ({ radius: resolvedRadius, size }),
    [resolvedRadius, size],
  );
  return (
    <TrailCtx.Provider value={trail}>
      <nav
        data-slot="breadcrumb"
        aria-label={ariaLabel}
        className={cn(breadcrumbVariants({ variant, size, radius: resolvedRadius }), className)}
        {...props}
      >
        <ol data-slot="breadcrumb-list" className="contents">
          {keyed.map(({ key, entry }, i) => {
            const next = entries[i + 1];
            // The ancestor right before the current page is the likeliest way back: it reads one step stronger (data-parent).
            const parent = isValidElement(next) && next.type === BreadcrumbCurrent;
            return (
              <li
                key={key}
                className="group/crumb contents"
                data-parent={parent ? true : undefined}
              >
                {i > 0 && (
                  <span
                    data-slot="breadcrumb-separator"
                    aria-hidden="true"
                    className={breadcrumbSeparator({ size })}
                  >
                    <ChevronRight />
                  </span>
                )}
                {entry}
              </li>
            );
          })}
        </ol>
      </nav>
    </TrailCtx.Provider>
  );
}

export interface BreadcrumbItemProps extends ComponentProps<'a'> {
  /** Optional leading icon (14px at xs/sm, 16px at md/lg). */
  icon?: ReactNode;
}

/** An ancestor link in tertiary text; the parent of the current page in secondary text. */
export function BreadcrumbItem({
  icon,
  className,
  children,
  ...props
}: BreadcrumbItemProps): JSX.Element {
  const { size, radius } = useContext(TrailCtx);
  return (
    <a
      data-slot="breadcrumb-item"
      className={cn(breadcrumbItem({ size, radius }), className)}
      {...props}
    >
      {icon !== null && icon !== undefined && (
        <span data-slot="breadcrumb-icon" aria-hidden="true" className={breadcrumbIcon({ size })}>
          {icon}
        </span>
      )}
      {children}
    </a>
  );
}

export interface BreadcrumbEllipsisProps extends Omit<
  IconButtonProps,
  'children' | 'size' | 'tone' | 'pressed' | 'defaultPressed' | 'onPressedChange'
> {
  /** Accessible name that says how many entries are hidden, for example "Show 3 more". */
  label: string;
}

/** Collapsed middle path. Revealing the hidden entries is the consumer's job. */
export function BreadcrumbEllipsis({ label, ...props }: BreadcrumbEllipsisProps): JSX.Element {
  return (
    <IconButton data-slot="breadcrumb-ellipsis" size="xs" label={label} {...props}>
      <Ellipsis />
    </IconButton>
  );
}

export type BreadcrumbCurrentProps = ComponentProps<'span'>;

/** The current page: primary text, not a link. */
export function BreadcrumbCurrent({ className, ...props }: BreadcrumbCurrentProps): JSX.Element {
  const { radius, size } = useContext(TrailCtx);
  return (
    <span
      data-slot="breadcrumb-current"
      aria-current="page"
      className={cn(breadcrumbCurrent({ size, radius }), className)}
      {...props}
    />
  );
}

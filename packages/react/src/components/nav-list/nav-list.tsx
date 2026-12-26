'use client';
import { Check, ChevronRight, IconEmphasisProvider, Plus } from '../../icons/index.ts';
import {
  Children,
  cloneElement,
  createContext,
  Fragment,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useMemo,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefCallback,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveal, type RevealOn } from '../../hooks/use-reveal.ts';
import type { BlockRadius, Gap } from '../../lib/common-props.ts';
import type { OptionRowSize } from '../menu/menu.variants.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  navListCheck,
  navListChevron,
  navListCount,
  navListDot,
  navListGroup,
  navListHeading,
  navListHeadingAction,
  navListHeadingCount,
  navListHeadingEnd,
  navListIcon,
  navListFrameVariants,
  navListItemVariants,
  navListLabel,
  navListLeading,
  navListLink,
  navListMeta,
  navListOrb,
  navListRowActions,
  navListStatus,
  navListSub,
  navListSubLink,
  navListTail,
  navListVariants,
  type NavListVariant,
} from './nav-list.variants.ts';

/** What a column holds: sidebar navigation (default), a project's canvas pages, or agent sessions. */
export type NavListKind = 'navigation' | 'pages' | 'sessions';

/** Agent session status shown in the leading column (was session-list). */
export type NavListStatus = 'running' | 'review' | 'failed' | 'done';

/** The landmark's kind, variant, size and gap, read by its parts. */
const NavContext = createContext<{
  kind?: NavListKind | undefined;
  variant?: NavListVariant | undefined;
  size?: OptionRowSize | undefined;
  gap?: Gap | undefined;
}>({});

/** Nesting depth of the list an entry sits in: 1 = a top-level item, 2 = a sub-item, 3 = a sub-item of a sub-item (the last level). */
const DepthContext = createContext(1);

/** Whether at least one sibling NavListItem in the enclosing NavListGroup renders a leading slot. */
const GroupLeadingContext = createContext(false);

function hasLeadingProp(node: ReactNode): boolean {
  if (!isValidElement(node)) return false;
  const props: unknown = node.props;
  if (typeof props !== 'object' || props === null) return false;
  return (
    ('status' in props && props.status !== undefined && props.status !== null) ||
    ('icon' in props && props.icon !== undefined && props.icon !== null) ||
    ('leading' in props && props.leading !== undefined && props.leading !== null)
  );
}

/**
 * An expanded row's sub-list. It stays mounted and opens with reveal, so closing animates; closed it is inert and hidden from
 * assistive tech. The 4px lead above the list is the list's own top padding, inside the clip (a gap on the row would hold it open).
 */
function NavReveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className="reveal"
      data-state={open ? 'open' : 'closed'}
      inert={!open || undefined}
      aria-hidden={!open || undefined}
    >
      <div>{children}</div>
    </div>
  );
}
/** Deepest level that renders: an entry at this depth ignores its `sub`. */
const MAX_DEPTH = 3;

export interface NavListGroupProps extends Omit<ComponentProps<'ul'>, 'children'> {
  /** Section heading text; labels the group. */
  heading?: ReactNode;
  /** Count at the end of the heading row, before the action (for example the number of items in the group). */
  count?: ReactNode;
  /** One IconButton xs at the end of the heading. */
  headingAction?: ReactNode;
  /** Shortcut for the common add action: renders an IconButton xs with a plus glyph and this aria-label as the heading action. */
  addLabel?: string;
  /** The add button (addLabel) is activated. */
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** NavListItem entries in the group. */
  children?: ReactNode;
}

/** Attributes of the outer `li` of an entry: the props of `li` without its children, and data-* keys. */
export type NavListItemElementProps = Omit<ComponentProps<'li'>, 'children'> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

export interface NavListItemProps extends Omit<
  ComponentProps<'a'>,
  'children' | 'ref' | 'onClick' | 'onSelect' | 'href'
> {
  /** Item text. */
  children?: ReactNode;
  /** Leading glyph (sized to the icon column). */
  icon?: ReactNode;
  /** Any leading node (an avatar, a custom mark), unsized; used when there is no icon or status. */
  leading?: ReactNode;
  /** Agent session status: the mark in the leading column (running = spectrum orb, review / failed = dot, done = check) and a visually hidden status word. */
  status?: NavListStatus;
  /** The hidden status words read before the label, per status; set it to translate (defaults: Running, Needs review, Failed, Done). */
  statusLabels?: Partial<Record<NavListStatus, string>>;
  /** Trailing text before the count (session time, status word). */
  meta?: ReactNode;
  /** Count at the end. */
  count?: ReactNode;
  /** Renders the count as a pill in the landmark's variant, in ink. */
  hot?: boolean;
  /**
   * Actions at the end of the row: IconButton xs, or a Menu with one as its trigger. They sit beside the link, not in it, and take
   * the place of meta and count while the row is hovered, has keyboard focus or has its menu open; on touch they always show.
   */
  rowActions?: ReactNode;
  /** Marks the current page: aria-current="page" and the selected fill. */
  current?: boolean;
  /** Link target; without it the item renders a button. */
  href?: string;
  /** Nested NavListSubItem entries; makes the item a disclosure button. */
  sub?: ReactNode;
  /** Controlled disclosure (items with `sub`). */
  expanded?: boolean;
  /** Uncontrolled initial disclosure. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** With `sub`: opens the entry when it is set. navigate: the current page is inside; attention: an entry inside needs the person. It never closes it. */
  revealOn?: RevealOn | undefined;
  /** Render the link as the child element (a router link). */
  asChild?: boolean;
  /** Click handler for the item link or button. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** The item is activated (pointer, Enter or Space); for rows that switch a view in place rather than follow a link. */
  onSelect?: (event: MouseEvent<HTMLElement>) => void;
  /**
   * Attributes and ref of the outer `li`; every other prop goes to the link or button in it. In a windowed list, set
   * aria-posinset and aria-setsize here on every mounted row, and measure the row with ref.
   */
  itemProps?: NavListItemElementProps;
}

export interface NavListSubItemProps extends Omit<ComponentProps<'a'>, 'ref' | 'onClick' | 'href'> {
  /** Marks the current page: aria-current="page" and the selected fill. */
  current?: boolean;
  /** Link target; without it the entry renders a button. */
  href?: string;
  /** Render the link as the child element (a router link). */
  asChild?: boolean;
  /** Click handler for the sub-item link or button. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Nested NavListSubItem entries (third level); makes the entry a disclosure button. Ignored on the third level. */
  sub?: ReactNode;
  /** Controlled disclosure (entries with `sub`). */
  expanded?: boolean;
  /** Uncontrolled initial disclosure. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** With `sub`: opens the entry when it is set. navigate: the current page is inside; attention: an entry inside needs the person. It never closes it. */
  revealOn?: RevealOn | undefined;
  /**
   * Attributes and ref of the outer `li`; every other prop goes to the link or button in it. In a windowed list, set
   * aria-posinset and aria-setsize here on every mounted row, and measure the row with ref.
   */
  itemProps?: NavListItemElementProps;
}

/** The number of nodes a slot holds; those in a fragment count one by one. */
function countNodes(node: ReactNode): number {
  return Children.toArray(node).reduce<number>(
    (sum, one) =>
      sum +
      (isValidElement<{ children?: ReactNode }>(one) && one.type === Fragment
        ? countNodes(one.props.children)
        : 1),
    0,
  );
}

type ClickHandler = (e: MouseEvent<HTMLElement>) => void;
const isClickHandler = (v: unknown): v is ClickHandler => typeof v === 'function';

/**
 * Hands the root element to the caller's ref. A callback ref receives it and its cleanup is returned; an object ref takes it
 * as its current.
 */
function attachRef(
  ref: Ref<HTMLElement> | undefined,
  node: HTMLElement | null,
): ReturnType<RefCallback<HTMLElement>> {
  if (typeof ref === 'function') return ref(node);
  if (ref) ref.current = node;
  return undefined;
}

/** Attributes of a link item. The button rendered for an item without href takes the same ones. */
type LinkAttrs = Omit<ComponentProps<'a'>, 'ref'>;

function isButtonType(value: string | undefined): value is 'button' | 'submit' | 'reset' {
  return value === 'button' || value === 'submit' || value === 'reset';
}

/**
 * The attributes of the button for an item without href. The link's `type` is a MIME type, so only a button type is passed
 * on; any other value leaves the button at type="button". The handlers are typed for any HTMLElement, which is what a button
 * is, instead of the link's HTMLAnchorElement.
 */
function buttonAttrs(attrs: LinkAttrs): ButtonHTMLAttributes<HTMLElement> {
  const { type, ...rest } = attrs;
  return isButtonType(type) ? { ...rest, type } : rest;
}

/** asChild: merge the link props onto the child element; the child's own props win except className and handlers, which combine. */
function mergeChild(
  own: Record<string, unknown>,
  child: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...own, ...child };
  merged.className = cn(
    typeof own.className === 'string' ? own.className : undefined,
    typeof child.className === 'string' ? child.className : undefined,
  );
  const a = isClickHandler(own.onClick) ? own.onClick : undefined;
  const b = isClickHandler(child.onClick) ? child.onClick : undefined;
  merged.onClick = (e: MouseEvent<HTMLElement>) => {
    b?.(e);
    a?.(e);
  };
  return merged;
}

export interface NavListProps extends ComponentProps<'nav'> {
  /** Accessible name of the landmark. */
  'aria-label': string;
  /** What the column holds; sets the row metrics: navigation rows (default), pages rows, sessions rows. */
  kind?: NavListKind;
  /** Root element: a nav landmark (default), or a div with role group for a column that is not site navigation (a session list). */
  as?: 'nav' | 'div';
  /** Container style: ghost (default, bare sidebar with bg-fill-selected active item) or soft (subtle bg-surface container). */
  variant?: NavListVariant;
  /** Corner radius of the landmark; unset = none on ghost, md on soft. */
  radius?: BlockRadius;
  /** Row scale (optionRowSize): xs 28, sm 32, md 36, lg 40. */
  size?: OptionRowSize;
  /** Space between the items of a run; auto keeps the default spacing for each kind. */
  gap?: Gap;
}

const STATUS_WORD: Record<NavListStatus, string> = {
  running: 'Running',
  review: 'Needs review',
  failed: 'Failed',
  done: 'Done',
};

/**
 * Sidebar navigation landmark. Compose with NavListGroup and NavListItem.
 */
export function NavList({
  kind = 'navigation',
  as = 'nav',
  variant,
  radius,
  size,
  gap,
  className,
  ref,
  ...props
}: NavListProps): JSX.Element {
  const classes = cn(
    navListVariants({ kind, variant, size }),
    navListFrameVariants({ radius: radius ?? (variant === 'soft' ? 'md' : undefined) }),
    className,
  );
  const navCtx = useMemo(() => ({ kind, variant, size, gap }), [kind, variant, size, gap]);
  // Stable while the caller's ref is, so a callback ref is not called again on every render.
  const divRef = useCallback((node: HTMLElement | null) => attachRef(ref, node), [ref]);
  return (
    <NavContext.Provider value={navCtx}>
      {as === 'div' ? (
        <div
          data-slot="nav-list"
          data-kind={kind}
          role="group"
          className={classes}
          {...props}
          ref={divRef}
        />
      ) : (
        <nav data-slot="nav-list" data-kind={kind} className={classes} {...props} ref={ref} />
      )}
    </NavContext.Provider>
  );
}

/** A run of items, with an optional heading that labels it. */
export function NavListGroup({
  heading,
  count,
  headingAction,
  addLabel,
  onAdd,
  className,
  children,
  ...props
}: NavListGroupProps): JSX.Element {
  const headingId = useId();
  const { kind, gap } = useContext(NavContext);
  const groupHasLeading = useMemo(
    () => Children.toArray(children).some(hasLeadingProp),
    [children],
  );
  const action =
    headingAction ??
    (addLabel !== null && addLabel !== undefined ? (
      <IconButton data-slot="nav-list-add" size="xs" label={addLabel} onClick={onAdd}>
        <Plus />
      </IconButton>
    ) : null);
  const hasCount = count !== null && count !== undefined && count !== false;
  const hasAction = action !== null && action !== undefined;
  return (
    <>
      {heading !== null && heading !== undefined && (
        <div data-slot="nav-list-heading" id={headingId} className={navListHeading({ kind })}>
          {heading}
          {hasCount || hasAction ? (
            <div data-slot="nav-list-heading-end" className={navListHeadingEnd()}>
              {hasCount && (
                <span data-slot="nav-list-heading-count" className={navListHeadingCount()}>
                  {count}
                </span>
              )}
              {hasAction && (
                <div data-slot="nav-list-heading-action" className={navListHeadingAction({ kind })}>
                  {action}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
      <GroupLeadingContext.Provider value={groupHasLeading}>
        <ul
          data-slot="nav-list-group"
          role="list"
          aria-labelledby={heading !== null && heading !== undefined ? headingId : undefined}
          className={cn(navListGroup({ kind, gap }), className)}
          {...props}
        >
          {children}
        </ul>
      </GroupLeadingContext.Provider>
    </>
  );
}

export function NavListItem({
  icon,
  leading,
  status,
  statusLabels,
  meta,
  count,
  hot = false,
  rowActions,
  current = false,
  href,
  sub,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  revealOn,
  asChild = false,
  onClick,
  onSelect,
  itemProps,
  className,
  children,
  ...props
}: NavListItemProps): JSX.Element {
  const subId = useId();
  const { kind, variant, size } = useContext(NavContext);
  const groupHasLeading = useContext(GroupLeadingContext);
  const disclosure = sub !== null && sub !== undefined;
  const [open, setOpen] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded || revealOn !== undefined,
    onChange: onExpandedChange,
  });
  useReveal(disclosure ? revealOn : undefined, () => setOpen(true));
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    onClick?.(e);
    onSelect?.(e);
    if (disclosure && !e.defaultPrevented) setOpen(!open);
  };
  const common = {
    'aria-current': current ? ('page' as const) : undefined,
    'aria-expanded': disclosure ? open : undefined,
    'aria-controls': disclosure && open ? subId : undefined,
    'data-status': status,
    className: cn(navListLink({ kind, variant, size }), className),
    onClick: handleClick,
    ...props,
  };
  let lead: ReactNode = null;
  if (status !== null && status !== undefined) {
    lead = (
      <span data-slot="nav-list-status" aria-hidden="true" className={navListStatus({ status })}>
        {status === 'running' && (
          <span data-slot="nav-list-orb" className={navListOrb({ status })} />
        )}
        {(status === 'review' || status === 'failed') && (
          <span data-slot="nav-list-dot" className={navListDot()} />
        )}
        {status === 'done' && <Check data-slot="nav-list-check" className={navListCheck()} />}
      </span>
    );
  } else if (icon !== null && icon !== undefined)
    lead = (
      <span data-slot="nav-list-icon" aria-hidden="true" className={navListIcon({ kind, size })}>
        <IconEmphasisProvider value={current ? 'selected' : undefined}>{icon}</IconEmphasisProvider>
      </span>
    );
  else if (leading !== null && leading !== undefined)
    lead = (
      <span data-slot="nav-list-leading" className={navListLeading()}>
        {leading}
      </span>
    );
  else if (groupHasLeading)
    lead = (
      <span
        data-slot="nav-list-leading-spacer"
        aria-hidden="true"
        className={navListIcon({ kind, size })}
      />
    );
  const actionCount = countNodes(rowActions);
  const itemStyle: CSSProperties & Record<'--nav-actions', number> = {
    '--nav-actions': actionCount,
  };
  const tail = (
    <>
      {meta !== null && meta !== undefined && (
        <span data-slot="nav-list-meta" className={navListMeta()}>
          <IconEmphasisProvider value="muted">{meta}</IconEmphasisProvider>
        </span>
      )}
      {count !== null && count !== undefined && (
        <span
          data-slot="nav-list-count"
          data-hot={hot || undefined}
          className={navListCount({ hot, kind })}
        >
          {count}
        </span>
      )}
    </>
  );
  const inner = (
    <>
      {lead}
      <span data-slot="nav-list-label" className={navListLabel({ status })}>
        {status !== null && status !== undefined && (
          <span className="sr-only">{statusLabels?.[status] ?? STATUS_WORD[status]}: </span>
        )}
        {children}
      </span>
      {actionCount > 0 ? (
        <span data-slot="nav-list-tail" className={navListTail()}>
          {tail}
        </span>
      ) : (
        tail
      )}
      {disclosure && (
        <ChevronRight
          data-slot="nav-list-chevron"
          data-expanded={open}
          aria-hidden="true"
          className={navListChevron({ size })}
        />
      )}
    </>
  );
  let link: ReactNode;
  if (asChild && isValidElement<Record<string, unknown>>(children))
    link = cloneElement(
      children,
      mergeChild({ ...common, 'data-slot': 'nav-list-link' }, children.props),
    );
  else if (href !== null && href !== undefined)
    link = (
      <a data-slot="nav-list-link" href={href} {...common}>
        {inner}
      </a>
    );
  else
    link = (
      <button type="button" data-slot="nav-list-link" {...buttonAttrs(common)}>
        {inner}
      </button>
    );
  return (
    <li
      {...itemProps}
      data-slot="nav-list-item"
      className={cn(
        navListItemVariants({ actions: actionCount > 0, disclosure }),
        itemProps?.className,
      )}
      style={actionCount > 0 ? { ...itemProps?.style, ...itemStyle } : itemProps?.style}
    >
      {link}
      {actionCount > 0 && (
        <div data-slot="nav-list-row-actions" className={navListRowActions()}>
          {rowActions}
        </div>
      )}
      {disclosure && (
        <NavReveal open={open}>
          <DepthContext.Provider value={2}>
            <ul
              data-slot="nav-list-sub"
              data-depth={2}
              id={subId}
              role="list"
              className={navListSub({ depth: 2 })}
            >
              {sub}
            </ul>
          </DepthContext.Provider>
        </NavReveal>
      )}
    </li>
  );
}

/**
 * One nested entry of an expanded NavListItem (level 2), or of an expanded sub-item (level 3). A level-2 entry with
 * `sub` is a disclosure for its own children; nesting stops at level 3.
 */
export function NavListSubItem({
  current = false,
  href,
  asChild = false,
  onClick,
  sub,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  revealOn,
  itemProps,
  className,
  children,
  ...props
}: NavListSubItemProps): JSX.Element {
  const { size, variant } = useContext(NavContext);
  const depth = useContext(DepthContext);
  const subId = useId();
  const disclosure = sub !== null && sub !== undefined && depth < MAX_DEPTH;
  const [open, setOpen] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded || revealOn !== undefined,
    onChange: onExpandedChange,
  });
  useReveal(disclosure ? revealOn : undefined, () => setOpen(true));
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    onClick?.(e);
    if (disclosure && !e.defaultPrevented) setOpen(!open);
  };
  const common = {
    'aria-current': current ? ('page' as const) : undefined,
    'aria-expanded': disclosure ? open : undefined,
    'aria-controls': disclosure && open ? subId : undefined,
    'data-depth': depth,
    className: cn(navListSubLink({ size, variant, depth: depth >= MAX_DEPTH ? 3 : 2 }), className),
    onClick: handleClick,
    ...props,
  };
  const inner = (
    <>
      <span data-slot="nav-list-sub-label" className={navListLabel()}>
        {children}
      </span>
      {disclosure && (
        <ChevronRight
          data-slot="nav-list-chevron"
          data-expanded={open}
          aria-hidden="true"
          className={navListChevron({ size })}
        />
      )}
    </>
  );
  let link: ReactNode;
  if (asChild && isValidElement<Record<string, unknown>>(children))
    link = cloneElement(
      children,
      mergeChild({ ...common, 'data-slot': 'nav-list-sub-link' }, children.props),
    );
  else if (href !== null && href !== undefined)
    link = (
      <a data-slot="nav-list-sub-link" href={href} {...common}>
        {inner}
      </a>
    );
  else
    link = (
      <button type="button" data-slot="nav-list-sub-link" {...buttonAttrs(common)}>
        {inner}
      </button>
    );
  return (
    <li
      {...itemProps}
      data-slot="nav-list-sub-item"
      className={cn(navListItemVariants(), itemProps?.className)}
    >
      {link}
      {disclosure && (
        <NavReveal open={open}>
          <DepthContext.Provider value={depth + 1}>
            <ul
              data-slot="nav-list-sub"
              data-depth={depth + 1}
              id={subId}
              role="list"
              className={navListSub({ depth: 3 })}
            >
              {sub}
            </ul>
          </DepthContext.Provider>
        </NavReveal>
      )}
    </li>
  );
}

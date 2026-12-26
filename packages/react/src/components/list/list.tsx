'use client';
import { Check, ChevronRight, GripVertical, Plus } from '../../icons/index.ts';
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type MouseEventHandler,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { defined } from '../../lib/defined.ts';
import type { BlockRadius, Size } from '../../lib/common-props.ts';
import { useFlip } from '../../hooks/use-flip.ts';
import { playRowPresence } from '../../lib/motion-presets.tsx';
import { usePresence } from '../../hooks/use-presence.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  listActionIconVariants,
  listActionLabelVariants,
  listActionVariants,
  listAddVariants,
  listDividersVariants,
  listBodyVariants,
  listChevronVariants,
  listDescriptionVariants,
  listDotVariants,
  listDurationVariants,
  listEndVariants,
  listGroupFooterVariants,
  listGroupHeadingVariants,
  listGroupVariants,
  listGripWidthVariants,
  listHandleVariants,
  listHeadingEndVariants,
  listHeadingTitleVariants,
  listHeadingVariants,
  listIndexVariants,
  listIndicatorVariants,
  listItemsVariants,
  listLeadVariants,
  listLeadWrapVariants,
  listRowBoxVariants,
  listRowVariants,
  listTextVariants,
  listThumbVariants,
  listTickVariants,
  listTileVariants,
  listTitleVariants,
  listToolsVariants,
  listTrayVariants,
  listTriggerVariants,
  listValueVariants,
  listVariants,
  type ListTint,
  type ListHandleSize,
} from './list.variants.ts';
import {
  useListReorder,
  type ListReorder,
  type ListReorderAnnouncement,
  type ListReorderEvent,
} from './use-list-reorder.ts';
import {
  useListSelection,
  type ListSelection,
  type ListSelectionIndicator,
  type ListSelectionMode,
} from './use-list-selection.ts';
import {
  useRowActions,
  type ListRowAction,
  type ListRowActionsMode,
  type RowActions,
} from './use-row-actions.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { useAlignedRows, useContainerVariant } from '../../lib/surface-scope.ts';

/** Row sizes: xs, sm, md, lg (the list has no xl). */
type ListSize = Exclude<Size, 'xl'>;
/** The List surfaces: grouped (default, borderless matte surface container) or ghost (bare rows). */
export type ListVariant = 'grouped' | 'ghost';

interface ListCtx {
  rowSize: ListSize;
  rowActions: ListRowActionsMode;
  rowActionsLabel: string | undefined;
  handleSize: ListHandleSize;
  disabled: boolean;
  /** The first enabled choice, the tab stop of a single selection when no chosen row can take the focus; undefined when one can. */
  entryValue: string | undefined;
}
const ListContext = createContext<ListCtx>({
  rowSize: 'md',
  rowActions: 'none',
  rowActionsLabel: undefined,
  handleSize: 'md',
  disabled: false,
  entryValue: undefined,
});
const SelectionContext = createContext<ListSelection | null>(null);
const ReorderContext = createContext<ListReorder | null>(null);
/** True for a row added after its list mounted: it rises in. The rows of the first paint do not. */
const EnterContext = createContext(false);
/** For a row that is leaving: List's callback that drops it once its exit has played. null while the row stays. */
const LeaveContext = createContext<(() => void) | null>(null);

/** A child's identity: its React key, or its text. */
const nodeKey = (n: ReactNode): string =>
  isValidElement(n)
    ? String(n.key)
    : typeof n === 'string' || typeof n === 'number'
      ? String(n)
      : 'node';
const isRow = (n: ReactNode): n is ReactElement<ListRowProps> =>
  isValidElement(n) && n.type === ListRow;
/** The identity of a row (its itemValue), or undefined for a child that is not a row or has none. */
const rowValue = (n: ReactNode): string | undefined => (isRow(n) ? n.props.itemValue : undefined);

interface RowCtx {
  itemValue: string | undefined;
  disabled: boolean;
  lifted: boolean;
  actions: RowActions | null;
}
const RowContext = createContext<RowCtx | null>(null);

// ── Group

export interface ListGroupProps extends ComponentProps<'div'> {}

/** Outer wrapper: an outside heading above, one or more lists, a note below. */
export function ListGroup({ className, ...props }: ListGroupProps): JSX.Element {
  return <div data-slot="list-group" className={cn(listGroupVariants(), className)} {...props} />;
}

export function ListGroupHeading({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  const aligned = useAlignedRows('ghost');
  return (
    <div
      data-slot="list-group-heading"
      className={cn(listGroupHeadingVariants(), aligned && 'px-0', className)}
      {...props}
    />
  );
}

export function ListGroupFooter({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  const aligned = useAlignedRows('ghost');
  return (
    <div
      data-slot="list-group-footer"
      className={cn(listGroupFooterVariants(), aligned && 'px-0', className)}
      {...props}
    />
  );
}

// ── List

interface ListBaseProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Row size: minimum height 40, 48, 52, 64 (xs, sm, md, lg). A row may override it. */
  rowSize?: ListSize;
  /** grouped (default) = borderless matte surface container with quiet row dividers; ghost = bare rows. */
  variant?: ListVariant;
  /** Corner radius of the surface. Default md. */
  radius?: BlockRadius;
  /** Caption inside the surface above the rows; also the accessible name. */
  heading?: ReactNode;
  /** Count, meta or one IconButton xs at the end of the heading. */
  headingEnd?: ReactNode;
  /** false drops the separators between rows and rounds each row (lg), for a surface-less list (variant ghost) whose rows fill on hover. Default true. */
  dividers?: boolean;
  /** Puts the heading on a bg.inset band. Default false. */
  headingBand?: boolean;
  /** Accessible name when there is no heading. */
  'aria-label'?: string;
  /** Disables every row (choices, handles, triggers). */
  disabled?: boolean;
  /** The rows are choices: single (radio group) or multiple (checkbox group). Default none. */
  selectionMode?: ListSelectionMode;
  /** Single mode only: check = the tick at the end of the checked row (default); radio = a leading radio circle. */
  indicator?: ListSelectionIndicator;
  /** Controlled selection: a string (or null) in single mode, string[] in multiple mode. */
  value?: string | null | string[];
  /** Uncontrolled initial selection. */
  defaultValue?: string | null | string[];
  /** Single mode reports the chosen value; multiple mode reports the full new array in row order. */
  onValueChange?: (value: string | string[]) => void;
  /** A selection from useListSelection (its rootProps), instead of the selection props. */
  selection?: ListSelection;
  /** Controlled order: the row itemValues from first to last. */
  order?: string[];
  /** Uncontrolled initial order. Defaults to the order of the children. */
  defaultOrder?: string[];
  /** Reports a drop at a new position; not called for a drop in place or a cancel. */
  onReorder?: (event: ListReorderEvent) => void;
  /** Show the position badge on reorderable rows. */
  numbered?: boolean;
  /** Glyph size of the drag handles: md 16 (default), lg 20 for lists where moving rows is the main task. */
  handleSize?: ListHandleSize;
  /** A reorder from useListReorder (its rootProps), instead of the reorder props. */
  reorder?: ListReorder;
  /** Hover actions: names the group of action buttons in each row. Unset, the buttons are no group; each still has its own label. */
  rowActionsLabel?: string;
}

interface ListStatic {
  reorderable?: false;
  /** none (default); hover = icon buttons on row hover or focus; swipe = a labelled tray under a row that slides. */
  rowActions?: ListRowActionsMode;
  handleLabel?: (title: string) => string;
  instructions?: string;
  announce?: (event: ListReorderAnnouncement) => string;
}

interface ListReorderable {
  /** Rows can be reordered by pointer drag or from the keyboard handle. Rows need itemValue. */
  reorderable: true;
  /** A dragged row cannot also swipe: reorderable lists take none or hover actions only. */
  rowActions?: Exclude<ListRowActionsMode, 'swipe'>;
  /** aria-label of each drag handle from the row title, e.g. t => `Reorder ${t}`. */
  handleLabel: (title: string) => string;
  /** Hidden instruction the handles are described by. */
  instructions: string;
  /** Builds the live-region text from an event. */
  announce: (event: ListReorderAnnouncement) => string;
}

export type ListProps = ListBaseProps & (ListStatic | ListReorderable);

const rowText = (title: ReactNode) => (typeof title === 'string' ? title : undefined);

/**
 * The list surface: rows on a translucent (grouped) or opaque surface with a hairline edge. Behaviour props make the rows
 * choices (selectionMode), reorderable (reorderable) or give them actions (rowActions); each behaviour is a headless hook
 * (useListSelection, useListReorder, useRowActions) that a custom list or row can use directly.
 */
export function List(props: ListProps): JSX.Element {
  const {
    rowSize = 'md',
    variant,
    radius,
    heading,
    headingEnd,
    headingBand = false,
    dividers = true,
    'aria-label': ariaLabel,
    disabled = false,
    selectionMode = 'none',
    indicator = 'check',
    value,
    defaultValue,
    onValueChange,
    selection: selectionProp,
    reorderable = false,
    order,
    defaultOrder,
    onReorder,
    numbered = false,
    handleSize = 'md',
    reorder: reorderProp,
    rowActions = 'none',
    rowActionsLabel,
    handleLabel,
    instructions,
    announce,
    className,
    children,
    onKeyDown,
    ref,
    ...rest
  } = props;
  const headingId = useId();

  const rootRef = useRef<HTMLDivElement | null>(null);
  // Memoized on children: usePresence compares items by identity, and toArray returns new elements on every call.
  const nodes = useMemo(() => Children.toArray(children), [children]);
  // Rows that were there at the first paint do not rise; rows added after it do (EnterContext).
  const [mounted] = useState(() => new Set(nodes.map(nodeKey)));
  // A removed row stays drawn, leaving, until its exit has played (usePresence). A list with an external reorder cannot keep a
  // leaving row in that order, so it goes at once.
  const { entries, exited } = usePresence(nodes, nodeKey);
  const live = entries.filter(
    (e) => e.present || (isRow(e.item) && (reorderProp === null || reorderProp === undefined)),
  );
  // The rows with an identity (itemValue) take part in the order: each with its entry and its props.
  const rows = live.flatMap((e) => {
    const id = rowValue(e.item);
    return isRow(e.item) && id !== undefined && id !== null
      ? [{ entry: e, id, row: e.item.props }]
      : [];
  });
  const items = rows.map(({ entry, id, row }) => ({
    id,
    title: rowText(row.title),
    disabled: !!row.disabled || !entry.present,
    exiting: !entry.present,
  }));
  // The rows that can be chosen: present, and not disabled (the same test as its item's `disabled`).
  // Read from the entries, not from `rows`: rows also reach useListReorder, and that keeps the memo below from holding.
  const openValues = entries.flatMap((e) => {
    const id = e.present && isRow(e.item) && !e.item.props.disabled ? rowValue(e.item) : undefined;
    return id === undefined || id === null ? [] : [id];
  });
  // A controlled order does not list a leaving row: it goes back among the others, where the children still have it.
  const controlled = order && [...order];
  if (controlled)
    live.forEach((e, i) => {
      const id = rowValue(e.item);
      if (!e.present && id !== undefined && id !== null && !controlled.includes(id))
        controlled.splice(Math.min(i, controlled.length), 0, id);
    });

  const ownSelection = useListSelection(
    defined({ mode: selectionMode, indicator, value, defaultValue, onValueChange, disabled }),
  );
  const selection = selectionProp ?? (selectionMode !== 'none' ? ownSelection : null);
  // Where Tab enters a single choice when no chosen row can take the focus: nothing is chosen, or the chosen row is
  // filtered out, on another page or disabled.
  const entryValue = openValues.some((v) => selection?.selected.includes(v))
    ? undefined
    : openValues[0];
  const ownReorder = useListReorder({
    items,
    order: controlled,
    defaultOrder,
    onReorder,
    numbered,
    enabled: reorderable,
    handleLabel: handleLabel ?? ((t) => t),
    instructions: instructions ?? '',
    announce: announce ?? (() => ''),
  });
  const reorder = reorderProp ?? (reorderable ? ownReorder : null);
  const actionsMode: ListRowActionsMode = reorder && rowActions === 'swipe' ? 'hover' : rowActions;
  // Layout motion (useFlip): rows glide when rows are inserted, removed or reordered. A pointer drag, a keyboard pick-up and its
  // drop or cancel keep it off, so they stay instant. The pointer release is not off: its glide is the one useFlip plays.
  const seen = useRef(new Set(nodes.map(nodeKey)));
  const closing = entries.some((e) => !e.present);
  useEffect(() => {
    seen.current = new Set(nodes.map(nodeKey));
  });
  useFlip(
    rootRef,
    ':scope > [data-slot="list-items"] > [data-flip-id]',
    'flipId',
    // Rows opening or closing glide through their own height (playRowPresence), so the rows after them must not also be moved.
    // Whether a row is new is read at commit time (inside the layout effect), against the rows the previous commit drew.
    () =>
      !closing &&
      !nodes.some((n) => !seen.current.has(nodeKey(n))) &&
      (reorder === null ||
        (!reorder.drag &&
          (reorder.picked === null || reorder.picked === undefined) &&
          !reorder.keyboardCommit)),
  );

  const setRoot = useMergedRefs(rootRef, selection?.setRoot, reorder?.setRoot, ref);

  // A reorderable list draws its rows in the current order; other children (ListAddRow) keep their place after them.
  const shown =
    reorder === null
      ? live
      : [
          ...rows
            .toSorted((a, b) => reorder.shown.indexOf(a.id) - reorder.shown.indexOf(b.id))
            .map((r) => r.entry),
          ...live.filter((e) => !rows.some((r) => r.entry === e)),
        ];

  // Rows get data-flip-id (their React key: the identity the DOM keeps) and, while they leave, the closed state.
  const drawEntry = (e: (typeof entries)[number]) => {
    const { key, item, present } = e;
    if (!isValidElement<Record<string, unknown>>(item) || item.type !== ListRow) return item;
    return (
      <ListEntry
        key={key}
        entryKey={key}
        item={item}
        present={present}
        entered={!mounted.has(key)}
        exited={exited}
      />
    );
  };
  const surfaceVariant: ListVariant = useContainerVariant('List', variant, emphasisDefault.List);
  const aligned = useAlignedRows(surfaceVariant);
  const listCtx = useMemo<ListCtx>(
    () => ({ rowSize, rowActions: actionsMode, rowActionsLabel, handleSize, disabled, entryValue }),
    [rowSize, actionsMode, rowActionsLabel, handleSize, disabled, entryValue],
  );

  return (
    <ListContext.Provider value={listCtx}>
      <SelectionContext.Provider value={selection}>
        <ReorderContext.Provider value={reorder}>
          <div
            ref={setRoot}
            data-slot="list"
            data-size={rowSize}
            data-variant={surfaceVariant}
            data-dividers={dividers ? undefined : 'false'}
            data-selection={selection?.mode}
            data-indicator={selection?.mode === 'single' ? selection.indicator : undefined}
            data-pointer-drag={reorder?.drag ? '' : undefined}
            data-settling={reorder?.settling ? '' : undefined}
            role={selection ? (selection.mode === 'single' ? 'radiogroup' : 'group') : undefined}
            aria-labelledby={
              selection && heading !== null && heading !== undefined ? headingId : undefined
            }
            aria-label={
              selection && (heading === null || heading === undefined) ? ariaLabel : undefined
            }
            className={cn(
              listVariants({ variant: surfaceVariant, radius, aligned }),
              listDividersVariants({ dividers }),
              listGripWidthVariants({ size: handleSize }),
              className,
            )}
            onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
              onKeyDown?.(e);
              selection?.onKeyDown(e);
            }}
            {...rest}
          >
            {heading !== null && heading !== undefined && (
              <div
                data-slot="list-heading"
                data-band={headingBand || undefined}
                className={cn(listHeadingVariants({ band: headingBand }))}
              >
                <span
                  data-slot="list-heading-title"
                  id={headingId}
                  className={listHeadingTitleVariants()}
                >
                  {heading}
                </span>
                {headingEnd !== null && headingEnd !== undefined && (
                  <span data-slot="list-heading-end" className={listHeadingEndVariants()}>
                    {headingEnd}
                  </span>
                )}
              </div>
            )}
            <ul
              data-slot="list-items"
              role="list"
              aria-labelledby={heading !== null && heading !== undefined ? headingId : undefined}
              aria-label={heading === null || heading === undefined ? ariaLabel : undefined}
              className={listItemsVariants({ dividers, rowSize })}
            >
              {shown.map(drawEntry)}
            </ul>
            {reorder && (
              <span id={reorder.instructionId} hidden>
                {reorder.instructions}
              </span>
            )}
            {reorder && (
              <div data-slot="list-status" role="status" aria-live="polite" className="sr-only">
                {reorder.message}
              </div>
            )}
          </div>
        </ReorderContext.Provider>
      </SelectionContext.Provider>
    </ListContext.Provider>
  );
}

/** One child of a List with its enter and leave state: a row added after the list mounted rises in, and a leaving row closes until List drops it. */
function ListEntry({
  entryKey,
  item,
  present,
  entered,
  exited,
}: {
  entryKey: string;
  item: ReactElement<Record<string, unknown>>;
  present: boolean;
  entered: boolean;
  exited: (key: string) => void;
}): JSX.Element {
  // Stable per row: the leaving row calls it once its exit has played.
  const leave = useCallback(() => exited(entryKey), [exited, entryKey]);
  const leaving = present
    ? {}
    : {
        'data-state': 'closed',
        'aria-hidden': true,
        inert: true,
      };
  const leaveFn = present ? null : leave;
  return (
    <EnterContext.Provider value={entered}>
      <LeaveContext.Provider value={leaveFn}>
        {cloneElement(item, { 'data-flip-id': entryKey, ...leaving })}
      </LeaveContext.Provider>
    </EnterContext.Provider>
  );
}

// ── Row

export interface ListRowProps extends Omit<ComponentProps<'li'>, 'title' | 'onClick' | 'value'> {
  /** Row size, minimum height 40, 48, 52, 64; defaults to the list rowSize. */
  rowSize?: ListSize;
  /** Primary label of the row. */
  title: ReactNode;
  /** One line under the title (opaque: the muted detail after it). */
  description?: ReactNode;
  /** Glyph for the icon tile (opaque: the 14px leading glyph). */
  icon?: ReactNode;
  /** Identity color of the icon tile. */
  tint?: ListTint;
  /** Custom leading element (Avatar, ListRowIndicator); use instead of icon. */
  leading?: ReactNode;
  /** Media for the thumbnail; makes the leading element a thumb. */
  thumb?: ReactNode;
  /** Text of the thumbnail corner badge. */
  duration?: ReactNode;
  /** Setting value at the end of the row. */
  value?: ReactNode;
  /** Trailing content: time, Badge, Button, IconButton, Switch. */
  end?: ReactNode;
  /** Shows the chevron; the row should be interactive. */
  navigates?: boolean;
  /** Makes the trigger a link. */
  href?: string;
  /** Render the trigger as the child element (a router link) instead of a button. */
  asChild?: boolean;
  /** Click handler for interactive rows. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** The row's identity in a selection (its value) and in a reorder (its id). */
  itemValue?: string;
  /** The row cannot be chosen or moved; other rows skip over it. */
  disabled?: boolean;
  /** State hook for fixtures and tests: renders the lifted (dragged) look. Normally set internally. */
  dragging?: boolean;
  /** Row actions (List rowActions hover or swipe): tray buttons or hover icon buttons. */
  actions?: ListRowAction[];
  /** An action is activated (a swipe row closes afterwards). */
  onAction?: (event: { id: string }) => void;
  /** Swipe actions: controlled open state. */
  open?: boolean;
  /** Swipe actions: uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Swipe actions: the row opens or closes by swipe, tap, Escape, outside press or focus entering the tray. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * One row: leading, title and description, value, trailing content and chevron. Interactive when it has onClick, href or
 * asChild; a choice in a selection list; draggable in a reorderable list; with actions in a rowActions list.
 */
export function ListRow({
  rowSize: rowSizeProp,
  title,
  description,
  icon,
  tint,
  leading,
  thumb,
  duration,
  value,
  end,
  navigates = false,
  href,
  asChild = false,
  onClick,
  itemValue,
  disabled: disabledProp = false,
  dragging = false,
  actions,
  onAction,
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  style,
  onKeyDown,
  ref,
  ...props
}: ListRowProps): JSX.Element {
  const list = useContext(ListContext);
  const selection = useContext(SelectionContext);
  const reorder = useContext(ReorderContext);
  const enter = useContext(EnterContext);
  // Insert and remove (playRowPresence): a row added after the list mounted opens its height; a leaving row closes it, then List drops it.
  const leave = useContext(LeaveContext);
  const leaveRef = useRef(leave);
  useLayoutEffect(() => {
    leaveRef.current = leave;
  });
  const rowEl = useRef<HTMLLIElement | null>(null);
  useLayoutEffect(() => {
    if (enter && rowEl.current) return playRowPresence(rowEl.current, 'enter');
    return undefined;
  }, [enter]);
  const leaving = leave !== null;
  useLayoutEffect(() => {
    if (leaving && rowEl.current)
      return playRowPresence(rowEl.current, 'exit', () => leaveRef.current?.());
    return undefined;
  }, [leaving]);
  const rowSize = rowSizeProp ?? list.rowSize;
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  const off = disabledProp || list.disabled;
  // The row's identity (itemValue): a choice and a moving row need one.
  const rowId = itemValue ?? null;
  const choice = selection && selection.mode !== 'none' && rowId !== null ? selection : null;
  const moving = reorder && reorder.enabled && rowId !== null ? reorder : null;
  const actionsMode: ListRowActionsMode = actions?.length ? list.rowActions : 'none';
  const ra = useRowActions({
    mode: actionsMode === 'none' ? 'hover' : actionsMode,
    actions,
    onAction,
    open,
    defaultOpen,
    onOpenChange,
    rowRef: rowEl,
  });
  const swipe = actionsMode === 'swipe';

  const checked = choice !== null && rowId !== null && choice.isSelected(rowId);
  const held = moving !== null && moving.drag?.id === rowId;
  const lifted = dragging || (moving !== null && (moving.picked === rowId || held));
  const ownIndicator = isValidElement(leading) && leading.type === ListRowIndicator;
  const leadMark =
    !!choice && (choice.mode === 'multiple' || choice.indicator === 'radio') && !ownIndicator;
  const endTick =
    !!choice && choice.mode === 'single' && choice.indicator === 'check' && !ownIndicator;

  const kind =
    thumb !== null && thumb !== undefined
      ? 'thumb'
      : ownIndicator
        ? 'check'
        : leading !== null && leading !== undefined
          ? 'avatar'
          : icon !== null && icon !== undefined
            ? 'tile'
            : leadMark
              ? 'check'
              : moving
                ? moving.numbered
                  ? 'grip-index'
                  : 'grip'
                : 'none';
  const interactive =
    asChild || (href !== null && href !== undefined) || (onClick !== null && onClick !== undefined);
  const triggerProps = {
    'aria-labelledby': titleId,
    'aria-describedby': description !== null && description !== undefined ? descId : undefined,
    className: listTriggerVariants(),
    onClick,
  };
  let trigger: ReactNode = null;
  if (choice) {
    const tabbable =
      choice.mode === 'multiple' || checked || (rowId !== null && rowId === list.entryValue);
    trigger = (
      <button
        data-slot="list-trigger"
        type="button"
        role={choice.mode === 'multiple' ? 'checkbox' : 'radio'}
        aria-checked={checked}
        tabIndex={tabbable ? 0 : -1}
        disabled={off || choice.disabled}
        {...triggerProps}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented && rowId !== null) choice.select(rowId);
        }}
      />
    );
  } else if (interactive) {
    if (asChild && isValidElement<Record<string, unknown>>(children)) {
      trigger = cloneElement(children, { 'data-slot': 'list-trigger', ...triggerProps });
    } else if (href !== null && href !== undefined) {
      trigger = <a data-slot="list-trigger" href={href} {...triggerProps} />;
    } else {
      trigger = <button data-slot="list-trigger" type="button" disabled={off} {...triggerProps} />;
    }
  }
  const rowDisabled =
    off ||
    (choice?.disabled ?? false) ||
    (moving !== null && rowId !== null ? moving.isDisabled(rowId) : false);
  const rowCtx = useMemo<RowCtx>(
    () => ({
      itemValue,
      disabled: rowDisabled,
      lifted,
      actions: actionsMode === 'none' ? null : ra,
    }),
    [itemValue, rowDisabled, lifted, actionsMode, ra],
  );
  const setRow = useMergedRefs(rowEl, ref);
  const keyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    onKeyDown?.(e);
    ra.rowProps.onKeyDown(e);
  };
  const common = {
    'data-size': rowSize,
    'data-item-value': itemValue,
  };

  const y = moving !== null && rowId !== null ? moving.offset(rowId) : 0;
  const rowStyle = y !== 0 ? { ...style, ...cssVars({ '--li-y': `${y}px` }) } : style;
  const leadWrap =
    kind === 'thumb' || kind === 'avatar' || kind === 'tile' || (kind === 'check' && ownIndicator);
  const content = (
    <>
      {trigger}
      {moving && <ListRowHandle />}
      {moving?.numbered && rowId !== null && (
        <span data-slot="list-index" aria-hidden className={listIndexVariants()}>
          {moving.shown.indexOf(rowId) + 1}
        </span>
      )}
      {leadMark && <ListRowIndicator />}
      {leadWrap && (
        <div data-slot="list-lead" className={listLeadWrapVariants()}>
          {kind === 'thumb' ? (
            <div data-slot="list-thumb" className={listThumbVariants()}>
              {thumb}
              {duration !== null && duration !== undefined && (
                <span data-slot="list-duration" className={listDurationVariants()}>
                  {duration}
                </span>
              )}
            </div>
          ) : kind === 'tile' ? (
            <div data-slot="list-tile" aria-hidden className={listTileVariants({ tint })}>
              {icon}
            </div>
          ) : (
            leading
          )}
        </div>
      )}
      <div data-slot="list-text" className={listTextVariants()}>
        <span
          data-slot="list-title"
          id={titleId}
          className={listTitleVariants({ off: !!choice && rowDisabled })}
        >
          {title}
        </span>
        {description !== null && description !== undefined && (
          <span
            data-slot="list-row-description"
            id={descId}
            className={listDescriptionVariants({ off: !!choice && rowDisabled })}
          >
            {description}
          </span>
        )}
      </div>
      {value !== null && value !== undefined && (
        <span data-slot="list-value" className={listValueVariants()}>
          {value}
        </span>
      )}
      {end !== null && end !== undefined && (
        <div data-slot="list-end" className={listEndVariants()}>
          {end}
        </div>
      )}
      {actionsMode === 'hover' && (
        <div
          data-slot="list-tools"
          role={list.rowActionsLabel === undefined ? undefined : 'group'}
          aria-label={list.rowActionsLabel}
          className={listToolsVariants()}
        >
          {actions?.map((a) => (
            <IconButton key={a.id} size="xs" label={a.label} onClick={() => ra.run(a.id)}>
              {a.icon}
            </IconButton>
          ))}
        </div>
      )}
      {endTick && <ListRowIndicator />}
      {navigates && (
        <ChevronRight data-slot="list-chevron" aria-hidden className={listChevronVariants()} />
      )}
    </>
  );
  const described = description !== null && description !== undefined;
  const drag =
    moving !== null && rowId !== null
      ? {
          onPointerDown: (e: PointerEvent<HTMLLIElement>) => moving.startPointer(e, rowId),
          onPointerMove: moving.movePointer,
          onPointerUp: moving.endPointer,
          onPointerCancel: moving.cancelPointer,
        }
      : {};

  return (
    <RowContext.Provider value={rowCtx}>
      <li
        data-slot="list-row"
        {...common}
        data-lead={kind}
        data-state={choice ? (checked ? 'checked' : 'unchecked') : undefined}
        data-disabled={(choice || moving) && rowDisabled ? '' : undefined}
        data-actions={actionsMode === 'none' ? undefined : actionsMode}
        data-dragging={lifted || undefined}
        data-follow={held || undefined}
        ref={setRow}
        style={rowStyle}
        onKeyDown={keyDown}
        className={cn(
          listRowVariants({ rowSize, reorder: !!moving, actions: actionsMode, enter }),
          !swipe && listRowBoxVariants({ rowSize, described }),
          listLeadVariants({ lead: kind }),
          className,
        )}
        {...props}
        {...drag}
      >
        {swipe ? (
          <>
            <ListRowTray />
            <div
              data-slot="list-body"
              {...ra.bodyProps}
              className={cn(listRowBoxVariants({ rowSize, described }), listBodyVariants())}
            >
              {content}
            </div>
          </>
        ) : (
          content
        )}
      </li>
    </RowContext.Provider>
  );
}

// ── Parts

export interface ListRowIndicatorProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The choice this mark shows; defaults to the enclosing ListRow's itemValue. */
  itemValue?: string;
}

/**
 * The selection mark of a row, from the List selection: the 18px box (multiple), the radio circle (single, indicator radio)
 * or the end tick (single, indicator check). Decorative; the row trigger carries aria-checked.
 */
export function ListRowIndicator({
  itemValue,
  className,
  ...props
}: ListRowIndicatorProps): JSX.Element | null {
  const row = useContext(RowContext);
  const selection = useContext(SelectionContext);
  const v = itemValue ?? row?.itemValue;
  if (!selection || selection.mode === 'none' || v === null || v === undefined) return null;
  const state = selection.isSelected(v) ? 'checked' : 'unchecked';
  const off = (row?.disabled ?? false) || selection.disabled ? '' : undefined;
  if (selection.mode === 'single' && selection.indicator === 'check') {
    return (
      <Check
        data-slot="list-tick"
        data-state={state}
        data-disabled={off}
        aria-hidden
        className={cn(listTickVariants(), className)}
      />
    );
  }
  const shape = selection.mode === 'multiple' ? 'box' : 'radio';
  return (
    <span
      data-slot="list-indicator"
      data-shape={shape}
      data-state={state}
      data-disabled={off}
      aria-hidden
      className={cn(listIndicatorVariants({ shape }), className)}
      {...props}
    >
      {shape === 'box' ? (
        <Check />
      ) : (
        <span data-slot="list-dot" data-state={state} className={listDotVariants()} />
      )}
    </span>
  );
}

export interface ListRowHandleProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** The row this grip moves; defaults to the enclosing ListRow's itemValue. */
  itemValue?: string;
  /** Glyph size; defaults to the handleSize of the List. */
  size?: ListHandleSize;
}

/**
 * The grip of a reorderable row, from the List reorder: the keyboard and assistive entry point (Space picks up and drops,
 * arrows move, Escape cancels), aria-pressed while picked up, described by the hidden instruction.
 */
export function ListRowHandle({
  itemValue,
  size,
  className,
  onKeyDown,
  onClick,
  onBlur,
  ...props
}: ListRowHandleProps): JSX.Element | null {
  const list = useContext(ListContext);
  const row = useContext(RowContext);
  const reorder = useContext(ReorderContext);
  const id = itemValue ?? row?.itemValue;
  if (!reorder || id === null || id === undefined) return null;
  const picked = reorder.picked === id;
  const lifted = row?.lifted ?? (picked || reorder.drag?.id === id);
  return (
    <button
      type="button"
      data-slot="list-handle"
      data-dragging={lifted || undefined}
      disabled={row?.disabled ?? reorder.isDisabled(id)}
      aria-label={reorder.handleLabel(id)}
      aria-pressed={picked}
      aria-describedby={reorder.instructionId}
      className={cn(listHandleVariants({ size: size ?? list.handleSize }), className)}
      {...props}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented) reorder.handleKey(e, id);
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) reorder.handleClick(id);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        reorder.handleBlur(id, e.currentTarget);
      }}
    >
      <GripVertical aria-hidden />
    </button>
  );
}

export interface ListRowTrayProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The actions; defaults to the enclosing ListRow's actions. */
  actions?: ListRowAction[];
  /** The row actions state from useRowActions (its trayProps), for a custom row. */
  controller?: RowActions;
}

/** The swipe tray under a row: one 72px button per action (icon over a one-word label). Focusing one opens the row. */
export function ListRowTray({
  actions: actionsProp,
  controller,
  className,
  onFocus,
  ref,
  ...props
}: ListRowTrayProps): JSX.Element {
  const row = useContext(RowContext);
  const ra = controller ?? row?.actions ?? null;
  const actions = actionsProp ?? ra?.actions ?? [];
  const mergedRef = useMergedRefs(ra?.trayRef, ref);
  return (
    <div
      data-slot="list-tray"
      className={cn(listTrayVariants(), className)}
      {...props}
      ref={mergedRef}
      onFocus={(e) => {
        onFocus?.(e);
        ra?.onTrayFocus();
      }}
    >
      {actions.map((a) => (
        <button
          key={a.id}
          type="button"
          data-slot="list-action"
          className={listActionVariants()}
          onClick={() => ra?.run(a.id)}
        >
          {a.icon !== null && a.icon !== undefined && (
            <span data-slot="list-action-icon" aria-hidden className={listActionIconVariants()}>
              {a.icon}
            </span>
          )}
          <span data-slot="list-action-label" className={listActionLabelVariants()}>
            {a.label}
          </span>
        </button>
      ))}
    </div>
  );
}

export interface ListAddRowProps extends Omit<ComponentProps<'button'>, 'onClick'> {
  /** The add row was activated. */
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** The last row of a collection: a dashed top edge, a plus glyph and the label in text-accent (the list's one action). */
export function ListAddRow({ onAdd, className, children, ...props }: ListAddRowProps): JSX.Element {
  const list = useContext(ListContext);
  return (
    <li data-slot="list-add-row" data-flip-id="add" className="rounded-b-[inherit]">
      <button
        type="button"
        data-slot="list-add"
        className={cn(listAddVariants({ rowSize: list.rowSize }), className)}
        {...props}
        onClick={onAdd}
      >
        <Plus aria-hidden />
        {children}
      </button>
    </li>
  );
}

'use client';
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ChevronRight } from '../../icons/index.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveal, useRevealQueue, type RevealOn } from '../../hooks/use-reveal.ts';
import { cn } from '../../lib/cn.ts';
import { type Gap } from '../../lib/common-props.ts';
import { LoadingIndicator } from '../loading-indicator/loading-indicator.tsx';
import {
  treeEnd,
  treeIcon,
  treeIndent,
  treeLabel,
  treeNote,
  treeRow,
  treeToggle,
  treeVariants,
  type TreeSize,
} from './tree.variants.ts';

/** Typed letters within this many milliseconds join one typeahead search. */
const TYPEAHEAD_MS = 500;
const NO_VALUES: readonly string[] = [];

interface TreeContextValue {
  size: TreeSize;
  guides: boolean;
  selected: string | null;
  /** The row that takes Tab (roving tabindex). */
  tabStop: string | null;
  isExpanded: (value: string) => boolean;
  toggle: (value: string) => void;
  /** A branch asks to be opened (its revealOn was set). */
  reveal: (value: string, reason: RevealOn) => void;
  select: (value: string) => void;
  setTabStop: (value: string) => void;
  /** A row leaves the DOM: when it was the tab stop, the tree itself takes Tab again. */
  release: (value: string) => void;
  loadingLabel: string | undefined;
  emptyLabel: ReactNode;
}

const noop = (): void => {};

const TreeContext = createContext<TreeContextValue>({
  size: 'md',
  guides: false,
  selected: null,
  tabStop: null,
  isExpanded: () => false,
  toggle: noop,
  reveal: noop,
  select: noop,
  setTabStop: noop,
  release: noop,
  loadingLabel: undefined,
  emptyLabel: undefined,
});

/** Where an item sits among its siblings; the rows are flat in the DOM, so these become aria-level, -setsize and -posinset. */
interface TreeLevel {
  level: number;
  setSize: number;
  posInSet: number;
}

const TreeLevelContext = createContext<TreeLevel>({ level: 1, setSize: 1, posInSet: 1 });

const hasText = (node: ReactNode): boolean => node !== null && node !== undefined && node !== '';

/** The element children (TreeItem), in order; strings and empty values are dropped. */
function itemsOf(children: ReactNode) {
  return Children.toArray(children).filter(isValidElement);
}

/** Tells one item its level and its place among its siblings. */
function TreeLevelSlot({
  level,
  setSize,
  posInSet,
  children,
}: TreeLevel & { children: ReactNode }): JSX.Element {
  const value = useMemo(() => ({ level, setSize, posInSet }), [level, setSize, posInSet]);
  return <TreeLevelContext value={value}>{children}</TreeLevelContext>;
}

/** Renders the items of one level, telling each its level and its place among its siblings. */
function TreeLevelItems({ children, level }: { children: ReactNode; level: number }): JSX.Element {
  const items = itemsOf(children);
  return (
    <>
      {items.map((child, i) => (
        <TreeLevelSlot
          key={child.key ?? String(i)}
          level={level}
          setSize={items.length}
          posInSet={i + 1}
        >
          {child}
        </TreeLevelSlot>
      ))}
    </>
  );
}

/** One indent box per level above the row. */
function TreeIndent({ count, guides }: { count: number; guides: boolean }): JSX.Element {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} aria-hidden data-slot="tree-indent" className={treeIndent({ guides })} />
      ))}
    </>
  );
}

function rowsOf(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-slot="tree-item"]'));
}

function levelOf(row: HTMLElement): number {
  return Number(row.getAttribute('aria-level'));
}

export interface TreeProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** TreeItem elements: the top level of the tree. */
  children?: ReactNode;
  /** Accessible name of the tree ("Files"). */
  'aria-label'?: string;
  /** Row height and type: md 28 with body text (default), sm 24 with small text. */
  size?: TreeSize;
  /** Draws a 1px guide down each indent level; the guides on the path to the hovered or selected row step up to border. */
  guides?: boolean;
  /** The selected item's value (controlled); null selects nothing. */
  value?: string | null;
  /** The selected item at first (uncontrolled). */
  defaultValue?: string | null;
  /** An item is chosen by pointer, Enter or Space; the argument is its value. */
  onValueChange?: (value: string) => void;
  /** Values of the open branches (controlled). */
  expanded?: readonly string[];
  /** Values of the branches open at first (uncontrolled). */
  defaultExpanded?: readonly string[];
  /** A branch opens or closes; the argument is the new list of open branches. */
  onExpandedChange?: (expanded: readonly string[]) => void;
  /** Space between the rows: auto (the default) keeps them flush; a token sets none 0, xs 4, sm 8, md 12, lg 16, xl 24. */
  gap?: Gap;
  /** Text beside the busy mark in a branch whose children are loading. Default: none, the mark alone. */
  loadingLabel?: string;
  /** Text of the line in an open branch that has no children. Default: none, and no line. */
  emptyLabel?: ReactNode;
}

/**
 * A hierarchy of rows that open and close: files and folders, an outline, a layer list. One row is selected; the keyboard
 * moves one focus through the visible rows (arrows, Home, End, typed letters) and opens and closes branches.
 */
export function Tree({
  children,
  size = 'md',
  guides = false,
  value,
  defaultValue = null,
  onValueChange,
  expanded,
  defaultExpanded = NO_VALUES,
  onExpandedChange,
  gap,
  loadingLabel,
  emptyLabel,
  className,
  onKeyDown,
  onFocus,
  ref,
  ...props
}: TreeProps): JSX.Element {
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
  });
  const [open, setOpen] = useControllableState<readonly string[]>({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  // The row that takes Tab: the last focused row. Until a row has focus, or after that row leaves the DOM (its branch closed),
  // it is null and the tree itself is in the tab order, passing focus on to the selected row, else the first row.
  const [tabStop, setTabStop] = useState<string | null>(null);
  const release = useCallback(
    (item: string): void => setTabStop((current) => (current === item ? null : current)),
    [],
  );
  const typed = useRef({ text: '', at: 0 });

  const toggle = useCallback(
    (item: string): void =>
      setOpen((prev) => (prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item])),
    [setOpen],
  );
  const reveal = useRevealQueue((reveals) =>
    setOpen((prev) => {
      const closed = reveals.map((r) => r.id).filter((id) => !prev.includes(id));
      return closed.length === 0 ? prev : [...prev, ...closed];
    }),
  );

  const ctx = useMemo<TreeContextValue>(
    () => ({
      size,
      guides,
      selected,
      tabStop,
      isExpanded: (item) => open.includes(item),
      toggle,
      reveal,
      select: setSelected,
      setTabStop,
      release,
      loadingLabel,
      emptyLabel,
    }),
    [
      size,
      guides,
      selected,
      tabStop,
      open,
      toggle,
      reveal,
      setSelected,
      release,
      loadingLabel,
      emptyLabel,
    ],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const rows = rowsOf(e.currentTarget);
    const at = rows.findIndex((row) => row === document.activeElement);
    const row = rows[at];
    if (!row) return;
    const item = row.dataset.value ?? '';
    const disabled = row.getAttribute('aria-disabled') === 'true';
    const state = row.getAttribute('aria-expanded');
    const go = (target: HTMLElement | undefined): void => {
      e.preventDefault();
      target?.focus();
    };
    switch (e.key) {
      case 'ArrowDown':
        go(rows[at + 1]);
        return;
      case 'ArrowUp':
        go(rows[at - 1]);
        return;
      case 'Home':
        go(rows[0]);
        return;
      case 'End':
        go(rows[rows.length - 1]);
        return;
      case 'ArrowRight': {
        e.preventDefault();
        if (state === 'false' && !disabled) toggle(item);
        else if (state === 'true') {
          const next = rows[at + 1];
          if (next && levelOf(next) > levelOf(row)) next.focus();
        }
        return;
      }
      case 'ArrowLeft': {
        e.preventDefault();
        if (state === 'true' && !disabled) {
          toggle(item);
          return;
        }
        const level = levelOf(row);
        const parent = rows.slice(0, at).findLast((r) => levelOf(r) < level);
        parent?.focus();
        return;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (disabled) return;
        setSelected(item);
        if (state !== null) toggle(item);
        return;
      }
      default:
        break;
    }
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
    const fresh = e.timeStamp - typed.current.at > TYPEAHEAD_MS;
    typed.current = { text: fresh ? e.key : typed.current.text + e.key, at: e.timeStamp };
    const query = typed.current.text.toLowerCase();
    // A new search starts after the focused row; a longer one keeps the focused row while it still matches.
    const from = query.length === 1 ? at + 1 : at;
    const order = [...rows.slice(from), ...rows.slice(0, from)];
    const hit = order.find((r) => (r.dataset.textValue ?? '').toLowerCase().startsWith(query));
    if (hit) go(hit);
  };

  return (
    <TreeContext value={ctx}>
      <div
        ref={ref}
        role="tree"
        data-slot="tree"
        data-size={size}
        className={cn(treeVariants({ gap }), className)}
        tabIndex={tabStop === null ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          onFocus?.(e);
          if (e.target !== e.currentTarget) return;
          const rows = rowsOf(e.currentTarget);
          (rows.find((row) => row.dataset.value === selected) ?? rows[0])?.focus();
        }}
        {...props}
      >
        <TreeLevelItems level={1}>{children}</TreeLevelItems>
      </div>
    </TreeContext>
  );
}

export interface TreeItemProps extends Omit<ComponentProps<'div'>, 'children' | 'onSelect'> {
  /** Identifies the item in value, expanded and the callbacks; unique in the tree. */
  value: string;
  /** The row text. */
  label: ReactNode;
  /** The text typeahead matches; set it when label is not a plain string. */
  textValue?: string;
  /** Leading glyph (a file or folder icon), in a 16 box on the first line. */
  icon?: ReactNode;
  /** Leading glyph while the branch is open (an open folder); unset keeps icon. */
  openIcon?: ReactNode;
  /** End of the row: counts, marks, a status letter. Several nodes sit 8 apart. */
  end?: ReactNode;
  /** Nested TreeItem elements; any child makes the item a branch. */
  children?: ReactNode;
  /** A branch with no children yet: it shows the disclosure, and the empty line when open. */
  branch?: boolean;
  /** The children are loading: the item is a branch and, when open, shows the busy line. */
  loading?: boolean;
  /** Opens the branch when it is set: `navigate` on every branch above an item a link or a search leads to, `attention` when an item inside needs the person. It never closes it. */
  revealOn?: RevealOn | undefined;
  /** Quiet row text (text-tertiary), for an item that is gone or ignored. Still selectable. */
  muted?: boolean;
  /** Cannot be selected or opened; it still takes focus so it can be read. */
  disabled?: boolean;
}

/** One row of a Tree. With children (or branch, or loading) it is a branch that opens and closes. */
export function TreeItem({
  value,
  label,
  textValue,
  icon,
  openIcon,
  end,
  children,
  branch = false,
  loading = false,
  revealOn,
  muted = false,
  disabled = false,
  className,
  onClick,
  onFocus,
  ...props
}: TreeItemProps): JSX.Element {
  const tree = useContext(TreeContext);
  const { level, setSize, posInSet } = useContext(TreeLevelContext);
  const hasChildren = itemsOf(children).length > 0;
  const isBranch = branch || loading || hasChildren;
  const open = isBranch && tree.isExpanded(value);
  useReveal(isBranch && !disabled ? revealOn : undefined, (reason) => tree.reveal(value, reason));
  const text = textValue ?? (typeof label === 'string' ? label : undefined);
  const busy = open && loading;
  const glyph = open && openIcon ? openIcon : icon;
  const { release } = tree;
  useLayoutEffect(() => () => release(value), [release, value]);

  let body: ReactNode = null;
  if (busy) body = <TreeNote level={level + 1} busy />;
  else if (open && hasChildren)
    body = <TreeLevelItems level={level + 1}>{children}</TreeLevelItems>;
  else if (open && hasText(tree.emptyLabel)) body = <TreeNote level={level + 1} busy={false} />;

  return (
    <>
      <div
        role="treeitem"
        data-slot="tree-item"
        data-value={value}
        data-text-value={text}
        data-muted={muted || undefined}
        aria-level={level}
        aria-setsize={setSize}
        aria-posinset={posInSet}
        aria-expanded={isBranch ? open : undefined}
        aria-selected={tree.selected === value}
        aria-disabled={disabled || undefined}
        aria-busy={busy || undefined}
        tabIndex={tree.tabStop === value ? 0 : -1}
        className={cn(treeRow({ size: tree.size }), className)}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented || disabled) return;
          tree.select(value);
          if (isBranch) tree.toggle(value);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          tree.setTabStop(value);
        }}
        {...props}
      >
        <TreeIndent count={level - 1} guides={tree.guides} />
        <span aria-hidden data-slot="tree-toggle" className={treeToggle({ size: tree.size })}>
          {isBranch ? <ChevronRight /> : null}
        </span>
        {glyph ? (
          <span aria-hidden data-slot="tree-icon" className={treeIcon({ size: tree.size })}>
            {glyph}
          </span>
        ) : null}
        <span data-slot="tree-label" className={treeLabel()}>
          {label}
        </span>
        {end ? (
          <span data-slot="tree-end" className={treeEnd({ size: tree.size })}>
            {end}
          </span>
        ) : null}
      </div>
      {body}
    </>
  );
}

/** The busy or empty line of an open branch. Decorative: the branch row carries aria-busy while it loads. */
function TreeNote({ level, busy }: { level: number; busy: boolean }): JSX.Element {
  const tree = useContext(TreeContext);
  return (
    <div aria-hidden data-slot="tree-note" className={treeNote({ size: tree.size })}>
      <TreeIndent count={level - 1} guides={tree.guides} />
      <span className={treeToggle({ size: tree.size })} />
      <span className={treeIcon({ size: tree.size })}>
        {busy ? <LoadingIndicator layout="ring" size="xs" decorative /> : null}
      </span>
      <span className={treeLabel()}>{busy ? tree.loadingLabel : tree.emptyLabel}</span>
    </div>
  );
}

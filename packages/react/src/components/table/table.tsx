'use client';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
} from '../../icons/index.ts';
import type {
  ComponentProps,
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { Checkbox } from '../checkbox/checkbox.tsx';
import type { BlockRadius } from '../../lib/common-props.ts';
import {
  tableCellVariants,
  tableHeadingVariants,
  tableRowVariants,
  tableVariants,
  type TableSize,
  type TableVariant,
} from './table.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { alignedRowsClass, useAlignedRows, useContainerVariant } from '../../lib/surface-scope.ts';

export interface TableColumn {
  key: string;
  header: ReactNode;
  /** "end" is for numeric columns (tabular numerals). */
  align?: 'start' | 'end';
  sortable?: boolean;
  /** Fixed column width in px, passed as a custom property. */
  width?: number;
}
export type TableRow = { id: string } & Record<string, unknown>;
export interface TableSort {
  key: string;
  direction: 'ascending' | 'descending';
}

export interface TableProps extends Omit<ComponentProps<'div'>, 'children'> {
  columns: TableColumn[];
  rows: TableRow[];
  /** Custom cell content. Defaults to String(row[column.key]). */
  renderCell?: (row: TableRow, column: TableColumn) => ReactNode;
  /** Name of a row, given to selectRowLabel for its checkbox ("Mina"). Defaults to the first column value. */
  rowLabel?: (row: TableRow) => string;
  /** Accessible name of a row checkbox, from the name of the row. Default "Select <name>". */
  selectRowLabel?: (name: string) => string;
  /** Accessible name of the checkbox in the header. Default "Select all". */
  selectAllLabel?: string;
  /** Adds a trailing 40px column whose header is visually hidden (rowActionsLabel). */
  rowActions?: (row: TableRow) => ReactNode;
  /** Visually hidden header of the rowActions column. Default "Actions". */
  rowActionsLabel?: string;
  /** Content of the toolbar row. */
  toolbar?: ReactNode;
  /** Adds the checkbox column and aria-selected on rows. */
  selectable?: boolean;
  /** single: one row is chosen by click, Enter or Space (no checkbox column); the chosen row is one raised surface, like the current item of a nav. Uses selectedKeys (at most one key). Default none. */
  selectionMode?: 'none' | 'single';
  /** A row is activated by click, Enter or Space (a click on a control inside the row does not count). With selectionMode single the row is chosen first. Rows become focusable (arrow keys move between them). */
  onRowActivate?: (row: TableRow) => void;
  /** false drops the hairlines between rows and under the header, for a table that sits on the page. Default true. */
  dividers?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
  /** Controlled sort; the table never reorders rows itself. */
  sort?: { key: string; direction: 'ascending' | 'descending' } | null;
  onSortChange?: (sort: { key: string; direction: 'ascending' | 'descending' }) => void;
  /** Footer summary. Default when selectable: the selected and the total count, "3 / 12". */
  summary?: ReactNode;
  /** Hidden text of the default summary, for screen readers. Default "<n> of <total> selected". */
  selectedLabel?: (selected: number, total: number) => string;
  /** Current page (1-based); enables the pager together with pageCount. */
  page?: number;
  pageCount?: number;
  onPageChange?: (page: number) => void;
  /** Accessible name of the pager nav. Distinguish it when several tables share a page. */
  pagerLabel?: string;
  /** Accessible name of the pager's previous button. Default "Previous page". */
  previousLabel?: string;
  /** Accessible name of the pager's next button. Default "Next page". */
  nextLabel?: string;
  /** Caps the scroll area height in px; the body then scrolls under the sticky header (a ghost header takes the opaque bg fill for that). Unset, the table grows with its rows. */
  maxHeight?: number;
  /** outline: matte bg-surface container and matching bg-surface header with quiet border-subtle hairlines (default); ghost: bare hairline table on the page. */
  variant?: TableVariant;
  /** Container corner by radius token. Default md, the corner of a card. */
  radius?: BlockRadius;
  /** page (default): the grid keeps its 560px minimum width and scrolls sideways in a narrower container. content: no minimum width, so a small table with short columns fits a narrow container (a Popover, a side panel) without scrolling. */
  fit?: 'page' | 'content';
  /** Row height and type: sm 36, md 44 (default), lg 48, xl 56. */
  size?: TableSize;
}

const pageButton =
  'inline-flex h-control-md min-w-control-md items-center justify-center gap-icon-text-sm rounded-sm px-8 text-small tabular-nums text-text-secondary outline-none transition-control press hover:bg-fill-hover hover:text-text focus-visible:focus-ring disabled:pointer-events-none disabled:text-text-disabled [&_svg]:size-icon-only-small';
/** The current page is a calm matte raised thumb with a subtle edge; the focus band covers the edge. */
const pageCurrent =
  'contrast-selected bg-surface-raised font-medium text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]';
const noSelectedKeys: string[] = [];
const defaultSelectRowLabel = (name: string) => `Select ${name}`;
const defaultSelectedLabel = (selected: number, total: number) =>
  `${selected} of ${total} selected`;
const colWidth = (w?: number): CSSProperties | undefined =>
  w === null || w === undefined ? undefined : cssVars({ '--col-w': `${w}px` });

/**
 * Text of a cell value. Primitives read as String() gives them, null and undefined as nothing. A Date keeps its own
 * toString; other objects and arrays are written as JSON, since their default text is "[object Object]". JSON throws on
 * a circular value or a nested BigInt, so those fall back to the default object text.
 */
function cellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint' ||
    typeof value === 'symbol'
  )
    return String(value);
  if (value instanceof Date) return value.toString();
  try {
    return JSON.stringify(value) ?? '';
  } catch {
    return Object.prototype.toString.call(value);
  }
}

/** Data table: toolbar, row selection, sortable columns, row actions and a footer with summary and pager. */
export function Table({
  columns,
  rows,
  renderCell,
  rowLabel,
  selectRowLabel = defaultSelectRowLabel,
  selectAllLabel = 'Select all',
  rowActions,
  rowActionsLabel = 'Actions',
  toolbar,
  selectable = false,
  selectionMode = 'none',
  onRowActivate,
  dividers = true,
  fit = 'page',
  selectedKeys,
  defaultSelectedKeys = noSelectedKeys,
  onSelectedKeysChange,
  sort,
  onSortChange,
  summary,
  selectedLabel = defaultSelectedLabel,
  page,
  pageCount,
  onPageChange,
  pagerLabel = 'Pagination',
  previousLabel = 'Previous page',
  nextLabel = 'Next page',
  maxHeight,
  variant,
  radius,
  size,
  className,
  ...props
}: TableProps): JSX.Element {
  const [selected, setSelected] = useControllableState<string[]>({
    value: selectedKeys,
    defaultValue: defaultSelectedKeys,
    onChange: onSelectedKeysChange,
  });
  const allOn = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const someOn = rows.some((r) => selected.includes(r.id));
  const nameOf = (row: TableRow) =>
    rowLabel?.(row) ?? cellText(row[columns[0]?.key ?? 'id'] ?? row.id);
  const toggleRow = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((k) => k !== id) : [...selected, id]);
  const single = selectionMode === 'single';
  const pickable = single || onRowActivate !== undefined;
  // Roving tab stop of pickable rows: the chosen row, else the first.
  const stopId = rows.find((r) => selected.includes(r.id))?.id ?? rows[0]?.id;
  const activate = (row: TableRow) => {
    if (single) setSelected([row.id]);
    onRowActivate?.(row);
  };
  const rowClick = (row: TableRow) => (e: MouseEvent<HTMLTableRowElement>) => {
    if (e.target instanceof Element && e.target.closest('button, a, input, [role="checkbox"]'))
      return;
    activate(row);
  };
  const rowKey = (row: TableRow) => (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(row);
      return;
    }
    const to =
      e.key === 'ArrowDown'
        ? e.currentTarget.nextElementSibling
        : e.key === 'ArrowUp'
          ? e.currentTarget.previousElementSibling
          : e.key === 'Home'
            ? e.currentTarget.parentElement?.firstElementChild
            : e.key === 'End'
              ? e.currentTarget.parentElement?.lastElementChild
              : null;
    if (to instanceof HTMLElement) {
      e.preventDefault();
      to.focus();
    }
  };
  const pager =
    page !== null && page !== undefined && pageCount !== null && pageCount !== undefined;
  const selectedCount = rows.filter((r) => selected.includes(r.id)).length;
  const footerSummary =
    summary ??
    (selectable ? (
      <>
        <span aria-hidden className="tabular-nums">
          {selectedCount} / {rows.length}
        </span>
        <span className="sr-only">{selectedLabel(selectedCount, rows.length)}</span>
      </>
    ) : null);
  const hasFooter = (footerSummary !== null && footerSummary !== undefined) || pager;
  const sizeOf = size ?? 'md';
  const look = useContainerVariant('Table', variant, emphasisDefault.Table);
  // Only a capped scroll area scrolls rows under the header.
  const capped = maxHeight !== null && maxHeight !== undefined;
  const aligned = useAlignedRows(look);
  // cn: the padding of the outer cells and the clear border of an aligned row replace the plain ones.
  const heading = cn(tableHeadingVariants({ variant: look, size: sizeOf, dividers, aligned }));
  const cell = cn(tableCellVariants({ size: sizeOf, aligned }));

  return (
    <div
      data-slot="table"
      data-size={sizeOf}
      className={cn(
        tableVariants({ variant: look, radius }),
        aligned && alignedRowsClass,
        className,
      )}
      {...props}
    >
      {toolbar !== null && toolbar !== undefined && (
        <div
          data-slot="table-toolbar"
          className={cn(
            'flex flex-wrap items-center gap-buttons border-b border-border-subtle px-16 py-12',
            aligned && 'px-8',
          )}
        >
          {toolbar}
        </div>
      )}
      <div
        data-slot="table-scroll"
        data-sticky-header={capped || undefined}
        style={
          maxHeight === null || maxHeight === undefined
            ? undefined
            : cssVars({ '--table-max-h': `${maxHeight}px` })
        }
        className={cn('overflow-x-auto', capped && 'max-h-(--table-max-h) overflow-y-auto')}
      >
        <table
          data-slot="table-grid"
          data-fit={fit}
          className={cn(
            'w-full border-collapse text-body',
            fit === 'page' ? 'min-w-table-min-w' : 'min-w-0',
          )}
        >
          <thead data-slot="table-head">
            <tr>
              {selectable && (
                <th
                  data-slot="table-heading"
                  scope="col"
                  className={cn(heading, 'w-table-select-w text-start')}
                >
                  <Checkbox
                    size="sm"
                    data-slot="table-head-check"
                    aria-label={selectAllLabel}
                    checked={allOn ? true : someOn ? 'indeterminate' : false}
                    onCheckedChange={(next) =>
                      setSelected(next === true ? rows.map((r) => r.id) : [])
                    }
                  />
                </th>
              )}
              {columns.map((col) => {
                const active = sort?.key === col.key ? sort.direction : undefined;
                const Glyph =
                  active === 'ascending'
                    ? ArrowUp
                    : active === 'descending'
                      ? ArrowDown
                      : ChevronsUpDown;
                return (
                  <th
                    key={col.key}
                    data-slot="table-heading"
                    scope="col"
                    aria-sort={active}
                    style={colWidth(col.width)}
                    className={cn(
                      heading,
                      col.align === 'end' ? 'text-end' : 'text-start',
                      col.width !== null && col.width !== undefined && 'w-[var(--col-w)]',
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        data-slot="table-sort"
                        className="inline-flex items-center gap-icon-text-sm rounded-xs text-inherit outline-none transition-control press hover:text-text focus-visible:focus-ring focus-visible:shadow-none focus-visible:outline-offset-0 [&_svg]:size-icon-caption [&_svg]:shrink-0"
                        onClick={() =>
                          onSortChange?.({
                            key: col.key,
                            direction: active === 'ascending' ? 'descending' : 'ascending',
                          })
                        }
                      >
                        {col.header}
                        <Glyph aria-hidden />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
              {rowActions && (
                <th data-slot="table-heading" scope="col" className={cn(heading, 'w-40')}>
                  <span className="sr-only">{rowActionsLabel}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody data-slot="table-body">
            {rows.map((row) => {
              const on = selected.includes(row.id);
              return (
                <tr
                  key={row.id}
                  data-slot="table-row"
                  aria-selected={selectable || single ? on : undefined}
                  tabIndex={pickable ? (row.id === stopId ? 0 : -1) : undefined}
                  onClick={pickable ? rowClick(row) : undefined}
                  onKeyDown={pickable ? rowKey(row) : undefined}
                  className={cn(
                    tableRowVariants({
                      size: sizeOf,
                      selection: single ? 'single' : 'multiple',
                      dividers,
                      pickable,
                      aligned,
                    }),
                  )}
                >
                  {selectable && (
                    <td data-slot="table-cell" className={cell}>
                      <Checkbox
                        size="sm"
                        data-slot="table-row-check"
                        aria-label={selectRowLabel(nameOf(row))}
                        checked={on}
                        onCheckedChange={() => toggleRow(row.id)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      data-slot="table-cell"
                      className={cn(
                        cell,
                        col.align === 'end' ? 'text-end tabular-nums' : 'text-start',
                      )}
                    >
                      {renderCell ? renderCell(row, col) : cellText(row[col.key])}
                    </td>
                  ))}
                  {rowActions && (
                    <td data-slot="table-cell" className={cell}>
                      {rowActions(row)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {hasFooter && (
        <div
          data-slot="table-footer"
          className={cn(
            'flex flex-wrap items-center justify-between gap-8 border-t border-border-subtle px-16 py-12 text-small font-normal text-text-tertiary',
            aligned && 'px-8',
          )}
        >
          {footerSummary !== null && footerSummary !== undefined ? (
            <span data-slot="table-summary">{footerSummary}</span>
          ) : (
            <span />
          )}
          {pager && (
            <nav
              data-slot="table-pager"
              aria-label={pagerLabel}
              className="flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                data-slot="table-page-prev"
                aria-label={previousLabel}
                disabled={page <= 1}
                className={pageButton}
                onClick={() => {
                  if (page > 1) onPageChange?.(page - 1);
                }}
              >
                <ChevronLeft className="rtl:-scale-x-100" aria-hidden />
              </button>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  data-slot="table-page"
                  aria-current={n === page ? 'page' : undefined}
                  className={cn(pageButton, n === page && pageCurrent)}
                  onClick={() => onPageChange?.(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                data-slot="table-page-next"
                aria-label={nextLabel}
                disabled={page >= pageCount}
                className={pageButton}
                onClick={() => {
                  if (page < pageCount) onPageChange?.(page + 1);
                }}
              >
                <ChevronRight className="rtl:-scale-x-100" aria-hidden />
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

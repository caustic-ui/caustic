import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'table',
  intent: 'A data table with sortable columns, row selection, row actions, a toolbar and a pager.',
  keywords: [
    'data grid',
    'datatable',
    'grid',
    'spreadsheet',
    'rows and columns',
    'records',
    'queue',
  ],
  pairs: ['input', 'button', 'badge', 'avatar', 'section-header', 'empty-state'],
  consider: [
    { id: 'list', when: 'the items read better as rows without columns' },
    { id: 'list-description', when: 'the facts all describe one object' },
  ],
  guidance: ['Numeric columns align to the end with tabular numerals.'],
  category: 'data',
  jobs: ['compare-records', 'list-records'],
  props: {
    columns:
      '{ key: string; header: ReactNode; align?: "start" | "end"; sortable?: boolean; width?: number }. align "end" is for numeric columns (tabular numerals).',
    rows: 'Records keyed by column key; each has an `id: string` used as the row key.',
    renderCell:
      'Custom cell content (member cell with avatar, status badge). Defaults to String(row[column.key]).',
    rowLabel:
      'Name of a row, given to selectRowLabel for its checkbox ("Mina"). Defaults to the first column value.',
    selectRowLabel:
      'Accessible name of a row checkbox, from the name of the row: (name) => string. Defaults to "Select <name>".',
    selectAllLabel: 'Accessible name of the checkbox in the header. Defaults to "Select all".',
    rowActions:
      'Adds a trailing 40px column whose header is visually hidden; render an IconButton xs with aria-label "Row actions".',
    rowActionsLabel: 'Visually hidden header of the rowActions column. Defaults to "Actions".',
    toolbar:
      'Content of the toolbar row (search field, filter and primary buttons; use a flexible spacer to push actions to the end).',
    selectionMode:
      'single: one row is chosen by click, Enter or Space; no checkbox column. The chosen row (aria-selected) takes the same fill.selected overlay as a multi-select row, with its first and last cells rounded. Uses selectedKeys / defaultSelectedKeys / onSelectedKeysChange with at most one key.',
    onRowActivate:
      'A row is activated by click, Enter or Space (a click on a button, link or input inside the row is ignored). With selectionMode single the row is chosen first. Rows are focusable with a roving tab stop (the chosen row, else the first) and arrow keys, Home and End move between them.',
    dividers:
      'false drops the hairlines between rows and under the header; the row hover fill moves to the cells and rounds (md) at the row ends, so the table sits on the page without lines. Default true keeps the hairlines.',
    selectable: 'Adds the checkbox column and aria-selected on rows.',
    selectedKeys: 'Controlled selection.',
    defaultSelectedKeys: 'Uncontrolled initial selection.',
    sort: 'Controlled sort; the table never reorders rows itself.',
    summary: 'Footer summary. Default when selectable: the selected and the total count, "3 / 12".',
    selectedLabel:
      'Hidden text of the default summary, for screen readers: (selected, total) => string. Defaults to "<n> of <total> selected".',
    page: 'Current page (1-based); enables the pager together with pageCount.',
    pageCount: 'Total pages.',
    previousLabel:
      'Accessible name of the previous button of the pager. Defaults to "Previous page".',
    nextLabel: 'Accessible name of the next button of the pager. Defaults to "Next page".',
    fit: 'page (default): the grid keeps its 560px minimum width and scrolls sideways in a narrower container. content: no minimum width, for a small table with short columns inside a Popover or a side panel.',
    maxHeight:
      'Caps the scroll area height in px; the body scrolls under the sticky header. Unset, the table grows with its rows and nothing scrolls under the header. With variant ghost the header is filled (bg) only when maxHeight is set.',
    variant: 'Container look (see variants).',
    radius: 'Container corner by radius token.',
    size: 'Row height and type: sm 36 (small text), md 44 (body text, default), lg 48 (body), xl 56 (body, 12px block padding). Header cells: sm 32, md 36, lg 36, xl 40. Regular weight in every size.',
  },
  events: {
    onSelectedKeysChange:
      'a row checkbox or select-all is toggled; select-all from mixed selects every row',
    onRowActivate: 'a row is clicked or activated from the keyboard',
    onSortChange:
      'a sort button is activated; an unsorted or descending column becomes ascending, an ascending one descending',
    onPageChange: 'a page button, previous or next is activated',
  },
  variants: {
    variant:
      'Container face and matching header. surface (default) = matte bg-surface container with quiet border-subtle row dividers and no outer edge. outline = the same with a 1px border-subtle edge. ghost = bare table with no fill or outer edge and a transparent header, the default inside another surface such as a Popover or Card; with maxHeight its sticky header takes the page fill (bg). A table is a layout component and has no tone.',
    radius: 'Container corner by radius token. md is the card corner.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through sort buttons, checkboxes, row actions and page buttons in DOM order',
      Space: 'toggles a focused checkbox',
      Enter: 'activates a focused sort or page button',
    },
    pointer: [
      'clicking a sort button cycles ascending and descending',
      'hovering a body row fills it with fill-hover',
    ],
    a11yNotes: [
      'Native table: th scope="col" in thead; the header of the actions column is visually hidden text (rowActionsLabel).',
      'A sorted heading sets aria-sort="ascending" or "descending"; the sort control is a real button and its glyph is aria-hidden.',
      'Row checkboxes are named "Select <name>" (rowLabel, selectRowLabel); the header one "Select all" (selectAllLabel), with the mixed state.',
      'With selectionMode single or onRowActivate the rows are focusable (roving tabindex, arrow keys); the chosen row is also marked by aria-selected, not by its fill alone.',
      'Selected rows set aria-selected; selection is also shown by the checkbox, not by tint alone.',
      'The pager is a nav labelled "Pagination"; the current page has aria-current="page".',
      'Status badges in cells carry text, never color alone.',
    ],
  },
});

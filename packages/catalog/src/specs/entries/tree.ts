import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'tree',
  intent:
    'A hierarchy of rows that open and close, such as files and folders, with one selected row and full keyboard movement.',
  keywords: [
    'file tree',
    'folder tree',
    'tree view',
    'explorer',
    'outline',
    'hierarchy',
    'changed files',
  ],
  pairs: ['resizable-split', 'code-diff', 'scroll-area', 'side-panel'],
  consider: [
    { id: 'nav-list', when: 'the rows are places to go in a sidebar, at most three levels deep' },
    { id: 'list', when: 'the rows are flat and carry their own actions' },
    { id: 'activity-tree', when: 'the rows are steps and calls of an agent run' },
  ],
  guidance: [
    'Give every item a value that is unique in the whole tree, such as its path; value, expanded and the callbacks speak in these values.',
    'Keep the end slot short and tabular (counts, a status letter); put actions in the view the selection opens, not in the row.',
    'Render the children of a branch only when it is open, or pass loading while they are fetched; for thousands of rows, show the open part only.',
  ],
  category: 'list',
  jobs: ['go-to-place', 'list-records'],
  labelRequired: true,
  parts: {
    TreeItem:
      'One row. Nest TreeItem elements as its children to make it a branch; branch or loading make one without children.',
  },
  props: {
    'aria-label': 'Accessible name of the tree ("Changed files").',
    size: 'Row height and type: md 28 with body text (default), sm 24 with small text. The end slot is one step smaller (small, caption).',
    guides:
      'Draws a 1px border-subtle guide down the centre of each indent level; the guides of the hovered and the selected row step up to border.',
    value: 'Selected item value (controlled). null selects nothing.',
    defaultValue: 'Selected item value at first (uncontrolled).',
    expanded: 'Values of the open branches (controlled).',
    defaultExpanded: 'Values of the branches open at first (uncontrolled).',
    gap: 'Space between rows: auto (flush, the default) or a gap token.',
    loadingLabel:
      'Text of the busy line in a loading branch. Unset is Loading; pass it to translate.',
    emptyLabel:
      'Text of the line in an open branch that has no children. Unset is Empty; pass it to translate.',
    label: 'TreeItem prop. The row text; truncated at the end on one line.',
    textValue: 'TreeItem prop. The text typeahead matches, when label is not a plain string.',
    icon: 'TreeItem prop. Leading glyph in a 16 box centred on the first line (icon-md on md, icon-sm on sm), text-tertiary.',
    openIcon:
      'TreeItem prop. Leading glyph while the branch is open (an open folder); unset keeps icon.',
    end: 'TreeItem prop. End of the row: counts, marks, a status letter; several nodes sit 8 apart, tabular, text-tertiary (text-secondary on the selected row). It never shrinks; the label gives way.',
    branch:
      'TreeItem prop. A branch with no children yet: shows the disclosure and, when open, the empty line.',
    loading:
      'TreeItem prop. The children are being fetched: the row is a branch and, when open, shows the busy line and aria-busy.',
    muted:
      'TreeItem prop. Quiet row text (text-tertiary) for an item that is gone or ignored; it stays selectable.',
    disabled:
      'TreeItem prop. Cannot be selected or opened; it keeps focus so it can still be read.',
  },
  events: {
    onValueChange:
      'an item is chosen by pointer, Enter or Space; the argument is its value (also fires for branches)',
    onExpandedChange:
      'a branch opens or closes by pointer, Enter, Space or the arrow keys; the argument is the new list of open branches',
  },
  variants: {
    size: 'Row scale. md: 28 rows, body text, 16 icons. sm: 24 rows, small text, 14 icons in the same 16 box.',
    gap: 'Space between rows. auto keeps them flush (0); a token sets none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
  },
  docs: {
    keyboard: {
      Tab: 'enters the tree on one row (the last focused, else the selected, else the first) and leaves it on the next Tab',
      'Arrow Down / Arrow Up': 'moves to the next or previous visible row; it stops at the ends',
      'Arrow Right':
        'opens a closed branch; on an open branch moves to its first child; does nothing on a leaf',
      'Arrow Left': 'closes an open branch; otherwise moves to the parent row',
      'Home / End': 'moves to the first or last visible row',
      'Enter / Space': 'selects the row; on a branch also opens or closes it',
      'Type letters': 'moves to the next row whose text starts with the typed letters',
    },
    pointer: [
      'hovering a row fills it with fill-hover; the selected row keeps fill-selected',
      'pressing a row selects it; pressing a branch also opens or closes it and turns the chevron',
    ],
    a11yNotes: [
      'role tree with role treeitem rows. The rows are siblings in the DOM, so each carries aria-level, aria-setsize and aria-posinset; branches carry aria-expanded and the selected row aria-selected.',
      'One row is in the tab order at a time (roving tabindex); focus is a visible ring apart from the selected fill, so the two never read as one.',
      'The chevron, the icon, the indent guides and the busy and empty lines are decorative; a loading branch says it with aria-busy.',
      'Put the meaning of end marks into words when it matters: a status letter alone ("M") is a visual code; give the row an aria-label or visually hidden text such as "modified".',
      'The chevron turn uses duration-quick and stops under reduced motion.',
    ],
  },
});

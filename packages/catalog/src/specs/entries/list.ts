import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'list',
  intent:
    'Rows in a rounded container for settings, people, media or collections, with selection, reorder and row actions.',
  keywords: [
    'grouped list',
    'inset list',
    'table view',
    'rows',
    'settings list',
    'reorderable',
    'queue',
  ],
  pairs: ['section-header', 'switch', 'avatar', 'badge', 'icon-button', 'button'],
  consider: [
    { id: 'nav-list', when: 'the rows move between pages in a sidebar' },
    { id: 'table', when: 'the items have several columns to compare or sort' },
    { id: 'select', when: 'a long choice set should stay closed until opened' },
    { id: 'menu', when: 'the list floats over the page as actions' },
  ],
  guidance: [
    'Use grouped (default) for a borderless matte surface container; use ghost for bare rows.',
    'It is an inline surface; floating lists belong to Menu and Select.',
  ],
  category: 'list',
  jobs: ['list-records'],
  parts: {
    ListGroupHeading: 'Caption above a list, outside its surface.',
    ListGroupFooter: 'Note below a list, outside its surface.',
  },
  props: {
    variant: 'List surface; see the variant axis.',
    radius: 'Corner radius of the surface by radius token. Default md.',
    rowSize:
      'List and ListRow prop. Row minimum height 40, 48, 52, 64; an md row with a description is 60. xs for dense pickers, sm for settings rows with an icon tile, md for people, files and choices, lg for media rows. Opaque: row type and padding (xs text-caption, sm text-small, md text-body, lg text-prose). Set on List; a row may override it.',
    heading: 'List prop. Caption inside the surface above the rows; also the accessible name.',
    headingEnd: 'List prop. Count, meta or one IconButton xs at the end of the heading.',
    dividers:
      'List prop. false drops the separators between rows (and the opaque border-top) and gives each row lg corners, so a surface-less list (variant ghost: no fill, no edge, transparent) reads as rows that fill on hover. Pair it with ListRow description for the two-line row (title above one tertiary secondary line). Default true keeps the separators.',
    headingBand:
      'List prop. Puts the heading on a bg-sunken band so it reads apart from the first row. Default off.',
    'aria-label': 'List prop. Accessible name when there is no heading.',
    disabled:
      'List prop: disables every choice, handle and trigger. ListRow prop: this row cannot be chosen or moved (other rows skip over it).',
    selectionMode:
      'List prop. single = one choice (radio group); multiple = any number (checkbox group). Rows need itemValue. The same as useListSelection.',
    indicator:
      'List prop, single mode only: check = the tick at the end of the checked row; radio = an 18px radio circle at the start of every row. Multiple mode always shows the box.',
    value:
      'List prop: controlled selection, a string (or null) in single mode, string[] in multiple mode. ListRow prop: the setting value at the end of the row (ReactNode).',
    defaultValue:
      'List prop. Uncontrolled initial selection. Default null in single mode, [] in multiple mode.',
    reorderable:
      'List prop. Rows can be reordered by pointer drag or from the keyboard handle. Rows need itemValue. Type rule: a reorderable list takes rowActions none or hover only (swipe would fight the drag).',
    order: 'List prop. Controlled order: the row itemValues from first to last.',
    defaultOrder: 'List prop. Uncontrolled initial order. Defaults to the order of the children.',
    numbered: 'List prop. Show the position badge on reorderable rows.',
    handleSize:
      'List prop. Glyph size of the drag handles: md 16 (default) or lg 20, for a list where moving rows is the main task. ListRowHandle takes the same steps as size in a custom row. The handle is text-tertiary at rest, so it reads without hovering first.',
    handleLabel:
      'List prop, required when reorderable. Builds the aria-label of each drag handle from the row title (the itemValue when the title is not a string), e.g. t => `Reorder ${t}`. No built-in default.',
    instructions:
      'List prop, required when reorderable. The hidden instruction the handles are described by. No built-in default.',
    announce:
      'List prop, required when reorderable. Builds the text of the polite live region from { type: "picked" | "moved" | "dropped" | "cancelled"; title; position; size } (position is 1-based; for "cancelled" the original position). No built-in default.',
    rowActionsLabel:
      'List prop. Names the group of hover action buttons in each row. Unset, the buttons are no group; each keeps the name of its action.',
    rowActions:
      'List prop. hover = the row actions are IconButton xs that appear on row hover or focus (desktop); swipe = the row slides left to reveal a tray of labelled actions (touch).',
    selection:
      'List prop. A selection from useListSelection (spread its rootProps) instead of the selection props.',
    reorder:
      'List prop. A reorder from useListReorder (spread its rootProps) instead of the reorder props.',
    title: 'ListRow prop. Row title.',
    description: 'ListRow prop. One line under the title (opaque: the muted detail after it).',
    icon: 'ListRow prop. Glyph for the icon tile (opaque: the 14px leading glyph).',
    tint: 'ListRow prop. Identity color of the icon tile.',
    leading:
      'ListRow prop. Custom leading element (Avatar, ListRowIndicator); use instead of icon.',
    thumb: 'ListRow prop. Media for the thumbnail; makes the leading element a thumb.',
    duration: 'ListRow prop. Text of the thumbnail corner badge.',
    end: 'ListRow prop. Trailing content: time, Badge, Button, IconButton, Switch.',
    navigates: 'ListRow prop. Shows the chevron; the row should be interactive.',
    href: 'ListRow prop. Makes the trigger a link.',
    asChild: 'ListRow prop. Render the trigger as the child element (a router link).',
    itemValue:
      'ListRow prop (rendered as data-item-value). The row identity in a selection (its value) and in a reorder (its id, key of the order array and the announcements).',
    dragging:
      'ListRow state hook for tests and demos: renders the lifted look. Normally set internally.',
    actions:
      'ListRow prop. The row actions for rowActions hover (IconButton xs named by label) or swipe (tray buttons, neutral solid).',
    open: 'ListRow prop, swipe actions. Controlled open state of the row.',
    defaultOpen: 'ListRow prop, swipe actions. Uncontrolled initial open state.',
    controller:
      'ListRowTray prop. The row actions state from useRowActions (spread its trayProps) in a custom row.',
  },
  events: {
    onClick: 'the row trigger is activated by pointer, Enter or Space (ListRow prop)',
    onValueChange:
      'the selection changes (List prop): single mode reports the chosen value, multiple mode the full new array in row order',
    onReorder:
      'a row is dropped at a new position, by pointer or keyboard (List prop). from and to are zero-based; order is the full new order. Not called for a drop in place or a cancel.',
    onAction: 'a row action is activated (ListRow prop); a swipe row closes afterwards',
    onOpenChange:
      'swipe actions: the row opens or closes by swipe, tap, Escape, outside press or focus entering the tray (ListRow prop)',
    onAdd: 'the add row is activated (ListAddRow prop)',
  },
  variants: {
    rowSize:
      'Row size: minimum height 40, 48, 52, 64 (md with a description 60). With dividers false the gap between the rows steps with it: 2, 4, 4, 8 (there is no separate row gap prop).',
    variant:
      'List surface. grouped (default) = borderless matte bg-surface container with quiet border-subtle row dividers; ghost = bare transparent rows, the default inside another surface. The list has no tone.',
    radius: 'Corner radius of the surface by radius token. Default md (14).',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the row triggers and the controls inside rows in DOM order. Selection single: one tab stop (the checked row, or the first row when nothing is checked); multiple: every row. Reorder: the handles. Actions: the tools and the tray actions (focus inside the tray opens a swipe row).',
      Enter: 'activates the focused trigger, handle, action or add row',
      Space:
        'activates the focused trigger (selects / toggles a choice), picks a row up or drops it from its handle',
      'ArrowDown / ArrowRight, ArrowUp / ArrowLeft':
        'selection single: move focus to the next / previous row and select it (wraps). Reorder, handle not picked up: previous / next handle; picked up (Up / Down): move the row one position, stopping at the ends',
      'Home / End':
        'selection single: first / last row, selects it. Reorder, picked up: move the row to the first / last position',
      Escape:
        'reorder: cancel a pick-up (the row returns, onReorder is not called). Swipe actions: close the row and return focus to it',
      Blur: 'reorder: losing focus while picked up cancels, same as Escape',
    },
    pointer: [
      'hovering an interactive row fills it with fill-hover; fill-pressed follows while the pointer is down; a control inside a row handles its own click',
      'selection: pressing a row selects it (single) or toggles it (multiple); pressing the checked row in single mode keeps it checked',
      'reorder: pressing and moving the pointer 4px on a row drags it (touch from the handle): the row lifts and follows the pointer, and the rows its centre passes slide aside by its height; releasing inside the list drops it into the open slot (it glides there) and reports onReorder when the position changed; releasing outside cancels. Near an edge the scroll parent scrolls',
      'swipe actions: dragging the body left by 30px or more opens it (it slides by the tray width and stays); dragging right 30px, tapping an open row, pressing outside or Escape closes it; only one row is open at a time',
      'hover actions: hovering or focusing within the row fades the tools in (quick duration)',
      'opaque: pressing the add row adds an item (onAdd); rows are read-only summaries unless they have a trigger',
    ],
    a11yNotes: [
      'The list is a real ul with role="list" and li rows. The heading title names it through aria-labelledby; without a heading, pass aria-label.',
      'The stretched trigger is named by the row title (aria-labelledby), and its description by aria-describedby when a description exists. The chevron, tile, glyph and marks are decorative.',
      'A row that is not a link or a button (a settings row with a Switch) has no trigger; the control inside the row has its own accessible name.',
      'Selection: single mode is a radio group (root role radiogroup, triggers role radio with aria-checked, roving tabindex); multiple mode is a group of checkboxes (root role group, triggers role checkbox). The root is labelled by the heading or aria-label (required in a selection). The checked state is carried by aria-checked and the mark, never by colour alone.',
      'Reorder: dragging is never the only way. Every handle is a real button named by handleLabel ("Reorder <title>"), with aria-pressed while picked up and aria-describedby pointing to the hidden instruction. The live region announces "Picked up Lagoon, position 1 of 4", "Moved to position 2 of 4", "Dropped at position 2 of 4" and "Cancelled, back at position 1 of 4" (your announce). Position numbers are visual; the drop position is shown by geometry (the open slot), and the held row is lifted, not only recoloured. No default text: your code supplies handleLabel, instructions and announce.',
      'Row actions: swiping is never the only way. The tray actions are real buttons in the tab order after the row content and focusing one opens the row; a closed tray stays in the DOM. Hover tools are IconButtons named by the action label and reachable by Tab (focus within the row shows them). Destructive actions use a label that names the outcome; confirm irreversible ones with an alert dialog. Reduced motion: the body jumps to its open position.',
      'Meta text (description, value, end) is text-text-tertiary, which passes 4.5:1 on the surface. Tile glyphs use the on colour of their identity fill.',
    ],
  },
});

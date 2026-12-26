import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'reading-order',
  scope: 'studio',
  intent:
    'Show and reorder the order a screen reader reads the elements of a frame, flagging items read out of visual order.',
  keywords: [
    'accessibility',
    'a11y',
    'tab order',
    'focus order',
    'screen reader',
    'dom order',
    'reorder',
  ],
  pairs: ['policy-findings', 'badge'],
  consider: [{ id: 'list', when: 'reordering a list that is not about reading order' }],
  guidance: [
    'It reports the new order; you store it and recompute which items read out of visual order.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'Row emphasis, set on the list: ghost = no fill until hover (default); soft = muted rows; outline = a 1px border edge.',
    radius: 'Row radius; unset keeps sm.',
    size: 'Steps the row height and type: xs control-sm (24px) / caption, sm control-md (28px) / body, md menu-item (30px, default) / body, lg control-xl (40px) / body.',
    order: 'Controlled order: the item ids from first to last.',
    defaultOrder: 'Uncontrolled initial order. Defaults to the order of the children.',
    'aria-label': 'Accessible name of the list.',
    instructions:
      'Hidden instruction the rows are described by. Unset, it lists the keys in English.',
    announce:
      'Builds the live message from an event: type (picked, moved, dropped or cancelled), title, position (1-based) and size. Unset, an English sentence. A function written for List fits here too.',
    itemId:
      'ReadingOrderItem prop. Stable identity (order array, announcements); rendered as data-item-id.',
    children: 'ReadingOrderItem prop. Element description.',
    warning:
      'ReadingOrderItem prop. The element reads out of visual order: the index and badge use the warning tint.',
    note: 'ReadingOrderItem prop. Badge text on a warning row.',
    dragging:
      'ReadingOrderItem prop. State hook for fixtures and tests: renders the picked-up look. Normally set internally.',
  },
  events: {
    onReorder:
      'an item is dropped at a new position (pointer drop or keyboard drop). from and to are zero-based; order is the full new order. Not called for a drop in place or a cancel.',
  },
  variants: {
    variant:
      'Row emphasis, set on the list: ghost = no fill until hover (default); soft = muted rows; outline = a 1px border edge.',
    radius: 'Row radius; unset keeps sm.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the rows in DOM order',
      'ArrowUp / ArrowDown (not picked up)': 'move focus to the previous or next row',
      'Space / Enter': 'pick the item up; pressing again drops it at its current position',
      'ArrowUp / ArrowDown (picked up)': 'move the item one position up or down; stops at the ends',
      'Home / End (picked up)': 'move the item to the first or last position',
      Escape: 'cancel: the item returns to where it was picked up; onReorder is not called',
      Blur: 'losing focus while picked up cancels, same as Escape',
    },
    pointer: [
      'pressing and moving the pointer on a row drags it (pointer events, so touch works); the dragged row previews semi-transparent at the slot where it would land (the list reorders live)',
      'releasing over another row drops there and reports onReorder; releasing outside the list cancels',
    ],
    a11yNotes: [
      'Dragging is never the only way: every row is a real button; aria-pressed while picked up; aria-describedby points to a hidden instruction (instructions; by default "Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel").',
      'The live region reads the text of announce, by default "Picked up Plan name, position 1 of 5", "Moved to position 2 of 5", "Dropped at position 2 of 5" and "Cancelled, back at position 1 of 5".',
      'The warning is text ("Reads after price") in a Badge, not only the tinted number.',
      'The list is an ordered list: the number is also the position for assistive technology; the visual badge is decorative (aria-hidden).',
    ],
  },
});

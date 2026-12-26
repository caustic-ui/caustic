import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'overflow-cluster',
  intent:
    'Display a single horizontal row of badges, chips or inline items and collapse overflow into an interactive +N popover.',
  keywords: ['overflow', 'cluster', 'truncate', 'tags', 'chips', 'more', 'collapse'],
  pairs: ['badge', 'chip', 'avatar', 'button', 'popover'],
  consider: [
    {
      id: 'tag-input',
      when: 'users add or remove tags directly inside an editable field rather than viewing a read-only strip',
    },
  ],
  guidance: [
    'Pass stable ReactNode arrays via items so ResizeObserver recalculates cleanly only when width or content changes.',
    'Keep popoverLabel descriptive (such as Remaining tags) so keyboard and screen-reader users know what the +N trigger opens.',
    'All items render initially during server rendering and collapse accurately once measured on the client.',
  ],
  category: 'structure',
  props: {
    items: 'Ordered array of inline elements to display in a single row before collapsing.',
    gap: 'Spacing between items: xs (4px), sm (8px, default) or md (12px).',
    overflowLabel: 'Formatter for the overflow trigger text. Defaults to +{count}.',
    popoverLabel:
      'Heading shown inside the overflow Popover and announced on the trigger. Default: no heading; the Popover and the trigger are named "More items".',
  },
  variants: {
    gap: 'Controls horizontal spacing between visible items and inside the overflow Popover.',
  },
  docs: {
    keyboard: {
      'Enter / Space': 'Opens or closes the overflow Popover when focus is on the +N trigger.',
      Escape: 'Closes the open overflow Popover and returns focus to the +N trigger.',
    },
    pointer: ['Clicking the +N trigger toggles the Popover containing all hidden items.'],
    a11yNotes: [
      'The hidden measurement track uses aria-hidden and inert so screen readers and keyboard focus never see duplicate nodes.',
      'The +N trigger includes both the visible count text and popoverLabel (else "More items") in its accessible name.',
    ],
  },
});

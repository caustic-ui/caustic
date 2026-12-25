import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'switcher',
  intent:
    'Flip a group of sibling items directly between a vertical stack and a horizontal row based on its own container width.',
  keywords: ['container query', 'responsive', 'row', 'stack', 'horizontal', 'vertical', 'flex'],
  pairs: ['card', 'well-card', 'field', 'button', 'aspect-frame'],
  consider: [
    {
      id: 'auto-grid',
      when: 'the cards are a gallery that wraps to more rows, and nobody compares them part by part',
    },
    {
      id: 'split-layout',
      when: 'arranging two asymmetric page columns with sticky behaviour keyed to viewport breakpoints',
    },
    {
      id: 'bento-grid',
      when: 'building a multi-row asymmetric card grid with explicit column or row spans',
    },
  ],
  guidance: [
    'Use Switcher inside reusable panels, sidebars or cards where available width depends on the enclosing container rather than the window.',
    'Add alignParts when people compare two to four cards part by part, such as plans. Turn equalWidth off for a label beside an action.',
    'Choose threshold="xs" or "sm" for compact pairs inside drawers, "md" for three items, and "lg" for three or four cards with a price or a list.',
  ],
  category: 'structure',
  props: {
    threshold:
      'Container inline-size breakpoint where items switch to a row: xs (384px), sm (480px), md (640px, default) or lg (768px).',
    gap: 'Spacing between items: sm (8px), md (12px), lg (16px, default) or xl (24px), narrower and wider with density.',
    align:
      'Cross-axis alignment of children inside the flex track: stretch (default), start or center.',
    equalWidth:
      'Gives every direct child flex-1 and min-w-0 so columns share width equally. Defaults to true.',
    alignParts:
      'Lines up the parts of the items across the row, so a description that wraps in one Card moves the next part in all of them. The items are the direct children and have the same 2 to 6 parts in the same order; use asChild on a Card for an li or an article instead of a wrapper. Columns share the width and align does not apply. Stacked items look the same as without it.',
    children:
      'Direct sibling elements that switch together between vertical and horizontal layout.',
  },
  variants: {
    threshold: 'Container-query inline-size threshold switching flex direction from column to row.',
    gap: 'Gap between children on the canonical spacing ladder.',
    align: 'Cross-axis alignment applied to sibling items.',
    equalWidth: 'Toggles equal flex sharing across direct children.',
    alignParts: 'Puts the parts of all items on shared rows.',
  },
  docs: {
    a11yNotes: [
      'Preserves DOM order in both stacked and horizontal orientations so keyboard focus remains predictable.',
      'Adds no ARIA landmarks; place headings or regions inside child items as needed.',
    ],
  },
});

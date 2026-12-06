import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'alignment-pad',
  scope: 'studio',
  intent:
    'Pick where children sit inside an auto-layout frame on a 3×3 grid; the chosen cell also shows the flow direction.',
  keywords: [
    'alignment matrix',
    'align items',
    'justify content',
    'anchor point',
    'origin picker',
    'nine grid',
  ],
  pairs: ['auto-layout', 'number-field', 'segmented-control'],
  consider: [
    {
      id: 'button-group',
      when: 'aligning selected layers to each other rather than children inside a frame',
    },
    {
      id: 'constraints-control',
      when: 'pinning a frame to its parent instead of placing its children',
    },
  ],
  guidance: [
    'Set orientation to the frame flow so the glyph in the chosen cell runs along the main axis.',
    'It also reads well as an anchor or origin picker wherever the choice is one of nine positions.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    label: 'aria-label of the group (e.g. "Alignment"). Required; no built-in default.',
    cellLabels: 'aria-label of each cell (e.g. "Top left"). Required; no built-in default.',
    value: 'Controlled position.',
    defaultValue: 'Uncontrolled initial position. Example: middle-left (cell 4 of 9).',
    orientation: 'Glyph direction.',
    disabled: 'Disables the pad (a free-position frame has no alignment).',
    variant: 'Well emphasis.',
    radius: 'Well radius. Unset keeps lg.',
    size: 'Pad box: xs 48 (dense: cells under the 24px target), sm 64, md 72, lg 96 (own).',
  },
  events: {
    onValueChange: 'a cell is chosen by click or arrow key',
  },
  variants: {
    orientation:
      'Direction of the selected glyph: row = vertical bars, column = horizontal bars. Free, grid and wrap flows use column.',
    variant:
      'The well: soft = neutral.well with the border.subtle hairline (own; in a tone other than accent, the tone tint); solid = an opaque surface (surface.base, or the tone soft); outline = a 1px tone border, no fill; ghost = no well.',
    radius: 'Well radius; default lg.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'select the cell to the right',
      ArrowLeft: 'select the cell to the left',
      ArrowDown: 'select the cell below',
      ArrowUp: 'select the cell above',
      Tab: 'moves focus to the selected cell, then out (roving tabindex)',
    },
    pointer: [
      'click selects a cell',
      'hovering an off cell paints its dot in the tone graphic (a preview of the selected colour)',
    ],
    a11yNotes: [
      'The group is labelled "Alignment"; each cell is labelled "Top left", "Top center", … "Bottom right".',
      'Cells are about 27 × 24px (the pad is 96px with 6px padding and 2px gaps), which meets the 24px target.',
    ],
  },
});

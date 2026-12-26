import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'color-tile',
  scope: 'studio',
  intent:
    'Show a colour token as a swatch with its value and its contrast against white and black.',
  keywords: ['swatch', 'color chip', 'palette', 'contrast check', 'wcag', 'color token'],
  pairs: ['alias-chain'],
  consider: [{ id: 'color-well', when: 'people should pick or edit the colour' }],
  guidance: [
    'Colours are runtime data passed as props, never as class names; tiles read best in a grid.',
  ],
  category: 'data',
  labelRequired: true,
  props: {
    radius: 'Corner of the tile.',
    size: 'Width, padding and name type: xs 104px / 10px, title-sm; sm 136px / 12px, title; md 176px / 14px, title-lg; lg 224px / 16px, stat. The aspect ratio is fixed at 3:4 (portrait), so the height is 4/3 of the width.',
    name: 'Token name.',
    color: 'CSS color of the whole tile (a hex or a token var); set as --tile-bg.',
    onColor:
      'Text color on the tile; set as --tile-fg. Unset: white or black, whichever contrasts more with a hex color (white for any other CSS color).',
    value: 'Value text ("#B4532A").',
    passLabel: 'Hidden word after the ratio of a passing audit. Default "passes".',
    failLabel: 'Hidden word after the ratio of a failing audit. Default "fails".',
    audit: 'Contrast results: against = label ("White"), ratio, pass = ratio >= 4.5.',
  },
  variants: {
    radius: 'Corner of the tile.',
    result: 'Result of one audit entry (the mark slot).',
  },
  docs: {
    pointer: ['read-only'],
    a11yNotes: [
      'The audit is text: "White ✓ 5.0 passes", "Black ✗ 4.2 fails"; a fail is also struck through, so the result never depends on colour, and the hidden word makes it explicit.',
      'The tile picks the text colour (light or dark) that contrasts more with the color, so the name and value are always the readable pair; if neither reaches 4.5 the tile still shows both results.',
    ],
  },
});

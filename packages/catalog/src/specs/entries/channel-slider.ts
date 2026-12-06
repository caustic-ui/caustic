import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'channel-slider',
  scope: 'studio',
  intent:
    'Edit a colour channel by channel in OKLCH, HSL or hex, each track painting the real range of its channel.',
  keywords: [
    'color sliders',
    'oklch',
    'lch',
    'hsl',
    'color channels',
    'lightness',
    'chroma',
    'hue',
    'token color',
  ],
  pairs: ['color-well', 'input', 'alias-chain'],
  consider: [
    { id: 'color-picker', when: 'picking a paint visually on a plane with page swatches' },
    { id: 'input', when: 'only the hex digits need editing (prefix "#")' },
  ],
  guidance: [
    'The value is always OKLCH; HSL and hex edits clamp into sRGB, so out-of-gamut colours move when edited there.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant: 'Space switch variant.',
    size: 'Swatch and readout: xs 32 md radius / ui-xs, sm 36 md radius / ui-sm, md 40 lg radius / ui-md (default), lg 48 lg radius / ui-lg. The slider rows take the same size (gradient track and thumb: xs 16px thumb, sm and md 20px, lg 24px; the thumb is always a circle, width equal to height); the space switch stays xs.',
    value: 'Controlled color: l 0–1, c 0–0.37, h 0–360.',
    defaultValue: 'Uncontrolled initial color.',
    space: 'Controlled color space of the rows.',
    defaultSpace: 'Uncontrolled initial color space.',
    spaces: 'The spaces the switch offers, in order; a single space hides the switch.',
    spaceLabel: 'Accessible name of the space switch.',
    note: 'Footnote under the rows.',
    disabled: 'Disables all rows.',
  },
  events: {
    onValueChange:
      'any channel changes by slider or field, or a hex is committed; HSL and hex edits are converted to OKLCH',
    onSpaceChange: 'a space is chosen in the switch',
  },
  variants: {
    variant:
      'Variant of the space switch (SegmentedControl variant): solid (default, the raised segment), soft, outline or ghost.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'channel +step on the focused slider',
      Home: 'channel min',
      End: 'channel max',
    },
    pointer: [
      'moving a slider recolors the swatch, the readout and the other two tracks',
      'choosing a space in the switch swaps the rows; the colour stays',
    ],
    a11yNotes: [
      'Rows are labelled Lightness, Chroma and Hue (the visible L, C, H are abbreviations).',
      'The readout is a polite live region so value changes are announced once per commit.',
      'Track gradients leave sRGB at high chroma; the browser maps the out-of-gamut part, which is why a numeric field is always present.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'font-options',
  scope: 'studio',
  intent: "Tune a font's variable axes, with a live sample set in the current face.",
  keywords: ['variable font', 'font axes', 'weight axis', 'optical size', 'typography'],
  pairs: ['text-properties', 'side-panel', 'combobox'],
  consider: [
    {
      id: 'text-properties',
      when: 'editing weight, size, spacing and alignment of the text layer',
    },
  ],
  guidance: [
    'Axes come from your font data; list only those the face actually supports. OpenType feature toggles are not part of it: compose Switch yourself.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    radius: 'Corner radius of the sample stage.',
    sample: 'Sample text.',
    cssFamily: 'font-family of the sample (data), e.g. "Geist, sans-serif".',
    axes: 'Variable axes of the font. label is the accessible name of the slider and the field, used as it is ("Weight", "Optical size").',
    value: 'Controlled axis values.',
    defaultValue: 'Uncontrolled initial value. Defaults to wght 600 and opsz 36.',
    disabled:
      'Disables the controls: the sliders, the axis fields (NumberField disabled: disabled fill and text, not the locked look). Colour, not opacity.',
  },
  events: {
    onValueChange: 'an axis changes',
  },
  variants: {
    radius: 'Corner radius of the sample stage.',
  },
  docs: {
    keyboard: {
      Tab: 'slider, then field, per axis',
      'Arrow keys': 'on an axis slider: ± one step (Shift: ten)',
    },
    pointer: [
      'dragging an axis slider updates the field and the sample live; typing a value in the field moves the slider',
    ],
    a11yNotes: [
      'Each axis slider is named by the label of its axis ("Weight"), as is its field.',
      'The sample is decorative: it repeats text that already exists in the preview; mark it aria-hidden or give it a role="img" label.',
    ],
  },
});

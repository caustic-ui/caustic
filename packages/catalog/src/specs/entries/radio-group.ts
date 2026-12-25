import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'radio-group',
  intent: 'Pick exactly one option from a short list that stays visible, as plain form radios.',
  keywords: ['radio buttons', 'option buttons', 'single choice', 'radio list', 'exclusive options'],
  pairs: ['field', 'button'],
  consider: [
    { id: 'choice-group', when: 'each option needs a description, a price or a larger target' },
    { id: 'segmented-control', when: 'it switches between a few short modes in a compact space' },
    { id: 'select', when: 'there are many options or little room' },
  ],
  guidance: [
    'Label the set with a Field with multiControl so the question reads above the radios.',
  ],
  category: 'form',
  jobs: ['pick-one'],
  labelRequired: true,
  parts: {
    RadioGroupItem: 'One radio option, keyed by its value.',
  },
  props: {
    gap: 'Space between items: auto or a gap token.',
    description:
      'RadioGroupItem: quiet second line under the label. The label then wraps over several lines with the circle aligned to the first line, and the chosen item adds weight to its name. Absent keeps the single-line label.',
    tone: 'Colour of the checked circle. neutral (default) is ink (surface-inverse with text-inverse dot); a status tone takes its solid fill and on-colour dot. Set on the group; every item reads it.',
    size: 'Steps the circle (14, 16, 18, 20), the dot (6, 6, 8, 10), the label type (xs caption, sm and md body, lg body medium) and the gaps. The steps run xs, sm, md, lg.',
    value: 'Controlled value.',
    defaultValue: 'Uncontrolled initial value.',
    disabled: 'Disables every item.',
    orientation: 'Arrow-key axis and layout.',
  },
  events: {
    onValueChange: 'an item is selected by click or arrow key',
  },
  variants: {
    gap: 'Space between items. auto keeps the gap of the size and orientation (vertical 4, 6, 8, 10; horizontal 8, 10, 12, 16 for xs, sm, md, lg); a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    tone: 'Colour of the checked circle. neutral (default) is ink (surface-inverse with text-inverse dot); status tones take their solid fill and on-colour dot.',
  },
  docs: {
    keyboard: {
      Tab: 'enters the group once: on the checked item, or on the first enabled item while nothing is checked (one Tab stop, WAI-ARIA radio group); Tab again leaves the group',
      ArrowDown: 'select next',
      ArrowUp: 'select previous',
      ArrowRight: 'select next',
      ArrowLeft: 'select previous',
    },
    a11yNotes: [
      'Roving tabindex with one Tab stop. Only the checked enabled item, or the first enabled item while nothing is checked, has tabindex 0. Arrow keys move focus and the selection.',
    ],
  },
});

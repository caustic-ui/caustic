import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'choice-group',
  intent:
    'Pick one or several options from a short set shown at once as answer rows (the default) or cards with room to explain.',
  keywords: [
    'choice cards',
    'radio cards',
    'pricing plans',
    'plan picker',
    'selectable cards',
    'clarifying question',
  ],
  pairs: ['field', 'button', 'dialog', 'message'],
  consider: [
    {
      id: 'choice-tiles',
      when: 'a few short options fit best as a grid of equal tiles (an export format, an import source)',
    },
    { id: 'radio-group', when: 'plain labels are enough and the list sits in a dense form' },
    { id: 'segmented-control', when: 'it is a compact switch between a few short modes' },
    { id: 'select', when: 'there are many options and space is tight' },
  ],
  guidance: [
    'answer (the default) fits an agent question; card fits 2 to 4 options with a sentence or a price. For a grid of short options use ChoiceTiles.',
    'The answer layout applies on selection; there is no submit step.',
  ],
  category: 'form',
  jobs: ['pick-one', 'pick-many'],
  labelRequired: true,
  parts: {
    ChoiceGroupItem:
      'One option. Reads as a radio in single selection and as a checkbox in multiple selection.',
  },
  props: {
    type: 'single = a radiogroup (one value); multiple = a group of checkboxes (a list of values).',
    value:
      'Controlled value: a string (single) or a list (multiple). On ChoiceGroupItem: the identity of the option.',
    defaultValue: 'Uncontrolled initial value(s).',
    disabled:
      'Disables every item (on ChoiceGroupItem: that item). Disabled is a colour, not opacity.',
    columns:
      'Equal columns as string literals ("1".."5" or "auto"); auto = the layout\'s own (answer 1, card auto-fit).',
    selection:
      'How the chosen item is marked: invert (ink face, paper text) or tint (a tone wash and a stronger edge, text unchanged). See the selection variant.',
    question: 'Labels the group (aria-labelledby) and renders above the items.',
    children: 'ChoiceGroupItem items.',
    title: 'ChoiceGroupItem prop. Option name: answer label, card title.',
    description: 'ChoiceGroupItem prop. answer: the hint; card: the line under the title.',
    icon: 'ChoiceGroupItem prop. Decorative glyph before the title on a card.',
    price: 'ChoiceGroupItem prop, card: large figure on its own row.',
    priceUnit: 'ChoiceGroupItem prop, card: unit after the figure, e.g. " / month".',
  },
  events: {
    onValueChange:
      'an item is selected (single: click, Space, Enter or an arrow key) or toggled (multiple: click or Space)',
  },
  variants: {
    layout:
      'The item layout: answer (the default: rows of an indicator, a label and a hint under a question) or card (whole-card options with a title, description and price). Equal tiles are the separate ChoiceTiles component.',
    variant:
      'The item face. surface (default): borderless matte bg-surface option rows or cards. outline: transparent with a 1px schematic hairline. Both invert cleanly when chosen.',
    radius: 'Corner radius of every item by radius token (composite: no full).',
    size: 'card: padding and title, xs 8px / text-small, sm 10px / text-body, md 14px / text-body, lg 20px / text-title-sm. answer: padding and type, xs 6px / text-caption, sm 8px / text-small, md 10px / text-body, lg 12px / text-body.',
    gap: 'Space between items. auto keeps the gap of the layout (card 10, answer 6); a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    selection:
      'How the chosen item is marked. invert (default): an ink face with paper text, and the indicator inverts with it. tint: no inversion; the chosen item takes the tone wash (neutral: fill-selected) with its text unchanged and a 1px inside edge one step stronger than the resting edge (neutral: border-strong; a tone: its edge). A neutral indicator is an ink disc with a paper dot. Disabled items drop the marking under both values.',
  },
  docs: {
    keyboard: {
      Tab: 'single: enters the group on the chosen item (or any item while none is chosen) and leaves it; multiple: every item is a tab stop',
      'ArrowRight / ArrowDown': 'single: choose the next item (wraps) and move focus to it',
      'ArrowLeft / ArrowUp': 'single: choose the previous item (wraps) and move focus to it',
      'Space / Enter': 'choose (single) or toggle (multiple) the focused item',
    },
    pointer: [
      'pressing an item chooses or toggles it',
      'card items take the fill-hover overlay on hover and do not move',
    ],
    a11yNotes: [
      'The group needs a name: aria-label ("Plan", "Export format") or the question, which names it through aria-labelledby.',
      'The item is the radio or checkbox; the indicator and icon are decorative (aria-hidden).',
      'Selection is aria-checked plus the inverted face (ink and paper swap, a luminance change, not hue alone); card and answer items also keep the indicator. Focus is the band around the item, never the selection.',
      'Under selection tint the chosen face is a tone wash with a 1px edge, not an inversion: aria-checked and the indicator carry the state.',
    ],
  },
});

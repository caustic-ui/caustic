import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'checkbox',
  intent:
    'Mark options on or off in a form that is saved, with a mixed state for a partly checked set.',
  keywords: ['tick box', 'check mark', 'select all', 'indeterminate', 'tri-state', 'opt in'],
  pairs: ['field', 'button', 'table', 'list'],
  consider: [
    { id: 'switch', when: 'the setting takes effect at once, with no save step' },
    { id: 'choice-group', when: 'each option needs a description, a price or a larger target' },
  ],
  guidance: [
    "Use the mixed state ('indeterminate', type CheckedState = boolean | 'indeterminate') on a parent checkbox when only some of its children are checked.",
  ],
  category: 'form',
  jobs: ['pick-many', 'switch-on-off'],
  labelRequired: true,
  props: {
    checked: "Controlled state (boolean | 'indeterminate', exported as type CheckedState).",
    defaultChecked:
      "Uncontrolled initial state (boolean | 'indeterminate', exported as type CheckedState).",
    tone: 'Colour of the checked and mixed box. neutral is ink.',
    size: 'Box and mark: xs 14 / 10, sm 16 / 12, md 18 / 14 (size-check, the radio size), lg 20 / 16 (default).',
    disabled: 'Disables the box.',
    invalid:
      'Danger edge; while focused the focus band takes the danger colour, so one line shows both. Sets aria-invalid.',
  },
  events: {
    onCheckedChange: "the user toggles it; 'indeterminate' (mixed) becomes true (checked)",
  },
  variants: {
    tone: 'Colour of the checked and mixed box. neutral is ink (surface-inverse fill with text-inverse mark); status tones colour the checked/mixed fill only. The unchecked box keeps border-strong in every tone.',
  },
  docs: {
    keyboard: {
      Space: 'toggle',
    },
    a11yNotes: ['Boundary is 3:1 against the surface (border-strong).'],
  },
});

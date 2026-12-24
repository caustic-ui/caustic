import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'switch',
  intent: 'Turn a setting on or off with an effect that applies at once, with no save step.',
  keywords: ['toggle', 'toggle switch', 'on/off', 'light switch', 'preference', 'enable'],
  pairs: ['field', 'list', 'card', 'section-header'],
  consider: [
    { id: 'checkbox', when: 'the change waits for the form to be saved' },
    { id: 'icon-button', when: 'the toggle lives in a toolbar or row as an icon' },
  ],
  guidance: [
    'Use Switch for instant-apply toggles; use Checkbox when changes wait for a form Submit button.',
    'Inside SettingsRow, pair Switch with aria-labelledby pointing to the row label.',
  ],
  category: 'form',
  jobs: ['switch-on-off'],
  labelRequired: true,
  props: {
    tone: 'Colour of the on state.',
    size: 'Track and capsule thumb: xs 28×16 (thumb 16×12), sm 34×20 (20×16), md 40×24 (24×20, default), lg 48×28 (28×24).',
    checked: 'Controlled state.',
    defaultChecked: 'Uncontrolled initial state.',
    disabled: 'Disables the switch.',
  },
  events: {
    onCheckedChange: 'the user toggles it',
  },
  variants: {
    tone: 'Colour family of the on state (track and thumb). neutral uses Caustic charcoal text-secondary track with inverted capsule thumb; status tones colour the on track.',
  },
  docs: {
    keyboard: {
      Space: 'toggle',
      Enter: 'toggle',
    },
    pointer: ['the capsule thumb widens to the press width (48 / 32px) while held'],
    a11yNotes: ['Label it with aria-label or a visible label element.'],
  },
});

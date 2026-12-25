import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'toggle-group',
  intent:
    'A row of icon toggles that keep state: several on at once, like formatting, or one of a few, like alignment.',
  keywords: [
    'toggle buttons',
    'formatting bar',
    'text style',
    'bold italic',
    'alignment toggles',
    'pressed buttons',
  ],
  pairs: ['tooltip', 'text-properties', 'separator'],
  consider: [
    { id: 'button-group', when: 'the items are actions and nothing stays pressed' },
    { id: 'segmented-control', when: 'the options are text labels for a view or mode' },
    { id: 'icon-button', when: 'there is a single toggle on its own' },
  ],
  guidance: ['Give every item a label; it becomes the aria-label and a tooltip.'],
  category: 'form',
  jobs: ['pick-many', 'pick-one'],
  labelRequired: true,
  parts: {
    ToggleGroupItem: 'One icon toggle; give it a name with label or aria-label.',
  },
  props: {
    type: 'single keeps exactly one item on (never deselects); multiple lets any combination be on.',
    variant: 'Track look: soft (default recessed track) or ghost (bare trackless row).',
    radius: 'Track corner by radius token.',
    size: 'Item size: 24 / 28 / 32 / 36px for xs / sm / md / lg inside a p-2 track; icons scale 16 / 20 / 20 / 24px.',
    value: 'Controlled value: the on item (single) or items (multiple).',
    defaultValue: 'Uncontrolled initial value.',
    disabled: 'Disables every item.',
    orientation: 'Arrow-key axis and layout.',
    children: 'ToggleGroupItem elements, each with a value and a name (label or aria-label).',
    label:
      'On ToggleGroupItem: the name of an icon-only item, rendered as aria-label and shown in a Tooltip on hover and focus. aria-label alone names the item without a tooltip.',
  },
  events: {
    onValueChange: 'an item is toggled (single: only when the selection changes to another item)',
  },
  variants: {
    variant:
      'Track: soft (default) = recessed bg-bg-sunken track with flat matte bg-surface-raised active thumb; ghost = bare trackless row.',
    radius: 'Track corner; md is the default.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'move focus to the next item',
      ArrowLeft: 'move focus to the previous item',
      Space: 'toggle the focused item',
      Enter: 'toggle the focused item',
      Tab: 'enter / leave the group (roving focus)',
    },
    pointer: ['click toggles an item', 'in single mode, clicking the on item keeps it on'],
    a11yNotes: [
      'Root needs aria-label (e.g. "Text style"); every icon item needs aria-label.',
      'multiple: items are buttons with aria-pressed. single: items have role="radio" with aria-checked, and the root stays role="group".',
      'Roving tabindex: one tab stop for the whole group.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'button-group',
  intent:
    'Keep a row of related plain actions together on a small inset track, like the align bar of an inspector.',
  keywords: [
    'align bar',
    'alignment buttons',
    'attached buttons',
    'button bar',
    'action group',
    'distribute',
  ],
  pairs: ['icon-button', 'button', 'section-header', 'tooltip'],
  consider: [
    { id: 'toggle-group', when: 'items stay pressed to show a state' },
    { id: 'segmented-control', when: 'the row picks one mode among several' },
  ],
  guidance: [
    'Nothing stays pressed: each item fires its own action.',
    'Only direct Button and IconButton children take the group size; a wrapped item keeps its own.',
  ],
  category: 'primitive',
  jobs: ['quiet-action'],
  labelRequired: true,
  props: {
    variant: 'Track emphasis.',
    radius: 'Track radius. Unset keeps md (items take the concentric inner radius).',
    size: 'Matches ToggleGroup (p-2 track): items that set none of their own take 24, 28, 32, 36px (xs, sm, md, lg) and separators scale to match.',
    'aria-label': 'Names the group ("Align", "Edit").',
    children: 'IconButton and Button elements, with ButtonGroupSeparator between runs.',
  },
  events: {
    onClick:
      'an item is pressed (the click bubbles from the item to the group; put the action in the item handler)',
  },
  variants: {
    variant:
      'The track: soft (default) = recessed bg-bg-sunken track with p-2 padding; ghost = bare row with no track. The items keep their own variant (ghost by default for IconButton).',
    radius:
      'Track radius; default md (nested items take the concentric inner radius inside the p-2 track).',
  },
  docs: {
    keyboard: {
      Tab: 'each item is a tab stop',
      Enter: 'activate the focused item',
      Space: 'activate the focused item',
    },
    pointer: [
      'hover lifts a ghost item: bg-surface-raised with the hairline control edge (the segmented thumb look)',
      'pressing an item runs its action once; the group keeps no selected state',
    ],
    a11yNotes: [
      'The group needs an aria-label ("Align"); every IconButton item needs its own label.',
      'Alignment icons are align-start-vertical / align-center-vertical / align-end-vertical (left, horizontal centers, right) and align-start-horizontal / align-center-horizontal / align-end-horizontal (top, vertical centers, bottom), 16px.',
    ],
  },
});

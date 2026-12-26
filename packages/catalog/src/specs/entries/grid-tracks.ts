import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'grid-tracks',
  scope: 'studio',
  intent:
    'Edit the columns or rows of a grid layout: one row per track with a size and unit (fr, px, Auto), plus remove and a footer slot for an add Button.',
  keywords: ['grid columns', 'grid rows', 'css grid', 'track sizes', 'fr units', 'layout grid'],
  pairs: ['auto-layout', 'side-panel'],
  consider: [
    { id: 'auto-layout', when: 'the whole layout section is needed, not only the tracks' },
  ],
  guidance: [
    'Provide localized label functions for trackLabel, unitLabel, removeLabel, and autoLabel.',
    'Pass a Button in the footer slot when users can append new grid tracks.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    tracks: 'Controlled tracks. size is null for auto.',
    defaultTracks: 'Uncontrolled initial tracks; unset starts as 1fr, 240px, Auto.',
    heading: 'Optional heading above the list; it also names the group.',
    'aria-label': 'Accessible name of the group when there is no heading, or instead of it.',
    footer:
      'Layout space under the list for your own action, such as a Button "Add column". The component draws no add action.',
    trackLabel:
      'aria-label of the size field of track index (1-based), e.g. n => "Track " + n. Required; no built-in default.',
    unitLabel:
      'aria-label of the unit switch of track index (1-based), e.g. "Track 1 unit". Required; no built-in default.',
    removeLabel:
      'aria-label of the remove button of track index (1-based), e.g. "Remove track 1". Required; no built-in default.',
    autoLabel:
      'Text of the Auto unit item and the placeholder of an auto track (e.g. "Auto"). Required; no built-in default.',
    disabled: 'Disables the list and its controls.',
    size: 'Row, field and unit switch height 24, 28, 32, 40 (items 20, 24, 28, 32). The field and item type, the insets and the gaps step together. The remove IconButton is xs, or sm at lg.',
  },
  events: {
    onTracksChange:
      'a size is committed, a unit is chosen or a track is removed. An added track comes from your footer Button.',
  },
  docs: {
    keyboard: {
      Tab: 'field, unit switch, remove, then the next row, then the footer content',
      ArrowRight: 'in the unit switch: next unit (ArrowDown too)',
      ArrowLeft: 'in the unit switch: previous unit (ArrowUp too)',
      Enter: 'commit a typed size / activate remove',
    },
    pointer: [
      'pressing a unit selects it; choosing Auto clears the number',
      'the remove button deletes its track',
    ],
    a11yNotes: [
      'Fields are labelled "Track 1", "Track 2"…; unit switches "Track 1 unit"; remove buttons "Remove track 1".',
      'The index is decorative text; the field label carries the number.',
    ],
  },
});

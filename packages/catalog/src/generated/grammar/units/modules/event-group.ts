// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'event-group',
  name: 'Event Group',
  family: 'reading-viewer',
  secondaryFamilies: ['ledger'],
  summary: 'A date, a release or a phase as a small heading, and the events that belong to it.',
  bestFor: 'One heading of a history with its events: a day, a release, a phase of a run.',
  avoid: ['A surface around the group, when the heading and the space already hold it together'],
  keywords: ['day', 'date group', 'release', 'version', 'phase', 'history group', 'log'],
  sampleQueries: [
    'events by day',
    'everything that shipped in one release, with its version as the heading',
    'all stops of a delivery van on one day, under the date',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2', 'TL3-4'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'heading-content',
    align: 'stretch',
    rung: 'ghost',
    measure: 'measure-body',
    children: [
      {
        kind: 'slot',
        id: 'date-band',
        role: 'What the events have in common: the day, the release or the phase.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'title' }],
        typography: 'TL3-2',
      },
      {
        kind: 'slot',
        id: 'group-events',
        role: 'The events of the group in the order of the whole history.',
        emphasis: 'focal',
        takes: [{ take: 'module', id: 'event-entry' }],
        count: { min: 1, typical: 5, max: 20, gap: 'blocks' },
        typography: 'TL3-4',
      },
    ],
  },
  method: {
    why: 'A date said once above its events leaves only the time on each line, so the lines stay short.',
    keep: [
      'One thin vertical line runs through the middle of the markers, from the first event to the last',
      'The heading says the date once, and the events say only the time',
      'The heading starts on the column of the sentences, so the line of markers stands alone',
    ],
    vary: [
      {
        what: 'what a group is',
        options: ['a day', 'a release', 'a phase of a run'],
        when: 'A release or a phase when people look for the thing that shipped, not for the date',
      },
    ],
    cases: {
      few: 'One event still gets its heading, so every date can be found in the same place.',
      many: 'Past twenty events the group shows the latest ones and one action that shows the rest of the day.',
      'long-text': 'The heading stays on one line; a release name ends in an ellipsis.',
      empty: 'A day without events is left out. The history does not list empty days.',
      narrow: 'The heading and the sentences keep one start edge beside the line of markers.',
    },
  },
};

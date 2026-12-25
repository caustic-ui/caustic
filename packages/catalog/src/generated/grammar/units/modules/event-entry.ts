// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'event-entry',
  name: 'Event Entry',
  family: 'reading-viewer',
  secondaryFamilies: ['review-triage', 'ledger'],
  summary:
    'One thing that happened: a marker on the start edge, who did what, and the time at the end of the line.',
  bestFor:
    'One thing that happened: a line of an audit log, a visit, a delivery scan, an agent step.',
  avoid: ['A bordered box around each event', 'A status colour on an event that went as expected'],
  keywords: ['event', 'log entry', 'audit', 'step', 'activity', 'timestamp', 'actor', 'change'],
  sampleQueries: [
    'audit log entry',
    'one line that says who changed the price, from what to what, and at which time',
    'one vaccination in the history of a patient, with its date and who gave it',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-4'],
  mixes: [],
  layout: {
    kind: 'row',
    gap: 'label-value',
    spread: 'between',
    align: 'start',
    rung: 'ghost',
    measure: 'measure-body',
    children: [
      {
        kind: 'row',
        gap: 'media-text',
        align: 'start',
        grow: true,
        children: [
          {
            kind: 'slot',
            id: 'event-marker',
            role: 'The state of the event or the person behind it, on the shared vertical line.',
            emphasis: 'chrome',
            takes: [
              { take: 'component', job: 'show-status' },
              { take: 'component', job: 'show-person' },
            ],
          },
          {
            kind: 'stack',
            gap: 'title-desc',
            grow: true,
            children: [
              {
                kind: 'slot',
                id: 'event-what',
                role: 'Who did what to which thing, as one sentence.',
                emphasis: 'focal',
                takes: [{ take: 'text', job: 'body' }],
              },
              {
                kind: 'slot',
                id: 'event-detail',
                role: 'What the event changed or returned, when that is worth reading.',
                emphasis: 'supporting',
                takes: [
                  { take: 'text', job: 'description' },
                  { take: 'component', job: 'show-diff' },
                  { take: 'component', job: 'show-code-output' },
                ],
                optional: true,
                whenEmpty: 'hide',
              },
            ],
          },
        ],
      },
      {
        kind: 'slot',
        id: 'event-time',
        role: 'When it happened, in tabular numerals on the end edge.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'caption' }],
      },
    ],
  },
  method: {
    why: 'People scan a history by time on one edge and by state on the other, and read the sentence only where one of them stands out.',
    keep: [
      'The marker sits on the same vertical line in every event',
      'Times align on the end edge in tabular numerals and never wrap',
      'The sentence starts on the same column with or without a detail',
    ],
    vary: [
      {
        what: 'marker',
        options: ['a state', 'a person'],
        when: 'A person when several people act in one history; one kind of marker for the whole history',
      },
      {
        what: 'time',
        options: ['time of day', 'how long ago', 'how long it took'],
        when: 'How long it took in a run; how long ago only for events of today',
      },
    ],
    cases: {
      few: 'A sentence and a time are a complete event.',
      many: 'Equal events in a row become one line with a count.',
      'long-text':
        'The sentence wraps on its own column and the time stays on the first line. A detail longer than two lines may fold.',
      empty: 'Does not happen: without a sentence there is no event to write.',
      narrow: 'The time moves under the sentence, on the same column.',
    },
  },
};

// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'record-row',
  name: 'Record Row',
  family: 'collection',
  secondaryFamilies: ['review-triage'],
  summary:
    'One record on two lines: who or what it is, a line that tells it apart, and its time and state at the end.',
  bestFor: 'A conversation, a ticket, a person, a file or a project in a collection people scan.',
  avoid: [
    'More than one signal of state on a row',
    'Several visible actions on every row, when one menu can hold them',
  ],
  keywords: [
    'row',
    'record',
    'list item',
    'result',
    'conversation',
    'ticket',
    'member',
    'file',
    'contact',
  ],
  sampleQueries: [
    'list item',
    'one conversation in the inbox with who wrote, what about and when',
    'one line in a list of books on loan, with the reader and the day it is due',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'row',
    gap: 'label-value',
    spread: 'between',
    align: 'start',
    rung: 'ghost',
    pad: 'cell',
    border: 'divider-bottom',
    children: [
      {
        kind: 'row',
        gap: 'media-text',
        align: 'start',
        grow: true,
        children: [
          {
            kind: 'slot',
            id: 'record-mark',
            role: 'The face of the record: a person, a picture or an icon.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'show-person' },
              { take: 'component', job: 'show-picture' },
            ],
            optional: true,
            whenEmpty: 'keep-space',
          },
          {
            kind: 'stack',
            gap: 'title-desc',
            grow: true,
            children: [
              {
                kind: 'slot',
                id: 'record-name',
                role: 'What people call the record.',
                emphasis: 'focal',
                takes: [{ take: 'text', job: 'title' }],
              },
              {
                kind: 'slot',
                id: 'record-hint',
                role: 'What tells it apart from its neighbours: the subject, the role, the last line.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'description' }],
                optional: true,
              },
            ],
          },
        ],
      },
      {
        kind: 'stack',
        gap: 'title-desc',
        align: 'end',
        children: [
          {
            kind: 'slot',
            id: 'record-time',
            role: 'When it last changed, or the one figure people sort by.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'caption' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'record-state',
            role: 'The one state that changes what the person does next.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'show-status' },
              { take: 'component', job: 'more-actions' },
            ],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'People look for a name down the start edge and for what is new down the end edge, so nothing else stands on either.',
    keep: [
      'The whole row opens the record',
      'The hairline stands between rows; the last row has none',
      'One signal of state per row',
      'Every row of a collection has the same height and the same inset',
    ],
    vary: [
      {
        what: 'number of lines',
        options: ['two', 'one'],
        when: 'One when the name alone is enough to choose',
      },
      {
        what: 'mark',
        options: ['a person', 'a picture', 'none'],
        when: 'None for the whole collection when the marks would all look the same',
      },
    ],
    cases: {
      few: 'A name alone keeps the row height of its neighbours.',
      many: 'A record with more than three facts to compare belongs in columns, not in a row.',
      'long-text':
        'The name and the hint each end in an ellipsis after one line. The time is never cut.',
      empty:
        'A record without a name shows what it is, such as "Untitled draft", in the quieter ink.',
      narrow: 'The row keeps its order, and the hint gives way before the time does.',
    },
  },
};

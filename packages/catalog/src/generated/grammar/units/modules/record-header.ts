// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'record-header',
  name: 'Record Header',
  family: 'record-detail',
  secondaryFamilies: ['review-triage'],
  summary:
    'The name and state of an open record with a line of facts, and the actions on it at the end of the line.',
  bestFor: 'The top of an open ticket, order, person, run or document.',
  avoid: ['More than one solid action', 'Several signals of state in a row after the name'],
  keywords: ['header', 'title bar', 'record', 'detail header', 'actions', 'status'],
  sampleQueries: [
    'ticket header',
    'the name of the open order with its state, its number and buttons to refund or print it',
    'top of the page of a tenant, with the flat, the lease and a button to call',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [],
  layout: {
    kind: 'row',
    gap: 'header-items',
    spread: 'between',
    align: 'start',
    wrap: true,
    rung: 'ghost',
    children: [
      {
        kind: 'stack',
        gap: 'title-desc',
        grow: true,
        children: [
          {
            kind: 'row',
            gap: 'chips',
            align: 'center',
            wrap: true,
            children: [
              {
                kind: 'slot',
                id: 'record-title',
                role: 'The name of the record.',
                emphasis: 'focal',
                takes: [{ take: 'text', job: 'title' }],
                typography: 'TL3-1',
              },
              {
                kind: 'slot',
                id: 'record-status',
                role: 'The state the record is in now.',
                emphasis: 'supporting',
                takes: [{ take: 'component', job: 'show-status' }],
                optional: true,
              },
            ],
          },
          {
            kind: 'slot',
            id: 'record-facts',
            role: 'Who it belongs to, its number and when it was opened, on one line.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'caption' }],
            optional: true,
            typography: 'TL3-2',
          },
        ],
      },
      {
        kind: 'row',
        gap: 'buttons',
        align: 'center',
        children: [
          {
            kind: 'slot',
            id: 'record-more',
            role: 'Everything else that can be done, behind one control.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'more-actions' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'record-second',
            role: 'The other common decision, such as assign or snooze.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'quiet-action' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'record-decide',
            role: 'The decision most records end with, such as resolve or approve.',
            emphasis: 'primary',
            takes: [{ take: 'component', job: 'main-action' }],
            optional: true,
          },
        ],
      },
    ],
  },
  method: {
    why: 'A person first checks that this is the right record and then acts, so the name leads and the actions wait at the end of the same line.',
    keep: [
      'The name is the largest text',
      'One solid action at the end edge, one quiet one before it, and the rest behind one control',
      'The state stands beside the name',
    ],
    vary: [
      {
        what: 'actions',
        options: ['three', 'one', 'none'],
        when: 'None when the record can only be read',
      },
      {
        what: 'behaviour while the record scrolls',
        options: ['scrolls away', 'stays in view'],
        when: 'Stays in view when the decision comes at the end of a long record',
      },
    ],
    cases: {
      few: 'A name alone is enough; the line does not fill up with placeholders.',
      many: 'A third action and all after it go behind the control for more.',
      'long-text':
        'The name wraps to two lines and the actions stay on the first. The facts end in an ellipsis.',
      empty: 'A record without a name shows its kind and number instead.',
      narrow:
        'The actions move under the facts. The solid one comes first and takes the free width.',
    },
  },
};

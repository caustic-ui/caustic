// Generated from @caustic-ui/ir — do not edit by hand.
import type { FrameArchetype } from '../types.ts';

export const archetype: FrameArchetype = {
  unit: 'frame',
  id: 'master-detail-split',
  name: 'Master-Detail Split',
  family: 'review-triage',
  secondaryFamilies: ['record-detail', 'messaging'],
  summary:
    'Two panes that touch: a narrow queue of rows at the start and the chosen record beside it, each with its own scroll.',
  bestFor:
    'Work that goes through a queue one record at a time: inboxes, support tickets, issue triage, run reviews and contacts.',
  avoid: [
    'A box around every row of the queue, when a quiet fill on the chosen row is enough',
    'A second scrollbar inside a pane that already scrolls',
    'Leaving the queue to open a record, so the person loses their place',
  ],
  keywords: [
    'inbox',
    'triage',
    'master-detail',
    'tickets',
    'issues',
    'messages',
    'mail',
    'notifications',
    'contacts',
    'support',
    'helpdesk',
    'queue',
    'runs',
  ],
  sampleQueries: [
    'support ticket inbox and master-detail triage queue',
    'mail client with the open message beside the inbox',
  ],
  density: 'default',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-2', 'TL3-4'],
  mixes: [
    {
      with: 'chronological-activity-spine',
      slot: 'detail-canvas',
      relation: 'contains',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The run log or the reply history of the chosen record follows its facts below a hairline.',
    },
    {
      with: 'centered-reading-rail',
      slot: 'detail-canvas',
      relation: 'contains',
      boundary: 'space-only',
      gap: 'sections',
      note: 'Long comments and agent threads keep a reading measure inside the wide pane.',
    },
  ],
  scrollModel: 'independent-panes',
  layout: {
    kind: 'split',
    id: 'panes',
    gap: 'none',
    align: 'stretch',
    tracks: 'minmax(20rem, 22.5rem) minmax(0, 1fr)',
    collapseBelow: {
      value: 900,
      unit: 'px',
      reason:
        'Below this viewport width the index rail and the detail canvas no longer fit side by side.',
    },
    whenNarrow: 'close-sides',
    children: [
      {
        kind: 'stack',
        id: 'index-pane',
        gap: 'blocks',
        align: 'stretch',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'tray',
        border: 'hairline',
        ownScroll: true,
        children: [
          {
            kind: 'slot',
            id: 'index-tools',
            role: 'Narrows the queue by words or by state.',
            emphasis: 'chrome',
            takes: [
              { take: 'component', job: 'search' },
              { take: 'component', job: 'filter' },
            ],
            optional: true,
            sticky: true,
          },
          {
            kind: 'stack',
            gap: 'rows',
            align: 'stretch',
            children: [
              {
                kind: 'slot',
                id: 'index-rail',
                role: 'One row per record, just enough to decide which to open next.',
                emphasis: 'supporting',
                takes: [
                  { take: 'module', id: 'record-row' },
                  { take: 'module', families: ['collection'] },
                ],
                count: { min: 0, typical: 20, max: 100, lead: 'chosen' },
                whenEmpty: 'message',
              },
            ],
          },
        ],
      },
      {
        kind: 'stack',
        id: 'detail-pane',
        gap: 'divider',
        align: 'stretch',
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        ownScroll: true,
        children: [
          {
            kind: 'slot',
            id: 'detail-header',
            role: 'Names the chosen record, says its state, and offers what to do with it.',
            emphasis: 'primary',
            takes: [{ take: 'module', id: 'record-header' }],
            measure: 'measure-body',
          },
          {
            kind: 'slot',
            id: 'detail-canvas',
            role: 'What the person reads to decide: the request, its facts and what happened so far.',
            emphasis: 'focal',
            takes: [
              { take: 'module', id: 'detail-band' },
              { take: 'section', place: 'pane', id: 'chronological-activity-spine' },
              {
                take: 'section',
                place: 'pane',
                families: ['record-detail', 'review-triage', 'reading-viewer', 'messaging'],
              },
            ],
            count: { min: 1, typical: 3, max: 8 },
            whenEmpty: 'message',
            measure: 'measure-body',
            border: 'divider-top',
          },
        ],
      },
    ],
  },
  method: {
    why: 'The queue stays in sight while one record is open, so the person decides, moves on, and never has to find their place again.',
    keep: [
      'The queue and the record scroll apart from each other',
      'The chosen row takes a quiet fill and stays in view',
      'The actions of the record stand in its header, not in its row',
      'The queue is the narrow pane, and the record takes the rest',
      'Rows and bands pair as TL3-2; figures and times in them pair as TL3-4',
    ],
    vary: [
      {
        what: 'width of the queue',
        options: ['shell-list', 'shell-list-lg'],
        when: 'The wide one when rows carry a second line that decides what to open',
      },
      {
        what: 'what follows the header',
        options: ['bands of facts', 'a history', 'a conversation'],
        when: 'Whatever the person needs first to decide comes first',
      },
      {
        what: 'after a decision',
        options: ['stay on the record', 'open the next one'],
        when: 'Open the next one when most records take a single decision',
      },
    ],
    cases: {
      few: 'With one record in the queue it opens by itself, and the queue keeps its width.',
      many: 'The queue loads more rows as the person nears its end. The tools stay at the top, and the chosen row stays where it was.',
      'long-text':
        'Row titles end in an ellipsis after one line. Titles in the record wrap, and its text keeps the body measure.',
      empty:
        'An empty queue says that everything is done or that the filter hides it. The record pane says to choose a row.',
      narrow:
        'Below the shell breakpoint the queue fills the window. A record opens over it, with a way back to the same row.',
    },
  },
};

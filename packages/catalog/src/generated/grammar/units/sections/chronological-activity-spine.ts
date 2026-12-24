// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'chronological-activity-spine',
  name: 'Chronological Activity Spine',
  family: 'reading-viewer',
  secondaryFamilies: ['review-triage', 'messaging'],
  places: ['page', 'pane'],
  pageWidth: 'page-md',
  summary:
    'A history open on the page: events along one thin vertical line, grouped by date, with the time of each on the end edge.',
  bestFor:
    'A whole history in order: audit logs, visits, incidents, releases, the steps an agent took.',
  avoid: [
    'A box around every event instead of one quiet line that joins them',
    'Times in numerals of different widths, or colour on events that went as expected',
  ],
  keywords: [
    'timeline',
    'activity',
    'activity log',
    'audit',
    'history',
    'events',
    'deployments',
    'releases',
    'incidents',
    'status',
    'feed',
    'trace',
    'runs',
  ],
  sampleQueries: [
    'activity log',
    'show everything that happened to this account, who did it and when, day by day with the newest first',
    'every stop of a parcel on its way to the door, with the time of each',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2', 'TL3-4'],
  mixes: [
    {
      with: 'recessed-metric-well',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'Uptime or release figures stand above the history they are counted from.',
    },
    {
      with: 'master-detail-split',
      slot: 'detail-canvas',
      relation: 'nest-inside',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The steps of the chosen run stand in the record beside the queue.',
    },
    {
      with: 'sticky-rail-workspace',
      slot: 'primary-flow',
      relation: 'nest-inside',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The history scrolls while the environment or the filter stays in view.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'divider',
    align: 'stretch',
    surface: 'bg-bg',
    rung: 'ghost',
    pad: 'none',
    measure: 'measure-body',
    children: [
      {
        kind: 'slot',
        id: 'history-filter',
        role: 'Narrows the history to a person, a kind of event or a period.',
        emphasis: 'chrome',
        takes: [
          { take: 'component', job: 'filter' },
          { take: 'component', job: 'pick-date' },
        ],
        optional: true,
      },
      {
        kind: 'slot',
        id: 'event-spine',
        role: 'The events of one date, release or phase after another, the newest first.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'event-group' },
          { take: 'component', job: 'list-events' },
        ],
        count: { min: 1, typical: 3 },
        whenEmpty: 'message',
        typography: 'TL3-4',
        border: 'divider-top',
      },
    ],
  },
  method: {
    why: 'One line down the page says these things followed each other. Dates cut it into parts people remember, and times on one edge can be scanned alone.',
    keep: [
      'One thin vertical line runs through the middle of the markers, from the first event of a date to its last, and nothing else is drawn around them',
      'A new date starts below a hairline with the same space above and below it',
      'All events run in one direction of time',
      'Times share the end edge in tabular numerals',
    ],
    vary: [
      {
        what: 'order',
        options: ['newest first', 'oldest first'],
        when: 'Oldest first when the steps explain an outcome, as in a run or a postmortem',
      },
      {
        what: 'groups',
        options: ['by date', 'by release', 'none'],
        when: 'None when everything happened within one day',
      },
    ],
    cases: {
      few: 'Fewer than six events need no groups and no filter.',
      many: 'Older dates load as the reader nears the end, and the filter stays in reach at the top.',
      'long-text':
        'A sentence wraps on its own column and the vertical line grows with it. Long output folds under its event.',
      empty: 'One sentence says what will be recorded here, or that the filter hides everything.',
      narrow: 'The vertical line stays on the start edge, and each time moves under its sentence.',
    },
  },
};

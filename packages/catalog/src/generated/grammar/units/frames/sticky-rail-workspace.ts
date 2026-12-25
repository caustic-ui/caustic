// Generated from @caustic-ui/ir — do not edit by hand.
import type { FrameArchetype } from '../types.ts';

export const archetype: FrameArchetype = {
  unit: 'frame',
  id: 'sticky-rail-workspace',
  name: 'Sticky Rail Workspace',
  family: 'ledger',
  secondaryFamilies: ['record-detail', 'configuration', 'reading-viewer'],
  summary:
    'A long open column of whole sections beside a narrow surface that stays in view with a summary, the facts or an outline.',
  bestFor:
    'Checkout and upgrades, invoice reviews, the page of a resource, and long documents with an outline.',
  avoid: [
    'A surface on both sides, so neither side leads',
    'A side column that is taller than the window, so its end can never be seen',
    'A side column that slides under the top bar when it sticks',
  ],
  keywords: [
    'checkout',
    'payment',
    'cart',
    'summary',
    'sticky',
    'rail',
    'toc',
    'table of contents',
    'outline',
    'documentation',
    'reference',
    'metadata',
    'resource',
    'invoice',
    'order',
    'upgrade',
    'booking',
  ],
  sampleQueries: [
    'checkout',
    'the page of one server with its settings and history down the middle and its status, region and owner in view at the side',
    'course page with the lessons in one column and the price with the enrol button beside them',
  ],
  density: 'default',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [
    {
      with: 'borderless-ruled-flow',
      slot: 'primary-flow',
      relation: 'contains',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The topics of a form or the settings of a resource fill the column while the total or the facts stay in view.',
    },
    {
      with: 'chronological-activity-spine',
      slot: 'primary-flow',
      relation: 'contains',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The history of an invoice or a resource runs down the column beside its facts.',
    },
    {
      with: 'centered-reading-rail',
      slot: 'primary-flow',
      relation: 'contains',
      boundary: 'space-only',
      note: 'The outline stays in view beside a column of documentation.',
    },
    {
      with: 'filterable-collection-index',
      slot: 'primary-flow',
      relation: 'contains',
      boundary: 'space-only',
      note: 'The sum of the chosen records stays in view while people choose; the page takes the width page-xl.',
    },
    {
      with: 'contextual-product-shell',
      slot: 'work-stage',
      relation: 'nest-inside',
      boundary: 'space-only',
      note: 'Inside a product the column and its side stand on the stage and scroll with it.',
    },
  ],
  scrollModel: 'sticky-companion',
  pageWidth: 'page-md',
  layout: {
    kind: 'split',
    gap: 'columns',
    align: 'start',
    tracks: 'minmax(0, 1fr) minmax(12.5rem, 20rem)',
    collapseBelow: {
      value: 1024,
      unit: 'px',
      reason:
        'Below this width of the window, or of the stage it stands on, the column and its side no longer fit side by side.',
    },
    whenNarrow: 'stack',
    children: [
      {
        kind: 'stack',
        id: 'main-column',
        gap: 'divider',
        align: 'stretch',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'none',
        children: [
          {
            kind: 'slot',
            id: 'primary-flow',
            role: 'What the person fills in, decides or reads, as one or more whole sections.',
            emphasis: 'primary',
            takes: [
              { take: 'section', place: 'page', id: 'borderless-ruled-flow' },
              {
                take: 'section',
                place: 'page',
                families: ['reading-viewer', 'record-detail', 'collection', 'ledger'],
              },
              { take: 'module', id: 'detail-band' },
            ],
            count: { min: 1, typical: 1, max: 4 },
            whenEmpty: 'message',
            border: 'divider-top',
          },
        ],
      },
      {
        kind: 'slot',
        id: 'sticky-rail',
        role: 'What the column adds up to, what is true of the whole resource, or where the reader is in it.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'summary-ledger' },
          { take: 'component', job: 'list-facts' },
          { take: 'component', job: 'go-to-place' },
          { take: 'section', place: 'pane', id: 'borderless-ruled-flow' },
        ],
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        radius: 'md',
        border: 'none',
        measure: 'measure-narrow',
        typography: 'TL3-2',
        sticky: true,
      },
    ],
  },
  method: {
    why: 'A long column makes people forget what it is for. The side that stays in view keeps the total, the action or the place in sight the whole way down.',
    keep: [
      'The column rests open on the page, and only its side has a surface',
      'The side column stops below the top bar, by the height of the bar',
      'The side column holds the one solid action, or none',
      'The side column is always shorter than the window',
      'Sections part with a hairline and the same space on both sides',
    ],
    vary: [
      {
        what: 'what stays in view',
        options: ['a total with its action', 'an outline', 'the facts of the record'],
        when: 'A total when the column ends in a commitment, an outline when it is read, facts when it is looked up',
      },
      {
        what: 'surface of the side column',
        options: ['bg-surface', 'none'],
        when: 'None for an outline, which is a way through the text and not a thing of its own',
      },
      {
        what: 'page width',
        options: ['page-md', 'page-xl'],
        when: 'The wide one when the column holds records in columns',
      },
      {
        what: 'order in a narrow window',
        options: ['the side column last', 'the side column first'],
        when: 'First for an outline; last for a total, which belongs after the last answer',
      },
    ],
    cases: {
      few: 'A column shorter than the window needs no sticking; the side column stands beside it.',
      many: 'Past four sections, or eight topics in one, make steps of them and keep the same side column through all.',
      'long-text':
        'Text in the column wraps at the measure of its section. Item names in the side column wrap, and amounts stay on the first line.',
      empty:
        'With nothing chosen yet the side column says what it will add up, and its action is off with the reason.',
      narrow:
        'The side column stands under the main one and no longer sticks. In a checkout its total and action may stay at the bottom edge of the window.',
    },
  },
};

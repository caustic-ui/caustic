// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'sticky-rail-workspace',
  name: 'Sticky Rail Workspace',
  family: 'ledger',
  secondaryFamilies: ['record-detail', 'configuration', 'reading-viewer'],
  places: ['page'],
  pageWidth: 'page-md',
  summary:
    'A long open column of ruled topics beside a narrow surface that stays in view with a summary or an outline.',
  bestFor:
    'Checkout and upgrades, invoice reviews, the page of a resource, and long documents with an outline.',
  avoid: [
    'A surface on both sides, so neither side leads',
    'A side column that is taller than the window, so its end can never be seen',
    'A side column that slides under the top bar when it sticks',
  ],
  keywords: [
    'checkout',
    'summary',
    'sticky',
    'rail',
    'toc',
    'outline',
    'documentation',
    'reference',
    'metadata',
    'resource',
    'invoice',
    'order',
    'upgrade',
  ],
  sampleQueries: [
    'checkout flow with sticky order summary rail and invoice details',
    'documentation page with an outline that stays in view',
  ],
  density: 'default',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [
    {
      with: 'pinned-footer-comparison-grid',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The order follows the choice of a plan, with the total in view from the start.',
    },
    {
      with: 'centered-reading-rail',
      relation: 'companion-pane',
      boundary: 'space-only',
      gap: 'columns',
      note: 'The outline stays in view beside a column of documentation.',
    },
    {
      with: 'filterable-collection-index',
      relation: 'companion-pane',
      boundary: 'space-only',
      gap: 'columns',
      note: 'The sum of the chosen records stays in view while people choose.',
    },
  ],
  layout: {
    kind: 'split',
    gap: 'columns',
    align: 'start',
    tracks: 'minmax(0, 1fr) minmax(12.5rem, 20rem)',
    collapseBelow: {
      value: 1024,
      unit: 'px',
      reason:
        'Below this viewport width the primary flow and the sticky rail no longer fit side by side.',
    },
    whenNarrow: 'stack',
    children: [
      {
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
            id: 'primary-flow',
            role: 'What the person fills in, decides or reads, one topic after another.',
            emphasis: 'primary',
            takes: [
              { take: 'module', id: 'detail-band' },
              { take: 'module', id: 'event-group' },
              { take: 'text', job: 'body' },
            ],
            count: { min: 1, typical: 3, max: 8 },
            border: 'divider-top',
          },
        ],
      },
      {
        kind: 'slot',
        id: 'sticky-rail',
        role: 'What the column adds up to, or where the reader is in it.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'summary-ledger' },
          { take: 'component', job: 'go-to-place' },
          { take: 'component', job: 'list-facts' },
        ],
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        radius: 'md',
        border: 'none',
        measure: 'measure-narrow',
        sticky: true,
      },
    ],
  },
  method: {
    why: 'A long column makes people forget what it is for. The side that stays in view keeps the total, the action or the place in sight the whole way down.',
    keep: [
      'Only the side that stays has a surface',
      'It stops below the top bar, by the height of the bar',
      'It holds the one solid action, or none',
      'It is always shorter than the window',
      'Topics part with a hairline and the same space on both sides',
      'Headings in the column pair as TL3-1, and lines in the side column as TL3-2',
    ],
    vary: [
      {
        what: 'what stays in view',
        options: ['a total with its action', 'an outline', 'the facts of the record'],
        when: 'A total when the column ends in a commitment, an outline when it is read, facts when it is looked up',
      },
      {
        what: 'order in a narrow window',
        options: ['the side column last', 'the side column first'],
        when: 'First for an outline; last for a total, which belongs after the last answer',
      },
    ],
    cases: {
      few: 'A column shorter than the window needs no sticking; the side column stands beside it.',
      many: 'Past eight topics, make steps of them and keep the same side column through all.',
      'long-text':
        'The column wraps at the body measure. Item names in the side column wrap, and amounts stay on the first line.',
      empty:
        'With nothing chosen yet the side column says what it will add up, and its action is off with the reason.',
      narrow:
        'Below the split breakpoint the side column stands under the main one. In a checkout its total and action may stay at the bottom edge of the window.',
    },
  },
};

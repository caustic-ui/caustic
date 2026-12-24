// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'recessed-metric-well',
  name: 'Recessed Metric Well',
  family: 'analytics',
  secondaryFamilies: ['ledger'],
  places: ['page'],
  pageWidth: 'page-xl',
  summary:
    'Three or four figures in one recessed tray, then a chart or two, then the records the figures come from.',
  bestFor:
    'The first look at how something is doing: a dashboard, usage against a quota, billing, a financial summary.',
  avoid: [
    'Figures in numerals of different widths',
    'A dark band behind the column headings of the records',
    'Category colours outside the series of a chart',
  ],
  keywords: [
    'analytics',
    'dashboard',
    'metrics',
    'kpi',
    'telemetry',
    'chart',
    'report',
    'usage',
    'quota',
    'crm',
    'finance',
  ],
  sampleQueries: [
    'a dashboard with analytics, charts and filters',
    'usage overview with key figures and the latest invoices',
  ],
  density: 'default',
  surfaceMode: 'M2/M3',
  typographyPairings: ['TL3-3', 'TL3-4'],
  mixes: [
    {
      with: 'filterable-collection-index',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'When people work on the records and do not only read them, a searchable collection follows.',
    },
    {
      with: 'chronological-activity-spine',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The events that moved the figures follow, open on the page.',
    },
    {
      with: 'borderless-ruled-flow',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The limits and alerts behind the figures follow as settings.',
    },
    {
      with: 'contextual-product-shell',
      slot: 'work-stage',
      relation: 'nest-inside',
      boundary: 'pane-hairline',
      note: 'The figures fill the stage of a product shell when its metrics are open.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'cards',
    align: 'stretch',
    children: [
      {
        kind: 'grid',
        id: 'kpi-tray',
        flow: 'even',
        columns: { minWidth: 'var(--cs-shell-sidebar-md)' },
        gap: 'bento-tiles',
        align: 'stretch',
        surface: 'bg-bg-sunken',
        rung: 'soft',
        pad: 'tray',
        radius: 'lg',
        border: 'concentric-tray',
        children: [
          {
            kind: 'slot',
            id: 'kpi-figures',
            role: 'The figures people check first, the most important one at the start.',
            emphasis: 'focal',
            takes: [{ take: 'module', id: 'metric-figure' }],
            count: { min: 3, typical: 4, max: 4, lead: 'first' },
          },
        ],
      },
      {
        kind: 'grid',
        flow: 'even',
        columns: { minWidth: 'var(--cs-shell-list-lg)' },
        gap: 'cards',
        align: 'stretch',
        children: [
          {
            kind: 'slot',
            id: 'chart-sheet',
            role: 'How the figures moved over time, or what they are made of.',
            emphasis: 'primary',
            takes: [{ take: 'module', id: 'chart-panel' }],
            count: { min: 0, typical: 1, max: 2 },
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
      {
        kind: 'slot',
        id: 'data-grid',
        role: 'The records behind the figures, the latest or the largest first.',
        emphasis: 'supporting',
        takes: [
          { take: 'component', job: 'compare-records' },
          { take: 'component', job: 'list-records' },
        ],
        optional: true,
        whenEmpty: 'message',
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        radius: 'md',
        border: 'divider-bottom',
      },
    ],
  },
  method: {
    why: 'Figures say whether to look closer, the chart says since when, and the records say where. Each answers the question the one above it raises.',
    keep: [
      'All figures share one tray and one height',
      'Figures come first, then charts, then records',
      'Figures pair as TL3-3 and records as TL3-4, both with tabular numerals',
      'Every part shows the same period',
      'The corners step down once, from lg on the tray to md on the figures',
    ],
    vary: [
      {
        what: 'charts',
        options: ['none', 'one at full width', 'two side by side'],
        when: 'Two when they share the same periods; none when the question is only how much is left',
      },
      {
        what: 'records',
        options: ['columns', 'rows', 'none'],
        when: 'Rows with fewer than three facts per record; none when the records have a page of their own',
      },
    ],
    cases: {
      few: 'One or two figures need no tray: they stand in the heading of the page.',
      many: 'Past four figures, keep the ones people act on and move the rest next to the chart they explain.',
      'long-text':
        'Labels end in an ellipsis and figures never do. Names in the records wrap last.',
      empty:
        'Before any data, figures show a dash, the chart says when data arrives, and the records say how to send the first.',
      narrow:
        'Figures stand two in a row and then one, inside the same tray. Charts and records take the full width.',
    },
  },
};

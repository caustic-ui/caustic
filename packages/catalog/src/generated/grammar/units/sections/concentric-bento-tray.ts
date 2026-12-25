// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'concentric-bento-tray',
  name: 'Concentric Bento Tray',
  family: 'showcase',
  secondaryFamilies: ['analytics'],
  places: ['page', 'pane'],
  pageWidth: 'page-lg',
  summary:
    'A recessed tray that hugs bright tiles of unequal size, one wide tile leading and small ones around it.',
  bestFor:
    'Showing what a product can do at a glance: features, themes, integrations, or a cluster of figures with one that matters most.',
  avoid: [
    'Equal squares in every cell, so nothing leads',
    'Corners of the tiles as round as the corners of the tray',
    'Loose surfaces beside the tray',
  ],
  keywords: [
    'bento',
    'showcase',
    'gallery',
    'theme',
    'palette',
    'catalog',
    'features',
    'highlights',
    'integrations',
    'kpi',
    'tiles',
    'cluster',
    'matrix',
  ],
  sampleQueries: [
    'bento grid',
    'show five things our app does in tiles of different sizes, with the most important one large',
    'rooms, pool, spa and restaurant of a hotel in one block of large and small tiles',
  ],
  density: 'default',
  surfaceMode: 'M3',
  typographyPairings: ['TL3-1', 'TL3-3'],
  mixes: [
    {
      with: 'asymmetric-narrative-chapter',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The tray shows at a glance what the chapter above it told.',
    },
    {
      with: 'borderless-ruled-flow',
      relation: 'stack-band',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'Quiet rows of facts follow the tight tray below one hairline.',
    },
    {
      with: 'pinned-footer-comparison-grid',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'What the product can do stands above what each plan includes.',
    },
    {
      with: 'stacked-section-page',
      slot: 'body-sections',
      relation: 'nest-inside',
      boundary: 'surface-shift',
      note: 'On a landing page the tray stands between the proof and the plans.',
    },
  ],
  layout: {
    kind: 'grid',
    id: 'outer-tray',
    flow: 'bento',
    columns: { count: 3 },
    collapseBelow: {
      value: 900,
      unit: 'px',
      reason:
        'Below this width of the window, or of the pane it stands in, three tiles in a row become too narrow to read.',
    },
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
        id: 'focal-tile',
        role: 'The strongest claim with the visual that proves it.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'feature-tile' },
          { take: 'module', id: 'chart-panel' },
          { take: 'module', families: ['analytics', 'showcase'] },
        ],
        span: 2,
        measure: 'measure-body',
        typography: 'TL3-1',
      },
      {
        kind: 'slot',
        id: 'supporting-tiles',
        role: 'Smaller claims or figures that back up the large one.',
        emphasis: 'supporting',
        takes: [
          { take: 'module', id: 'feature-tile' },
          { take: 'module', id: 'metric-figure' },
        ],
        count: { min: 1, typical: 4, max: 7 },
        span: 1,
        measure: 'measure-narrow',
      },
    ],
  },
  method: {
    why: 'The tray turns many small things into one object, and the wide tile says where to start in it.',
    keep: [
      'One tile is wider than all the others and comes first',
      'The corners step down once, from lg on the tray to md on the tiles',
      'Tiles stand as close to each other as to the edge of the tray',
      'Every row of the tray is full: beside the wide tile, three columns hold one, four or seven small ones',
    ],
    vary: [
      {
        what: 'columns',
        options: ['two', 'three', 'four'],
        when: 'Two for three tiles, four only for figures that need little width',
      },
      {
        what: 'what the small tiles hold',
        options: ['claims', 'figures'],
        when: 'Figures when the tray sums up numbers, or when a real number proves the claim of the wide tile',
      },
      {
        what: 'corners',
        options: ['lg around md', 'xl around lg'],
        when: 'The larger pair when the tray is the main thing on the page',
      },
      {
        what: 'place of the wide tile',
        options: ['first row at the start', 'first row at the end'],
        when: 'At the end when the section above has its visual at the start',
      },
    ],
    cases: {
      few: 'The wide tile and one small one fill a single row. A single tile needs no tray.',
      many: 'Past eight tiles, make two trays with a heading each, or show the rest on a page of their own.',
      'long-text':
        'The tiles of a row grow together to the height of the tallest. A claim too long for a small tile moves to the wide one.',
      empty:
        'A tile without content is left out, and the wide tile takes its cell so the row stays full.',
      narrow:
        'The tiles stand in one column inside the tray, the wide one first, with the same space between them.',
    },
  },
};

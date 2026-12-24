// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'chart-panel',
  name: 'Chart Panel',
  family: 'analytics',
  summary:
    'A title that says what the data shows, a switch for the period, the chart, and a note on where the data comes from.',
  bestFor:
    'One question about numbers answered by a curve or bars: a trend, a share. Not a hierarchy or a map.',
  avoid: [
    'Category colours on anything but the series of the chart',
    'Two charts with different scales on one surface',
  ],
  keywords: [
    'chart',
    'graph',
    'trend',
    'series',
    'line chart',
    'bar chart',
    'visualization',
    'telemetry',
  ],
  sampleQueries: [
    'line chart',
    'how the number of visitors changed over the last twelve weeks, with a switch to days',
    'rainfall per month as bars, compared with the year before',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'header-body',
    align: 'stretch',
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
    radius: 'md',
    children: [
      {
        kind: 'row',
        gap: 'header-items',
        spread: 'between',
        align: 'start',
        wrap: true,
        children: [
          {
            kind: 'stack',
            gap: 'title-desc',
            children: [
              {
                kind: 'slot',
                id: 'chart-title',
                role: 'What is measured.',
                emphasis: 'primary',
                takes: [{ take: 'text', job: 'title' }],
              },
              {
                kind: 'slot',
                id: 'chart-reading',
                role: 'What the chart shows, in one sentence, for people who do not read the curve.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'description' }],
                optional: true,
              },
            ],
          },
          {
            kind: 'slot',
            id: 'chart-range',
            role: 'Changes the period or the unit of the chart.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'pick-view' },
              { take: 'component', job: 'pick-date' },
            ],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'chart',
        role: 'The data as a chart, or as rows of period and value where no chart can be drawn.',
        emphasis: 'focal',
        takes: [
          { take: 'component', job: 'show-chart' },
          { take: 'component', job: 'compare-records' },
        ],
        whenEmpty: 'message',
      },
      {
        kind: 'slot',
        id: 'chart-source',
        role: 'Where the data comes from and when it was last updated.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'note' }],
        optional: true,
        whenEmpty: 'hide',
      },
    ],
  },
  method: {
    why: 'A chart needs a question before it and a source after it, or people read a shape and guess the meaning.',
    keep: [
      'The title and its reading stand above the chart',
      'Each series keeps its category colour when others are hidden or sorted',
      'The chart spans the surface, about twice as wide as tall at half width and three times at full width',
      'The surface keeps its height while the period changes',
    ],
    vary: [
      {
        what: 'series names',
        options: ['at the end of each line', 'in a row under the title'],
        when: 'In a row when lines end so close together that their names would touch',
      },
      {
        what: 'width',
        options: ['full', 'half beside another chart'],
        when: 'Half when two charts share the same periods and are read together',
      },
    ],
    cases: {
      few: 'With fewer than three points, write the values as rows instead of drawing a line.',
      many: 'More series than there are category colours: show the largest ones and put the rest together as one.',
      'long-text':
        'The reading wraps, and the switch moves below it. Series names end in an ellipsis.',
      empty:
        'The surface keeps its height and says when data will arrive, or that the chosen period has none.',
      narrow:
        'The switch stands under the title, and the chart keeps its height and shows fewer marks on its axis.',
    },
  },
};

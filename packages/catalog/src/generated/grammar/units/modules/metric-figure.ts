// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'metric-figure',
  name: 'Metric Figure',
  family: 'analytics',
  secondaryFamilies: ['proof'],
  summary: 'A small label, one large number under it, and how the number changed.',
  bestFor: 'One number in a group of numbers: revenue, uptime, usage against a quota.',
  avoid: [
    'A chart too small to read inside the same surface',
    'Colour on the number itself, when only the change has a good or bad direction',
  ],
  keywords: ['kpi', 'stat', 'metric', 'number', 'figure', 'delta', 'usage', 'quota'],
  sampleQueries: [
    'kpi card',
    'how many people signed up this week and whether that is more than the week before',
    'one large number for the average waiting time in the emergency room',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-3'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'title-desc',
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
    radius: 'md',
    children: [
      {
        kind: 'slot',
        id: 'metric-label',
        role: 'What is counted, and over which period.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'eyebrow' }],
      },
      {
        kind: 'slot',
        id: 'metric-value',
        role: 'The number with its unit.',
        emphasis: 'focal',
        takes: [{ take: 'text', job: 'figure' }],
        whenEmpty: 'keep-space',
      },
      {
        kind: 'slot',
        id: 'metric-change',
        role: 'How far the number moved since the period before, or how much of the limit it takes.',
        emphasis: 'supporting',
        takes: [
          { take: 'text', job: 'note' },
          { take: 'component', job: 'show-progress' },
        ],
        optional: true,
        whenEmpty: 'keep-space',
      },
    ],
  },
  method: {
    why: 'A glance takes in one number at a time, so each has a surface to itself and says what it counts before it says how much.',
    keep: [
      'The number is the largest text and is never cut',
      'Numerals are tabular and light, so neighbours line up without shouting',
      'All three lines start on the start edge',
    ],
    vary: [
      {
        what: 'third line',
        options: ['change since the period before', 'share of a limit', 'none'],
        when: 'The share of a limit when the number has one; none in the whole group when no number has a period before',
      },
      {
        what: 'surface',
        options: ['bg-surface', 'none'],
        when: 'None when the number stands alone in a header instead of in a tray',
      },
    ],
    cases: {
      few: 'A single number does not need a group: it moves into the heading of what it describes.',
      many: 'One module holds one number. A second number is a second module, not a second line.',
      'long-text':
        'The label ends in an ellipsis after one line. A long number is shortened by unit, such as 1.2M, with the full value on hover.',
      empty:
        'A dash stands for a number that is not known yet. Zero is a value and is written as zero.',
      narrow: 'The number steps down one text size, and the three lines stay in order.',
    },
  },
};

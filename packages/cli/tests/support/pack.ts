// A small archetype pack: a section with a slot of its own and the module that stands in it, about something no core
// archetype mentions, so a test can ask for them by words.
import type { ModuleArchetype, SectionArchetype } from '@caustic-ui/catalog';

const method = {
  why: 'People look for the next high water first.',
  keep: ['The next high water leads'],
  vary: [],
  cases: {
    few: 'One level still takes the full width.',
    many: 'Show the levels of one day.',
    'long-text': 'The name of the harbour wraps.',
    empty: 'Say when the first level is measured.',
    narrow: 'One column in the same order.',
  },
} as const;
const shared = {
  family: 'analytics',
  avoid: ['A level without its time'],
  density: 'compact',
  typographyPairings: ['TL3-3'],
  method,
} as const;

const section: SectionArchetype = {
  ...shared,
  unit: 'section',
  id: 'pack-tide-overview',
  name: 'Pack Tide Overview',
  summary: 'The tide levels of one harbour, the next high water first.',
  bestFor: 'Tide levels of a harbour.',
  keywords: ['tide', 'harbour', 'levels'],
  sampleQueries: ['tide levels of a harbour'],
  surfaceMode: 'M1',
  places: ['page'],
  pageWidth: 'page-lg',
  mixes: [
    {
      with: 'recessed-metric-well',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The figures of the harbour follow.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'blocks',
    children: [
      {
        kind: 'slot',
        id: 'tide-levels',
        role: 'The levels of the day.',
        emphasis: 'focal',
        takes: [{ take: 'module', id: 'pack-tide-level' }],
        count: { min: 1, typical: 4 },
      },
      {
        kind: 'slot',
        id: 'tide-day',
        role: 'Changes the day.',
        emphasis: 'supporting',
        takes: [{ take: 'component', job: 'pick-date' }],
        optional: true,
      },
    ],
  },
};
const module: ModuleArchetype = {
  ...shared,
  unit: 'module',
  id: 'pack-tide-level',
  name: 'Pack Tide Level',
  summary: 'One tide level with its time.',
  bestFor: 'One level of the tide.',
  keywords: ['tide', 'water', 'height'],
  sampleQueries: ['one tide level'],
  surfaceMode: 'M2',
  mixes: [],
  layout: {
    kind: 'slot',
    id: 'level',
    role: 'The height of the water.',
    emphasis: 'focal',
    takes: [{ take: 'text', job: 'figure' }],
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
  },
};

export const PACK_ARCHETYPES: readonly [SectionArchetype, ModuleArchetype] = [section, module];

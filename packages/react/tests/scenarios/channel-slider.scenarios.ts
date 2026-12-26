import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'hex space',
    props: {
      defaultSpace: 'hex',
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          'data-space': 'hex',
        },
      },
    ],
  },
  {
    name: 'the channels have English names by default',
    steps: [],
    expect: [{ named: 'Lightness' }, { named: 'Chroma' }, { named: 'Hue' }],
  },
  {
    name: 'given names replace them, and a key left out keeps its default',
    props: { defaultSpace: 'hsl', labels: { lightness: 'Helligkeit', saturation: 'Sättigung' } },
    steps: [],
    expect: [{ named: 'Hue' }, { named: 'Sättigung' }, { named: 'Helligkeit' }],
  },
  {
    name: 'the hex field takes a given name',
    props: { defaultSpace: 'hex', labels: { hex: 'Hexwert' } },
    steps: [],
    expect: [{ named: 'Hexwert' }],
  },
] satisfies Scenario[];

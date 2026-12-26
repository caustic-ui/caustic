import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'remove deletes a track',
    steps: [
      {
        do: 'click',
        slot: 'remove',
      },
    ],
    expect: [
      {
        event: 'onTracksChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'the heading names the group',
    props: { heading: 'Spalten' },
    steps: [],
    expect: [{ named: 'Spalten' }, { slot: 'root', attr: { 'aria-label': null } }],
  },
  {
    name: 'aria-label names the group instead of the heading',
    props: { 'aria-label': 'Rasterspalten' },
    steps: [],
    expect: [{ slot: 'root', attr: { 'aria-label': 'Rasterspalten', 'aria-labelledby': null } }],
  },
] satisfies Scenario[];

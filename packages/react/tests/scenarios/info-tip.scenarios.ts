import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'a press opens the panel',
    steps: [{ do: 'click', slot: 'root' }],
    expect: [{ slot: 'root', attr: { 'aria-expanded': 'true' } }],
  },
  {
    name: 'a hover alone does not open it',
    steps: [{ do: 'hover', slot: 'root' }],
    expect: [{ slot: 'root', attr: { 'aria-expanded': 'false' } }],
  },
  {
    name: 'Escape closes the panel',
    steps: [
      { do: 'click', slot: 'root' },
      { do: 'press', key: 'Escape' },
    ],
    expect: [{ slot: 'root', attr: { 'aria-expanded': 'false' } }],
  },
] satisfies Scenario[];

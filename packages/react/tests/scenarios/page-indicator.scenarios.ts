import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'pressing a bar selects that page',
    steps: [{ do: 'click', slot: 'bar', nth: 2 }],
    expect: [{ event: 'onValueChange', calls: 1, args: [2] }],
  },
  {
    name: 'the next button advances one page',
    steps: [{ do: 'click', slot: 'next' }],
    expect: [{ event: 'onValueChange', calls: 1, args: [1] }],
  },
  {
    name: 'the arrow keys move between pages',
    steps: [
      { do: 'focus', slot: 'bar', nth: 0 },
      { do: 'press', key: 'ArrowRight' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: [1] }],
  },
  {
    name: 'End selects the last page',
    steps: [
      { do: 'focus', slot: 'bar', nth: 0 },
      { do: 'press', key: 'End' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: [2] }],
  },
] satisfies Scenario[];

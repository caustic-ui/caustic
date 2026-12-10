import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'ArrowDown moves the active option',
    steps: [{ do: 'press', key: 'ArrowDown' }],
    expect: [{ event: 'onActiveIndexChange', calls: 1, args: [1] }],
  },
  {
    name: 'Enter chooses the active option',
    steps: [{ do: 'press', key: 'Enter' }],
    expect: [{ event: 'onSelect', calls: 1 }],
  },
  {
    name: 'Escape asks to close',
    steps: [{ do: 'press', key: 'Escape' }],
    expect: [{ event: 'onOpenChange', calls: 1, args: [false] }],
  },
  {
    name: 'a press on an option chooses it',
    steps: [{ do: 'click', slot: 'option', nth: 2 }],
    expect: [{ event: 'onSelect', calls: 1 }],
  },
] satisfies Scenario[];

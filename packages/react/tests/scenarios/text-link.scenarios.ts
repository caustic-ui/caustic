import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'a press runs the action',
    steps: [{ do: 'click', slot: 'root' }],
    expect: [{ event: 'onClick', calls: 1 }],
  },
] satisfies Scenario[];

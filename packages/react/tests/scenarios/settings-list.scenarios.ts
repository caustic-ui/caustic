import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'leadReveal hover marks the lead as revealed on hover',
    props: { leadReveal: 'hover' },
    steps: [],
    expect: [{ slot: 'row-lead', attr: { 'data-reveal': 'hover' } }],
  },
] satisfies Scenario[];

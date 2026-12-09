import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'labelStyle text marks the label as a sentence',
    props: { label: 'Model changed to Sonnet', labelStyle: 'text' },
    steps: [],
    expect: [{ slot: 'label', attr: { 'data-label-style': 'text' } }],
  },
  {
    name: 'the label is a kicker by default',
    props: { label: 'Options' },
    steps: [],
    expect: [{ slot: 'label', attr: { 'data-label-style': 'kicker' } }],
  },
] satisfies Scenario[];

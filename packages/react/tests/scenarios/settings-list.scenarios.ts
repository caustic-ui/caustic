import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'leadReveal hover marks the lead as revealed on hover',
    props: { leadReveal: 'hover' },
    steps: [],
    expect: [{ slot: 'row-lead', attr: { 'data-reveal': 'hover' } }],
  },
  {
    name: 'an end action that does not fit beside the title goes under the description',
    props: { className: 'max-w-popover-md', endLabel: 'Import from another workspace' },
    steps: [],
    expect: [{ slot: 'header', attr: { 'data-stacked': 'true' } }, { inView: 'end' }],
  },
  {
    name: 'a short end action stays beside the title at the same width',
    props: { className: 'max-w-popover-md' },
    steps: [],
    expect: [{ slot: 'header', attr: { 'data-stacked': null } }],
  },
] satisfies Scenario[];

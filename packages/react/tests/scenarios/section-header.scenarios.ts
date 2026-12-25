import type { Scenario } from '../scenario-types.ts';

// 280px wide: no room for the 160px a title keeps, the gap and this action.
const narrow = 'max-w-popover-md';
const action = 'Import from another workspace';

export const scenarios = [
  {
    name: 'an action that does not fit beside the title goes under the description',
    props: { className: narrow, action },
    steps: [],
    expect: [{ attr: { 'data-stacked': 'true' } }, { visible: 'action' }],
  },
  {
    name: 'a short action stays beside the title at the same width',
    props: { className: narrow },
    steps: [],
    expect: [{ attr: { 'data-stacked': null } }],
  },
  {
    name: 'the action returns beside the title when the header gets wider',
    props: { className: narrow, action },
    steps: [{ do: 'update', props: { className: 'max-w-full' } }],
    expect: [{ attr: { 'data-stacked': null } }],
  },
  {
    name: 'the action leaves the title when the header gets narrower',
    props: { action },
    steps: [{ do: 'update', props: { className: narrow } }],
    expect: [{ attr: { 'data-stacked': 'true' } }],
  },
] satisfies Scenario[];

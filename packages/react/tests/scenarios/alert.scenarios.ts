import type { Scenario } from '../scenario-types.ts';

// 280px wide: no room for the 160px the message keeps and this action.
const narrow = 'max-w-popover-md';
const actions = [{ label: 'Open review' }];

export const scenarios = [
  {
    name: 'dismiss',
    props: {
      dismissible: true,
      dismissLabel: 'Dismiss',
    },
    steps: [
      {
        do: 'click',
        slot: 'dismiss',
      },
    ],
    expect: [
      {
        event: 'onDismiss',
        calls: 1,
      },
    ],
  },
  {
    name: 'actions that do not fit beside the message go under it',
    props: { className: narrow, actions },
    steps: [],
    expect: [{ attr: { 'data-stacked': 'true' } }, { inView: 'action' }],
  },
  {
    name: 'the actions return beside the message when the alert gets wider',
    props: { className: narrow, actions },
    steps: [{ do: 'update', props: { className: 'max-w-full' } }],
    expect: [{ attr: { 'data-stacked': null } }],
  },
  {
    name: 'a short action stays beside the message at the same width',
    props: { className: narrow, actions: [{ label: 'Retry' }] },
    steps: [],
    expect: [{ attr: { 'data-stacked': null } }],
  },
] satisfies Scenario[];

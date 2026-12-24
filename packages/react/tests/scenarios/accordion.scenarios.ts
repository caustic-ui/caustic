import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'click opens an item',
    props: {
      type: 'single',
      collapsible: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['agent'],
      },
      {
        slot: 'trigger',
        attr: {
          'aria-expanded': 'true',
        },
      },
    ],
  },
  {
    name: 'Enter toggles an open item closed',
    props: {
      type: 'single',
      collapsible: true,
      defaultValue: 'agent',
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [''],
      },
      {
        slot: 'trigger',
        attr: {
          'aria-expanded': 'false',
        },
      },
    ],
  },
  {
    name: 'disabled ignores clicks',
    props: {
      disabled: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 0,
      },
    ],
  },
  {
    name: 'revealOn attention opens an item when none is open, and clearing it does not close it',
    props: { type: 'single' },
    steps: [
      { do: 'update', props: { revealOn: 'attention' } },
      { do: 'update', props: { revealOn: null } },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: ['themes'] }],
  },
  {
    name: 'revealOn attention does not close the item the person has open',
    props: { type: 'single', defaultValue: 'agent' },
    steps: [{ do: 'update', props: { revealOn: 'attention' } }],
    expect: [
      { event: 'onValueChange', calls: 0 },
      { slot: 'trigger', attr: { 'aria-expanded': 'true' } },
    ],
  },
  {
    name: 'revealOn navigate shows the item a link leads to',
    props: { type: 'single', defaultValue: 'agent' },
    steps: [{ do: 'update', props: { revealOn: 'navigate' } }],
    expect: [{ event: 'onValueChange', calls: 1, args: ['themes'] }],
  },
  {
    name: 'revealOn adds to the open items of a multiple accordion',
    props: { type: 'multiple', defaultValue: ['agent'] },
    steps: [{ do: 'update', props: { revealOn: 'attention' } }],
    expect: [{ event: 'onValueChange', calls: 1, args: [['agent', 'themes']] }],
  },
] satisfies Scenario[];

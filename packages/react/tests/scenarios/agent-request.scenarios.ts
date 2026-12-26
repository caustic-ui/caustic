import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'busy disables the actions and marks the root busy',
    props: { busy: true, busyLabel: 'Sending' },
    steps: [],
    expect: [
      { slot: 'root', attr: { 'aria-busy': 'true' } },
      { slot: 'action', attr: { disabled: '' } },
      { slot: 'status', attr: { role: 'status' } },
    ],
  },
  {
    name: 'a disabled action does not report',
    props: { busy: true },
    steps: [{ do: 'click', slot: 'action' }],
    expect: [{ event: 'onAction', calls: 0 }],
  },
  {
    name: 'Build it',
    steps: [
      {
        do: 'click',
        slot: 'action',
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['build'],
      },
    ],
  },
  {
    name: 'Edit plan',
    steps: [
      {
        do: 'click',
        slot: 'action',
        nth: 1,
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['edit'],
      },
    ],
  },
  {
    name: 'review: Approve all',
    props: {
      kind: 'review',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
        nth: -1,
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['approve'],
      },
    ],
  },
  {
    name: 'review: Reject',
    props: {
      kind: 'review',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['reject'],
      },
    ],
  },
  {
    name: 'review is a non-modal dialog',
    props: {
      kind: 'review',
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          role: 'dialog',
          'aria-modal': 'false',
        },
      },
    ],
  },
  {
    name: 'permission: Deny first',
    props: {
      kind: 'permission',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['deny'],
      },
    ],
  },
  {
    name: 'permission: Always for this project',
    props: {
      kind: 'permission',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
        nth: 1,
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['always'],
      },
    ],
  },
  {
    name: 'permission: Allow once last',
    props: {
      kind: 'permission',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
        nth: -1,
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['once'],
      },
    ],
  },
  {
    name: 'question: Deny first',
    props: {
      kind: 'question',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['deny'],
      },
    ],
  },
  {
    name: 'question: Answer last',
    props: {
      kind: 'question',
    },
    steps: [
      {
        do: 'click',
        slot: 'action',
        nth: -1,
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: ['answer'],
      },
    ],
  },
  {
    name: 'the record has no actions',
    props: {
      kind: 'permission',
      status: 'allowed',
    },
    steps: [],
    expect: [
      {
        hidden: 'footer',
      },
    ],
  },
  {
    name: 'a proposal without a lead keeps a hidden one',
    props: { kind: 'proposal' },
    steps: [],
    expect: [{ slot: 'title', text: 'Proposal: Add saved cards' }],
  },
  {
    name: 'an empty lead drops the hidden one',
    props: { kind: 'proposal', lead: '' },
    steps: [],
    expect: [{ slot: 'title', text: 'Add saved cards' }],
  },
  {
    name: 'a given lead is written',
    props: { kind: 'proposal', lead: 'Vorschlag' },
    steps: [],
    expect: [{ slot: 'title', text: 'Vorschlag: Add saved cards' }],
  },
] satisfies Scenario[];

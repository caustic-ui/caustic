import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'hunk Accept decides',
    props: {
      decision: 'pending',
    },
    steps: [
      {
        do: 'click',
        slot: 'hunk-accept',
      },
    ],
    expect: [
      {
        event: 'onDecide',
        args: ['accepted'],
      },
    ],
  },
  {
    name: 'hunk Reject decides',
    props: {
      decision: 'pending',
    },
    steps: [
      {
        do: 'click',
        slot: 'hunk-reject',
      },
    ],
    expect: [
      {
        event: 'onDecide',
        args: ['rejected'],
      },
    ],
  },
  {
    name: 'a decided hunk shows its button pressed',
    props: {
      decision: 'accepted',
    },
    steps: [],
    expect: [
      {
        slot: 'hunk-accept',
        attr: {
          'aria-pressed': 'true',
        },
      },
      {
        slot: 'hunk-reject',
        attr: {
          'aria-pressed': 'false',
        },
      },
      {
        slot: 'hunk',
        attr: {
          'data-decision': 'accepted',
        },
      },
    ],
  },
  {
    name: 'line comment button reports',
    props: {
      decision: 'pending',
    },
    steps: [
      {
        do: 'click',
        slot: 'comment-add',
      },
    ],
    expect: [
      {
        event: 'onComment',
        calls: 1,
      },
    ],
  },
  {
    name: 'Accept reports',
    steps: [
      {
        do: 'click',
        slot: 'accept',
      },
    ],
    expect: [
      {
        event: 'onAccept',
        calls: 1,
      },
    ],
  },
  {
    name: 'split shows two columns when there is room',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [],
    expect: [
      { attr: { 'data-layout': 'split', 'data-wrap': 'true' } },
      { slot: 'table', attr: { role: 'table' } },
      { visible: 'table' },
    ],
  },
  {
    name: 'split draws one column when it gets narrow',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [{ do: 'update', props: { room: 'narrow' } }],
    expect: [{ attr: { 'data-layout': null, 'data-wrap': null } }, { visible: 'line' }],
  },
  {
    name: 'split starts in one column when it is narrow and follows the room',
    props: { decision: 'pending', layout: 'split', room: 'narrow' },
    steps: [{ do: 'update', props: { room: 'wide' } }],
    expect: [{ attr: { 'data-layout': 'split' } }],
  },
  {
    name: 'split keeps its layout and the focus while focus is inside',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [
      { do: 'focus', slot: 'comment-add' },
      { do: 'update', props: { room: 'narrow' } },
    ],
    expect: [{ attr: { 'data-layout': 'split' } }, { focused: 'comment-add' }],
  },
  {
    name: 'split takes the layout of its width when focus leaves the lines',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [
      { do: 'focus', slot: 'comment-add' },
      { do: 'update', props: { room: 'narrow' } },
      { do: 'focus', slot: 'accept' },
    ],
    expect: [{ attr: { 'data-layout': null } }, { focused: 'accept' }],
  },
  {
    name: 'split hunk Accept decides once',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [{ do: 'click', slot: 'hunk-accept' }],
    expect: [
      { attr: { 'data-layout': 'split' } },
      { event: 'onDecide', args: ['accepted'], calls: 1 },
    ],
  },
  {
    name: 'split line comment button reports once',
    props: { decision: 'pending', layout: 'split', room: 'wide' },
    steps: [{ do: 'click', slot: 'comment-add' }],
    expect: [{ attr: { 'data-layout': 'split' } }, { event: 'onComment', calls: 1 }],
  },
] satisfies Scenario[];

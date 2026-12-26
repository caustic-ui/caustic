import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'typing fills and advances',
    steps: [
      {
        do: 'focus',
        slot: 'cell',
      },
      {
        do: 'type',
        text: '42',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['42'],
      },
    ],
  },
  {
    name: 'complete code fires onComplete',
    props: {
      length: 3,
    },
    steps: [
      {
        do: 'focus',
        slot: 'cell',
      },
      {
        do: 'type',
        text: '123',
      },
    ],
    expect: [
      {
        event: 'onComplete',
        args: ['123'],
      },
    ],
  },
  {
    name: 'Backspace on an empty cell steps back and clears',
    steps: [
      {
        do: 'focus',
        slot: 'cell',
      },
      {
        do: 'type',
        text: '42',
      },
      {
        do: 'press',
        key: 'Backspace',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['4'],
      },
    ],
  },
  {
    name: 'the first empty cell carries the caret mark',
    steps: [],
    expect: [
      {
        slot: 'cell',
        attr: {
          'data-current': 'true',
        },
      },
    ],
  },
  {
    name: 'non-digits are rejected',
    steps: [
      {
        do: 'focus',
        slot: 'cell',
      },
      {
        do: 'type',
        text: 'a',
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
    name: 'the cells have an English group name by default',
    steps: [],
    expect: [{ slot: 'root', attr: { 'aria-label': 'Verification code' } }],
  },
  {
    name: 'aria-label names the group',
    props: { 'aria-label': 'Prüfcode' },
    steps: [],
    expect: [{ slot: 'root', attr: { 'aria-label': 'Prüfcode' } }],
  },
] satisfies Scenario[];

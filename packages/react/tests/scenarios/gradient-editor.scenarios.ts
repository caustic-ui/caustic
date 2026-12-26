import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'invalid angle is marked',
    props: {
      invalid: {
        angle: true,
      },
    },
    steps: [],
    expect: [
      {
        slot: 'angle-field',
        attr: {
          'data-invalid': 'true',
        },
      },
    ],
  },
  {
    name: 'type switch can be hidden',
    props: {
      showTypeSwitch: false,
    },
    steps: [],
    expect: [
      {
        hidden: 'type',
      },
    ],
  },
  {
    name: 'focus reports the field',
    steps: [
      {
        do: 'focus',
        slot: 'angle-field',
      },
    ],
    expect: [
      {
        event: 'onFieldFocus',
        args: [
          {
            field: 'angle',
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'readOnly editor is busy',
    props: {
      readOnly: {
        angle: true,
      },
    },
    steps: [],
    expect: [
      {
        slot: 'angle-field',
        attr: {
          'aria-busy': 'true',
        },
      },
    ],
  },
  {
    name: 'add stop',
    steps: [
      {
        do: 'click',
        slot: 'add',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'flip swaps handles',
    steps: [
      {
        do: 'click',
        slot: 'flip',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'ArrowRight moves the start handle',
    steps: [
      {
        do: 'focus',
        slot: 'handle-start',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'disabled ignores add',
    props: {
      disabled: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'add',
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
    name: 'ArrowRight moves a strip stop',
    steps: [
      {
        do: 'focus',
        slot: 'strip-stop',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'strip click selects a stop',
    steps: [
      {
        do: 'click',
        slot: 'strip-stop',
      },
    ],
    expect: [
      {
        event: 'onSelectedChange',
        args: [0],
      },
    ],
  },
  {
    name: 'disabled strip ignores keys',
    props: {
      disabled: {
        stopPosition: true,
      },
    },
    steps: [
      {
        do: 'focus',
        slot: 'strip-stop',
      },
      {
        do: 'press',
        key: 'ArrowRight',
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
    name: 'labels.stops names the strip',
    steps: [],
    expect: [{ slot: 'strip', attr: { 'aria-label': 'Stops' } }],
  },
] satisfies Scenario[];

import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'ArrowRight steps up',
    props: {
      defaultValue: 50,
      min: 0,
      max: 100,
      step: 1,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [51],
      },
    ],
  },
  {
    name: 'Shift+ArrowLeft steps down by ten',
    props: {
      defaultValue: 50,
      min: 0,
      max: 100,
      step: 1,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
      },
      {
        do: 'press',
        key: 'Shift+ArrowLeft',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [40],
      },
    ],
  },
  {
    name: 'End jumps to max',
    props: {
      defaultValue: 50,
      min: 0,
      max: 100,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [100],
      },
    ],
  },
  {
    name: 'Home jumps to min',
    props: {
      defaultValue: 50,
      min: 0,
      max: 100,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
      },
      {
        do: 'press',
        key: 'Home',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [0],
      },
    ],
  },
  {
    name: 'PageUp steps by ten',
    props: {
      defaultValue: 50,
      min: 0,
      max: 100,
      step: 1,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
      },
      {
        do: 'press',
        key: 'PageUp',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [60],
      },
    ],
  },
  {
    name: 'disabled ignores keys',
    props: {
      defaultValue: 50,
      disabled: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'thumb',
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
    name: 'row release: field Enter commits once',
    props: {
      label: 'Opacity',
      field: true,
      commitMode: 'release',
      defaultValue: 50,
    },
    steps: [
      {
        do: 'click',
        slot: 'field',
      },
      {
        do: 'press',
        key: 'Control+A',
      },
      {
        do: 'type',
        text: '30',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [30],
        calls: 1,
      },
    ],
  },
  {
    name: 'row readOnly ignores keys',
    props: {
      label: 'Opacity',
      field: true,
      readOnly: true,
      defaultValue: 50,
    },
    steps: [
      {
        do: 'focus',
        slot: 'field',
      },
      {
        do: 'press',
        key: 'ArrowUp',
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
    name: 'levels: ArrowRight steps up',
    props: {
      levels: ['Low', 'Medium', 'High', 'Max'],
      defaultValue: 2,
    },
    steps: [
      {
        do: 'focus',
        slot: 'control',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [3],
      },
    ],
  },
  {
    name: 'levels: Home goes to the first level',
    props: {
      levels: ['Low', 'Medium', 'High', 'Max'],
      defaultValue: 2,
    },
    steps: [
      {
        do: 'focus',
        slot: 'control',
      },
      {
        do: 'press',
        key: 'Home',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [0],
      },
    ],
  },
  {
    name: 'levels: End goes to the last level',
    props: {
      levels: ['Low', 'Medium', 'High', 'Max'],
      defaultValue: 2,
    },
    steps: [
      {
        do: 'focus',
        slot: 'control',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [3],
      },
    ],
  },
  {
    name: 'levels: disabled ignores keys',
    props: {
      levels: ['Low', 'Medium', 'High', 'Max'],
      defaultValue: 2,
      disabled: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'control',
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
] satisfies Scenario[];

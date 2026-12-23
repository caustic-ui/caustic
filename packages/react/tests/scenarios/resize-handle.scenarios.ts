import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'ArrowRight grows by step',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [328],
      },
      {
        slot: 'root',
        attr: {
          'aria-valuenow': '328',
        },
      },
    ],
  },
  {
    name: 'ArrowLeft shrinks by step',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowLeft',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [312],
      },
    ],
  },
  {
    name: 'Shift+ArrowRight grows by the large step',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'Shift+ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [352],
      },
    ],
  },
  {
    name: 'Home jumps to min',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'Home',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [240],
      },
    ],
  },
  {
    name: 'End jumps to max',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [480],
      },
    ],
  },
  {
    name: 'a step past max clamps',
    props: {
      defaultValue: 476,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [480],
      },
    ],
  },
  {
    name: 'no change at the bound is silent',
    props: {
      defaultValue: 480,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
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
    name: 'reverse flips the arrows',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      reverse: true,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowLeft',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [328],
      },
    ],
  },
  {
    name: 'horizontal uses ArrowDown to grow',
    props: {
      orientation: 'horizontal',
      defaultValue: 200,
      min: 120,
      max: 400,
      label: 'Panel height',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [208],
      },
    ],
  },
  {
    name: 'horizontal ignores ArrowRight',
    props: {
      orientation: 'horizontal',
      defaultValue: 200,
      min: 120,
      max: 400,
      label: 'Panel height',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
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
    name: 'dragging right grows',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'drag',
        slot: 'root',
        by: {
          x: 40,
          y: 0,
        },
      },
    ],
    expect: [
      {
        event: 'onResizeStart',
        args: [320],
      },
      {
        event: 'onValueChange',
        args: [360],
      },
      {
        event: 'onResizeEnd',
        args: [360],
      },
    ],
  },
  {
    name: 'dragging past max clamps',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'drag',
        slot: 'root',
        by: {
          x: 400,
          y: 0,
        },
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [480],
      },
    ],
  },
  {
    name: 'double-click resets',
    props: {
      defaultValue: 400,
      min: 240,
      max: 480,
      resetValue: 320,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'dblclick',
        slot: 'root',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [320],
      },
    ],
  },
  {
    name: 'ARIA separator values',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
      controls: 'panel',
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          role: 'separator',
          'aria-orientation': 'vertical',
          'aria-valuenow': '320',
          'aria-valuemin': '240',
          'aria-valuemax': '480',
          'aria-valuetext': null,
          'aria-label': 'Panel width',
          'aria-controls': 'panel',
          tabindex: '0',
        },
      },
    ],
  },
  {
    name: 'formatValueText supplies aria-valuetext',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      label: 'Panel width',
      formatValueText: '{value} wide',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        slot: 'root',
        attr: {
          'aria-valuetext': '328 wide',
        },
      },
    ],
  },
  {
    name: 'disabled ignores keys',
    props: {
      defaultValue: 320,
      min: 240,
      max: 480,
      disabled: true,
      label: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'root',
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
      {
        slot: 'root',
        attr: {
          'aria-disabled': 'true',
        },
      },
    ],
  },
] satisfies Scenario[];

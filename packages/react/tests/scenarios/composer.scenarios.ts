import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'onInputKeyDown sees the key before the built-in handler',
    props: { defaultValue: 'Add saved cards' },
    steps: [
      { do: 'focus', slot: 'input' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [
      { event: 'onInputKeyDown', calls: 1 },
      { event: 'onSubmit', args: ['Add saved cards'] },
    ],
  },
  {
    name: 'allowEmptySend submits with no text',
    props: { defaultValue: '', allowEmptySend: true },
    steps: [
      { do: 'focus', slot: 'input' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ event: 'onSubmit', args: [''] }],
  },
  {
    name: 'Enter submits',
    props: {
      defaultValue: 'Add saved cards',
    },
    steps: [
      {
        do: 'focus',
        slot: 'input',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onSubmit',
        args: ['Add saved cards'],
      },
    ],
  },
  {
    name: 'Shift+Enter does not submit',
    props: {
      defaultValue: 'Add saved cards',
    },
    steps: [
      {
        do: 'focus',
        slot: 'input',
      },
      {
        do: 'press',
        key: 'Shift+Enter',
      },
    ],
    expect: [
      {
        event: 'onSubmit',
        calls: 0,
      },
    ],
  },
  {
    name: 'blank text does not submit',
    props: {
      defaultValue: '',
    },
    steps: [
      {
        do: 'focus',
        slot: 'input',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onSubmit',
        calls: 0,
      },
    ],
  },
  {
    name: 'send control submits',
    props: {
      defaultValue: 'Add saved cards',
    },
    steps: [
      {
        do: 'click',
        slot: 'send',
      },
    ],
    expect: [
      {
        event: 'onSubmit',
        args: ['Add saved cards'],
      },
    ],
  },
  {
    name: 'stop control stops',
    props: {
      running: true,
      stopLabel: 'Stop',
      defaultValue: 'Add saved cards',
    },
    steps: [
      {
        do: 'click',
        slot: 'stop',
      },
    ],
    expect: [
      {
        event: 'onStop',
        calls: 1,
      },
      {
        event: 'onSubmit',
        calls: 0,
      },
    ],
  },
  {
    name: 'sendDisabled blocks Enter but not typing',
    props: {
      sendDisabled: true,
      defaultValue: 'Add saved cards',
    },
    steps: [
      {
        do: 'focus',
        slot: 'input',
      },
      {
        do: 'press',
        key: 'Enter',
      },
      {
        do: 'type',
        text: 'x',
      },
    ],
    expect: [
      {
        event: 'onSubmit',
        calls: 0,
      },
      {
        event: 'onValueChange',
        calls: 1,
      },
    ],
  },
] satisfies Scenario[];

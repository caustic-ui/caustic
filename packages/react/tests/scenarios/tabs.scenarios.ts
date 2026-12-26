import type { Scenario } from '../scenario-types.ts';

// An update without new props waits two frames: the arrow keys move the focus, and a panel gives up its tab stop, a moment later.
const settle = { do: 'update' } as const;

export const scenarios = [
  {
    name: 'arrow activates next',
    props: {
      defaultValue: 'tokens',
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['components'],
      },
    ],
  },
  {
    name: 'click activates',
    props: {
      defaultValue: 'tokens',
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        slot: 'trigger',
        attr: {
          'aria-selected': 'true',
        },
      },
    ],
  },
  {
    name: 'a panel of text alone is a tab stop',
    props: {
      defaultValue: 'tokens',
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'Tab',
      },
    ],
    expect: [
      {
        slot: 'panel',
        attr: {
          tabindex: '0',
        },
        focused: 'panel',
      },
    ],
  },
  {
    name: 'a panel opened later gives its tab stop to the control inside',
    props: { controls: true, defaultValue: 'tokens' },
    steps: [
      { do: 'focus', slot: 'trigger' },
      { do: 'press', key: 'ArrowRight' },
      settle,
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ focused: 'demo-action' }],
  },
  {
    name: 'a panel opened again gives its tab stop to the control inside',
    props: { controls: true, defaultValue: 'components' },
    steps: [
      { do: 'focus', slot: 'trigger', nth: 1 },
      { do: 'press', key: 'ArrowRight' },
      settle,
      { do: 'press', key: 'ArrowLeft' },
      settle,
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ focused: 'demo-action' }],
  },
  {
    name: 'an asChild panel opened later gives its tab stop to the control inside',
    props: { section: true, defaultValue: 'tokens' },
    steps: [
      { do: 'focus', slot: 'trigger' },
      { do: 'press', key: 'ArrowRight' },
      settle,
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ focused: 'demo-action' }],
  },
  {
    name: 'an asChild panel opened again gives its tab stop to the control inside',
    props: { section: true, defaultValue: 'components' },
    steps: [
      { do: 'focus', slot: 'trigger', nth: 1 },
      { do: 'press', key: 'ArrowRight' },
      settle,
      { do: 'press', key: 'ArrowLeft' },
      settle,
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ focused: 'demo-action' }],
  },
  {
    name: 'a text panel opened after one with a control is a tab stop',
    props: { controls: true, defaultValue: 'components' },
    steps: [
      { do: 'focus', slot: 'trigger', nth: 1 },
      { do: 'press', key: 'ArrowLeft' },
      settle,
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ slot: 'panel', attr: { tabindex: '0' }, focused: 'panel' }],
  },
] satisfies Scenario[];

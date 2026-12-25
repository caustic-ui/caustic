import type { Scenario } from '../scenario-types.ts';

const openAndClose = [
  { do: 'focus', slot: 'opener' },
  { do: 'press', key: 'Enter' },
  { do: 'press', key: 'Escape' },
] as const;

export const scenarios = [
  {
    name: 'Escape closes',
    steps: [
      {
        do: 'focus',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'Escape',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [false],
      },
    ],
  },
  {
    name: 'close control closes',
    props: {
      showClose: true,
      closeLabel: 'Close',
    },
    steps: [
      {
        do: 'click',
        slot: 'close',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [false],
      },
    ],
  },
  {
    name: 'sectioned close control closes',
    props: {
      title: 'Rename project',
      showClose: true,
      closeLabel: 'Close',
    },
    steps: [
      {
        do: 'click',
        slot: 'close',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [false],
      },
    ],
  },
  {
    name: 'opened by state, focus returns to the button that had it',
    props: { from: 'button' },
    steps: [...openAndClose],
    expect: [{ hidden: 'root' }, { focused: 'opener' }],
  },
  {
    name: 'opened by a menu item that is gone, focus returns to the trigger of the menu',
    props: { from: 'menu' },
    steps: [
      { do: 'focus', slot: 'opener' },
      { do: 'press', key: 'Enter' },
      { do: 'press', key: 'Enter' },
      { do: 'press', key: 'Escape' },
    ],
    expect: [{ hidden: 'root' }, { focused: 'opener' }],
  },
  {
    name: 'opened by a button that is gone, focus goes to the nearest control left',
    props: { from: 'row' },
    steps: [...openAndClose],
    expect: [{ hidden: 'root' }, { focused: 'next' }],
  },
  {
    name: 'onCloseAutoFocus with preventDefault keeps the focus where the app put it',
    props: { from: 'button', sendsFocus: true },
    steps: [...openAndClose],
    expect: [{ hidden: 'root' }, { focused: 'search' }],
  },
  {
    name: 'the first focus on a help mark does not open its tooltip',
    props: { from: 'button' },
    steps: openAndClose.slice(0, 2),
    expect: [{ focused: 'help' }, { hidden: 'tip' }],
  },
  {
    name: 'Tab back to the help mark opens its tooltip',
    props: { from: 'button' },
    steps: [
      ...openAndClose.slice(0, 2),
      { do: 'press', key: 'Tab' },
      { do: 'press', key: 'Shift+Tab' },
    ],
    expect: [{ focused: 'help' }, { visible: 'tip' }],
  },
  {
    name: 'data-autofocus takes the first focus',
    props: { from: 'button', marks: true },
    steps: openAndClose.slice(0, 2),
    expect: [{ focused: 'name' }, { hidden: 'tip' }],
  },
] satisfies Scenario[];

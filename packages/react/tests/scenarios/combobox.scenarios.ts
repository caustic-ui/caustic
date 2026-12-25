import type { Scenario } from '../scenario-types.ts';

const many = Array.from({ length: 40 }, (_, i) => ({
  value: `v${i}`,
  label: `Option ${i}`,
}));
const down = (times: number) =>
  Array.from({ length: times }, () => ({ do: 'press' as const, key: 'ArrowDown' }));

export const scenarios = [
  {
    name: 'popupWidth content marks the panel',
    props: { mode: 'popup', popupWidth: 'content', defaultOpen: true },
    steps: [],
    expect: [{ slot: 'panel', attr: { 'data-popup-width': 'content' } }],
  },
  {
    name: 'typing filters the options',
    props: {},
    steps: [
      {
        do: 'press',
        key: 'Tab',
      },
      {
        do: 'type',
        text: 'acc',
      },
    ],
    expect: [
      {
        event: 'onInputValueChange',
        calls: 3,
      },
      {
        visible: 'listbox',
      },
    ],
  },
  {
    name: 'typing text with no match hides the list',
    props: {},
    steps: [
      {
        do: 'click',
        slot: 'root',
      },
      {
        do: 'type',
        text: 'zzz',
      },
    ],
    expect: [
      {
        hidden: 'listbox',
      },
    ],
  },
  {
    name: 'ArrowDown then Enter chooses',
    props: {
      defaultInputValue: 'acc',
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
      {
        do: 'press',
        key: 'Enter',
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
    name: 'click chooses',
    props: {
      defaultInputValue: 'acc',
    },
    steps: [
      {
        do: 'click',
        slot: 'option',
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
    name: 'popup: ArrowDown highlights the first option',
    props: {
      mode: 'popup',
    },
    steps: [
      {
        do: 'focus',
        slot: 'search',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
    ],
    expect: [
      {
        slot: 'option',
        attr: {
          'data-highlighted': '',
        },
      },
    ],
  },
  {
    name: 'popup: click chooses and closes',
    props: {
      mode: 'popup',
    },
    steps: [
      {
        do: 'click',
        slot: 'option',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 1,
      },
      {
        event: 'onOpenChange',
        args: [false],
      },
    ],
  },
  {
    name: 'popup: Escape closes',
    props: {
      mode: 'popup',
    },
    steps: [
      {
        do: 'focus',
        slot: 'search',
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
      {
        focused: 'trigger',
      },
    ],
  },
  {
    name: 'popup: footer row reports',
    props: {
      mode: 'popup',
    },
    steps: [
      {
        do: 'click',
        slot: 'row',
      },
    ],
    expect: [
      {
        event: 'onSelect',
        calls: 1,
      },
    ],
  },
  {
    name: 'popup: disabled does not open',
    props: {
      mode: 'popup',
      disabled: true,
      defaultOpen: false,
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        calls: 0,
      },
      {
        slot: 'trigger',
        attr: {
          disabled: '',
        },
      },
    ],
  },
  {
    name: 'popup: mixed names the trigger',
    props: {
      mode: 'popup',
      value: null,
      mixedLabel: 'Mixed',
      defaultOpen: false,
    },
    steps: [],
    expect: [
      {
        slot: 'trigger',
        attr: {
          'aria-label': 'Model: Mixed',
        },
      },
    ],
  },
  {
    name: 'the arrow keys keep the active option of the field list in view',
    props: { floating: true, options: many, defaultInputValue: '' },
    steps: [{ do: 'press', key: 'Tab' }, ...down(30)],
    expect: [{ inView: 'option', nth: 29 }],
  },
  {
    name: 'the arrow keys keep the active option of the panel in view, under a search that stays',
    props: { mode: 'popup', floating: true, options: many, groups: [] },
    steps: down(30),
    expect: [{ inView: 'panel' }, { inView: 'search' }, { inView: 'option', nth: 29 }],
  },
] satisfies Scenario[];

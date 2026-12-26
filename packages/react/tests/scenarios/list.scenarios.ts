import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'click activates the row',
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onClick',
        calls: 1,
      },
    ],
  },
  {
    name: 'Enter activates the row',
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onClick',
        calls: 1,
      },
    ],
  },
  {
    name: 'click selects a row',
    props: {
      selectionMode: 'single',
      defaultValue: 'second',
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['first'],
      },
      {
        slot: 'trigger',
        attr: {
          'aria-checked': 'true',
        },
      },
    ],
  },
  {
    name: 'Tab enters a list whose chosen row is not in it',
    props: {
      selectionMode: 'single',
      defaultValue: 'filtered-out',
    },
    steps: [
      {
        do: 'press',
        key: 'Tab',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['first'],
      },
    ],
  },
  {
    name: 'ArrowDown moves the selection',
    props: {
      selectionMode: 'single',
      defaultValue: 'first',
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['second'],
      },
    ],
  },
  {
    name: 'Space selects the focused row',
    props: {
      selectionMode: 'single',
      defaultValue: 'second',
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['first'],
      },
    ],
  },
  {
    name: 'click toggles a choice on',
    props: {
      selectionMode: 'multiple',
      defaultValue: [],
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [['first']],
      },
      {
        slot: 'trigger',
        attr: {
          'aria-checked': 'true',
        },
      },
    ],
  },
  {
    name: 'click toggles a choice off',
    props: {
      selectionMode: 'multiple',
      defaultValue: ['first'],
    },
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [[]],
      },
      {
        slot: 'trigger',
        attr: {
          'aria-checked': 'false',
        },
      },
    ],
  },
  {
    name: 'keyboard pick up, move and drop',
    props: {
      reorderable: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'Space',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        event: 'onReorder',
        args: [
          {
            id: 'lagoon',
            from: 0,
            to: 1,
            order: ['lagoon-dark', 'lagoon', 'orbit-brand', 'high-contrast'],
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'Escape cancels a pick up',
    props: {
      reorderable: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'Space',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
      {
        do: 'press',
        key: 'Escape',
      },
    ],
    expect: [
      {
        event: 'onReorder',
        calls: 0,
      },
    ],
  },
  {
    name: 'handle reports the picked up state',
    props: {
      reorderable: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        slot: 'handle',
        attr: {
          'aria-pressed': 'true',
        },
      },
    ],
  },
  {
    name: 'pointer drag reorders',
    props: {
      reorderable: true,
    },
    steps: [
      {
        do: 'drag',
        slot: 'row',
        by: {
          x: 0,
          y: 96,
        },
      },
    ],
    expect: [
      {
        event: 'onReorder',
        calls: 1,
      },
    ],
  },
  {
    name: 'swipe left opens the row',
    props: {
      rowActions: 'swipe',
    },
    steps: [
      {
        do: 'drag',
        slot: 'body',
        by: {
          x: -80,
          y: 0,
        },
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [true],
      },
      {
        slot: 'body',
        attr: {
          'data-state': 'open',
        },
      },
    ],
  },
  {
    name: 'Escape closes an open row',
    props: {
      rowActions: 'swipe',
      defaultOpen: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'action',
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
    name: 'a tray action reports its id',
    props: {
      rowActions: 'swipe',
      defaultOpen: true,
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
        args: [
          {
            id: 'archive',
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'a hover tool reports its id',
    props: {
      rowActions: 'hover',
    },
    steps: [
      {
        do: 'click',
        slot: 'tools',
      },
    ],
    expect: [
      {
        event: 'onAction',
        args: [
          {
            id: 'download',
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'add row reports',
    props: {
      addRow: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'add',
      },
    ],
    expect: [
      {
        event: 'onAdd',
        calls: 1,
      },
    ],
  },
  {
    name: 'the hover actions are no group without a label',
    props: { rowActions: 'hover' },
    steps: [],
    expect: [{ slot: 'tools', attr: { role: null, 'aria-label': null } }],
  },
  {
    name: 'rowActionsLabel names the group of hover actions',
    props: { rowActions: 'hover', rowActionsLabel: 'Aktionen' },
    steps: [],
    expect: [{ slot: 'tools', attr: { role: 'group', 'aria-label': 'Aktionen' } }],
  },
] satisfies Scenario[];

import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'keyboard pick up, move and drop',
    steps: [
      {
        do: 'focus',
        slot: 'row',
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
            id: 'plan',
            from: 0,
            to: 1,
            order: ['price', 'plan', 'badge', 'features', 'cta'],
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'Escape cancels a pick up',
    steps: [
      {
        do: 'focus',
        slot: 'row',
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
    name: 'row reports the picked up state',
    steps: [
      {
        do: 'focus',
        slot: 'row',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        slot: 'row',
        attr: {
          'aria-pressed': 'true',
        },
      },
    ],
  },
  {
    name: 'a pick up is announced in English by default',
    steps: [
      { do: 'focus', slot: 'row' },
      { do: 'press', key: 'Space' },
    ],
    expect: [
      { slot: 'status', text: 'Picked up Plan name, Pro, position 1 of 5' },
      {
        slot: 'instructions',
        text: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
      },
    ],
  },
  {
    name: 'a move is announced',
    steps: [
      { do: 'focus', slot: 'row' },
      { do: 'press', key: 'Space' },
      { do: 'press', key: 'ArrowDown' },
    ],
    expect: [{ slot: 'status', text: 'Moved to position 2 of 5' }],
  },
  {
    name: 'a drop is announced',
    steps: [
      { do: 'focus', slot: 'row' },
      { do: 'press', key: 'Space' },
      { do: 'press', key: 'ArrowDown' },
      { do: 'press', key: 'Space' },
    ],
    expect: [{ slot: 'status', text: 'Dropped at position 2 of 5' }],
  },
  {
    name: 'a cancel is announced',
    steps: [
      { do: 'focus', slot: 'row' },
      { do: 'press', key: 'Space' },
      { do: 'press', key: 'ArrowDown' },
      { do: 'press', key: 'Escape' },
    ],
    expect: [{ slot: 'status', text: 'Cancelled, back at position 1 of 5' }],
  },
  {
    name: 'given texts replace the instruction and the announcements',
    props: { translated: true },
    steps: [
      { do: 'focus', slot: 'row' },
      { do: 'press', key: 'Space' },
      { do: 'press', key: 'ArrowDown' },
    ],
    expect: [
      { slot: 'status', text: 'Verschoben: Plan name, Pro, Position 2 von 5' },
      {
        slot: 'instructions',
        text: 'Leertaste nimmt auf und legt ab, Pfeiltasten verschieben, Escape bricht ab.',
      },
    ],
  },
] satisfies Scenario[];

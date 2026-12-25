import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'ArrowDown highlights the first item',
    props: {
      inline: true,
      defaultOpen: true,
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
        slot: 'item',
        attr: {
          'data-highlighted': '',
        },
      },
    ],
  },
  {
    name: 'Enter selects the highlighted item',
    props: {
      inline: true,
      defaultOpen: true,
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
        event: 'onSelect',
        calls: 1,
      },
    ],
  },
  {
    name: 'click selects',
    props: {
      inline: true,
      defaultOpen: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'item',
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
    name: 'Escape closes',
    props: {
      inline: true,
      defaultOpen: true,
    },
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
    name: 'a menu longer than the window stays inside it',
    props: { inline: false, defaultOpen: true, rows: 40 },
    steps: [],
    expect: [{ inView: 'root' }, { inView: 'item', nth: 0 }],
  },
  {
    name: 'End shows the last item of a menu longer than the window',
    props: { inline: false, defaultOpen: true, rows: 40 },
    steps: [{ do: 'press', key: 'End' }],
    expect: [{ inView: 'root' }, { inView: 'item', nth: 44 }],
  },
  {
    name: 'ArrowUp goes back up through the items that were scrolled away',
    props: { inline: false, defaultOpen: true, rows: 40 },
    steps: [
      { do: 'press', key: 'End' },
      ...Array.from({ length: 43 }, () => ({ do: 'press' as const, key: 'ArrowUp' })),
    ],
    expect: [
      { inView: 'item', nth: 1 },
      { slot: 'root', attr: { 'data-state': 'open' } },
    ],
  },
] satisfies Scenario[];

import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'click reports',
    steps: [
      {
        do: 'click',
        slot: 'link',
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
    name: 'click selects',
    steps: [
      {
        do: 'click',
        slot: 'link',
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
    name: 'click adds',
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
    name: 'disclosure toggles',
    props: {
      defaultExpanded: false,
    },
    steps: [
      {
        do: 'click',
        slot: 'link',
      },
    ],
    expect: [
      {
        event: 'onExpandedChange',
        args: [true],
      },
    ],
  },
  {
    name: 'current item is marked',
    props: {
      current: true,
    },
    steps: [],
    expect: [
      {
        slot: 'link',
        attr: {
          'aria-current': 'page',
        },
      },
    ],
  },
  {
    name: 'revealOn opens the entry and clearing it does not close it',
    props: { defaultExpanded: false },
    steps: [
      { do: 'update', props: { revealOn: 'navigate' } },
      { do: 'update', props: { revealOn: null } },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [true] },
      { slot: 'link', attr: { 'aria-expanded': 'true' } },
    ],
  },
  {
    name: 'itemProps land on the item, not on its link',
    props: {
      itemProps: {
        'aria-posinset': 41,
        'aria-setsize': 500,
        'data-index': 40,
        'data-slot': 'mine',
        className: 'scroll-mt-8',
      },
    },
    steps: [],
    expect: [
      {
        slot: 'item',
        attr: {
          'aria-posinset': '41',
          'aria-setsize': '500',
          'data-index': '40',
          class: 'grid grid-cols-[minmax(0,1fr)] scroll-mt-8',
        },
      },
      {
        slot: 'link',
        attr: { 'aria-posinset': null, 'aria-setsize': null, 'data-index': null },
      },
    ],
  },
  {
    name: 'itemProps of a sub-item land on its item, not on its link',
    props: {
      subItemProps: { 'aria-posinset': 7, 'aria-setsize': 90, 'data-index': 6 },
    },
    steps: [],
    expect: [
      {
        slot: 'sub-item',
        attr: { 'aria-posinset': '7', 'aria-setsize': '90', 'data-index': '6' },
      },
      {
        slot: 'sub-link',
        attr: { 'aria-posinset': null, 'aria-setsize': null, 'data-index': null },
      },
    ],
  },
] satisfies Scenario[];

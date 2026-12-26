import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'fit content drops the minimum width',
    props: { fit: 'content' },
    steps: [],
    expect: [{ slot: 'grid', attr: { 'data-fit': 'content' } }],
  },
  // Without data columns the heading of the actions column is the only one.
  {
    name: 'the actions column is headed "Actions" by default',
    props: { columns: [] },
    steps: [],
    expect: [{ slot: 'heading', text: 'Actions' }],
  },
  {
    name: 'rowActionsLabel names the actions column',
    props: { columns: [], rowActionsLabel: 'Aktionen' },
    steps: [],
    expect: [{ slot: 'heading', text: 'Aktionen' }],
  },
  {
    name: 'select all',
    props: {
      selectable: true,
      defaultSelectedKeys: [],
    },
    steps: [
      {
        do: 'click',
        slot: 'head-check',
      },
    ],
    expect: [
      {
        event: 'onSelectedKeysChange',
        calls: 1,
      },
      {
        slot: 'head-check',
        attr: {
          'aria-checked': 'true',
        },
      },
    ],
  },
  {
    name: 'select a row',
    props: {
      selectable: true,
      defaultSelectedKeys: [],
    },
    steps: [
      {
        do: 'click',
        slot: 'row-check',
      },
    ],
    expect: [
      {
        event: 'onSelectedKeysChange',
        calls: 1,
      },
      {
        slot: 'row',
        attr: {
          'aria-selected': 'true',
        },
      },
      {
        slot: 'head-check',
        attr: {
          'aria-checked': 'mixed',
        },
      },
    ],
  },
  {
    name: 'single mode chooses and activates a row',
    props: {
      selectionMode: 'single',
      defaultSelectedKeys: [],
    },
    steps: [
      {
        do: 'click',
        slot: 'row',
      },
    ],
    expect: [
      {
        event: 'onSelectedKeysChange',
        calls: 1,
      },
      {
        event: 'onRowActivate',
        calls: 1,
      },
      {
        slot: 'row',
        attr: {
          'aria-selected': 'true',
        },
      },
    ],
  },
  {
    name: 'Enter activates a focused row',
    steps: [
      {
        do: 'focus',
        slot: 'row',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onRowActivate',
        calls: 1,
      },
    ],
  },
  {
    name: 'sort button reports',
    props: {
      sort: null,
    },
    steps: [
      {
        do: 'click',
        slot: 'sort',
      },
    ],
    expect: [
      {
        event: 'onSortChange',
        calls: 1,
      },
    ],
  },
  {
    name: 'next page',
    props: {
      page: 1,
      pageCount: 2,
    },
    steps: [
      {
        do: 'click',
        slot: 'page-next',
      },
    ],
    expect: [
      {
        event: 'onPageChange',
        args: [2],
      },
    ],
  },
] satisfies Scenario[];

import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'click selects a page',
    props: {
      pageCount: 12,
      defaultValue: 2,
    },
    steps: [
      {
        do: 'click',
        slot: 'page',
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
    name: 'without words the steps are chevrons with a name',
    props: { pageCount: 12, defaultValue: 2 },
    steps: [],
    expect: [
      { slot: 'prev', text: '', attr: { 'aria-label': 'Previous page' } },
      { slot: 'next', text: '', attr: { 'aria-label': 'Next page' } },
      { slot: 'page', attr: { 'aria-label': 'Page 1' } },
    ],
  },
  {
    name: 'stepLabel text alone writes no word',
    props: { pageCount: 12, defaultValue: 2, stepLabel: 'text' },
    steps: [],
    expect: [{ slot: 'prev', text: '', attr: { 'aria-label': 'Previous page' } }],
  },
  {
    name: 'stepLabel text writes the labels',
    props: {
      pageCount: 12,
      defaultValue: 2,
      stepLabel: 'text',
      previousLabel: 'Zurück',
      nextLabel: 'Weiter',
      pageLabel: 'Seite {value}',
    },
    steps: [],
    expect: [
      { slot: 'prev', text: 'Zurück', attr: { 'aria-label': 'Zurück' } },
      { slot: 'next', text: 'Weiter', attr: { 'aria-label': 'Weiter' } },
      { slot: 'page', attr: { 'aria-label': 'Seite 1' } },
    ],
  },
  {
    name: 'icon steps keep the name',
    props: {
      pageCount: 12,
      defaultValue: 2,
      stepLabel: 'icon',
    },
    steps: [],
    expect: [
      {
        slot: 'prev',
        attr: {
          'aria-label': 'Previous page',
        },
      },
    ],
  },
  {
    name: 'Next steps forward',
    props: {
      pageCount: 12,
      defaultValue: 2,
    },
    steps: [
      {
        do: 'click',
        slot: 'next',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [3],
      },
    ],
  },
] satisfies Scenario[];

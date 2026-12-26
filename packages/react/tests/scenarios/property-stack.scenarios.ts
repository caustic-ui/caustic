import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'invalid opacity is marked',
    props: {
      invalid: {
        linear: true,
      },
    },
    steps: [],
    expect: [
      {
        slot: 'row',
        attr: {
          'data-invalid': 'true',
        },
      },
    ],
  },
  {
    name: 'add can be disabled',
    props: {
      addDisabled: true,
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
        calls: 0,
      },
    ],
  },
  {
    name: 'readOnly stack is busy',
    props: {
      readOnly: true,
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          'aria-busy': 'true',
        },
      },
    ],
  },
  {
    name: 'add click',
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
    name: 'styles click',
    steps: [
      {
        do: 'click',
        slot: 'styles',
      },
    ],
    expect: [
      {
        event: 'onStylesClick',
        calls: 1,
      },
    ],
  },
  {
    name: 'replace all click',
    props: {
      mixed: true,
    },
    steps: [
      {
        do: 'click',
        slot: 'replace',
      },
    ],
    expect: [
      {
        event: 'onReplaceAll',
        calls: 1,
      },
    ],
  },
  {
    name: 'readOnly effect list is busy',
    props: {
      kind: 'effect',
      readOnly: true,
    },
    steps: [],
    expect: [
      {
        slot: 'row',
        attr: {
          'aria-busy': 'true',
        },
      },
    ],
  },
  {
    name: 'effect row click selects',
    props: {
      kind: 'effect',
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
    name: 'edited effect is current',
    props: {
      kind: 'effect',
      selected: 'shadow',
    },
    steps: [],
    expect: [
      {
        slot: 'row',
        attr: {
          'aria-current': 'true',
        },
      },
    ],
  },
  {
    name: 'Enter on a focused effect row selects',
    props: {
      kind: 'effect',
    },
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
        event: 'onSelect',
        calls: 1,
      },
    ],
  },
  {
    name: 'controls without a given name keep an English one',
    props: {
      labels: {
        list: 'Ebenen',
        hide: 'Ausblenden',
        show: 'Einblenden',
        remove: 'Entfernen',
        moveUp: 'Nach oben',
        moveDown: 'Nach unten',
      },
    },
    steps: [],
    expect: [
      { named: 'Linear color' },
      { named: 'Opacity' },
      { slot: 'styles', attr: { 'aria-label': 'Styles' } },
    ],
  },
  {
    name: 'the replace button is never empty',
    props: {
      mixed: true,
      labels: {
        list: 'Ebenen',
        hide: 'Ausblenden',
        show: 'Einblenden',
        remove: 'Entfernen',
        moveUp: 'Nach oben',
        moveDown: 'Nach unten',
      },
    },
    steps: [],
    expect: [{ slot: 'replace', text: 'Replace all' }],
  },
  {
    name: 'labels.color names the swatch',
    props: {
      labels: {
        list: 'Ebenen',
        hide: 'Ausblenden',
        show: 'Einblenden',
        remove: 'Entfernen',
        moveUp: 'Nach oben',
        moveDown: 'Nach unten',
        color: 'Farbe',
        styles: 'Stile',
        opacity: 'Deckkraft',
      },
    },
    steps: [],
    expect: [
      { named: 'Farbe Linear' },
      { named: 'Deckkraft' },
      { slot: 'styles', attr: { 'aria-label': 'Stile' } },
    ],
  },
] satisfies Scenario[];

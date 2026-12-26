import type { Scenario } from '../scenario-types.ts';

const tabFromBefore = [
  { do: 'focus', slot: 'demo-before' },
  { do: 'press', key: 'Tab' },
] as const;

export const scenarios = [
  {
    name: 'overflow state at rest',
    props: {
      label: 'Layers',
    },
    steps: [],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-y-start': 'false',
          'data-overflow-y-end': 'true',
          tabindex: '0',
          role: 'region',
          'aria-label': 'Layers',
        },
      },
    ],
  },
  {
    name: 'ArrowDown scrolls',
    props: {
      label: 'Layers',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'ArrowDown',
      },
    ],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-y-start': 'true',
          'data-overflow-y-end': 'true',
        },
      },
    ],
  },
  {
    name: 'End reaches the end',
    props: {
      label: 'Layers',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-y-start': 'true',
          'data-overflow-y-end': 'false',
        },
      },
    ],
  },
  {
    name: 'Home returns to the start',
    props: {
      label: 'Layers',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'End',
      },
      {
        do: 'press',
        key: 'Home',
      },
    ],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-y-start': 'false',
          'data-overflow-y-end': 'true',
        },
      },
    ],
  },
  {
    name: 'PageDown scrolls by a page',
    props: {
      label: 'Layers',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'PageDown',
      },
    ],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-y-start': 'true',
        },
      },
    ],
  },
  {
    name: 'horizontal scrolls with ArrowRight',
    props: {
      orientation: 'horizontal',
      label: 'Tokens',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        slot: 'viewport',
        attr: {
          'data-overflow-x-start': 'true',
          'data-overflow-x-end': 'true',
        },
      },
    ],
  },
  {
    name: 'scroll event is reported',
    props: {
      label: 'Layers',
    },
    steps: [
      {
        do: 'focus',
        slot: 'viewport',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        event: 'onScroll',
      },
    ],
  },
  {
    name: 'plain rows make the viewport the tab stop',
    props: { editable: true, label: 'Layers' },
    steps: [
      { do: 'focus', slot: 'demo-edit' },
      { do: 'press', key: 'Tab' },
    ],
    expect: [{ focused: 'viewport' }, { slot: 'viewport', attr: { tabindex: '0' } }],
  },
  {
    name: 'controls added at run time take the tab stop from the viewport',
    props: { editable: true, label: 'Layers' },
    steps: [
      { do: 'click', slot: 'demo-edit' },
      { do: 'blur', slot: 'demo-edit' },
      { do: 'focus', slot: 'demo-edit' },
      { do: 'press', key: 'Tab' },
    ],
    expect: [
      { focused: 'demo-rename' },
      { slot: 'viewport', attr: { tabindex: null, role: 'region', 'aria-label': 'Layers' } },
    ],
  },
  {
    name: 'a focused control still scrolls the viewport with PageDown',
    props: { editable: true, label: 'Layers' },
    steps: [
      { do: 'click', slot: 'demo-edit' },
      { do: 'press', key: 'Tab' },
      { do: 'press', key: 'PageDown' },
    ],
    expect: [{ slot: 'viewport', attr: { tabindex: null, 'data-overflow-y-start': 'true' } }],
  },
  {
    name: 'the viewport is a tab stop again when the controls go',
    props: { editable: true, label: 'Layers' },
    steps: [
      { do: 'click', slot: 'demo-edit' },
      { do: 'click', slot: 'demo-edit' },
    ],
    expect: [{ slot: 'viewport', attr: { tabindex: '0' } }],
  },
  {
    name: 'mounted in an inert view, then shown: Tab goes to the first control',
    props: { kept: true, controls: true, hiddenBy: 'inert', label: 'Layers' },
    steps: [{ do: 'update', props: { hiddenBy: null } }, ...tabFromBefore],
    expect: [{ focused: 'demo-row' }, { slot: 'viewport', attr: { tabindex: null } }],
  },
  {
    name: 'mounted in a view that a class hides, then shown: Tab goes to the first control',
    props: { kept: true, controls: true, hiddenBy: 'class', label: 'Layers' },
    steps: [{ do: 'update', props: { hiddenBy: null } }, ...tabFromBefore],
    expect: [{ focused: 'demo-row' }, { slot: 'viewport', attr: { tabindex: null } }],
  },
  {
    name: 'controls that come while the view is hidden take the tab stop when it is shown',
    props: { kept: true, label: 'Layers' },
    steps: [
      { do: 'update', props: { hiddenBy: 'class' } },
      { do: 'update', props: { controls: true } },
      { do: 'update', props: { hiddenBy: null } },
      ...tabFromBefore,
    ],
    expect: [{ focused: 'demo-row' }, { slot: 'viewport', attr: { tabindex: null } }],
  },
  {
    name: 'controls that go while the view is hidden give the tab stop back when it is shown',
    props: { kept: true, controls: true, label: 'Layers' },
    steps: [
      { do: 'update', props: { hiddenBy: 'inert' } },
      { do: 'update', props: { controls: null } },
      { do: 'update', props: { hiddenBy: null } },
      ...tabFromBefore,
    ],
    expect: [{ focused: 'viewport' }, { slot: 'viewport', attr: { tabindex: '0' } }],
  },
] satisfies Scenario[];

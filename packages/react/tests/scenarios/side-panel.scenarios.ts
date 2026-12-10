import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'dividers footer draws only the footer hairline',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      footer: 'Footer',
      dividers: 'footer',
    },
    steps: [],
    expect: [
      { slot: 'footer', attr: { 'data-divider': 'true' } },
      { slot: 'header', attr: { 'data-divider': null } },
    ],
  },
  {
    name: 'dividers false draws no hairline',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      footer: 'Footer',
      dividers: false,
    },
    steps: [],
    expect: [{ slot: 'footer', attr: { 'data-divider': null } }],
  },
  {
    name: 'frame marks the root',
    props: { label: 'Layers', title: 'Layers', collapseLabel: 'Hide layers panel', frame: true },
    steps: [],
    expect: [{ slot: 'root', attr: { 'data-frame': 'true' } }],
  },
  {
    name: 'collapse button collapses',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
    },
    steps: [
      {
        do: 'click',
        slot: 'collapse',
      },
    ],
    expect: [
      {
        event: 'onCollapsedChange',
        args: [true],
      },
      {
        slot: 'root',
        attr: {
          'data-state': 'collapsed',
        },
      },
      {
        hidden: 'body',
      },
    ],
  },
  {
    name: 'Enter on the collapse button collapses',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
    },
    steps: [
      {
        do: 'focus',
        slot: 'collapse',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onCollapsedChange',
        args: [true],
      },
    ],
  },
  {
    name: 'Space on the collapse button collapses',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
    },
    steps: [
      {
        do: 'focus',
        slot: 'collapse',
      },
      {
        do: 'press',
        key: 'Space',
      },
    ],
    expect: [
      {
        event: 'onCollapsedChange',
        args: [true],
      },
    ],
  },
  {
    name: 'shortcut collapses',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      shortcut: 'Alt+[',
    },
    steps: [
      {
        do: 'focus',
        slot: 'collapse',
      },
      {
        do: 'press',
        key: 'Alt+[',
      },
    ],
    expect: [
      {
        event: 'onCollapsedChange',
        args: [true],
      },
    ],
  },
  {
    name: 'shortcut is exact',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      shortcut: 'Alt+[',
    },
    steps: [
      {
        do: 'focus',
        slot: 'collapse',
      },
      {
        do: 'press',
        key: '[',
      },
    ],
    expect: [
      {
        event: 'onCollapsedChange',
        calls: 0,
      },
    ],
  },
  {
    name: 'collapsed content is hidden and inert',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      defaultCollapsed: true,
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          'data-state': 'collapsed',
          inert: '',
        },
      },
      {
        hidden: 'header',
      },
      {
        hidden: 'body',
      },
    ],
  },
  {
    name: 'expanded panel exposes the landmark and controls',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      id: 'layers-panel',
    },
    steps: [],
    expect: [
      {
        slot: 'root',
        attr: {
          'aria-label': 'Layers',
          id: 'layers-panel',
          'data-state': 'expanded',
        },
      },
      {
        slot: 'collapse',
        attr: {
          'aria-expanded': 'true',
          'aria-controls': 'layers-panel',
          'aria-label': 'Hide layers panel',
        },
      },
    ],
  },
  {
    name: 'collapse button is absent when not collapsible',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapsible: false,
    },
    steps: [],
    expect: [
      {
        hidden: 'collapse',
      },
    ],
  },
  {
    name: 'handle arrow resizes a start panel',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      resizable: true,
      resizeLabel: 'Panel width',
      defaultWidth: 352,
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'ArrowRight',
      },
    ],
    expect: [
      {
        event: 'onWidthChange',
        args: [360],
      },
    ],
  },
  {
    name: 'handle arrow resizes an end panel in reverse',
    props: {
      label: 'Inspector',
      title: 'Inspector',
      collapseLabel: 'Hide inspector panel',
      placement: 'end',
      resizable: true,
      resizeLabel: 'Panel width',
      defaultWidth: 272,
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'ArrowLeft',
      },
    ],
    expect: [
      {
        event: 'onWidthChange',
        args: [280],
      },
    ],
  },
  {
    name: 'handle end clamps to the maximum',
    props: {
      label: 'Layers',
      title: 'Layers',
      collapseLabel: 'Hide layers panel',
      resizable: true,
      resizeLabel: 'Panel width',
    },
    steps: [
      {
        do: 'focus',
        slot: 'handle',
      },
      {
        do: 'press',
        key: 'End',
      },
    ],
    expect: [
      {
        event: 'onWidthChange',
        args: [480],
      },
      {
        slot: 'handle',
        attr: {
          'aria-valuemin': '240',
          'aria-valuemax': '480',
          'aria-valuenow': '480',
        },
      },
    ],
  },
] satisfies Scenario[];

import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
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
    name: 'Enter on the anchor opens the panel, named by aria-label',
    props: { inline: false, defaultOpen: false, title: null, 'aria-label': 'About spacing' },
    steps: [
      { do: 'press', key: 'Tab' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [
      { event: 'onOpenChange', calls: 1, args: [true] },
      { visible: 'root' },
      { attr: { 'aria-label': 'About spacing' } },
    ],
  },
  {
    name: 'Escape closes the panel over the page',
    props: { inline: false, defaultOpen: false },
    steps: [
      { do: 'press', key: 'Tab' },
      { do: 'press', key: 'Enter' },
      { do: 'press', key: 'Escape' },
    ],
    expect: [{ event: 'onOpenChange', calls: 2, args: [false] }, { hidden: 'root' }],
  },
] satisfies Scenario[];

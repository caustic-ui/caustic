import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'Escape closes',
    props: {
      inline: true,
      defaultOpen: true,
      title: 'Filters',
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
    name: 'opened by a button that leaves the page in that moment, focus returns to its place',
    props: { inline: false, defaultOpen: false },
    steps: [
      { do: 'focus', slot: 'opener' },
      { do: 'press', key: 'Enter' },
      { do: 'press', key: 'Escape' },
    ],
    expect: [{ hidden: 'root' }, { focused: 'opener' }],
  },
] satisfies Scenario[];

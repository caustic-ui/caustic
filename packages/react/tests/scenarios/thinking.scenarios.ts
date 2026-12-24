import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'head toggles',
    props: {
      defaultOpen: false,
      status: 'done',
      children: 'First thought',
    },
    steps: [
      {
        do: 'click',
        slot: 'head',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [true],
      },
    ],
  },
  {
    name: 'the end of the thinking keeps a closed thought closed, in the same place',
    props: { defaultOpen: false, status: 'thinking' },
    steps: [{ do: 'update', props: { status: 'done' } }],
    expect: [
      { slot: 'head', attr: { 'aria-expanded': 'false' }, steady: 'head' },
      { event: 'onOpenChange', calls: 0 },
    ],
  },
  {
    name: 'the end of the thinking keeps an open thought open, in the same place',
    props: { defaultOpen: true, status: 'thinking' },
    steps: [{ do: 'update', props: { status: 'done' } }],
    expect: [{ slot: 'head', attr: { 'aria-expanded': 'true' }, steady: 'head' }],
  },
  {
    name: 'revealOn opens the thought and nothing closes it again',
    props: { defaultOpen: false, status: 'thinking' },
    steps: [
      { do: 'update', props: { revealOn: 'navigate' } },
      { do: 'update', props: { revealOn: null, status: 'done' } },
    ],
    expect: [{ slot: 'head', attr: { 'aria-expanded': 'true' } }],
  },
] satisfies Scenario[];

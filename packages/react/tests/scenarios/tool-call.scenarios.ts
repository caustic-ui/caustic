import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'a tag does not toggle the row',
    props: { withTags: true, defaultOpen: false },
    steps: [{ do: 'click', slot: 'tags' }],
    expect: [{ slot: 'toggle', attr: { 'aria-expanded': 'false' } }],
  },
  {
    name: 'the press layer toggles from the keyboard',
    props: { withTags: true, defaultOpen: false },
    steps: [
      { do: 'focus', slot: 'toggle' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ slot: 'toggle', attr: { 'aria-expanded': 'true' } }],
  },
  {
    name: 'running to done keeps a closed row closed, in the same place',
    props: { defaultOpen: false, status: 'running', statusLabel: '12s' },
    steps: [{ do: 'update', props: { status: 'done', statusLabel: null } }],
    expect: [
      { slot: 'row', attr: { 'aria-expanded': 'false' }, steady: 'row' },
      { event: 'onOpenChange', calls: 0 },
    ],
  },
  {
    name: 'running to done keeps an open row open, in the same place',
    props: { defaultOpen: true, status: 'running', statusLabel: '12s' },
    steps: [{ do: 'update', props: { status: 'done', statusLabel: null } }],
    expect: [
      { slot: 'row', attr: { 'aria-expanded': 'true' }, steady: 'row' },
      { event: 'onOpenChange', calls: 0 },
    ],
  },
  {
    name: 'waiting and failed alone do not open the row',
    props: { defaultOpen: false, status: 'running', statusLabel: '12s' },
    steps: [
      { do: 'update', props: { status: 'waiting', statusLabel: 'Waiting' } },
      { do: 'update', props: { status: 'failed', statusLabel: 'Failed' } },
    ],
    expect: [{ slot: 'row', attr: { 'aria-expanded': 'false' }, steady: 'row' }],
  },
  {
    name: 'revealOn opens the row, and clearing it does not close it',
    props: { defaultOpen: false, status: 'waiting', statusLabel: 'Waiting' },
    steps: [
      { do: 'update', props: { revealOn: 'attention' } },
      { do: 'update', props: { revealOn: null, status: 'done', statusLabel: null } },
    ],
    expect: [
      { slot: 'row', attr: { 'aria-expanded': 'true' } },
      { event: 'onOpenChange', calls: 1, args: [true] },
    ],
  },
  {
    name: 'a row the person closed stays closed while revealOn is still set',
    props: { defaultOpen: false, status: 'waiting', statusLabel: 'Waiting' },
    steps: [
      { do: 'update', props: { revealOn: 'attention' } },
      { do: 'click', slot: 'row' },
      { do: 'update', props: { status: 'running', statusLabel: '3s' } },
    ],
    expect: [
      { slot: 'row', attr: { 'aria-expanded': 'false' } },
      { event: 'onOpenChange', calls: 2, args: [false] },
    ],
  },
] satisfies Scenario[];

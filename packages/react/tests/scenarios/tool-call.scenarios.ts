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
] satisfies Scenario[];

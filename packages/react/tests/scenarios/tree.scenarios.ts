import type { Scenario } from '../scenario-types.ts';

// Rows of the fixture in DOM order (src, src/components and docs open): 0 src, 1 components, 2 button.tsx (selected),
// 3 card.tsx, 4 legacy-panel.tsx, 5 index.ts, 6 docs, 7 guide.md, 8 assets (closed), 9 README.md.
export const scenarios = [
  {
    name: 'click selects a file',
    steps: [{ do: 'click', slot: 'item', nth: 3 }],
    expect: [
      { event: 'onValueChange', calls: 1, args: ['src/components/card.tsx'] },
      { event: 'onExpandedChange', calls: 0 },
    ],
  },
  {
    name: 'click on a branch selects and closes it',
    steps: [{ do: 'click', slot: 'item', nth: 0 }],
    expect: [
      { event: 'onValueChange', calls: 1, args: ['src'] },
      { event: 'onExpandedChange', calls: 1, args: [['src/components', 'docs']] },
    ],
  },
  {
    name: 'arrow down then enter selects the next row',
    steps: [
      { do: 'focus', slot: 'item', nth: 3 },
      { do: 'press', key: 'ArrowDown' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: ['src/components/legacy-panel.tsx'] }],
  },
  {
    name: 'arrow right opens a closed branch',
    steps: [
      { do: 'focus', slot: 'item', nth: 8 },
      { do: 'press', key: 'ArrowRight' },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [['src', 'src/components', 'docs', 'assets']] },
      { event: 'onValueChange', calls: 0 },
    ],
  },
  {
    name: 'arrow left closes an open branch',
    steps: [
      { do: 'focus', slot: 'item', nth: 6 },
      { do: 'press', key: 'ArrowLeft' },
    ],
    expect: [{ event: 'onExpandedChange', calls: 1, args: [['src', 'src/components']] }],
  },
  {
    name: 'arrow left on a leaf moves to its parent',
    steps: [
      { do: 'focus', slot: 'item', nth: 7 },
      { do: 'press', key: 'ArrowLeft' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [
      { event: 'onValueChange', calls: 1, args: ['docs'] },
      { event: 'onExpandedChange', calls: 1, args: [['src', 'src/components']] },
    ],
  },
  {
    name: 'end moves to the last row',
    steps: [
      { do: 'focus', slot: 'item', nth: 3 },
      { do: 'press', key: 'End' },
      { do: 'press', key: ' ' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: ['README.md'] }],
  },
  {
    name: 'typed letters move to a matching row',
    steps: [
      { do: 'focus', slot: 'item', nth: 0 },
      { do: 'press', key: 'r' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: ['README.md'] }],
  },
  {
    name: 'revealOn opens a branch and clearing it does not close it',
    steps: [
      { do: 'update', props: { revealOn: 'navigate' } },
      { do: 'update', props: { revealOn: null } },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [['src', 'src/components', 'docs', 'assets']] },
    ],
  },
] satisfies Scenario[];

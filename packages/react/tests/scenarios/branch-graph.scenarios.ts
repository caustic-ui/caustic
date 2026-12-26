import type { Scenario } from '../scenario-types.ts';

// Commits of the fixture in DOM order (every group open): 0 9f2a1c0 and 1 3c9e1f2 on the trunk, 2 wip, 3 a1 (selected) in the
// feat/menu lane. Lane headers: 0 feat/menu, 1 review. The trunk is the group __trunk__.
export const scenarios = [
  {
    name: 'click selects a commit',
    steps: [{ do: 'click', slot: 'commit', nth: 1 }],
    expect: [
      { event: 'onValueChange', calls: 1, args: ['3c9e1f2'] },
      { event: 'onExpandedChange', calls: 0 },
    ],
  },
  {
    name: 'click on a lane header closes the lane',
    steps: [{ do: 'click', slot: 'lane-header', nth: 0 }],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [['__trunk__', 'review']] },
      { event: 'onValueChange', calls: 0 },
      { slot: 'lane-header', attr: { 'aria-expanded': 'false' } },
    ],
  },
  {
    name: 'arrow down then enter selects the next commit',
    steps: [
      { do: 'focus', slot: 'commit', nth: 0 },
      { do: 'press', key: 'ArrowDown' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ event: 'onValueChange', calls: 1, args: ['3c9e1f2'] }],
  },
  {
    name: 'arrow left on a commit moves to its header, and again closes the group',
    steps: [
      { do: 'focus', slot: 'commit', nth: 1 },
      { do: 'press', key: 'ArrowLeft' },
      { do: 'press', key: 'ArrowLeft' },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [['feat/menu', 'review']] },
      { focused: 'trunk-header' },
    ],
  },
  {
    name: 'enter on a folded range asks for its commits',
    steps: [
      { do: 'focus', slot: 'fold' },
      { do: 'press', key: 'Enter' },
    ],
    expect: [{ event: 'onExpand', calls: 1 }],
  },
  {
    name: 'revealOn opens a closed lane, and clearing it does not close it',
    props: { defaultExpanded: ['__trunk__'] },
    steps: [
      { do: 'update', props: { revealOn: 'navigate' } },
      { do: 'update', props: { revealOn: null } },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 1, args: [['__trunk__', 'feat/menu']] },
      { slot: 'lane-header', attr: { 'aria-expanded': 'true' } },
    ],
  },
  {
    name: 'revealOn on an open lane changes nothing',
    steps: [{ do: 'update', props: { revealOn: 'attention' } }],
    expect: [
      { event: 'onExpandedChange', calls: 0 },
      { slot: 'lane-header', attr: { 'aria-expanded': 'true' } },
    ],
  },
  {
    name: 'a lane the person closed stays closed while revealOn is still set',
    props: { defaultExpanded: ['__trunk__'] },
    steps: [
      { do: 'update', props: { revealOn: 'attention' } },
      { do: 'click', slot: 'lane-header', nth: 0 },
      { do: 'update', props: { size: 'sm' } },
    ],
    expect: [
      { event: 'onExpandedChange', calls: 2, args: [['__trunk__']] },
      { slot: 'lane-header', attr: { 'aria-expanded': 'false' } },
    ],
  },
  {
    name: 'a lane keeps its automatic colour when the lane before it leaves',
    steps: [{ do: 'update', props: { menuGone: true } }],
    expect: [
      {
        slot: 'lane',
        attr: { style: '--branch-graph-lane-color: var(--cs-color-category-purple-text);' },
      },
    ],
  },
  {
    name: 'folded, fork and merge rows show a count or the trunk, with a hidden text',
    steps: [],
    expect: [
      { slot: 'fold', text: '3131 commits folded' },
      { slot: 'fork', text: 'main 3c9e1f2Forked from main 3c9e1f2' },
      { slot: 'merge', text: 'main 9f2a1c0Merged into main 9f2a1c0' },
    ],
  },
  {
    name: 'given labels are written alone',
    props: { written: true },
    steps: [],
    expect: [
      { slot: 'fold', text: '31 commits folded' },
      { slot: 'fork', text: 'Forked from main 3c9e1f2' },
      { slot: 'merge', text: 'Merged into main 9f2a1c0' },
    ],
  },
] satisfies Scenario[];

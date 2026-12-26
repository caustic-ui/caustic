import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'branch-graph',
  intent:
    'Display a Git trunk with parallel branch or worktree lanes, fork and merge curves, uncommitted working entries, and expandable folded commit ranges.',
  keywords: [
    'git graph',
    'branch graph',
    'commit history',
    'worktrees',
    'fork merge',
    'lanes',
    'trunk',
  ],
  pairs: ['badge', 'code-diff', 'tree', 'empty-state'],
  consider: [
    {
      id: 'timeline',
      when: 'events sit on a single linear spine with no parallel branches, forks, or merges',
    },
    {
      id: 'tree',
      when: 'displaying a nested file or folder hierarchy rather than commit lanes',
    },
  ],
  guidance: [
    'Use layout="grouped" (default) in sidebars and worktree panels; use layout="interleaved" in wide chronological views.',
    'Pass forkFrom and mergedInto on BranchGraphLane so the graph draws connected fork/merge curves when the referenced commit exists in BranchGraphTrunk.',
    'Folded, fork and merge rows show an icon with a count or a name: translate their hidden texts with labels, or write forkLabel, mergeLabel and label.',
  ],
  category: 'data',
  jobs: ['list-events'],
  labelRequired: true,
  props: {
    'aria-label': 'Accessible name of the branch graph. Required.',
    size: 'Row height and typography density: md (default) or sm.',
    layout:
      'grouped (default, collapsible trunk and lanes) or interleaved (single chronological list).',
    value: 'Controlled selected commit id.',
    defaultValue: 'Initial uncontrolled selected commit id.',
    expanded: 'Controlled open trunk/lane ids in grouped layout (defaults to all open).',
    defaultExpanded: 'Initial uncontrolled open trunk/lane ids.',
    name: 'BranchGraphTrunk / BranchGraphLane prop. Branch display name.',
    id: 'BranchGraphLane / BranchGraphCommit prop. Unique identifier.',
    color:
      'BranchGraphLane prop. CategoryHue or "auto" (default): the first free hue, status-like hues last, kept with the lane id while the graph is mounted. Past nine lanes a new lane is neutral. Store a hue with the branch and pass it here to keep it across screens and reloads.',
    forkFrom: 'BranchGraphLane prop. Trunk commit id where the lane forked.',
    forkLabel:
      'BranchGraphLane prop. Fork row text. Default: a branch icon, the trunk name and forkFrom.',
    mergedInto: 'BranchGraphLane prop. Trunk commit id where the lane merged.',
    mergeLabel:
      'BranchGraphLane prop. Merge row text. Default: a merge icon, the trunk name and mergedInto.',
    labels:
      'Hidden texts for screen readers: folded (count), forkedFrom (trunk, commit) and mergedInto (trunk, commit). Default "31 commits folded", "Forked from main 3c9e1f2" and "Merged into main 9f2a1c0". A row with its own label does not use them.',
    current: 'BranchGraphLane prop. Marks the active checkout and rings its top commit dot.',
    muted: 'BranchGraphLane prop. Quiet styling for merged or archived lanes.',
    badges: 'BranchGraphLane prop. Header badges.',
    meta: 'BranchGraphLane prop. Single meta row under the lane header.',
    kind: 'BranchGraphCommit prop. commit (filled dot, default) or working (dashed hollow dot).',
    hash: 'BranchGraphCommit prop. Short commit hash in the end slot.',
    time: 'BranchGraphCommit prop. Timestamp in the end slot.',
    dateTime: 'BranchGraphCommit prop. Machine-readable dateTime attribute for <time>.',
    parents: 'BranchGraphCommit prop. Parent commit ids for interleaved merge connectors.',
    refs: 'BranchGraphCommit prop. Branch/tag badges before the title in interleaved layout.',
    disabled: 'BranchGraphCommit prop. Disables selection and skips keyboard navigation.',
    count: 'BranchGraphFold prop. Number of folded commits.',
    label: 'BranchGraphFold prop. Folded range label. Default: a fold icon and the count.',
    loading: 'BranchGraphFold prop. Shows a spinner while folded commits expand.',
  },
  events: {
    onValueChange: 'a commit row is selected by click or keyboard',
    onExpandedChange: 'a trunk or lane header expands or collapses in grouped layout',
    onExpand: 'a BranchGraphFold row is activated',
  },
  variants: {
    size: 'md: 28px commit rows, 32px headers, 24px sub-rows. sm: 24px commit rows, 28px headers, 20px sub-rows.',
  },
  docs: {
    keyboard: {
      'ArrowUp / ArrowDown': 'moves focus between visible rows',
      'ArrowRight / ArrowLeft': 'expands or collapses lanes (grouped layout)',
      'Home / End': 'jumps to first or last focusable row',
      'Enter / Space': 'selects a commit, toggles a header, or expands a folded range',
    },
    a11yNotes: [
      'Grouped layout exposes role="tree" with roving tabindex; interleaved layout exposes role="listbox" with lane names linked via aria-describedby.',
      'Decorative SVG gutter lines and dots are aria-hidden; folded, fork and merge rows carry a hidden text (labels) beside their icon.',
    ],
  },
});

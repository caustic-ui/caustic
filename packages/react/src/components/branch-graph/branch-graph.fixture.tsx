import { defineFixture, revealOnOf, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import {
  BranchGraph,
  BranchGraphCommit,
  BranchGraphFold,
  BranchGraphLane,
  BranchGraphTrunk,
} from './branch-graph.tsx';

// revealOn goes to the feat/menu lane, the part events (onExpand) to its folded range; menuGone takes the lane away.
function Sample({
  revealOn,
  menuGone,
  parts,
  ...props
}: Record<string, unknown> & { parts?: Record<string, unknown> | undefined }) {
  return (
    <BranchGraph aria-label="Repository branches" defaultValue="a1" {...props}>
      <BranchGraphTrunk name="main" end="2 commits">
        <BranchGraphCommit id="9f2a1c0" title="Merge review branch" hash="9f2a1c0" time="47m ago" />
        <BranchGraphCommit id="3c9e1f2" title="Add settings tab" hash="3c9e1f2" time="1h ago" />
      </BranchGraphTrunk>
      {menuGone === true ? null : (
        <BranchGraphLane
          id="feat/menu"
          name="feat/menu"
          current
          revealOn={revealOnOf(revealOn)}
          forkFrom="3c9e1f2"
          badges={
            <Badge size="xs" tone="info">
              Current
            </Badge>
          }
          end="4 commits"
          meta="worktrees/app-1a2b"
        >
          <BranchGraphCommit id="wip" kind="working" title="Uncommitted changes" end="3 files" />
          <BranchGraphCommit id="a1" title="Add menu" hash="a1b2c3d" time="47m ago" />
          <BranchGraphFold count={31} {...parts} />
        </BranchGraphLane>
      )}
      <BranchGraphLane id="review" name="review" forkFrom="3c9e1f2" mergedInto="9f2a1c0" muted />
    </BranchGraph>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'branch-graph',
  render: (props, parts) => (
    <div className="w-420">
      <Sample {...props} parts={parts} />
    </div>
  ),
  examples: {
    'branch-graph': () => <Sample />,
    'branch-graph-sm': () => <Sample size="sm" />,
    'branch-graph-interleaved': () => <Sample layout="interleaved" />,
  },
});

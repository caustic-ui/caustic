'use client';
import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  ChevronRight,
  FoldVertical,
  GitBranch,
  GitMerge,
  LoaderCircle,
} from '../../icons/index.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveals, type RevealOn } from '../../hooks/use-reveal.ts';
import type { CategoryHue } from '../../lib/category.ts';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import {
  BRANCH_GRAPH_LANE_COLORS,
  branchGraphCommitRowVariants,
  branchGraphHeaderRowVariants,
  branchGraphRoot,
  branchGraphSubRowVariants,
  type BranchGraphCommitKind,
  type BranchGraphLayout,
  type BranchGraphSize,
} from './branch-graph.variants.ts';

const LANE_COL_W = 16;
const DOT_R = 4;
const TYPEAHEAD_MS = 500;

export interface BranchGraphCommitProps {
  /** Unique commit identifier used for selection, forkFrom, mergedInto, and interleaved parents. */
  id: string;
  /** Commit subject line (single line with ellipsis). */
  title: ReactNode;
  /** Plain text for typeahead search when title is not a string. */
  textValue?: string;
  /** commit (filled dot, default) or working (dashed empty circle for uncommitted changes). */
  kind?: BranchGraphCommitKind;
  /** Optional short commit hash rendered in the end slot in monospace caption text. */
  hash?: string;
  /** Optional timestamp text rendered in the end slot. */
  time?: ReactNode;
  /** Optional machine-readable dateTime attribute for the <time> element. */
  dateTime?: string;
  /** Custom end slot used instead of hash and time. */
  end?: ReactNode;
  /** Parent commit ids (interleaved layout only; two or more draws a merge connector). */
  parents?: readonly string[];
  /** Inline branch/ref badges rendered before the title (interleaved layout only). */
  refs?: ReactNode;
  /** Disabled commits cannot be selected and are skipped by keyboard navigation. */
  disabled?: boolean;
}

export interface BranchGraphFoldProps {
  /** Number of folded/hidden commits. */
  count: number;
  /** Custom row label. Default: a fold icon and the count, with the hidden text of labels.folded. */
  label?: ReactNode;
  /** Fires when the user clicks or presses Enter/Space on the folded range. */
  onExpand?: () => void;
  /** Shows a spinner while folded commits are loading. */
  loading?: boolean;
}

export interface BranchGraphTrunkProps {
  /** Base branch name (e.g. "main"). */
  name: string;
  /** Optional trailing header slot. */
  end?: ReactNode;
  /** Opens the trunk when it is set: `navigate` for a link or a search result that leads to a commit in it, `attention` when it needs the person. It never closes it (grouped layout). */
  revealOn?: RevealOn | undefined;
  /** BranchGraphCommit and BranchGraphFold elements. */
  children?: ReactNode;
}

export interface BranchGraphLaneProps {
  /** Unique lane identifier (used for expanded state). */
  id: string;
  /** Branch or worktree display name (monospace weight 500). */
  name: string;
  /**
   * Lane color from Caustic category hues, or "auto" (default): the first free hue of BRANCH_GRAPH_LANE_COLORS. The graph
   * keeps an automatic hue with the lane id while it is mounted. Pass a hue you store with the branch to keep it everywhere.
   */
  color?: CategoryHue | 'auto';
  /** Trunk commit id this lane forked from. Draws the fork curve row. */
  forkFrom?: string;
  /** Fork row text. Default: a branch icon, the trunk name and forkFrom, with the hidden text of labels.forkedFrom. */
  forkLabel?: ReactNode;
  /** Trunk commit id this lane merged into. Draws the merge curve row. */
  mergedInto?: string;
  /** Merge row text. Default: a merge icon, the trunk name and mergedInto, with the hidden text of labels.mergedInto. */
  mergeLabel?: ReactNode;
  /** Marks the active checkout lane and rings its top commit dot. */
  current?: boolean;
  /** Opens the lane when it is set: `navigate` for a link or a search result that leads to a commit in it, `attention` when it needs the person. It never closes it (grouped layout). */
  revealOn?: RevealOn | undefined;
  /** Quiet styling for merged or archived lanes. */
  muted?: boolean;
  /** Header badges (for example <Badge size="xs">Current</Badge>). */
  badges?: ReactNode;
  /** Trailing header slot (for example commit/file counts). */
  end?: ReactNode;
  /** Optional single meta row rendered below the lane header (path, owner, overlap). */
  meta?: ReactNode;
  /** BranchGraphCommit and BranchGraphFold elements. */
  children?: ReactNode;
}

/** Hidden texts of the rows that show only an icon with a count or a name; a row with its own label does not use them. */
export interface BranchGraphLabels {
  /** A folded range. Default "31 commits folded". */
  folded: (count: number) => string;
  /** The fork row of a lane. Default "Forked from main 3c9e1f2". */
  forkedFrom: (trunk: string, commit: string) => string;
  /** The merge row of a lane. Default "Merged into main 9f2a1c0". */
  mergedInto: (trunk: string, commit: string) => string;
}

const DEFAULT_LABELS: BranchGraphLabels = {
  folded: (count) => `${count} commits folded`,
  forkedFrom: (trunk, commit) => `Forked from ${trunk} ${commit}`,
  mergedInto: (trunk, commit) => `Merged into ${trunk} ${commit}`,
};

export interface BranchGraphProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Accessible name of the branch graph. Required. */
  'aria-label': string;
  /** Row height and typography density: md (default) or sm. */
  size?: BranchGraphSize;
  /** grouped (default, collapsible trunk + lanes) or interleaved (single chronological list with multi-lane gutter). */
  layout?: BranchGraphLayout;
  /** Controlled selected commit id. */
  value?: string;
  /** Initial uncontrolled selected commit id. */
  defaultValue?: string;
  /** Fires when a commit is selected. */
  onValueChange?: (id: string) => void;
  /** Controlled list of expanded lane/trunk ids in grouped layout. Defaults to all open. */
  expanded?: readonly string[];
  /** Initial expanded ids when uncontrolled. Defaults to all open. */
  defaultExpanded?: readonly string[];
  /** Fires when a trunk or lane header expands or collapses. */
  onExpandedChange?: (ids: readonly string[]) => void;
  /** Hidden texts for screen readers on the folded, fork and merge rows. Keys that are left out keep their English default. */
  labels?: Partial<BranchGraphLabels>;
  /** BranchGraphTrunk and BranchGraphLane elements. */
  children?: ReactNode;
}

/** Declarative commit item inside BranchGraphTrunk or BranchGraphLane. */
export function BranchGraphCommit(_props: BranchGraphCommitProps): JSX.Element | null {
  return null;
}

/** Declarative folded commit span inside BranchGraphTrunk or BranchGraphLane. */
export function BranchGraphFold(_props: BranchGraphFoldProps): JSX.Element | null {
  return null;
}

/** Declarative base trunk inside BranchGraph. */
export function BranchGraphTrunk(_props: BranchGraphTrunkProps): JSX.Element | null {
  return null;
}

/** Declarative branch/worktree lane inside BranchGraph. */
export function BranchGraphLane(_props: BranchGraphLaneProps): JSX.Element | null {
  return null;
}

type ParsedChild =
  | { kind: 'commit'; props: BranchGraphCommitProps }
  | { kind: 'fold'; props: BranchGraphFoldProps; key: string };

interface ParsedTrunk {
  id: string;
  props: BranchGraphTrunkProps;
  items: ParsedChild[];
}

interface ParsedLane {
  props: BranchGraphLaneProps;
  items: ParsedChild[];
}

function isElementOf<P>(
  node: ReactNode,
  component: (props: P) => JSX.Element | null,
): node is JSX.Element & { props: P } {
  return isValidElement<P>(node) && node.type === component;
}

function isFragment(node: ReactNode): node is JSX.Element & { props: { children?: ReactNode } } {
  return isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment;
}

function collectItems(children: ReactNode, prefix: string): ParsedChild[] {
  const out: ParsedChild[] = [];
  let foldIdx = 0;
  for (const child of Children.toArray(children)) {
    if (isFragment(child)) {
      out.push(...collectItems(child.props.children, `${prefix}-f`));
      continue;
    }
    if (isElementOf(child, BranchGraphCommit)) {
      out.push({ kind: 'commit', props: child.props });
    } else if (isElementOf(child, BranchGraphFold)) {
      foldIdx += 1;
      out.push({
        kind: 'fold',
        props: child.props,
        key: `${prefix}-fold-${foldIdx}`,
      });
    }
  }
  return out;
}

function parseGraphChildren(children: ReactNode): { trunk?: ParsedTrunk; lanes: ParsedLane[] } {
  let trunk: ParsedTrunk | undefined;
  const lanes: ParsedLane[] = [];
  const visit = (nodes: ReactNode) => {
    for (const child of Children.toArray(nodes)) {
      if (isFragment(child)) {
        visit(child.props.children);
        continue;
      }
      if (isElementOf(child, BranchGraphTrunk)) {
        trunk = {
          id: '__trunk__',
          props: child.props,
          items: collectItems(child.props.children, 'trunk'),
        };
      } else if (isElementOf(child, BranchGraphLane)) {
        const props = child.props;
        lanes.push({ props, items: collectItems(props.children, props.id) });
      }
    }
  };
  visit(children);
  return { ...(trunk ? { trunk } : {}), lanes };
}

/** The automatic hue of each lane id seen so far; null for a lane that came when every hue was in use. */
type LaneHues = ReadonlyMap<string, CategoryHue | null>;

const pinnedHue = ({ color }: BranchGraphLaneProps): CategoryHue | undefined =>
  color === undefined || color === 'auto' ? undefined : color;

/**
 * Gives each new lane the first hue no other lane has. A lane that left keeps its hue for its return, until the hues run
 * out. Returns the same map when no lane is new.
 */
function assignLaneHues(known: LaneHues, lanes: readonly ParsedLane[]): LaneHues {
  const fresh = lanes.filter(({ props }) => pinnedHue(props) === undefined && !known.has(props.id));
  if (fresh.length === 0) return known;
  const present = new Set(lanes.map((lane) => lane.props.id));
  const pinned = new Set(lanes.map((lane) => pinnedHue(lane.props)));
  const next = new Map(known);
  for (const { props } of fresh) {
    const used = new Set(next.values());
    const free = BRANCH_GRAPH_LANE_COLORS.find((hue) => !pinned.has(hue) && !used.has(hue));
    const left =
      free === undefined
        ? [...next].find(([id, hue]) => hue !== null && !pinned.has(hue) && !present.has(id))
        : undefined;
    if (left !== undefined) next.delete(left[0]);
    next.set(props.id, free ?? left?.[1] ?? null);
  }
  return next;
}

function textOf(node: ReactNode, fallback: string): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  return fallback;
}

const rowIconClass = 'size-icon-caption shrink-0';

/** The text of a folded range: its label, or a fold icon and the count. The spinner takes the place of the icon. */
function FoldText({ fold, hidden }: { fold: BranchGraphFoldProps; hidden: string }): JSX.Element {
  const plain = fold.label === undefined || fold.label === null;
  return (
    <>
      {fold.loading ? (
        <LoaderCircle
          aria-hidden="true"
          className={cn(rowIconClass, 'animate-spinner motion-reduce:animate-none')}
        />
      ) : (
        plain && <FoldVertical aria-hidden="true" className={rowIconClass} />
      )}
      {plain ? (
        <>
          <span aria-hidden="true" className="tabular-nums">
            {fold.count}
          </span>
          <span className="sr-only">{hidden}</span>
        </>
      ) : (
        <span className="min-w-0 truncate">{fold.label}</span>
      )}
    </>
  );
}

/** The text of a fork or merge row: its label, or an icon with the trunk name and the commit. */
function LinkText({
  icon,
  label,
  trunk,
  commit,
  hidden,
}: {
  icon: JSX.Element;
  label: ReactNode;
  trunk: string | undefined;
  commit: string;
  hidden: (trunk: string, commit: string) => string;
}): JSX.Element {
  if (label !== undefined && label !== null)
    return <span className="min-w-0 truncate">{label}</span>;
  return (
    <>
      {icon}
      <span aria-hidden="true" className="min-w-0 truncate">
        {trunk === undefined ? commit : `${trunk} ${commit}`}
      </span>
      <span className="sr-only">{hidden(trunk ?? 'trunk', commit)}</span>
    </>
  );
}

interface NavRow {
  key: string;
  label: string;
  kind: 'header' | 'commit' | 'fold';
  groupId: string;
  commitId?: string;
  disabled?: boolean;
  onActivate: () => void;
}

function GroupedGutter({
  height,
  trunkLine,
  laneTop,
  laneBottom,
  dot,
  curve,
  dashed,
  color,
}: {
  height: number;
  trunkLine: boolean;
  laneTop?: boolean;
  laneBottom?: boolean;
  dot?: 'trunk' | 'trunk-hollow' | 'lane' | 'lane-current' | 'lane-working';
  curve?: 'fork' | 'merge';
  dashed?: boolean;
  color: string;
}): JSX.Element {
  const cy = height / 2;
  const x0 = 8;
  const x1 = 24;
  return (
    <svg
      aria-hidden="true"
      width={32}
      height={height}
      viewBox={`0 0 32 ${height}`}
      className="shrink-0 overflow-visible"
    >
      {trunkLine && (
        <line
          x1={x0}
          y1={0}
          x2={x0}
          y2={height}
          stroke="var(--cs-color-text-tertiary)"
          strokeWidth={1.5}
          strokeDasharray={dashed && !laneTop && !laneBottom ? '2 3' : undefined}
        />
      )}
      {laneTop && (
        <line
          x1={x1}
          y1={0}
          x2={x1}
          y2={cy}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray={dashed ? '2 3' : undefined}
        />
      )}
      {laneBottom && (
        <line
          x1={x1}
          y1={cy}
          x2={x1}
          y2={height}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray={dashed ? '2 3' : undefined}
        />
      )}
      {curve === 'fork' && (
        <path
          d={`M ${x1} 0 C ${x1} ${cy}, ${x0} ${cy}, ${x0} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      )}
      {curve === 'merge' && (
        <path
          d={`M ${x1} ${height} C ${x1} ${cy}, ${x0} ${cy}, ${x0} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      )}
      {dot === 'trunk' && (
        <circle
          data-slot="branch-graph-dot"
          cx={x0}
          cy={cy}
          r={DOT_R}
          fill="var(--cs-color-text-tertiary)"
        />
      )}
      {dot === 'trunk-hollow' && (
        <circle
          data-slot="branch-graph-dot"
          cx={x0}
          cy={cy}
          r={DOT_R}
          fill="var(--cs-color-surface)"
          stroke="var(--cs-color-text-tertiary)"
          strokeWidth={1.5}
        />
      )}
      {dot === 'lane' && (
        <circle data-slot="branch-graph-dot" cx={x1} cy={cy} r={DOT_R} fill={color} />
      )}
      {dot === 'lane-current' && (
        <g data-slot="branch-graph-dot">
          <circle cx={x1} cy={cy} r={DOT_R + 2.5} fill="none" stroke={color} strokeWidth={1.5} />
          <circle cx={x1} cy={cy} r={DOT_R} fill={color} />
        </g>
      )}
      {dot === 'lane-working' && (
        <circle
          data-slot="branch-graph-dot"
          cx={x1}
          cy={cy}
          r={DOT_R}
          fill="var(--cs-color-surface)"
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray="2 2"
        />
      )}
    </svg>
  );
}

/**
 * Git branch and worktree graph displaying a trunk with parallel lanes, fork and merge points,
 * working-tree entries, and expandable folded ranges.
 */
export function BranchGraph({
  'aria-label': ariaLabel,
  size = 'md',
  layout = 'grouped',
  value,
  defaultValue = '',
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  labels,
  className,
  onKeyDown,
  children,
  ...props
}: BranchGraphProps): JSX.Element {
  const baseId = useId();
  const words = { ...DEFAULT_LABELS, ...labels };
  const { trunk, lanes } = useMemo(() => parseGraphChildren(children), [children]);
  const [knownHues, setKnownHues] = useState<LaneHues>(() => assignLaneHues(new Map(), lanes));
  const laneHues = assignLaneHues(knownHues, lanes);
  if (laneHues !== knownHues) setKnownHues(laneHues);
  const laneColorOf = (lane: BranchGraphLaneProps): string => {
    const hue = pinnedHue(lane) ?? laneHues.get(lane.id);
    // More lanes than hues: the name and the position tell the rest apart, never a repeated hue.
    return hue ? `var(--cs-color-category-${hue}-text)` : 'var(--cs-color-text-secondary)';
  };

  const allGroupIds = useMemo(() => {
    const ids: string[] = [];
    if (trunk) ids.push(trunk.id);
    for (const lane of lanes) ids.push(lane.props.id);
    return ids;
  }, [trunk, lanes]);

  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const [expandedIds, setExpandedIds] = useControllableState<readonly string[]>({
    value: expanded,
    defaultValue: defaultExpanded ?? allGroupIds,
    onChange: onExpandedChange,
  });

  const expandedSet = useMemo(() => new Set(expandedIds), [expandedIds]);
  useReveals(
    [
      ...(trunk ? [{ id: trunk.id, revealOn: trunk.props.revealOn }] : []),
      ...lanes.map((lane) => ({ id: lane.props.id, revealOn: lane.props.revealOn })),
    ],
    (reveals) => {
      const closed = reveals.map((r) => r.id).filter((id) => !expandedSet.has(id));
      if (closed.length > 0) setExpandedIds([...expandedIds, ...closed]);
    },
  );
  const toggleGroup = (id: string) => {
    const next = expandedSet.has(id)
      ? expandedIds.filter((item) => item !== id)
      : [...expandedIds, id];
    setExpandedIds(next);
  };

  const trunkCommitIds = useMemo(() => {
    const ids = new Set<string>();
    if (!trunk) return ids;
    for (const item of trunk.items) {
      if (item.kind === 'commit') ids.add(item.props.id);
    }
    return ids;
  }, [trunk]);

  const [tabStop, setTabStop] = useState<string | null>(null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const typeahead = useRef({ text: '', time: 0 });

  const rowH = size === 'sm' ? 24 : 28;
  const headerH = size === 'sm' ? 28 : 32;
  const subH = size === 'sm' ? 20 : 24;

  // Build flat keyboard navigation table for whichever layout is active.
  const navRows: NavRow[] = [];
  if (layout === 'grouped') {
    if (trunk) {
      navRows.push({
        key: `hdr:${trunk.id}`,
        label: trunk.props.name,
        kind: 'header',
        groupId: trunk.id,
        onActivate: () => toggleGroup(trunk.id),
      });
      if (expandedSet.has(trunk.id)) {
        for (const item of trunk.items) {
          if (item.kind === 'commit') {
            const p = item.props;
            navRows.push({
              key: `commit:${p.id}`,
              label: p.textValue ?? textOf(p.title, p.id),
              kind: 'commit',
              groupId: trunk.id,
              commitId: p.id,
              ...(p.disabled !== undefined ? { disabled: p.disabled } : {}),
              onActivate: () => {
                if (!p.disabled) setSelected(p.id);
              },
            });
          } else {
            const p = item.props;
            navRows.push({
              key: `fold:${item.key}`,
              label: textOf(p.label, words.folded(p.count)),
              kind: 'fold',
              groupId: trunk.id,
              onActivate: () => p.onExpand?.(),
            });
          }
        }
      }
    }
    for (const lane of lanes) {
      const lid = lane.props.id;
      navRows.push({
        key: `hdr:${lid}`,
        label: lane.props.name,
        kind: 'header',
        groupId: lid,
        onActivate: () => toggleGroup(lid),
      });
      if (expandedSet.has(lid)) {
        for (const item of lane.items) {
          if (item.kind === 'commit') {
            const p = item.props;
            navRows.push({
              key: `commit:${p.id}`,
              label: p.textValue ?? textOf(p.title, p.id),
              kind: 'commit',
              groupId: lid,
              commitId: p.id,
              ...(p.disabled !== undefined ? { disabled: p.disabled } : {}),
              onActivate: () => {
                if (!p.disabled) setSelected(p.id);
              },
            });
          } else {
            const p = item.props;
            navRows.push({
              key: `fold:${item.key}`,
              label: textOf(p.label, words.folded(p.count)),
              kind: 'fold',
              groupId: lid,
              onActivate: () => p.onExpand?.(),
            });
          }
        }
      }
    }
  } else {
    // Interleaved layout: all commits in trunk + lanes in order as listbox options.
    if (trunk) {
      for (const item of trunk.items) {
        if (item.kind === 'commit') {
          const p = item.props;
          navRows.push({
            key: `commit:${p.id}`,
            label: p.textValue ?? textOf(p.title, p.id),
            kind: 'commit',
            groupId: trunk.id,
            commitId: p.id,
            ...(p.disabled !== undefined ? { disabled: p.disabled } : {}),
            onActivate: () => {
              if (!p.disabled) setSelected(p.id);
            },
          });
        }
      }
    }
    for (const lane of lanes) {
      for (const item of lane.items) {
        if (item.kind === 'commit') {
          const p = item.props;
          navRows.push({
            key: `commit:${p.id}`,
            label: p.textValue ?? textOf(p.title, p.id),
            kind: 'commit',
            groupId: lane.props.id,
            commitId: p.id,
            ...(p.disabled !== undefined ? { disabled: p.disabled } : {}),
            onActivate: () => {
              if (!p.disabled) setSelected(p.id);
            },
          });
        }
      }
    }
  }

  const focusableRows = navRows.filter((r) => !r.disabled);
  const activeTabKey =
    tabStop && focusableRows.some((r) => r.key === tabStop)
      ? tabStop
      : selected && focusableRows.some((r) => r.commitId === selected)
        ? `commit:${selected}`
        : (focusableRows[0]?.key ?? null);

  const focusKey = (key: string) => {
    setTabStop(key);
    rowRefs.current.get(key)?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || focusableRows.length === 0) return;
    const curIdx = focusableRows.findIndex((r) => r.key === activeTabKey);
    const cur = curIdx >= 0 ? focusableRows[curIdx] : focusableRows[0];
    if (!cur) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = focusableRows[Math.min(focusableRows.length - 1, curIdx + 1)];
      if (next) focusKey(next.key);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = focusableRows[Math.max(0, curIdx - 1)];
      if (prev) focusKey(prev.key);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = focusableRows[0];
      if (first) focusKey(first.key);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = focusableRows.at(-1);
      if (last) focusKey(last.key);
    } else if (e.key === 'ArrowRight' && layout === 'grouped') {
      e.preventDefault();
      if (cur.kind === 'header') {
        if (!expandedSet.has(cur.groupId)) {
          toggleGroup(cur.groupId);
        } else {
          const child = focusableRows.find((r) => r.groupId === cur.groupId && r.kind !== 'header');
          if (child) focusKey(child.key);
        }
      }
    } else if (e.key === 'ArrowLeft' && layout === 'grouped') {
      e.preventDefault();
      if (cur.kind === 'header') {
        if (expandedSet.has(cur.groupId)) toggleGroup(cur.groupId);
      } else {
        focusKey(`hdr:${cur.groupId}`);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cur.onActivate();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = e.timeStamp;
      const prevSearch = typeahead.current;
      const query =
        now - prevSearch.time < TYPEAHEAD_MS
          ? `${prevSearch.text}${e.key.toLowerCase()}`
          : e.key.toLowerCase();
      typeahead.current = { text: query, time: now };
      const start = (curIdx + 1) % focusableRows.length;
      for (let i = 0; i < focusableRows.length; i += 1) {
        const candidate = focusableRows[(start + i) % focusableRows.length];
        if (candidate?.label.toLowerCase().startsWith(query)) {
          e.preventDefault();
          focusKey(candidate.key);
          break;
        }
      }
    }
  };

  const bindRowRef = (key: string) => (el: HTMLDivElement | null) => {
    if (el) rowRefs.current.set(key, el);
    else rowRefs.current.delete(key);
  };

  if (layout === 'interleaved') {
    const colCount = 1 + lanes.length;
    const gutterW = Math.max(LANE_COL_W, colCount * LANE_COL_W);
    const interleavedEntries: {
      commit: BranchGraphCommitProps;
      col: number;
      color: string;
      laneName: string;
      muted: boolean;
      current: boolean;
    }[] = [];
    if (trunk) {
      for (const item of trunk.items) {
        if (item.kind === 'commit') {
          interleavedEntries.push({
            commit: item.props,
            col: 0,
            color: 'var(--cs-color-text-tertiary)',
            laneName: trunk.props.name,
            muted: false,
            current: false,
          });
        }
      }
    }
    lanes.forEach((lane, laneIdx) => {
      let seenFirst = false;
      for (const item of lane.items) {
        if (item.kind === 'commit') {
          const isTop = !seenFirst;
          seenFirst = true;
          interleavedEntries.push({
            commit: item.props,
            col: laneIdx + 1,
            color: laneColorOf(lane.props),
            laneName: lane.props.name,
            muted: lane.props.muted === true,
            current: isTop && lane.props.current === true,
          });
        }
      }
    });

    const colByCommit = new Map<string, number>();
    for (const entry of interleavedEntries) colByCommit.set(entry.commit.id, entry.col);

    return (
      <div
        role="listbox"
        aria-label={ariaLabel}
        data-slot="branch-graph"
        data-layout="interleaved"
        data-size={size}
        onKeyDown={handleKeyDown}
        className={cn(branchGraphRoot, className)}
        {...props}
      >
        {interleavedEntries.map((entry) => {
          const c = entry.commit;
          const rowKey = `commit:${c.id}`;
          const isSel = selected === c.id;
          const laneDescId = `${baseId}-lane-${c.id}`;
          const cx = entry.col * LANE_COL_W + LANE_COL_W / 2;
          const cy = rowH / 2;
          return (
            <div
              key={c.id}
              ref={bindRowRef(rowKey)}
              role="option"
              aria-selected={isSel}
              aria-disabled={c.disabled || undefined}
              aria-describedby={laneDescId}
              tabIndex={c.disabled ? -1 : activeTabKey === rowKey ? 0 : -1}
              data-slot="branch-graph-commit"
              data-selected={isSel || undefined}
              data-kind={c.kind ?? 'commit'}
              onFocus={() => setTabStop(rowKey)}
              onClick={() => {
                if (!c.disabled) setSelected(c.id);
              }}
              className={branchGraphCommitRowVariants({
                size,
                selected: isSel,
                muted: entry.muted,
                disabled: c.disabled,
              })}
            >
              <svg
                aria-hidden="true"
                width={gutterW}
                height={rowH}
                viewBox={`0 0 ${gutterW} ${rowH}`}
                className="shrink-0 overflow-visible"
              >
                <line
                  x1={LANE_COL_W / 2}
                  y1={0}
                  x2={LANE_COL_W / 2}
                  y2={rowH}
                  stroke="var(--cs-color-text-tertiary)"
                  strokeWidth={1.5}
                />
                {entry.col > 0 && (
                  <line x1={cx} y1={0} x2={cx} y2={rowH} stroke={entry.color} strokeWidth={1.5} />
                )}
                {c.parents?.map((pid) => {
                  const targetCol = colByCommit.get(pid);
                  if (targetCol === undefined || targetCol === entry.col) return null;
                  const tx = targetCol * LANE_COL_W + LANE_COL_W / 2;
                  return (
                    <path
                      key={pid}
                      d={`M ${cx} ${cy} C ${cx} ${rowH}, ${tx} ${cy}, ${tx} ${rowH}`}
                      fill="none"
                      stroke={entry.color}
                      strokeWidth={1.5}
                    />
                  );
                })}
                {entry.current ? (
                  <g data-slot="branch-graph-dot">
                    <circle
                      cx={cx}
                      cy={cy}
                      r={DOT_R + 2.5}
                      fill="none"
                      stroke={entry.color}
                      strokeWidth={1.5}
                    />
                    <circle cx={cx} cy={cy} r={DOT_R} fill={entry.color} />
                  </g>
                ) : c.kind === 'working' ? (
                  <circle
                    data-slot="branch-graph-dot"
                    cx={cx}
                    cy={cy}
                    r={DOT_R}
                    fill="var(--cs-color-surface)"
                    stroke={entry.color}
                    strokeWidth={1.5}
                    strokeDasharray="2 2"
                  />
                ) : (
                  <circle
                    data-slot="branch-graph-dot"
                    cx={cx}
                    cy={cy}
                    r={DOT_R}
                    fill={entry.color}
                  />
                )}
              </svg>
              <span id={laneDescId} className="sr-only">
                {entry.laneName}
              </span>
              {c.refs !== null && c.refs !== undefined && (
                <span className="flex shrink-0 items-center gap-4">{c.refs}</span>
              )}
              <span className="min-w-48 flex-1 truncate">{c.title}</span>
              <span
                className={cn(
                  'flex shrink-0 items-center gap-8 text-caption tabular-nums',
                  isSel ? 'text-text-secondary' : 'text-text-tertiary',
                )}
              >
                {c.end !== undefined ? (
                  c.end
                ) : (
                  <>
                    {c.hash && <span className="font-mono">{c.hash}</span>}
                    {c.time !== undefined &&
                      (c.dateTime ? (
                        <time dateTime={c.dateTime}>{c.time}</time>
                      ) : (
                        <span>{c.time}</span>
                      ))}
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tree"
      aria-label={ariaLabel}
      data-slot="branch-graph"
      data-layout="grouped"
      data-size={size}
      onKeyDown={handleKeyDown}
      className={cn(branchGraphRoot, 'gap-8', className)}
      {...props}
    >
      {trunk && (
        <div data-slot="branch-graph-trunk" className="flex min-w-0 flex-col">
          <div
            ref={bindRowRef(`hdr:${trunk.id}`)}
            role="treeitem"
            aria-level={1}
            aria-expanded={expandedSet.has(trunk.id)}
            tabIndex={activeTabKey === `hdr:${trunk.id}` ? 0 : -1}
            data-slot="branch-graph-trunk-header"
            onFocus={() => setTabStop(`hdr:${trunk.id}`)}
            onClick={() => toggleGroup(trunk.id)}
            className={branchGraphHeaderRowVariants({ size })}
          >
            <GroupedGutter
              height={headerH}
              trunkLine
              dot="trunk"
              color="var(--cs-color-text-tertiary)"
            />
            <ChevronRight
              aria-hidden="true"
              className={cn(
                'shrink-0 text-text-tertiary transition-transform duration-quick motion-reduce:transition-none',
                size === 'sm' ? 'size-icon-caption' : 'size-icon-small',
                expandedSet.has(trunk.id) && 'rotate-90',
              )}
            />
            <span className="min-w-0 flex-1 truncate font-mono font-medium">
              {trunk.props.name}
            </span>
            {trunk.props.end !== undefined && (
              <span className="shrink-0 text-caption tabular-nums text-text-tertiary">
                {trunk.props.end}
              </span>
            )}
          </div>
          {expandedSet.has(trunk.id) &&
            trunk.items.map((item) => {
              if (item.kind === 'fold') {
                const f = item.props;
                const rowKey = `fold:${item.key}`;
                return (
                  <div
                    key={item.key}
                    ref={bindRowRef(rowKey)}
                    role="treeitem"
                    aria-level={2}
                    tabIndex={activeTabKey === rowKey ? 0 : -1}
                    data-slot="branch-graph-fold"
                    onFocus={() => setTabStop(rowKey)}
                    onClick={() => f.onExpand?.()}
                    className={branchGraphSubRowVariants({ size, interactive: true })}
                  >
                    <GroupedGutter
                      height={subH}
                      trunkLine
                      dashed
                      color="var(--cs-color-text-tertiary)"
                    />
                    <FoldText fold={f} hidden={words.folded(f.count)} />
                  </div>
                );
              }
              const c = item.props;
              const rowKey = `commit:${c.id}`;
              const isSel = selected === c.id;
              return (
                <div
                  key={c.id}
                  ref={bindRowRef(rowKey)}
                  role="treeitem"
                  aria-level={2}
                  aria-selected={isSel}
                  aria-disabled={c.disabled || undefined}
                  tabIndex={c.disabled ? -1 : activeTabKey === rowKey ? 0 : -1}
                  data-slot="branch-graph-commit"
                  data-selected={isSel || undefined}
                  data-kind={c.kind ?? 'commit'}
                  onFocus={() => setTabStop(rowKey)}
                  onClick={() => {
                    if (!c.disabled) setSelected(c.id);
                  }}
                  className={branchGraphCommitRowVariants({
                    size,
                    selected: isSel,
                    disabled: c.disabled,
                  })}
                >
                  <GroupedGutter
                    height={rowH}
                    trunkLine
                    dot="trunk"
                    color="var(--cs-color-text-tertiary)"
                  />
                  <span className="min-w-48 flex-1 truncate">{c.title}</span>
                  <span
                    className={cn(
                      'flex shrink-0 items-center gap-8 text-caption tabular-nums',
                      isSel ? 'text-text-secondary' : 'text-text-tertiary',
                    )}
                  >
                    {c.end !== undefined ? (
                      c.end
                    ) : (
                      <>
                        {c.hash && <span className="font-mono">{c.hash}</span>}
                        {c.time !== undefined &&
                          (c.dateTime ? (
                            <time dateTime={c.dateTime}>{c.time}</time>
                          ) : (
                            <span>{c.time}</span>
                          ))}
                      </>
                    )}
                  </span>
                </div>
              );
            })}
        </div>
      )}

      {lanes.map((lane) => {
        const p = lane.props;
        const laneColor = laneColorOf(lane.props);
        const isOpen = expandedSet.has(p.id);
        const headerKey = `hdr:${p.id}`;
        const hasForkInTrunk = Boolean(p.forkFrom && trunkCommitIds.has(p.forkFrom));
        const hasMergeInTrunk = Boolean(p.mergedInto && trunkCommitIds.has(p.mergedInto));
        const metaId = p.meta !== undefined ? `${baseId}-meta-${p.id}` : undefined;
        const forkId = p.forkFrom ? `${baseId}-fork-${p.id}` : undefined;
        const mergeId = p.mergedInto ? `${baseId}-merge-${p.id}` : undefined;
        const describedBy = [metaId, forkId, mergeId].filter(Boolean).join(' ') || undefined;
        let seenFirstCommit = false;

        return (
          <div
            key={p.id}
            data-slot="branch-graph-lane"
            data-current={p.current || undefined}
            data-muted={p.muted || undefined}
            style={cssVars({ '--branch-graph-lane-color': laneColor })}
            className="flex min-w-0 flex-col"
          >
            {p.mergedInto && (
              <div
                id={mergeId}
                data-slot="branch-graph-merge"
                className={branchGraphSubRowVariants({ size })}
              >
                <GroupedGutter
                  height={subH}
                  trunkLine
                  {...(hasMergeInTrunk
                    ? { curve: 'merge' as const, dot: 'trunk-hollow' as const }
                    : {})}
                  color="var(--branch-graph-lane-color)"
                />
                <LinkText
                  icon={<GitMerge aria-hidden="true" className={rowIconClass} />}
                  label={p.mergeLabel}
                  trunk={trunk?.props.name}
                  commit={p.mergedInto}
                  hidden={words.mergedInto}
                />
              </div>
            )}

            <div
              ref={bindRowRef(headerKey)}
              role="treeitem"
              aria-level={1}
              aria-expanded={isOpen}
              aria-describedby={describedBy}
              tabIndex={activeTabKey === headerKey ? 0 : -1}
              data-slot="branch-graph-lane-header"
              onFocus={() => setTabStop(headerKey)}
              onClick={() => toggleGroup(p.id)}
              className={branchGraphHeaderRowVariants({ size, muted: p.muted })}
            >
              <GroupedGutter
                height={headerH}
                trunkLine
                laneTop={Boolean(p.mergedInto)}
                laneBottom={isOpen && lane.items.length > 0 ? true : Boolean(p.forkFrom)}
                dot="lane"
                color="var(--branch-graph-lane-color)"
              />
              <ChevronRight
                aria-hidden="true"
                className={cn(
                  'shrink-0 text-text-tertiary transition-transform duration-quick motion-reduce:transition-none',
                  size === 'sm' ? 'size-icon-caption' : 'size-icon-small',
                  isOpen && 'rotate-90',
                )}
              />
              <span className="min-w-0 truncate font-mono font-medium">{p.name}</span>
              {p.badges !== undefined && (
                <span className="flex shrink-0 items-center gap-4">{p.badges}</span>
              )}
              <span className="flex-1" />
              {p.end !== undefined && (
                <span className="shrink-0 text-caption tabular-nums text-text-tertiary">
                  {p.end}
                </span>
              )}
            </div>

            {p.meta !== undefined && (
              <div
                id={metaId}
                data-slot="branch-graph-lane-meta"
                className={branchGraphSubRowVariants({ size })}
              >
                <GroupedGutter
                  height={subH}
                  trunkLine
                  laneTop
                  laneBottom={(isOpen && lane.items.length > 0) || Boolean(p.forkFrom)}
                  color="var(--branch-graph-lane-color)"
                />
                <span className="min-w-0 truncate">{p.meta}</span>
              </div>
            )}

            {isOpen &&
              lane.items.map((item, idx) => {
                const hasMoreBelow = idx < lane.items.length - 1 || Boolean(p.forkFrom);
                if (item.kind === 'fold') {
                  const f = item.props;
                  const rowKey = `fold:${item.key}`;
                  return (
                    <div
                      key={item.key}
                      ref={bindRowRef(rowKey)}
                      role="treeitem"
                      aria-level={2}
                      tabIndex={activeTabKey === rowKey ? 0 : -1}
                      data-slot="branch-graph-fold"
                      onFocus={() => setTabStop(rowKey)}
                      onClick={() => f.onExpand?.()}
                      className={branchGraphSubRowVariants({ size, interactive: true })}
                    >
                      <GroupedGutter
                        height={subH}
                        trunkLine
                        laneTop
                        laneBottom={hasMoreBelow}
                        dashed
                        color="var(--branch-graph-lane-color)"
                      />
                      <FoldText fold={f} hidden={words.folded(f.count)} />
                    </div>
                  );
                }
                const c = item.props;
                const isTop = !seenFirstCommit;
                seenFirstCommit = true;
                const rowKey = `commit:${c.id}`;
                const isSel = selected === c.id;
                const dotKind =
                  c.kind === 'working'
                    ? 'lane-working'
                    : isTop && p.current
                      ? 'lane-current'
                      : 'lane';
                return (
                  <div
                    key={c.id}
                    ref={bindRowRef(rowKey)}
                    role="treeitem"
                    aria-level={2}
                    aria-selected={isSel}
                    aria-disabled={c.disabled || undefined}
                    tabIndex={c.disabled ? -1 : activeTabKey === rowKey ? 0 : -1}
                    data-slot="branch-graph-commit"
                    data-selected={isSel || undefined}
                    data-kind={c.kind ?? 'commit'}
                    onFocus={() => setTabStop(rowKey)}
                    onClick={() => {
                      if (!c.disabled) setSelected(c.id);
                    }}
                    className={branchGraphCommitRowVariants({
                      size,
                      selected: isSel,
                      muted: p.muted,
                      disabled: c.disabled,
                    })}
                  >
                    <GroupedGutter
                      height={rowH}
                      trunkLine
                      laneTop
                      laneBottom={hasMoreBelow}
                      dot={dotKind}
                      color="var(--branch-graph-lane-color)"
                    />
                    <span className="min-w-48 flex-1 truncate">{c.title}</span>
                    <span
                      className={cn(
                        'flex shrink-0 items-center gap-8 text-caption tabular-nums',
                        isSel ? 'text-text-secondary' : 'text-text-tertiary',
                      )}
                    >
                      {c.end !== undefined ? (
                        c.end
                      ) : (
                        <>
                          {c.hash && <span className="font-mono">{c.hash}</span>}
                          {c.time !== undefined &&
                            (c.dateTime ? (
                              <time dateTime={c.dateTime}>{c.time}</time>
                            ) : (
                              <span>{c.time}</span>
                            ))}
                        </>
                      )}
                    </span>
                  </div>
                );
              })}

            {p.forkFrom && (
              <div
                id={forkId}
                data-slot="branch-graph-fork"
                className={branchGraphSubRowVariants({ size })}
              >
                <GroupedGutter
                  height={subH}
                  trunkLine
                  {...(hasForkInTrunk
                    ? { curve: 'fork' as const, dot: 'trunk-hollow' as const }
                    : {})}
                  color="var(--branch-graph-lane-color)"
                />
                <LinkText
                  icon={<GitBranch aria-hidden="true" className={rowIconClass} />}
                  label={p.forkLabel}
                  trunk={trunk?.props.name}
                  commit={p.forkFrom}
                  hidden={words.forkedFrom}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

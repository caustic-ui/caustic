'use client';
import {
  CallArrow,
  ChevronDown,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Minus,
} from '../../icons/index.ts';
import { useRef, useState, type ComponentProps, type ReactNode, type JSX } from 'react';
import { DotOrb } from '../../icons/dot-orb.tsx';
import { useFlip } from '../../hooks/use-flip.ts';
import { useReveals, type RevealOn } from '../../hooks/use-reveal.ts';
import { cn } from '../../lib/cn.ts';
import { type BlockRadius, type Gap, type Size } from '../../lib/common-props.ts';
import {
  activityCallGlyphVariants,
  activityCallVariants,
  activityChevronVariants,
  activityLabelVariants,
  activityListVariants,
  activityMetaVariants,
  activityNameVariants,
  activityOrbVariants,
  activityStepGlyphVariants,
  activityStepVariants,
  activityToggleVariants,
  activityTreeVariants,
  type ActivityVariant,
} from './activity-tree.variants.ts';

/** The row sizes: the tree has no xl step. */
type RowSize = Exclude<Size, 'xl'>;

export interface ActivityNode {
  id: string;
  kind: 'step' | 'call';
  /** Step text, or call "name: argument". */
  label: ReactNode;
  /** End text: duration, "step 3", a count or "running". */
  meta?: ReactNode;
  /** Steps only. */
  status?: 'done' | 'active' | 'failed' | 'pending' | 'skipped';
  /** Steps only: the step folds the calls that follow it (up to the next step); its label becomes a toggle button. */
  collapsible?: boolean;
  /** Steps only, with collapsible: starts open (default true). */
  defaultOpen?: boolean;
  /** Steps only, with collapsible: called with the new open state. */
  onOpenChange?: (open: boolean) => void;
  /** Steps only, with collapsible: opens the step when it is set. attention: a call in it waits for approval or failed; navigate: a link or a search result leads to a call in it. A change of status never opens or closes a step, and nothing but the person closes it. */
  revealOn?: RevealOn | undefined;
  /** Calls only: the call is in flight. Its meta stays static; only the active step's orb moves. */
  running?: boolean;
  /** Calls only: the call failed; danger glyph and meta. */
  failed?: boolean;
  /** Calls only: nesting depth, 1 (default) to 3. The arrow starts 6px right of the step glyph column at depth 1 and 6px further for each deeper level. */
  depth?: 1 | 2 | 3;
  /** Calls only: the call matches no step; it stays in run order with the other calls, marked by the help glyph. */
  unassigned?: boolean;
}

export interface ActivityTreeProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** In run order; calls follow the step they belong to, an unassigned call sits where it ran. */
  nodes: ActivityNode[];
  /** Shows the worker line. */
  worker?: { name: ReactNode; meta?: ReactNode };
  /** Hidden status word before a failed step. A failed call reads failedCallLabel. */
  failedLabel?: string;
  /** Hidden words before a call, naming the kind of row. Default "Tool call". */
  callLabel?: string;
  /** Hidden words before a failed call. Default: callLabel and failedLabel in lower case ("Tool call failed"). */
  failedCallLabel?: string;
  /** Hidden status word before a pending step. */
  pendingLabel?: string;
  /** Hidden status word before a skipped step. */
  skippedLabel?: string;
  /** Drops the box whatever variant says (same as ghost), for use inside a well or panel that already draws one. */
  bare?: boolean;
  'aria-label'?: string;
  /** Space between the rows: auto (the default) keeps them flush; a token sets none 0, xs 4, sm 8, md 12, lg 16, xl 24. */
  gap?: Gap;
  /** Box emphasis: ghost (default) is the bare tree; soft and outline draw the box. subtle is deprecated and renders like soft. */
  variant?: ActivityVariant;
  /** Corner radius of the box (md by default). */
  radius?: BlockRadius;
  /** Row height, type and gap: xs 24 / caption, sm 24 / small, md 28 / body (default), lg 32 / prose with the larger name and end text. */
  size?: RowSize;
}

/** The step each node belongs to: the last step at or before it, or undefined before the first step. */
function owningSteps(nodes: readonly ActivityNode[]): (ActivityNode | undefined)[] {
  let owner: ActivityNode | undefined;
  return nodes.map((n) => {
    if (n.kind === 'step') owner = n;
    return owner;
  });
}

/** The plan as a tree with tool calls attached to the step that made them. Read-only. */
export function ActivityTree({
  nodes,
  worker,
  failedLabel = 'Failed',
  callLabel = 'Tool call',
  failedCallLabel = `${callLabel} ${failedLabel.toLowerCase()}`,
  pendingLabel = 'Pending',
  skippedLabel = 'Skipped',
  gap,
  variant,
  radius,
  size,
  bare = false,
  className,
  'aria-label': ariaLabel = 'Agent activity',
  ...props
}: ActivityTreeProps): JSX.Element {
  const busy = nodes.some((n) => n.kind === 'step' && n.status === 'active');
  const listRef = useRef<HTMLUListElement>(null);
  // Rows of the first paint stay still; a row or the worker line that appears later rises in.
  const [firstPaint] = useState(() => new Set(nodes.map((n) => n.id)));
  const [workerAtMount] = useState(() => worker !== null && worker !== undefined);
  // A row that appears or disappears slides the rows around it.
  useFlip(listRef, '[data-node-id]', 'nodeId');
  // Steps the reader folded (or that start folded); a collapsible step is open unless it is here.
  const [folded, setFolded] = useState(
    () =>
      new Set(
        nodes
          .filter(
            (n) =>
              n.kind === 'step' &&
              n.collapsible &&
              n.defaultOpen === false &&
              n.revealOn === undefined,
          )
          .map((n) => n.id),
      ),
  );
  const toggle = (n: ActivityNode) => {
    const open = folded.has(n.id);
    setFolded((prev) => {
      const next = new Set(prev);
      if (open) next.delete(n.id);
      else next.add(n.id);
      return next;
    });
    n.onOpenChange?.(open);
  };
  useReveals(nodes, (reveals) => {
    const asked = nodes.filter((n) => folded.has(n.id) && reveals.some((r) => r.id === n.id));
    if (asked.length === 0) return;
    setFolded((prev) => new Set([...prev].filter((id) => !asked.some((n) => n.id === id))));
    for (const n of asked) n.onOpenChange?.(true);
  });
  // Calls follow the step they belong to; an unassigned call matches no step and stays visible.
  const owners = owningSteps(nodes);
  return (
    <div
      data-slot="activity-tree"
      aria-label={ariaLabel}
      aria-busy={busy || undefined}
      className={cn(activityTreeVariants({ variant: bare ? 'ghost' : variant, radius }), className)}
      {...props}
    >
      <ul
        ref={listRef}
        data-slot="activity-tree-list"
        role="list"
        className={activityListVariants({ gap })}
      >
        {nodes.map((n, i) => {
          const owner = owners[i];
          if (n.kind !== 'step' && !n.unassigned && owner?.collapsible && folded.has(owner.id))
            return null;
          const rise = !firstPaint.has(n.id);
          if (n.kind === 'step') {
            const status = n.status ?? 'done';
            const active = status === 'active';
            const failed = status === 'failed';
            const quiet = status === 'pending' || status === 'skipped';
            const open = !folded.has(n.id);
            const word = failed
              ? failedLabel
              : status === 'pending'
                ? pendingLabel
                : status === 'skipped'
                  ? skippedLabel
                  : undefined;
            const label = (
              <span data-slot="activity-tree-label" className={activityLabelVariants({ status })}>
                {word && <span className="sr-only">{word}: </span>}
                {n.label}
              </span>
            );
            return (
              <li
                key={n.id}
                data-node-id={n.id}
                data-slot="activity-tree-step"
                data-status={status}
                className={activityStepVariants({ size, rise })}
              >
                {active ? (
                  <span data-slot="activity-tree-orb" aria-hidden className={activityOrbVariants()}>
                    <DotOrb state="working" tone="ink" kind="progress" size={12} />
                  </span>
                ) : (
                  <span
                    data-slot="activity-tree-step-glyph"
                    aria-hidden
                    className={activityStepGlyphVariants({
                      state: failed ? 'failed' : quiet ? 'quiet' : 'done',
                      size,
                    })}
                  >
                    {failed ? (
                      <CircleAlert />
                    ) : status === 'pending' ? (
                      <Circle />
                    ) : status === 'skipped' ? (
                      <Minus />
                    ) : (
                      <CircleCheck />
                    )}
                  </span>
                )}
                {n.collapsible ? (
                  <button
                    type="button"
                    data-slot="activity-tree-toggle"
                    aria-expanded={open}
                    className={activityToggleVariants()}
                    onClick={() => toggle(n)}
                  >
                    {label}
                    <span className="inline-flex h-lh shrink-0 items-center">
                      <ChevronDown
                        aria-hidden
                        className={activityChevronVariants({ open, size })}
                      />
                    </span>
                  </button>
                ) : (
                  label
                )}
                {n.meta !== null && n.meta !== undefined && (
                  <span className="inline-flex h-lh items-center">
                    <span
                      data-slot="activity-tree-meta"
                      className={cn(activityMetaVariants({ size }), failed && 'text-danger-text')}
                    >
                      {n.meta}
                    </span>
                  </span>
                )}
              </li>
            );
          }
          const glyph = (
            <span
              data-slot="activity-tree-call-glyph"
              aria-hidden
              className={cn(activityCallGlyphVariants({ failed: n.failed, size }))}
            >
              {n.failed ? <CircleAlert /> : n.unassigned ? <CircleHelp /> : <CallArrow />}
            </span>
          );
          const name = (
            <span data-slot="activity-tree-name" className={activityNameVariants({ size })}>
              <span className="sr-only">{n.failed ? failedCallLabel : callLabel}: </span>
              {n.label}
            </span>
          );
          const meta = n.meta !== null && n.meta !== undefined && (
            <span className="inline-flex h-lh items-center">
              <span
                data-slot="activity-tree-meta"
                className={cn(activityMetaVariants({ size }), n.failed && 'text-danger-text')}
              >
                {n.meta}
              </span>
            </span>
          );
          // An unassigned call is the same row as any call, in run order (owner 2026-10-27); only its slot and glyph differ.
          return n.unassigned ? (
            <li
              key={n.id}
              data-node-id={n.id}
              data-slot="activity-tree-unassigned"
              data-depth={n.depth ?? 1}
              className={activityCallVariants({ size, rise, depth: n.depth ?? 1 })}
            >
              {glyph}
              {name}
              {meta}
            </li>
          ) : (
            <li
              key={n.id}
              data-node-id={n.id}
              data-slot="activity-tree-call"
              data-depth={n.depth ?? 1}
              className={activityCallVariants({ size, rise, depth: n.depth ?? 1 })}
            >
              {glyph}
              {name}
              {meta}
            </li>
          );
        })}
      </ul>
      {worker && (
        <div
          data-slot="activity-tree-worker"
          className={cn(
            'flex items-center gap-icon-text rounded-md bg-bg-sunken contrast-edge px-12 py-8 text-small font-normal text-text',
            !workerAtMount && 'animate-rise',
          )}
        >
          <span data-slot="activity-tree-worker-orb" aria-hidden className="inline-flex flex-none">
            <DotOrb state="working" tone="ink" kind="progress" size={12} live={busy} />
          </span>
          <b data-slot="activity-tree-worker-name" className="font-medium">
            {worker.name}
          </b>
          {worker.meta !== null && worker.meta !== undefined && (
            <span
              data-slot="activity-tree-worker-meta"
              className={cn('ms-auto', activityMetaVariants())}
            >
              {worker.meta}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

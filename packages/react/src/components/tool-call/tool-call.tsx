'use client';
import { ChevronRight, Clock, LoaderCircle } from '../../icons/index.ts';
import { DrawnCheck } from '../../icons/drawn-check.tsx';
import { useId, useRef, type ComponentProps, type ReactNode, type JSX } from 'react';
import { ShimmerText } from '../../effects/shimmer-text.tsx';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveal, type RevealOn } from '../../hooks/use-reveal.ts';
import { useScrollFocus } from '../../hooks/use-scroll-focus.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { Collapse, useChangedSinceMount } from '../../lib/motion-presets.tsx';
import {
  toolCallBadgeVariants,
  toolCallBelowVariants,
  toolCallChevronVariants,
  toolCallCommandVariants,
  toolCallDetailVariants,
  toolCallEndVariants,
  toolCallIconVariants,
  toolCallMetaVariants,
  toolCallOutputVariants,
  toolCallPathVariants,
  toolCallRowVariants,
  toolCallStatusVariants,
  toolCallTagsVariants,
  toolCallTargetVariants,
  toolCallTextVariants,
  toolCallUnderVariants,
  toolCallVariants,
  toolCallVerbVariants,
} from './tool-call.variants.ts';

export type ToolCallStatus = 'running' | 'waiting' | 'done' | 'failed' | 'blocked';

export interface ToolCallProps extends Omit<ComponentProps<'div'>, 'children' | 'title'> {
  /** The tool's glyph, sized by the body text beside it. */
  icon?: ReactNode;
  /** What the tool does, one word: "Read", "Edit", "Run". */
  verb: string;
  /** What it works on: a file path, a command or a short text. */
  target?: string;
  /** How the target is drawn: text (default), path (a chip) or command (code, after a $). */
  targetKind?: 'text' | 'path' | 'command';
  /** Text after the target: a diff count, an exit code, a duration. */
  meta?: ReactNode;
  /** each status has its own bare icon: running (spinner), waiting (clock, the agent waits for approval), done (default, a check), failed (stop bar, danger) or blocked (stop slash, a policy or the person refused: warning). */
  status?: ToolCallStatus;
  /** Text beside the status icon: the elapsed time while running or waiting, the reason ("Failed", "Denied") when failed or blocked. Required for those statuses. */
  statusLabel?: string | undefined;
  /** Controlled open state; the row opens only when it has a result. */
  open?: boolean;
  /** Uncontrolled initial state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens the result when it is set: `attention` for a call that waits for approval or failed, `navigate` for a link or a search result inside. A change of status never opens or closes the row, and nothing but the person closes it. */
  revealOn?: RevealOn | undefined;
  /** Before the target: where the tool came from (a Badge size xs naming the server or plugin). */
  badge?: ReactNode;
  /** After the target: inline tags, each its own button (for example a policy note). They sit above the row's press target and do not toggle it. */
  tags?: ReactNode;
  /** A strip under the row that stays visible while the row is closed: the last output line, a block reason, source chips. It is replaced by the result when the row opens. */
  below?: ReactNode;
  /** A row inside a group (an activity header that folds several calls): 28 high, a smaller status mark, and the chevron cell is kept when the row cannot open so every row of the group ends on one line. */
  compact?: boolean;
  /** A low-signal tool (a memory read, a skill load): the verb is regular weight and tertiary. */
  quiet?: boolean;
  /** How the verb is drawn: text (default) or name (a raw tool name in the code voice, when no friendly verb is known). */
  verbKind?: 'text' | 'name';
  /** The result. With it the whole row is a button that opens it. */
  children?: ReactNode;
}

/** The stop mark of a failed or blocked call: a rounded octagon, a bar inside for failed and a slash for blocked. */
function StopMark({ blocked }: { blocked: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-slot="tool-call-mark"
    >
      <path d="M4.2 1.5h3.6l2.7 2.7v3.6L7.8 10.5H4.2L1.5 7.8V4.2z" />
      <path d={blocked ? 'M4.1 4.1 7.9 7.9' : 'M4 6h4'} />
    </svg>
  );
}

/** The glyph of each status: spinner (running), clock (waiting), check (done), stop bar (failed), stop slash (blocked). */
function StatusIcon({ status, draw }: { status: ToolCallStatus; draw: boolean }) {
  switch (status) {
    case 'running':
      return <LoaderCircle className="animate-spinner" data-slot="tool-call-mark" />;
    case 'waiting':
      return <Clock data-slot="tool-call-mark" />;
    case 'done':
      return <DrawnCheck draw={draw} className="size-icon-small" />;
    case 'failed':
      return <StopMark blocked={false} />;
    case 'blocked':
      return <StopMark blocked />;
    default:
      return null;
  }
}

function Target({ kind, text }: { kind: 'text' | 'path' | 'command'; text: string }) {
  if (kind === 'path')
    return (
      <span data-slot="tool-call-target-chip" title={text} className={toolCallPathVariants()}>
        {text}
      </span>
    );
  if (kind === 'command') {
    return (
      <span data-slot="tool-call-target-text" title={text} className={toolCallCommandVariants()}>
        <span className="text-text-tertiary">$ </span>
        <span className="text-text-secondary">{text.split('\n')[0]}</span>
      </span>
    );
  }
  return (
    <span data-slot="tool-call-target-text" title={text} className={toolCallTextVariants()}>
      {text}
    </span>
  );
}

/** One tool the agent ran, as a single quiet line in the transcript: glyph, verb, target and a bare status icon; with a result it opens under the row. */
export function ToolCall({
  icon,
  verb,
  target,
  targetKind = 'text',
  meta,
  badge,
  tags,
  below,
  compact = false,
  quiet = false,
  verbKind = 'text',
  status = 'done',
  statusLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  revealOn,
  className,
  children,
  ...props
}: ToolCallProps): JSX.Element {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen || revealOn !== undefined,
    onChange: onOpenChange,
  });
  useReveal(revealOn, () => setOpen(true));
  const detailId = useId();
  // The check draws and a failed or blocked icon pops only on the render where the status changes, not when a finished row is drawn again.
  const changed = useChangedSinceMount(status);
  const hasDetail = children !== null && children !== undefined;
  const shown = hasDetail && isOpen;
  const label = [verb, target, statusLabel]
    .filter((part) => part !== undefined && part !== '')
    .join(', ');
  const hasBadge = badge !== null && badge !== undefined;
  const layered = tags !== null && tags !== undefined;
  const hasBelow = below !== null && below !== undefined;
  const row = (
    <>
      {icon !== null && icon !== undefined && (
        <span data-slot="tool-call-icon" aria-hidden className={toolCallIconVariants()}>
          {icon}
        </span>
      )}
      <span data-slot="tool-call-verb" className={toolCallVerbVariants({ quiet, verbKind })}>
        {verb}
      </span>
      <span data-slot="tool-call-target" className={toolCallTargetVariants()}>
        {hasBadge && (
          <span data-slot="tool-call-badge" className={toolCallBadgeVariants()}>
            {badge}
          </span>
        )}
        {target !== undefined && target !== '' && <Target kind={targetKind} text={target} />}
        {layered && (
          <span data-slot="tool-call-tags" className={toolCallTagsVariants()}>
            {tags}
          </span>
        )}
        {meta !== null && meta !== undefined && (
          <span data-slot="tool-call-meta" className={toolCallMetaVariants()}>
            {meta}
          </span>
        )}
      </span>
      <span data-slot="tool-call-end" className={toolCallEndVariants()}>
        <span
          data-slot="tool-call-status"
          data-status={status}
          aria-hidden
          className={cn(
            toolCallStatusVariants({ status }),
            changed && (status === 'failed' || status === 'blocked') && 'animate-pop',
          )}
        >
          <StatusIcon status={status} draw={changed} />
          {statusLabel !== undefined &&
            statusLabel !== '' &&
            (status === 'running' ? (
              <ShimmerText>{statusLabel}</ShimmerText>
            ) : (
              <span>{statusLabel}</span>
            ))}
        </span>
        {hasDetail ? (
          <ChevronRight
            aria-hidden
            data-slot="tool-call-chevron"
            className={toolCallChevronVariants()}
          />
        ) : compact ? (
          <span
            aria-hidden
            data-slot="tool-call-chevron-cell"
            className="size-icon-body shrink-0"
          />
        ) : null}
      </span>
    </>
  );
  return (
    <div
      data-slot="tool-call"
      data-status={status}
      data-compact={compact || undefined}
      data-quiet={quiet || undefined}
      className={cn(toolCallVariants(), className)}
      {...props}
    >
      {hasDetail && layered ? (
        <div
          data-slot="tool-call-row"
          data-open={shown || undefined}
          className={toolCallRowVariants({ toggle: true, compact, layered: true })}
        >
          <button
            type="button"
            data-slot="tool-call-toggle"
            aria-expanded={shown}
            aria-controls={shown ? detailId : undefined}
            aria-label={label}
            className="absolute inset-0 cursor-pointer rounded-sm outline-none"
            onClick={() => setOpen(!isOpen)}
          />
          <div className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-icon-text">
            {row}
          </div>
        </div>
      ) : hasDetail ? (
        <button
          type="button"
          data-slot="tool-call-row"
          aria-expanded={shown}
          aria-controls={shown ? detailId : undefined}
          aria-label={label}
          className={toolCallRowVariants({ toggle: true, compact })}
          onClick={() => setOpen(!isOpen)}
        >
          {row}
        </button>
      ) : (
        <div
          data-slot="tool-call-row"
          role="group"
          aria-label={label}
          className={toolCallRowVariants({ toggle: false, compact })}
        >
          {row}
        </div>
      )}
      {hasBelow && !shown && (
        <div className={toolCallUnderVariants()}>
          <div data-slot="tool-call-below" className={toolCallBelowVariants()}>
            {below}
          </div>
        </div>
      )}
      {hasDetail && (
        <Collapse open={shown}>
          <div className={toolCallUnderVariants()}>
            <div id={detailId} data-slot="tool-call-detail" className={toolCallDetailVariants()}>
              {children}
            </div>
          </div>
        </Collapse>
      )}
    </div>
  );
}

export interface ToolCallOutputProps extends ComponentProps<'pre'> {
  /** The output is an error: danger text. */
  failed?: boolean;
}

/** The raw output of a call, for the result of a ToolCall. */
export function ToolCallOutput({
  failed = false,
  className,
  ref,
  ...props
}: ToolCallOutputProps): JSX.Element {
  const output = useRef<HTMLPreElement>(null);
  const attach = useMergedRefs(output, ref);
  const tabIndex = useScrollFocus(output);
  return (
    <pre
      ref={attach}
      data-slot="tool-call-output"
      tabIndex={tabIndex}
      className={cn(toolCallOutputVariants({ failed }), className)}
      {...props}
    />
  );
}

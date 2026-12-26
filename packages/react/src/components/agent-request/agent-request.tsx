'use client';
import { Check, MessageCircleQuestion, ShieldCheck, X } from '../../icons/index.ts';
import { Fragment, useId, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow, Size, Tone } from '../../lib/common-props.ts';
import { DotOrb } from '../../icons/dot-orb.tsx';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import {
  agentRequestBodyVariants,
  agentRequestButtonSize,
  agentRequestCardVariants,
  agentRequestCountVariants,
  agentRequestFooterVariants,
  agentRequestHeaderVariants,
  agentRequestHeadingVariants,
  agentRequestIconVariants,
  agentRequestOrbClass,
  agentRequestProposalVariants,
  agentRequestProseVariants,
  agentRequestReviewVariants,
  agentRequestSubtitleVariants,
  agentRequestSummaryVariants,
  agentRequestTitleVariants,
  type AgentRequestKind,
  type AgentRequestStatus,
  type AgentRequestVariant,
} from './agent-request.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export type { AgentRequestKind, AgentRequestStatus, AgentRequestVariant };

/** The sizes of the request: its padding, type and action buttons. */
type AgentRequestSize = Exclude<Size, 'xl'>;

/** One outcome button. primary = the confirming action (ink); secondary = the quiet alternative; danger = the refusal. */
export interface AgentRequestAction {
  id: string;
  label: ReactNode;
  tone?: 'primary' | 'secondary' | 'danger';
  /** Not pressable (the answer is not ready, or this outcome does not apply). */
  disabled?: boolean;
}

/** The actions each kind shows when `actions` is unset. */
export const agentRequestDefaultActions: Record<AgentRequestKind, AgentRequestAction[]> = {
  proposal: [
    { id: 'build', label: 'Build it', tone: 'primary' },
    { id: 'edit', label: 'Edit plan', tone: 'secondary' },
  ],
  review: [
    { id: 'reject', label: 'Reject', tone: 'secondary' },
    { id: 'approve', label: 'Approve all', tone: 'primary' },
  ],
  question: [
    { id: 'deny', label: 'Deny', tone: 'danger' },
    { id: 'answer', label: 'Answer', tone: 'primary' },
  ],
  permission: [
    { id: 'deny', label: 'Deny', tone: 'danger' },
    { id: 'always', label: 'Always for this project', tone: 'secondary' },
    { id: 'once', label: 'Allow once', tone: 'primary' },
  ],
};

/** The corner each kind takes when `radius` is unset (a composite takes BlockRadius, never full). */
const kindRadius: Record<AgentRequestKind, BlockRadius> = {
  proposal: 'md',
  review: 'lg',
  permission: 'md',
  question: 'md',
};

export interface AgentRequestProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** proposal (plan mode: orb, footer band), review (floating panel: orb, count title), permission (shield tile) or question (the agent asks; info tile, free body for the choices). */
  kind?: AgentRequestKind;
  /** The quiet lead-in before the title, joined with ": ". Default: none. A proposal then keeps a hidden "Proposal: " for screen readers; pass "" to drop it. */
  lead?: string;
  /** pending = the question; answered, allowed or denied collapse it into the one-line record (no actions). */
  status?: AgentRequestStatus;
  /** Status colour: the edge (proposal, review), the tile (permission, question, record) and the soft faces. Unset follows the kind: neutral (proposal, review), warning (permission), info (question), success (record), neutral (denied record). */
  tone?: Tone;
  /** Emphasis: soft (default), outline or ghost. */
  variant?: AgentRequestVariant;
  /** Corner of the root. Unset keeps the kind's own: proposal md, review lg, permission and question md. */
  radius?: BlockRadius;
  /** Elevation of the root. A floating review panel takes lg unless set; the resting kinds keep their hairline unless a level is set, which takes its place. */
  shadow?: Shadow;
  /** Padding, type and action buttons. */
  size?: AgentRequestSize;
  /** The request (proposal: the plan name), or the outcome on the record. */
  title: ReactNode;
  /** The line under the title (source, consequence and undo), or the record detail on the title line. */
  subtitle?: ReactNode;
  /** Header badge, pushed to the end. A string is drawn as a Badge tone info ("Plan mode"); any other node is rendered as given, so several Badge elements with their own tones can be composed. */
  badge?: ReactNode;
  /** Replaces the kind's glyph: the tile glyph of a permission or question, or the orb of a proposal or review. */
  icon?: ReactNode;
  /** The answer is being sent: every action is disabled and the root is aria-busy. Say what is happening with busyLabel. */
  busy?: boolean;
  /** Short status text at the start of the footer while busy ("Sending"). Announced politely; supply the text, there is no built-in one. */
  busyLabel?: ReactNode;
  /** Content at the start of the footer, before the actions: a disclosure button, a page indicator, a secondary button. The actions then sit at the end. */
  footerStart?: ReactNode;
  /** Outcome buttons in reading order; unset = the kind's defaults. Pass [] for none. */
  actions?: AgentRequestAction[];
  /** Reports the id of the pressed action; the parent switches status. */
  onAction?: (id: string) => void;
  /** Free body: AgentRequestProse, AgentRequestSummary (chips), a TokenDiff, a ChoiceGroup… */
  children?: ReactNode;
}

const buttonLook = (kind: AgentRequestKind, tone: AgentRequestAction['tone']) => {
  if (tone === 'primary') return { tone: 'neutral', variant: 'solid' } as const;
  // proposal: a filled secondary, so it reads as a button next to the solid one; elsewhere ghost.
  if (kind === 'proposal' && tone !== 'danger')
    return { tone: 'neutral', variant: 'soft' } as const;
  return { tone: 'neutral', variant: 'ghost' } as const;
};

/**
 * An agent request in the transcript: a plan-mode proposal, a batch review, or a permission prompt. Header (orb or tile,
 * title, subtitle, badge), free body and a row of outcome buttons; once answered it collapses into a quiet one-line record.
 */
export function AgentRequest({
  kind = 'proposal',
  lead,
  status = 'pending',
  tone: toneProp,
  variant,
  radius,
  shadow,
  size,
  title,
  subtitle,
  badge,
  icon,
  busy = false,
  busyLabel,
  footerStart,
  actions,
  onAction,
  className,
  children,
  ...props
}: AgentRequestProps): JSX.Element {
  const titleId = useId();
  const s: AgentRequestSize = size ?? 'md';
  const record = status !== 'pending';
  const prefix = record ? '' : (lead ?? '');
  const hiddenLead = !record && lead === undefined && kind === 'proposal';
  // question wears the permission card (tile, md radius, compact inset) with an info tile; a record is the permission card too.
  const k: AgentRequestKind = record ? 'permission' : kind;
  const v: AgentRequestVariant = variant ?? emphasisDefault.AgentRequest;
  const tone: Tone =
    toneProp ??
    (record
      ? status === 'denied'
        ? 'neutral'
        : 'success'
      : kind === 'question'
        ? 'info'
        : kind === 'permission'
          ? 'warning'
          : 'neutral');
  const r: BlockRadius = radius ?? kindRadius[k];
  // A floating review panel takes its height shadow; ghost drops it. The resting kinds keep their hairline.
  const sh: Shadow = shadow ?? (k === 'review' && v !== 'ghost' ? 'lg' : 'none');
  const list = record ? [] : (actions ?? agentRequestDefaultActions[kind]);

  let skin: string;
  if (k === 'proposal')
    skin = agentRequestProposalVariants({ tone, variant: v, radius: r, shadow: sh, size: s });
  else if (k === 'review')
    skin = agentRequestReviewVariants({ tone, variant: v, radius: r, shadow: sh, size: s });
  else
    skin = agentRequestCardVariants({ status, tone, variant: v, radius: r, shadow: sh, size: s });

  const leadEl = record ? (
    <span
      data-slot="agent-request-icon"
      aria-hidden
      className={agentRequestIconVariants({ tone, record: true })}
    >
      {status === 'denied' ? <X /> : <Check />}
    </span>
  ) : k === 'permission' || k === 'question' ? (
    <span
      data-slot="agent-request-icon"
      aria-hidden
      className={agentRequestIconVariants({ tone, record: false })}
    >
      {icon ?? (k === 'question' ? <MessageCircleQuestion /> : <ShieldCheck />)}
    </span>
  ) : (
    // A waiting request: the orb stands still while the agent waits for the person.
    <span data-slot="agent-request-orb" aria-hidden className={agentRequestOrbClass}>
      {icon ?? (
        <DotOrb
          state="listening"
          tone="ink"
          kind="mark"
          size={k === 'review' ? 20 : 14}
          live={false}
        />
      )}
    </span>
  );

  const lastDanger =
    k === 'proposal'
      ? -1
      : list.reduce((at, a, i) => (a.tone === 'danger' && i === at + 1 ? i : at), -1);
  const hasFooterStart = footerStart !== null && footerStart !== undefined;
  const hasBusyLabel = busy && busyLabel !== null && busyLabel !== undefined;
  const footer = (list.length > 0 || hasFooterStart) && (
    <div
      data-slot="agent-request-footer"
      className={agentRequestFooterVariants({ kind: k, size: s })}
    >
      {hasFooterStart && footerStart}
      {hasBusyLabel && (
        <span
          data-slot="agent-request-status"
          role="status"
          className="text-small text-text-tertiary"
        >
          {busyLabel}
        </span>
      )}
      {(hasFooterStart || hasBusyLabel) && list.length > 0 && (
        <span aria-hidden className="flex-1" />
      )}
      {list.map((a, i) => (
        <Fragment key={a.id}>
          <Button
            data-slot="agent-request-action"
            data-action={a.id}
            data-intent={a.tone ?? 'secondary'}
            {...buttonLook(k, a.tone)}
            size={agentRequestButtonSize[k][s]}
            disabled={busy || a.disabled === true}
            onClick={() => onAction?.(a.id)}
          >
            {a.label}
          </Button>
          {/* The refusal starts the row; the confirming actions end it, as in every dialog. */}
          {i === lastDanger && i < list.length - 1 && <span aria-hidden className="flex-1" />}
        </Fragment>
      ))}
    </div>
  );

  return (
    <Card
      variant="surface"
      size={s}
      role={k === 'review' ? 'dialog' : 'group'}
      aria-modal={k === 'review' ? false : undefined}
      aria-labelledby={titleId}
      data-slot="agent-request"
      data-kind={kind}
      data-status={status}
      data-tone={tone}
      aria-busy={busy || undefined}
      className={cn(
        skin,
        'transition-control',
        k === 'review' ? 'animate-enter enter-scale' : 'animate-rise',
        className,
      )}
      {...props}
    >
      <div
        data-slot="agent-request-header"
        className={cn(
          agentRequestHeaderVariants({
            kind: k,
            record,
            hasSubtitle: subtitle !== null && subtitle !== undefined,
            size: s,
          }),
        )}
      >
        {leadEl}
        <div data-slot="agent-request-heading" className={agentRequestHeadingVariants({ record })}>
          <div
            id={titleId}
            data-slot="agent-request-title"
            className={cn(agentRequestTitleVariants({ kind: k, record, size: s }))}
          >
            {hiddenLead && <span className="sr-only">Proposal: </span>}
            {prefix !== '' ? (
              <>
                {prefix}: {title}
              </>
            ) : (
              title
            )}
          </div>
          {subtitle !== null && subtitle !== undefined && (
            <div
              data-slot="agent-request-subtitle"
              className={cn(agentRequestSubtitleVariants({ kind: k, record }))}
            >
              {subtitle}
            </div>
          )}
        </div>
        {badge !== null && badge !== undefined && (
          <span className="ms-auto inline-flex h-lh shrink-0 items-center gap-4">
            {typeof badge === 'string' || typeof badge === 'number' ? (
              <Badge data-slot="agent-request-badge" tone="info">
                {badge}
              </Badge>
            ) : (
              badge
            )}
          </span>
        )}
      </div>
      {children !== null && children !== undefined && !record && (
        <div
          data-slot="agent-request-body"
          className={agentRequestBodyVariants({ kind: k, size: s })}
        >
          {children}
        </div>
      )}
      {footer}
    </Card>
  );
}

/** The agent's prose in the body: what it will do, in the voice serif (the proposal summary). */
export function AgentRequestProse({ className, ...props }: ComponentProps<'p'>): JSX.Element {
  return (
    <p
      data-slot="agent-request-prose"
      className={cn(agentRequestProseVariants(), className)}
      {...props}
    />
  );
}

/** The chip row in the body: the footprint of a proposal ("+ 1 component") or the toned summary of a review. Read-only chips. */
export function AgentRequestSummary({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      data-slot="agent-request-summary"
      className={cn(agentRequestSummaryVariants(), className)}
      {...props}
    />
  );
}

/** The number in a review title: tabular, at least two digits wide, left-aligned. */
export function AgentRequestCount({ className, ...props }: ComponentProps<'span'>): JSX.Element {
  return (
    <span
      data-slot="agent-request-count"
      className={cn(agentRequestCountVariants(), className)}
      {...props}
    />
  );
}

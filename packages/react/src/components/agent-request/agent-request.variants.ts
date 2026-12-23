import { cva, type VariantProps } from 'class-variance-authority';
import {
  radiusClass,
  shadowFlatClass,
  subtleEdgeClass,
  type Tone,
  type Radius,
  type Shadow,
  type SurfaceVariant,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** Emphasis of the request surface: soft (default), outline or ghost. */
export type AgentRequestVariant = SurfaceVariant;

// AgentRequest. One component, four kinds: proposal (a plan not applied yet), review (a floating
// panel), permission and question (resting cards in the transcript), and the one-line record every kind collapses to once
// answered. Depth: a resting card carries its 1px hairline (shadow-edge) and no elevation; the
// floating review panel carries a height shadow and no hairline. A status tone colours only the edge, the tile and the
// soft faces. The working mark is a still DotOrb (in the component).

/** The soft face per tone (neutral is the grey face, surface-muted). */
const SOFT: Record<Tone, string> = {
  neutral: 'bg-surface-muted',
  success: 'bg-success-wash',
  warning: 'bg-warning-wash',
  danger: 'bg-danger-wash',
  info: 'bg-info-wash',
};
/** The outline edge per tone: 1px, neutral is border-strong (as the Button outline), a status tone its edge. */
const OUTLINE: Record<Tone, string> = {
  neutral: 'inset-ring inset-ring-border-strong',
  success: subtleEdgeClass.success,
  warning: subtleEdgeClass.warning,
  danger: subtleEdgeClass.danger,
  info: subtleEdgeClass.info,
};

type AgentRequestProposalVariantAxes = {
  tone?: Tone;
  variant?: AgentRequestVariant;
  radius?: Radius;
  shadow?: Shadow;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * kind proposal (was Proposal): an unapplied plan on a resting card. The sections carry their own padding. soft (default) =
 * the tone soft face; outline = no face, the edge; ghost = no face, no edge. Shadow is none unless set.
 */
export const agentRequestProposalVariants: VariantFn<AgentRequestProposalVariantAxes> = cva(
  'relative block gap-0 overflow-hidden p-0 text-text',
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        soft: '',
        outline: 'bg-transparent',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      shadow: shadowFlatClass,
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { variant: 'soft', tone: 'neutral', className: SOFT.neutral },
      { variant: 'soft', tone: 'success', className: SOFT.success },
      { variant: 'soft', tone: 'warning', className: SOFT.warning },
      { variant: 'soft', tone: 'danger', className: SOFT.danger },
      { variant: 'soft', tone: 'info', className: SOFT.info },
      { variant: 'outline', tone: 'neutral', className: OUTLINE.neutral },
      { variant: 'outline', tone: 'success', className: OUTLINE.success },
      { variant: 'outline', tone: 'warning', className: OUTLINE.warning },
      { variant: 'outline', tone: 'danger', className: OUTLINE.danger },
      { variant: 'outline', tone: 'info', className: OUTLINE.info },
    ],
    defaultVariants: {
      tone: 'neutral',
      variant: 'soft',
      radius: 'md',
      shadow: 'none',
      size: 'md',
    },
  },
);

type AgentRequestReviewVariantAxes = {
  tone?: Tone;
  variant?: AgentRequestVariant;
  radius?: Radius;
  shadow?: Shadow;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * kind review (was ReviewRequest): a non-modal floating panel with a height shadow (lg) and no hairline: the elevation is its
 * depth cue. soft (default) = the tone soft face; outline = the raised face with the 1px edge; ghost = the raised face
 * without elevation. size steps padding and gap.
 */
export const agentRequestReviewVariants: VariantFn<AgentRequestReviewVariantAxes> = cva(
  'grid rounded-lg text-text',
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        soft: '',
        outline: 'bg-surface-raised',
        ghost: 'bg-surface-raised',
      },
      radius: radiusClass,
      shadow: shadowFlatClass,
      size: {
        xs: 'gap-8 p-12',
        sm: 'gap-12 p-card-sm',
        md: 'gap-16 p-card',
        lg: 'gap-24 p-32',
      },
    },
    compoundVariants: [
      { variant: 'soft', tone: 'neutral', className: SOFT.neutral },
      { variant: 'soft', tone: 'success', className: SOFT.success },
      { variant: 'soft', tone: 'warning', className: SOFT.warning },
      { variant: 'soft', tone: 'danger', className: SOFT.danger },
      { variant: 'soft', tone: 'info', className: SOFT.info },
      { variant: 'outline', tone: 'neutral', className: OUTLINE.neutral },
      { variant: 'outline', tone: 'success', className: OUTLINE.success },
      { variant: 'outline', tone: 'warning', className: OUTLINE.warning },
      { variant: 'outline', tone: 'danger', className: OUTLINE.danger },
      { variant: 'outline', tone: 'info', className: OUTLINE.info },
    ],
    defaultVariants: { tone: 'neutral', variant: 'soft', radius: 'lg', shadow: 'lg', size: 'md' },
  },
);

type AgentRequestCardVariantAxes = {
  status?: 'pending' | 'answered' | 'allowed' | 'denied';
  tone?: Tone;
  variant?: AgentRequestVariant;
  radius?: Radius;
  shadow?: Shadow;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * kind permission and question (was PermissionRequest; question is the agent's question), and the one-line record every
 * kind collapses to once answered. variant as on proposal: soft (default) = the tone soft face, outline = no face and the
 * tone edge, ghost = no face, edge or elevation. size steps the inset and gap.
 */
export const agentRequestCardVariants: VariantFn<AgentRequestCardVariantAxes> = cva(
  'grid min-w-0 max-w-full gap-0 text-text',
  {
    variants: {
      status: {
        pending: '',
        answered: '',
        allowed: '',
        denied: '',
      },
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      variant: {
        soft: '',
        outline: 'bg-transparent',
        ghost: 'bg-transparent',
      },
      radius: radiusClass,
      shadow: shadowFlatClass,
      size: {
        xs: 'gap-8 p-8',
        sm: 'gap-8 p-12',
        md: 'gap-12 p-card-sm',
        lg: 'gap-16 p-card',
      },
    },
    compoundVariants: [
      { variant: 'soft', tone: 'neutral', className: SOFT.neutral },
      { variant: 'soft', tone: 'success', className: SOFT.success },
      { variant: 'soft', tone: 'warning', className: SOFT.warning },
      { variant: 'soft', tone: 'danger', className: SOFT.danger },
      { variant: 'soft', tone: 'info', className: SOFT.info },
      { variant: 'outline', tone: 'neutral', className: OUTLINE.neutral },
      { variant: 'outline', tone: 'success', className: OUTLINE.success },
      { variant: 'outline', tone: 'warning', className: OUTLINE.warning },
      { variant: 'outline', tone: 'danger', className: OUTLINE.danger },
      { variant: 'outline', tone: 'info', className: OUTLINE.info },
    ],
    defaultVariants: {
      status: 'pending',
      tone: 'warning',
      variant: 'soft',
      radius: 'md',
      shadow: 'none',
      size: 'md',
    },
  },
);

type AgentRequestHeaderVariantAxes = {
  kind?: 'proposal' | 'review' | 'permission' | 'question';
  record?: boolean;
  hasSubtitle?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Header row. Top-aligned when a subtitle is present so a wrapped title keeps the orb or tile on its first line;
 * centred on single-line headers (permission/question/proposal without subtitle) and on the one-line record.
 */
export const agentRequestHeaderVariants: VariantFn<AgentRequestHeaderVariantAxes> = cva(
  'flex min-w-0',
  {
    variants: {
      kind: {
        proposal: 'font-medium text-text',
        review: 'gap-12 text-title-sm',
        permission: 'gap-12',
        question: 'gap-12',
      },
      record: { true: 'items-center gap-8', false: 'items-start' },
      hasSubtitle: { true: '', false: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: 'permission', record: false, hasSubtitle: false, className: 'items-center' },
      { kind: 'question', record: false, hasSubtitle: false, className: 'items-center' },
      { kind: 'proposal', record: false, hasSubtitle: false, className: 'items-center' },
      { kind: 'proposal', record: false, size: 'xs', className: 'gap-8 px-12 py-8 text-caption' },
      {
        kind: 'proposal',
        record: false,
        size: 'sm',
        className: 'gap-8 px-card-sm py-12 text-small',
      },
      { kind: 'proposal', record: false, size: 'md', className: 'gap-8 px-card py-16 text-body' },
      { kind: 'proposal', record: false, size: 'lg', className: 'gap-8 px-24 py-16 text-body' },
    ],
    defaultVariants: { kind: 'proposal', record: false, hasSubtitle: true, size: 'md' },
  },
);

/**
 * The lead of a proposal or review: a DotOrb (still, listening: the agent waits for the person) in a box one text line
 * high, so the orb sits on the first line of the title.
 */
export const agentRequestOrbClass = 'inline-flex h-lh flex-none items-center justify-center';

type AgentRequestIconVariantAxes = { tone?: Tone; record?: boolean };

/**
 * The status tile: the tone's wash with its text; neutral is the fill-pressed track. Pending permission or question: the
 * 36px card tile; the record: an icon-lg (20px) tile with an icon-xs glyph, so it stays one line.
 */
export const agentRequestIconVariants: VariantFn<AgentRequestIconVariantAxes> = cva(
  'grid shrink-0 place-items-center',
  {
    variants: {
      tone: {
        neutral: 'bg-fill-pressed text-text-secondary',
        success: 'bg-success-wash text-success-text',
        warning: 'bg-warning-wash text-warning-text',
        danger: 'bg-danger-wash text-danger-text',
        info: 'bg-info-wash text-info-text',
      },
      record: {
        false: 'size-card-tile rounded-md [&_svg]:size-card-glyph',
        true: 'size-icon-lg rounded-sm animate-pop [&_svg]:size-icon-xs',
      },
    },
    defaultVariants: { tone: 'warning', record: false },
  },
);

type AgentRequestHeadingVariantAxes = { record?: boolean };

/** Title and subtitle: a 4px T0 lockup stack, or (the record) one line, title then detail, truncating. */
export const agentRequestHeadingVariants: VariantFn<AgentRequestHeadingVariantAxes> = cva(
  'min-w-0',
  {
    variants: {
      record: {
        false: 'grid gap-title-desc',
        true: 'flex flex-1 items-baseline gap-8 whitespace-nowrap',
      },
    },
    defaultVariants: { record: false },
  },
);

type AgentRequestTitleVariantAxes = {
  kind?: 'proposal' | 'review' | 'permission' | 'question';
  record?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Title. proposal: the quiet lead-in ("Proposal: …" in text-secondary, the header's weight and type) so the voice prose
 * leads. review: the count title, tabular, stepped by size. permission and question: calm medium in primary ink. record: medium.
 */
export const agentRequestTitleVariants: VariantFn<AgentRequestTitleVariantAxes> = cva(
  'min-w-0 text-balance',
  {
    variants: {
      kind: {
        proposal: 'text-text-secondary',
        review: 'text-text tabular-nums',
        permission: 'text-body font-medium text-text',
        question: 'text-body font-medium text-text',
      },
      record: { false: '', true: 'shrink-0 text-body font-medium text-text' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: 'review', record: false, size: 'xs', className: 'text-body font-medium' },
      { kind: 'review', record: false, size: 'sm', className: 'text-title-sm' },
      { kind: 'review', record: false, size: 'md', className: 'text-title-sm' },
      { kind: 'review', record: false, size: 'lg', className: 'text-title-sm' },
    ],
    defaultVariants: { kind: 'proposal', record: false, size: 'md' },
  },
);

type AgentRequestSubtitleVariantAxes = {
  kind?: 'proposal' | 'review' | 'permission' | 'question';
  record?: boolean;
};

/** Subtitle: the line under the title (review source line, permission consequence), or the record detail on the title line. */
export const agentRequestSubtitleVariants: VariantFn<AgentRequestSubtitleVariantAxes> = cva(
  'font-normal',
  {
    variants: {
      kind: {
        proposal: 'text-small text-pretty text-text-tertiary',
        review: 'text-small text-pretty text-text-tertiary',
        permission: 'text-small text-pretty text-text-secondary',
        question: 'text-small text-pretty text-text-secondary',
      },
      record: {
        false: 'max-w-measure-body',
        true: 'min-w-0 truncate text-small text-text-tertiary',
      },
    },
    defaultVariants: { kind: 'proposal', record: false },
  },
);

type AgentRequestBodyVariantAxes = {
  kind?: 'proposal' | 'review' | 'permission' | 'question';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Body (free children). proposal: the padded section, 12px gap prose to chips. review: the
 * panel's own gap. permission and question: a stack of secondary small text.
 */
export const agentRequestBodyVariants: VariantFn<AgentRequestBodyVariantAxes> = cva(
  'grid min-w-0 text-pretty',
  {
    variants: {
      kind: {
        proposal: '',
        review: '',
        permission: 'text-small font-normal text-text-secondary',
        question: 'text-small font-normal text-text-secondary',
      },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: 'proposal', size: 'xs', className: 'gap-8 px-12 pt-0 pb-12' },
      { kind: 'proposal', size: 'sm', className: 'gap-12 px-card-sm pt-0 pb-12' },
      { kind: 'proposal', size: 'md', className: 'gap-12 px-card pt-0 pb-16' },
      { kind: 'proposal', size: 'lg', className: 'gap-16 px-24 pt-4 pb-24' },
      { kind: 'review', size: 'xs', className: 'gap-8' },
      { kind: 'review', size: 'sm', className: 'gap-12' },
      { kind: 'review', size: 'md', className: 'gap-12' },
      { kind: 'review', size: 'lg', className: 'gap-16' },
      { kind: 'permission', size: 'xs', className: 'gap-8' },
      { kind: 'question', size: 'xs', className: 'gap-8' },
      { kind: 'permission', size: 'sm', className: 'gap-8' },
      { kind: 'question', size: 'sm', className: 'gap-8' },
      { kind: 'permission', size: 'md', className: 'gap-12' },
      { kind: 'question', size: 'md', className: 'gap-12' },
      { kind: 'permission', size: 'lg', className: 'gap-12' },
      { kind: 'question', size: 'lg', className: 'gap-12' },
    ],
    defaultVariants: { kind: 'proposal', size: 'md' },
  },
);

/** AgentRequestProse: what the agent will do, in prose type capped to reading measure. */
export const agentRequestProseVariants: StaticVariantFn = cva(
  'm-0 max-w-measure-prose font-voice text-prose text-pretty text-text',
);
/** AgentRequestSummary: the chip row (footprint or toned summary), wrapping, 8px gap. */
export const agentRequestSummaryVariants: StaticVariantFn = cva('flex flex-wrap gap-chips');
/** AgentRequestCount: tabular figures, a 2-digit minimum width, left-aligned, so 9 → 10 does not move the words. */
export const agentRequestCountVariants: StaticVariantFn = cva(
  'inline-block min-w-[2ch] text-left tabular-nums',
);

type AgentRequestFooterVariantAxes = {
  kind?: 'proposal' | 'review' | 'permission' | 'question';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Footer (the actions). proposal: the band, buttons centred between the 1px top border and the bottom edge. review:
 * end-aligned, 8px gap. permission and question: 8px gap, separated by the parent card gap (no sibling margin).
 */
export const agentRequestFooterVariants: VariantFn<AgentRequestFooterVariantAxes> = cva(
  'flex flex-wrap items-center',
  {
    variants: {
      kind: {
        proposal: 'gap-buttons border-t border-border-subtle bg-surface-raised',
        review: 'justify-end gap-buttons',
        permission: 'gap-buttons',
        question: 'gap-buttons',
      },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: 'proposal', size: 'xs', className: 'px-12 py-8' },
      { kind: 'proposal', size: 'sm', className: 'px-card-sm py-12' },
      { kind: 'proposal', size: 'md', className: 'px-card py-16' },
      { kind: 'proposal', size: 'lg', className: 'px-24 py-16' },
    ],
    defaultVariants: { kind: 'proposal', size: 'md' },
  },
);

/** Footer button size per kind and card size: permission and question always xs; otherwise xs and sm cards xs, md sm (28px), lg md. */
export const agentRequestButtonSize = {
  proposal: { xs: 'xs', sm: 'xs', md: 'sm', lg: 'md' },
  review: { xs: 'xs', sm: 'xs', md: 'sm', lg: 'md' },
  permission: { xs: 'xs', sm: 'xs', md: 'xs', lg: 'xs' },
  question: { xs: 'xs', sm: 'xs', md: 'xs', lg: 'xs' },
} as const;

export type AgentRequestKind = NonNullable<VariantProps<typeof agentRequestHeaderVariants>['kind']>;
export type AgentRequestStatus = NonNullable<
  VariantProps<typeof agentRequestCardVariants>['status']
>;

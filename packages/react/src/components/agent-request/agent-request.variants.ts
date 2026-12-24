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
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Emphasis of the request surface: soft (default), outline or ghost. */
export type AgentRequestVariant = SurfaceVariant;

// AgentRequest. One component, four kinds: proposal (a plan not applied yet), review (a floating
// panel), permission and question (resting cards in the transcript), and the one-line record every kind collapses to once
// answered. Depth: a resting card carries its 1px hairline (shadow-edge) and no elevation; the
// floating review panel carries a height shadow and no hairline. A status tone colours only the edge, the tile and the
// soft faces. The working mark is a still DotOrb (in the component).

// Spacing: every kind states its inset once (surface-inset-<px>); the header, the body and the footer sit header-body and
// body-footer apart, and the blocks of the body blocks apart: 12 gives 12 / 8 / 8, 16 gives 12 / 8 / 12, 24 gives
// 20 / 12 / 16. The root has no gap: the body and the footer carry the space above them, so a request without a body puts the
// footer header-body under the header. The proposal's footer is a band under a hairline: the space on both sides of the line
// is the divider role (24), never more than the inset, and its header line sits blocks under the top edge. A padding with
// no inset role is p-surface, the stated inset, so it follows density with the parts.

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
      size: {
        xs: 'surface-inset-12',
        sm: 'surface-inset-16',
        md: 'surface-inset-24',
        lg: 'surface-inset-24',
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
      tone: 'neutral',
      variant: emphasisDefault.AgentRequest,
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
 * without elevation. size steps the inset.
 */
export const agentRequestReviewVariants: VariantFn<AgentRequestReviewVariantAxes> = cva(
  'grid gap-0 rounded-lg text-text',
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
        xs: 'surface-inset-12 p-surface',
        sm: 'surface-inset-16 p-card-sm',
        md: 'surface-inset-24 p-card',
        lg: 'surface-inset-32 p-surface',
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
      tone: 'neutral',
      variant: emphasisDefault.AgentRequest,
      radius: 'lg',
      shadow: 'lg',
      size: 'md',
    },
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
 * tone edge, ghost = no face, edge or elevation. size steps the inset.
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
        xs: 'surface-inset-8 p-surface',
        sm: 'surface-inset-12 p-surface',
        md: 'surface-inset-16 p-card-sm',
        lg: 'surface-inset-24 p-card',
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
      variant: emphasisDefault.AgentRequest,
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
        review: 'gap-media-text text-title-sm',
        permission: 'gap-media-text',
        question: 'gap-media-text',
      },
      record: { true: 'items-center gap-icon-text', false: 'items-start' },
      hasSubtitle: { true: '', false: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: 'permission', record: false, hasSubtitle: false, className: 'items-center' },
      { kind: 'question', record: false, hasSubtitle: false, className: 'items-center' },
      { kind: 'proposal', record: false, hasSubtitle: false, className: 'items-center' },
      // The proposal header: the body under it brings its own space; without a body the hairline of the footer follows.
      {
        kind: 'proposal',
        record: false,
        className: 'gap-icon-text has-[+[data-slot=agent-request-body]]:pb-0',
      },
      {
        kind: 'proposal',
        record: false,
        size: 'xs',
        className: 'px-surface pt-blocks pb-surface last:pb-blocks text-caption',
      },
      {
        kind: 'proposal',
        record: false,
        size: 'sm',
        className: 'px-card-sm pt-blocks pb-surface last:pb-blocks text-small',
      },
      {
        kind: 'proposal',
        record: false,
        size: ['md', 'lg'],
        className: 'px-card pt-blocks pb-divider last:pb-blocks text-body',
      },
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
 * Body (free children), header-body under the header and blocks between its children. proposal: the padded section above the
 * footer hairline. permission and question: secondary small text.
 */
export const agentRequestBodyVariants: VariantFn<AgentRequestBodyVariantAxes> = cva(
  'grid min-w-0 gap-blocks pt-header-body text-pretty',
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
      { kind: 'proposal', size: 'xs', className: 'px-surface pb-surface' },
      { kind: 'proposal', size: 'sm', className: 'px-card-sm pb-surface' },
      { kind: 'proposal', size: ['md', 'lg'], className: 'px-card pb-divider' },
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

/** Footer of the kinds without a hairline: body-footer under the body, header-body under a header that has no body. */
const footerSpace = 'pt-body-footer [[data-slot=agent-request-header]+&]:pt-header-body';

/**
 * Footer (the actions). proposal: the band, buttons centred between the 1px top border and the bottom edge. review:
 * end-aligned. The buttons sit as far apart as their own icon and label: 4 for xs buttons, 8 for the others.
 */
export const agentRequestFooterVariants: VariantFn<AgentRequestFooterVariantAxes> = cva(
  'flex flex-wrap items-center',
  {
    variants: {
      kind: {
        proposal: 'border-t border-border-subtle bg-surface-raised',
        review: `justify-end ${footerSpace}`,
        permission: `gap-buttons-sm ${footerSpace}`,
        question: `gap-buttons-sm ${footerSpace}`,
      },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { kind: ['proposal', 'review'], size: ['xs', 'sm'], className: 'gap-buttons-sm' },
      { kind: ['proposal', 'review'], size: ['md', 'lg'], className: 'gap-buttons' },
      { kind: 'proposal', size: 'xs', className: 'px-surface py-surface' },
      { kind: 'proposal', size: 'sm', className: 'px-card-sm py-surface' },
      { kind: 'proposal', size: ['md', 'lg'], className: 'px-card py-divider' },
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

import { cva } from 'class-variance-authority';
import { regionFocusClass } from '../../lib/region-focus.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// The tool row: no card, one 32px line of body text. Glyph by the body text beside it, verb (medium,
// secondary), the target (a path chip, a command or plain text, tertiary, cut with an ellipsis), the end meta and the status. A row
// with a result is one button over the whole line: hover fills it, the chevron shows on hover, focus and when open.
export const toolCallVariants: StaticVariantFn = cva('grid min-w-0 grid-cols-[minmax(0,1fr)]');

type ToolCallRowVariantAxes = { toggle?: boolean; compact?: boolean; layered?: boolean };

export const toolCallRowVariants: VariantFn<ToolCallRowVariantAxes> = cva(
  'group/row -mx-8 flex w-[calc(100%+var(--spacing)*16)] min-w-0 items-center gap-icon-text rounded-sm px-8 text-left text-body text-text-secondary outline-none transition-control',
  {
    variants: {
      toggle: { true: 'cursor-pointer hover:bg-fill-hover', false: '' },
      // compact: a row inside a group (an activity header that folds several calls): 28 high.
      compact: { true: 'min-h-28', false: 'min-h-32' },
      // layered: the press target is a button laid under the row content, so tags can be real buttons above it.
      layered: {
        true: 'relative has-[[data-slot=tool-call-toggle]:focus-visible]:focus-ring',
        false: '',
      },
    },
    compoundVariants: [{ toggle: true, layered: false, className: 'focus-visible:focus-ring' }],
    defaultVariants: { toggle: false, compact: false, layered: false },
  },
);

export const toolCallIconVariants: StaticVariantFn = cva(
  'inline-grid size-icon-body shrink-0 place-items-center text-text-tertiary [&_svg]:size-icon-body',
);
type ToolCallVerbVariantAxes = { quiet?: boolean; verbKind?: 'text' | 'name' };

/** The verb. quiet (a low-signal tool): regular weight, tertiary. verbKind name: the raw tool name in the mono voice. */
export const toolCallVerbVariants: VariantFn<ToolCallVerbVariantAxes> = cva(
  'shrink-0 text-balance',
  {
    variants: {
      quiet: { true: 'font-normal text-text-tertiary', false: 'font-medium text-text-secondary' },
      verbKind: { text: '', name: 'font-mono text-code-sm' },
    },
    defaultVariants: { quiet: false, verbKind: 'text' },
  },
);

/** Origin badge before the target. */
export const toolCallBadgeVariants: StaticVariantFn = cva('inline-flex shrink-0 items-center');

/** Inline tags after the target: real buttons above the press layer. */
export const toolCallTagsVariants: StaticVariantFn = cva(
  'pointer-events-auto relative flex shrink-0 items-center gap-4',
);

/** The always-visible strip under a collapsed row (a last output line, a block reason, source chips), aligned under the verb: its inset is the row's icon and gap, so
 *  it follows the text scale and the density as they do. */
export const toolCallBelowVariants: StaticVariantFn = cva(
  'min-w-0 ps-icon-text pb-4 text-small text-text-tertiary [overflow-wrap:anywhere]',
);
export const toolCallTargetVariants: StaticVariantFn = cva(
  'flex min-w-0 flex-1 items-center gap-chips overflow-clip [overflow-clip-margin:var(--cs-space-2)]',
);
export const toolCallTextVariants: StaticVariantFn = cva('min-w-0 truncate text-text-tertiary');
/** A path: a 20px chip with 8px sides, set in the code size step. */
export const toolCallPathVariants: StaticVariantFn = cva(
  'inline-flex h-control-xs min-w-0 items-center truncate rounded-xs bg-surface-muted px-chip font-mono text-code-sm text-text-secondary',
);
export const toolCallCommandVariants: StaticVariantFn = cva(
  'min-w-0 truncate font-mono text-code-sm',
);
export const toolCallMetaVariants: StaticVariantFn = cva(
  'max-w-1/3 shrink-0 truncate text-small tabular-nums text-text-tertiary',
);

/** The end of the row: status, then the chevron cell (hidden until hover, focus or open; the cell stays so rows end on one line). */
export const toolCallEndVariants: StaticVariantFn = cva(
  'ms-auto flex shrink-0 items-center gap-chips',
);
export const toolCallChevronVariants: StaticVariantFn = cva(
  'size-icon-body shrink-0 text-text-tertiary opacity-0 transition-[opacity,rotate] duration-quick ease-out group-hover/row:opacity-100 group-focus-visible/row:opacity-100 group-aria-expanded/row:opacity-100 group-aria-expanded/row:rotate-90 group-data-[open]/row:opacity-100 group-data-[open]/row:rotate-90 group-has-[[data-slot=tool-call-toggle]:focus-visible]/row:opacity-100',
);

type ToolCallStatusVariantAxes = {
  status?: 'running' | 'waiting' | 'done' | 'failed' | 'blocked';
};

/** The status: the icon alone, no chip, circle or fill. A glyph in the status colour, sized by the small text of its optional label (elapsed time, reason) beside it. */
export const toolCallStatusVariants: VariantFn<ToolCallStatusVariantAxes> = cva(
  'inline-flex shrink-0 items-center gap-icon-text-sm whitespace-nowrap text-small leading-none tabular-nums h-icon-small [&_svg]:size-icon-small [&_svg]:shrink-0',
  {
    variants: {
      status: {
        running: 'text-text-tertiary',
        waiting: 'text-warning-text',
        done: 'text-success-text',
        failed: 'text-danger-text',
        blocked: 'text-warning-text',
      },
    },
    defaultVariants: { status: 'running' },
  },
);

/** The result under the row: padded in by the row's icon and gap (aligned under the verb at every text scale), 8px between parts, no sibling margins. */
export const toolCallDetailVariants: StaticVariantFn = cva(
  'grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 bg-transparent ps-icon-text pt-4 pb-8 text-pretty [overflow-wrap:anywhere]',
);

/** The icon column of what sits under the row (the strip and the result). They add the gap, so their text starts at the verb. */
export const toolCallUnderVariants: StaticVariantFn = cva('min-w-0 ps-icon-body');

type ToolCallOutputVariantAxes = { failed?: boolean };

/** Raw output: no fill, the code size step, 320px high at most; long lines wrap (even unbroken ones) and a tall output scrolls inside. The start
 *  padding is bled out again, so the text stays on the edge of the result and the focus ring keeps clear of it. */
export const toolCallOutputVariants: VariantFn<ToolCallOutputVariantAxes> = cva(
  [
    'my-0 -ms-8 me-0 max-h-tool-call-max-h min-w-0 max-w-[calc(100%+var(--spacing)*8)] overflow-x-hidden overflow-y-auto whitespace-pre-wrap rounded-sm bg-transparent py-4 ps-8 font-mono text-code-sm text-text-secondary [overflow-wrap:anywhere]',
    regionFocusClass,
  ],
  {
    variants: { failed: { true: 'text-danger-text', false: '' } },
    defaultVariants: { failed: false },
  },
);

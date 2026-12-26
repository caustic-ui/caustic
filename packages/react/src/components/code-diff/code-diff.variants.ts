import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import { regionFocusFrameClass } from '../../lib/region-focus.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type CodeDiffVariantAxes = {
  variant?: 'surface' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: BlockRadius;
};

// The card: clipped, code voice. variant is the card emphasis: surface (the default) is the matte fill; outline adds
// a 1px inset border-subtle edge; ghost has neither fill nor edge. The card takes no status colour of its own. radius is the
// card corner (BlockRadius, md by default). size steps the line height and the code type. The diff tints are status washes:
// success for added, danger for removed, the sign in the matching text colour. Radius is a variant too.
export const codeDiffVariants: VariantFn<CodeDiffVariantAxes> = cva(
  'group/diff m-0 max-w-full min-w-0 overflow-hidden font-mono text-text',
  {
    variants: {
      variant: {
        surface: 'bg-surface contrast-edge [--code-diff-edge:transparent]',
        outline:
          'bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] [--code-diff-edge:var(--cs-color-border-subtle)]',
        ghost: 'bg-transparent [--code-diff-edge:transparent]',
      },
      size: {
        xs: 'font-mono text-code-sm',
        sm: 'font-mono text-code-sm',
        md: 'font-mono text-code',
        lg: 'font-mono text-code',
      },
      radius: blockRadiusClass,
    },
    defaultVariants: { variant: emphasisDefault.CodeDiff, size: 'md', radius: 'md' },
  },
);

/** The header: a raised control band (surface.raised over the hairline) so the file name and review actions read apart from
 *  the code. One fixed-height line, never wrapped: the file name, the counts and the actions are centred on it, the file
 *  name truncates first, and the actions sit together at the end (a review file strip: path and counts on the
 *  left, actions on the right). Its fill would cover the card's inset edge, so it redraws that edge on its top and sides
 *  (--code-diff-edge, set by the card) and inherits the card's top corners. */
export const codeDiffHeader: StaticVariantFn = cva([
  'flex h-field-sm items-center gap-8 rounded-t-[inherit] border-b border-border-subtle bg-surface-raised pl-12 pr-8 font-ui text-small text-text',
  'shadow-[inset_0_1px_0_var(--code-diff-edge,transparent),inset_1px_0_0_var(--code-diff-edge,transparent),inset_-1px_0_0_var(--code-diff-edge,transparent)]',
]);

export const codeDiffIcon: StaticVariantFn = cva(
  'inline-flex size-icon-small shrink-0 text-text-secondary [&_svg]:size-full',
);

export const codeDiffFilename: StaticVariantFn = cva(
  'min-w-0 truncate font-mono text-small text-text',
);

export const codeDiffStatAdd: StaticVariantFn = cva(
  'shrink-0 font-mono text-code-sm font-normal tabular-nums text-success-text',
);

export const codeDiffStatDel: StaticVariantFn = cva(
  'shrink-0 font-mono text-code-sm font-normal tabular-nums text-danger-text',
);

/** The review buttons as one group at the end of the header, 4 apart, both Button xs (24) centred in the 36 band. */
export const codeDiffActions: StaticVariantFn = cva(
  'ms-auto flex shrink-0 items-center gap-buttons-sm ps-4',
);

/** The box around the scrolling body: it draws the focus ring, which the filled lines would cover on the body itself. */
export const codeDiffBodyFrame: StaticVariantFn = cva([
  'min-w-0 rounded-b-[inherit]',
  regionFocusFrameClass,
]);

export const codeDiffBody: StaticVariantFn = cva(
  'm-0 overflow-x-auto rounded-b-[inherit] py-code-body outline-none focus-visible:shadow-none',
);

type CodeDiffLineVariantAxes = {
  kind?: 'context' | 'add' | 'remove';
  lineSize?: 'xs' | 'sm' | 'md' | 'lg';
};

/** One line: grid 34 / 16 / 1fr plus a 12px end track, no wrap; centred vertically so code never clips and aligns with the + comment button. With the card's wrap the content wraps anywhere and the number and sign cells sit at the first line (items-start). */
export const codeDiffLine: VariantFn<CodeDiffLineVariantAxes> = cva(
  'group/line relative grid grid-cols-[calc(var(--spacing)*34)_calc(var(--spacing)*16)_1fr_calc(var(--spacing)*12)] items-center whitespace-pre font-mono text-text group-data-[wrap]/diff:items-start group-data-[wrap]/diff:whitespace-pre-wrap group-data-[wrap]/diff:[overflow-wrap:anywhere]',
  {
    variants: {
      kind: { context: '', add: 'bg-success-wash', remove: 'bg-danger-wash' },
      lineSize: {
        xs: 'min-h-control-compact-xs font-mono text-code-sm leading-18',
        sm: 'min-h-20 font-mono text-code-sm leading-18',
        md: 'min-h-24 font-mono text-code leading-24',
        lg: 'min-h-28 font-mono text-code leading-24',
      },
    },
    defaultVariants: { kind: 'context', lineSize: 'md' },
  },
);

/** The hunk: a block of lines under its own header band. */
export const codeDiffHunk: StaticVariantFn = cva('block');

/** The split table. Wrapping lines: every row halves the width. Lines that scroll: all rows share two columns, each half the width or as wide as its longest line. */
export const codeDiffTable: StaticVariantFn = cva(
  'grid grid-cols-[minmax(max-content,1fr)_minmax(max-content,1fr)] group-data-[wrap]/diff:block',
);

/** A hunk in the split table. */
export const codeDiffGroup: StaticVariantFn = cva(
  'col-span-full grid grid-cols-subgrid group-data-[wrap]/diff:block',
);

/** A row of the split table: the old line and the new one, as tall as the taller of the two. */
export const codeDiffRow: StaticVariantFn = cva(
  'col-span-full grid grid-cols-subgrid group-data-[wrap]/diff:grid-cols-2',
);

/** A row across both columns. */
export const codeDiffFull: StaticVariantFn = cva('col-span-full block');

/** A cell of comments or of content the diff does not know. It takes the width of its column and never widens it. */
export const codeDiffComments: StaticVariantFn = cva('block w-0 min-w-full');

type CodeDiffSideVariantAxes = { side?: 'before' | 'after' };

/** The hairline between the two columns, on every cell of the right one. */
export const codeDiffSide: VariantFn<CodeDiffSideVariantAxes> = cva('', {
  variants: { side: { before: '', after: 'border-s border-border-subtle' } },
  defaultVariants: { side: 'before' },
});

/** The side of a row that has no line. */
export const codeDiffBlank: StaticVariantFn = cva('block');

/** The headings of the two columns, on the start line of the file icon and the hunk header. */
export const codeDiffColumns: StaticVariantFn = cva([
  codeDiffRow(),
  'border-b border-border-subtle font-ui text-small text-text-secondary',
]);

export const codeDiffColumn: StaticVariantFn = cva('min-w-0 truncate pb-8 pl-12 pr-12');

/** The hunk header: an inset band (bg.sunken) with the hunk range in mono tertiary and the hunk's own review actions at the end. */
export const codeDiffHunkHeader: StaticVariantFn = cva(
  'flex min-h-32 flex-wrap items-center gap-x-8 gap-y-4 whitespace-normal bg-bg-sunken contrast-edge py-4 pl-12 pr-8 font-mono text-code-sm text-text-tertiary',
);

export const codeDiffHunkTitle: StaticVariantFn = cva(
  'min-w-0 break-all text-balance group-data-[layout=split]/diff:sticky group-data-[layout=split]/diff:start-12',
);

/** In a split diff that scrolls sideways the header is as wide as the lines, so the range and the actions stay in view. */
export const codeDiffHunkActions: StaticVariantFn = cva(
  'ms-auto flex shrink-0 items-center gap-buttons-sm font-ui group-data-[layout=split]/diff:sticky group-data-[layout=split]/diff:end-8',
);

/** A review comment under a line: raised, in the interface voice, aligned with the code past the number and sign columns (34 + 16, rounded to 48). */
export const codeDiffComment: StaticVariantFn = cva(
  'flex items-baseline gap-8 whitespace-normal border-y border-border-subtle bg-surface-raised py-8 pl-48 pr-12 font-ui text-small font-normal text-text-secondary',
);

export const codeDiffCommentAuthor: StaticVariantFn = cva('shrink-0 font-medium text-text');

/** The add-comment button over the line number: hidden until the line is hovered or the button has focus (always shown without hover). */
export const codeDiffCommentAdd: StaticVariantFn = cva(
  'absolute start-4 top-1/2 group-data-[wrap]/diff:top-[0.5lh] inline-flex size-16 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs bg-surface-inverse text-text-inverse opacity-0 outline-none transition-control focus-visible:opacity-100 focus-visible:focus-ring group-hover/line:opacity-100 [@media(hover:none)]:opacity-100 [&_svg]:size-icon-only-code-sm',
);

export const codeDiffNumber: StaticVariantFn = cva(
  'select-none pr-8 text-right tabular-nums text-text-tertiary before:content-[attr(data-line)]',
);

type CodeDiffSignVariantAxes = { kind?: 'context' | 'add' | 'remove' };

/** Sign column: on changed lines the + / − are medium weight in the status text colour, so a change is found at a glance. The
 *  tints are washes, so the sign takes the darker text step of the same status. */
export const codeDiffSign: VariantFn<CodeDiffSignVariantAxes> = cva('select-none text-center', {
  variants: {
    kind: {
      context: '',
      add: 'font-medium text-success-text',
      remove: 'font-medium text-danger-text',
    },
  },
  defaultVariants: { kind: 'context' },
});

export const codeDiffContent: StaticVariantFn = cva('');

type CodeDiffTokenVariantAxes = { syntax?: 'keyword' | 'string' | 'property' | 'comment' };

export const codeDiffToken: VariantFn<CodeDiffTokenVariantAxes> = cva('', {
  variants: {
    syntax: {
      keyword: 'text-syntax-keyword',
      string: 'text-syntax-string',
      property: 'text-syntax-property',
      comment: 'text-syntax-comment',
    },
  },
  defaultVariants: { syntax: 'keyword' },
});

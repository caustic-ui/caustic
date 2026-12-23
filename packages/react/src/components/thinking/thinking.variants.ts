import { cva } from 'class-variance-authority';
import type { StaticVariantFn } from '../../lib/cva-types.ts';

// The thinking block: a quiet 32px line, no card. The head is chevron (or the thinking orb
// while the agent thinks), the word "Thinking", and, while folded, the first line of the thought as a tertiary preview.
// Opened, the thought sits indented under a 2px rule in a scroll box 240px high at most, a step back from the answer (tertiary).
export const thinkingVariants: StaticVariantFn = cva('grid min-w-0');

/** The head: 32px, body text, an 8px inset that the row pulls back out of with the same negative margin so the glyph lines up with the text above. Hover fills; focus rings inside. */
export const thinkingHeadVariants: StaticVariantFn = cva(
  'relative -mx-8 flex min-h-32 w-[calc(100%+var(--spacing)*16)] min-w-0 items-center gap-icon-text rounded-sm px-8 text-left text-body text-text-secondary outline-none transition-control enabled:cursor-pointer enabled:hover:bg-fill-hover focus-visible:shadow-focus',
);

/** The glyph box, by the body text beside it; the 20px orb sits inside it centred with a small overhang on every side so the line height and the text start do not move. */
export const thinkingGlyphVariants: StaticVariantFn = cva(
  'relative inline-grid size-icon-body shrink-0 place-items-center text-text-tertiary [&_svg]:size-icon-body',
);

export const thinkingVerbVariants: StaticVariantFn = cva(
  'shrink-0 font-medium text-balance tabular-nums text-text-secondary',
);
export const thinkingPreviewVariants: StaticVariantFn = cva('min-w-0 truncate text-text-tertiary');

/** Inner padding shell inside the reveal clip so the body carries no sibling margins and collapses to zero height when closed. */
export const thinkingBodyWrapVariants: StaticVariantFn = cva('ps-8 pt-4');

/** The thought: the rule is 8px in and 2px wide, and the padding is what is left of glyph plus gap, so the text starts directly under the verb. */
export const thinkingBodyVariants: StaticVariantFn = cva(
  'max-h-stream-max-h min-w-0 max-w-measure-prose overflow-y-auto whitespace-pre-wrap border-l-2 border-border-subtle py-4 pl-[calc(var(--cs-icon-body)+var(--cs-space-icon-text)-var(--cs-space-8)-2px)] text-body text-pretty text-text-tertiary [overflow-wrap:anywhere] [&_:is(b,strong)]:font-emphasis [&_:is(b,strong)]:text-text',
);

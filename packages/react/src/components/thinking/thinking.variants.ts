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

/**
 * The shell inside the reveal clip: the columns of the head (glyph, gap, text), so the thought starts directly under the verb in
 * every density and type scale. The 2px rule runs under the centre of the glyph.
 */
export const thinkingBodyWrapVariants: StaticVariantFn = cva(
  'relative grid grid-cols-[var(--cs-icon-body)_minmax(0,1fr)] gap-icon-text pt-4 before:absolute before:top-4 before:bottom-0 before:start-[calc(var(--cs-icon-body)/2-1px)] before:w-2 before:bg-border-subtle',
);

/** The thought, in the text column. */
export const thinkingBodyVariants: StaticVariantFn = cva(
  'col-start-2 max-h-stream-max-h min-w-0 max-w-measure-prose overflow-y-auto whitespace-pre-wrap py-4 text-body text-pretty text-text-tertiary [overflow-wrap:anywhere] [&_:is(b,strong)]:font-emphasis [&_:is(b,strong)]:text-text',
);

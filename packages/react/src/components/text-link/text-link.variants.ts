import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

type TextLinkAxes = { quiet?: boolean };

// An inline action in running text. No control box: it sits on the text baseline, inherits the font size and line height of
// the sentence, keeps a hairline underline at rest (a link must not rely on colour alone), darkens it on hover and draws the focus band outside its box, so the band never sits on a letter. quiet keeps the resting colour of the sentence.
export const textLinkVariants: VariantFn<TextLinkAxes> = cva(
  'inline cursor-pointer rounded-xs bg-transparent p-0 text-start font-[inherit] underline decoration-border-strong decoration-1 underline-offset-2 outline-none transition-control hover:text-text hover:decoration-current focus-visible:focus-ring focus-visible:shadow-none focus-visible:outline-offset-0',
  {
    variants: {
      quiet: {
        true: 'text-inherit hover:text-inherit',
        false: 'text-text-secondary',
      },
    },
    defaultVariants: { quiet: false },
  },
);

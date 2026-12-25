import { cva } from 'class-variance-authority';
import { radiusClass, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type MessageVariantAxes = {
  /** subtle is deprecated and renders like soft. */
  variant?: 'subtle' | 'soft' | 'outline' | 'ghost';
  radius?: Radius;
  size?: 'sm' | 'md' | 'lg';
};

// One turn: a single bubble. There is no author or colour style: who is speaking is the parent's business (alignment, a name row),
// not a style of the bubble. variant is the look: soft (default) = fill-pressed face, no edge; subtle is
// deprecated and renders like soft; outline = the surface with a strong 1px edge;
// ghost = no face, no edge and no inset: the text sits on the page as prose (an agent reply). size steps
// the inset and the type (ghost keeps only the type); radius is a block radius (no full). Motion: animate-rise on mount.
export const messageVariants: VariantFn<MessageVariantAxes> = cva(
  'grid min-w-0 animate-rise grid-cols-[minmax(0,1fr)] gap-turn-items',
  {
    variants: {
      variant: {
        soft: 'bg-fill-pressed contrast-edge text-text',
        subtle: 'bg-fill-pressed contrast-edge text-text',
        outline: 'bg-transparent text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)]',
        ghost: 'bg-transparent text-text',
      },
      radius: radiusClass,
      size: {
        sm: 'text-body',
        md: 'text-body',
        lg: 'text-prose',
      },
    },
    compoundVariants: [
      // md is the bubble role; the sizes beside it are density steps: 12/8, 16/12, 24/16, and 8/4, 12/8, 16/12 in compact density.
      {
        variant: ['soft', 'subtle', 'outline'],
        size: 'sm',
        className: 'px-step-12 py-step-8',
      },
      { variant: ['soft', 'subtle', 'outline'], size: 'md', className: 'px-bubble py-bubble' },
      {
        variant: ['soft', 'subtle', 'outline'],
        size: 'lg',
        className: 'px-step-24 py-step-16',
      },
    ],
    defaultVariants: { variant: emphasisDefault.Message, radius: 'md', size: 'md' },
  },
);

type MessageBodyVariantAxes = { streaming?: boolean; size?: 'sm' | 'md' | 'lg' };

/** The message body: paragraphs and inline code, capped to reading measure. Paragraphs are apart by twice the leading of the type
 *  (TL5): 12 at body, 16 at prose; the space follows the type, so density leaves it alone. Emphasis is the emphasis weight in primary ink. The writing cursor is a still bar after the last paragraph, in
 *  the text colour, never blinking and gone when the turn is done. */
export const messageBodyVariants: VariantFn<MessageBodyVariantAxes> = cva(
  'grid min-w-0 max-w-measure-prose grid-cols-[minmax(0,1fr)] text-pretty [&>p]:[overflow-wrap:anywhere] [&_:is(b,strong)]:font-emphasis [&_:is(b,strong)]:text-text',
  {
    variants: {
      size: { sm: 'gap-12', md: 'gap-12', lg: 'gap-16' },
      streaming: {
        true: '[&>p:last-of-type]:after:ms-2 [&>p:last-of-type]:after:inline-block [&>p:last-of-type]:after:h-16 [&>p:last-of-type]:after:w-2 [&>p:last-of-type]:after:translate-y-2 [&>p:last-of-type]:after:rounded-full [&>p:last-of-type]:after:bg-current [&>p:last-of-type]:after:content-[""]',
        false: '',
      },
    },
    defaultVariants: { streaming: false, size: 'md' },
  },
);

/** The DotOrb box in the meta row: 12 px wide, one text line high, so the orb sits on the first line. */
export const messageOrbVariants: StaticVariantFn = cva(
  'inline-flex h-lh w-12 flex-none items-center justify-center',
);

/**
 * The copy and retry cluster at the end of the meta row: hidden until the message is hovered or holds
 * focus, so a long transcript is not repeated actions under every agent turn; the mark and the summary stay. Always shown on
 * devices without hover. Hidden by opacity, so the buttons stay in the tab order and focusing one reveals the cluster.
 */
export const messageActionsVariants: StaticVariantFn = cva(
  'ms-auto flex h-lh items-center gap-icon-buttons opacity-0 transition-control group-hover/message:opacity-100 group-focus-within/message:opacity-100 [@media(hover:none)]:opacity-100',
);

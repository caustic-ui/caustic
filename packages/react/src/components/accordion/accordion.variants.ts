import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  gapClass,
  shadowFlatClass,
  type BlockRadius,
  type Gap,
  type Shadow,
} from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Foundation 2.0 (D8). Axes: variant (flush hairline rows or separated matte surface cards),
// radius (BlockRadius: items are containers, no full), shadow (floating only, a card may lift), size
// (header row height) and gap (space between items; auto = 8 on separated cards, none on flush rows).
// Classes are literal names so Tailwind sees them.

/** The card header: the same inset as the card content (px-card), so the header text and the body start on one line. */
const CARD_HEAD = 'rounded-[inherit] px-card focus-visible:rounded-[inherit]';

export type AccordionVariant = 'flush' | 'separated';

type AccordionVariantAxes = {
  variant?: AccordionVariant;
  gap?: Gap;
};

/** The list. Gap: auto gives separated cards 8 between items; flush rows share their hairlines and take no gap.
 *  The one column may be narrower than its content (minmax 0), so a wide child (a code block) scrolls inside the item instead
 *  of widening the list past its parent. */
export const accordionVariants: VariantFn<AccordionVariantAxes> = cva('grid w-full grid-cols-1', {
  variants: {
    variant: { flush: '', separated: '' },
    gap: gapClass,
  },
  compoundVariants: [
    {
      variant: 'separated',
      gap: 'auto',
      className: 'gap-sm',
    },
  ],
  defaultVariants: { variant: emphasisDefault.Accordion, gap: 'auto' },
});

type AccordionItemVariantAxes = {
  variant?: AccordionVariant;
  radius?: BlockRadius;
  shadow?: Shadow;
};

/**
 * One item. flush: a quiet bottom hairline. separated: a borderless matte surface card.
 * The card carries no rounding of its own here: the radius comes from the item prop (md on separated, none on flush, unless set).
 */
export const accordionItemVariants: VariantFn<AccordionItemVariantAxes> = cva(
  'transition-control',
  {
    variants: {
      variant: {
        flush: 'border-b border-border-subtle text-text',
        separated: 'bg-surface contrast-edge text-text',
      },
      radius: blockRadiusClass,
      shadow: shadowFlatClass,
    },
    defaultVariants: { variant: emphasisDefault.Accordion, shadow: 'none' },
  },
);

type AccordionTriggerVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: AccordionVariant;
};

/** Header row; size steps its height and type. Hover fills the row with fill-hover and
 *  lifts the chevron to text-secondary. On separated cards the row carries the card inset (CARD_HEAD), so the header text
 *  starts on the same line as the content. The corners come from the item through the header. */
export const accordionTriggerVariants: VariantFn<AccordionTriggerVariantAxes> = cva(
  [
    'group flex w-full cursor-pointer items-start gap-media-text rounded-sm text-start font-ui text-balance',
    'outline-none focus-visible:rounded-sm focus-visible:focus-ring disabled:pointer-events-none disabled:text-text-disabled transition-control',
  ],
  {
    variants: {
      size: {
        xs: 'min-h-control-md py-step-4 text-small font-medium',
        sm: 'min-h-control-lg py-step-8 text-body font-normal',
        md: 'min-h-48 py-step-12 text-body font-medium',
        lg: 'min-h-56 py-step-16 text-prose font-normal',
      },
      variant: {
        flush: 'px-4 hover:bg-fill-hover',
        separated: `${CARD_HEAD} hover:bg-fill-hover`,
      },
    },
    defaultVariants: { size: 'md', variant: emphasisDefault.Accordion },
  },
);

/** Leading icon and trailing chevron: tertiary, and disabled with the trigger. */
export const accordionGlyphClass = 'shrink-0 text-text-tertiary group-disabled:text-text-disabled';

type AccordionIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Leading icon and chevron box: one line tall so the glyph centres on line 1, sized by the trigger's text. */
export const accordionIconVariants: VariantFn<AccordionIconVariantAxes> = cva(
  'inline-flex h-lh shrink-0 items-center',
  {
    variants: {
      size: {
        xs: '[&_svg]:size-icon-small',
        sm: '[&_svg]:size-icon-body',
        md: '[&_svg]:size-icon-body',
        lg: '[&_svg]:size-icon-prose',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type AccordionHeaderVariantAxes = {
  variant?: AccordionVariant;
};

/** h3 header around the trigger: on a separated card it passes the item's corners down to the trigger, square at the bottom while
 *  the item is open (the content continues below). */
export const accordionHeaderVariants: VariantFn<AccordionHeaderVariantAxes> = cva('m-0', {
  variants: {
    variant: {
      flush: '',
      separated: 'rounded-[inherit] data-[state=open]:rounded-b-none',
    },
  },
  defaultVariants: { variant: emphasisDefault.Accordion },
});

type AccordionContentVariantAxes = {
  variant?: AccordionVariant;
};

/** The body. Its height animates in the motion Collapse (accordion.tsx), so the padding sits here, inside the animated
 *  box, and the card inset lives here too (moved off the item with the trigger's). */
export const accordionContentVariants: VariantFn<AccordionContentVariantAxes> = cva(
  'max-w-measure-body text-body text-pretty text-text-secondary [&>:is(b,strong)]:text-text [&>p_:is(b,strong)]:text-text',
  {
    variants: {
      variant: {
        flush: 'px-4 pb-step-16',
        separated: 'px-card pb-card',
      },
    },
    defaultVariants: { variant: emphasisDefault.Accordion },
  },
);

import { cva, type VariantProps } from 'class-variance-authority';
import {
  blockRadiusClass,
  shadowFlatClass,
  type Size,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Card size: the common scale (xs, sm, md, lg). */
export type CardSize = Exclude<Size, 'xl'>;

/** The emphasis of the card root: borderless matte surface (default), crisp schematic outline, or ghost (default inside another surface). */
export type CardVariant = 'surface' | 'outline' | 'ghost';

type CardVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: CardVariant;
  radius?: BlockRadius;
  shadow?: Shadow;
  flush?: boolean;
  divided?: boolean;
};

// The space around the parts. The root gap is gap-blocks (between any two children); the header and the footer move that
// gap to their own share of the inset: header to what follows it gap-header-body, body to footer gap-body-footer. A footer
// right after the header follows the header rule. Before a divided footer the header or the body pads its own end, so the gap and
// that padding are the space above the hairline (dividedSpace): the inset at xs and sm, the divider role at md. At lg the gap
// alone is the divider.
const partSpace = [
  '[&>[data-slot=card-header]:has(+:not([data-layout=divided]))]:mb-[calc(var(--spacing-header-body)-var(--spacing-blocks))]',
  '[&>:not([data-slot=card-header])+[data-slot=card-footer]:not([data-layout=divided])]:mt-[calc(var(--spacing-body-footer)-var(--spacing-blocks))]',
];

const dividedSpace = {
  /** 8 + 4 = 12 at xs, 12 + 4 = 16 at sm. */
  inset:
    '[&>:is([data-slot=card-header],[data-slot=card-body]):has(+[data-slot=card-footer][data-layout=divided])]:pb-[calc(var(--spacing-surface)-var(--spacing-blocks))]',
  /** 16 + 8 = 24. */
  md: '[&>:is([data-slot=card-header],[data-slot=card-body]):has(+[data-slot=card-footer][data-layout=divided])]:pb-[calc(var(--spacing-divider)-var(--spacing-blocks))]',
};

/**
 * The card root: one inset, stepped by size, and the space between the parts as a share of it (surface-inset): inset /
 * header to body / blocks / body to footer is xs 12 / 12 / 8 / 8, sm 16 / 12 / 12 / 8, md 24 / 20 / 16 / 12 and
 * lg 32 / 28 / 24 / 16. In compact density each inset is one step narrower and the shares follow. Also its radius, its elevation and its emphasis (variant).
 * - surface (default): pure borderless matte surface fill (bg-surface); luminance separates it from the page canvas.
 * - outline: transparent schematic container with a crisp 1px border (inset-ring-border; hover:inset-ring-border-strong).
 * - ghost: no fill, no edge and no inset, so the content lines up with the surface around it and space sets it apart. The
 *   default inside another surface (EL2, nested-container).
 */
export const cardVariants: VariantFn<CardVariantAxes> = cva(
  ['group/card relative flex min-w-0 flex-col overflow-x-clip font-ui text-text'],
  {
    variants: {
      size: {
        xs: 'surface-inset-12 gap-blocks p-surface',
        sm: 'surface-inset-16 gap-blocks p-card-sm',
        md: 'surface-inset-24 gap-blocks p-card',
        lg: 'surface-inset-32 gap-blocks p-surface',
      },
      variant: {
        surface: 'bg-surface contrast-edge',
        outline:
          'bg-transparent transition-[box-shadow] duration-quick ease-out inset-ring inset-ring-border hover:inset-ring-border-strong',
        ghost: 'bg-transparent',
      },
      radius: blockRadiusClass,
      shadow: shadowFlatClass,
      // flush: no gap and only the 1px edge as padding; the rows run to the line and the card clips them (a list card). divided: a hairline between direct children.
      flush: { true: 'gap-0 overflow-hidden p-px', false: partSpace },
      divided: { true: '[&>*+*]:border-t [&>*+*]:border-border-subtle', false: '' },
    },
    compoundVariants: [
      { flush: false, size: ['xs', 'sm'], className: dividedSpace.inset },
      { flush: false, size: 'md', className: dividedSpace.md },
      { variant: 'ghost', className: 'p-0' },
      // No face to clip to, so the hover fill of aligned rows inside may reach past the content.
      { variant: 'ghost', flush: false, className: 'overflow-x-visible' },
    ],
    defaultVariants: {
      size: 'md',
      variant: emphasisDefault.Card,
      radius: 'md',
      shadow: 'none',
      flush: false,
      divided: false,
    },
  },
);

type CardHeaderVariantAxes = { headerAlign?: 'start' | 'center' };

export const cardHeaderVariants: VariantFn<CardHeaderVariantAxes> = cva(
  'group/card-header flex gap-header-items',
  {
    variants: { headerAlign: { start: 'items-start', center: 'items-center' } },
    defaultVariants: { headerAlign: 'start' },
  },
);

/** The leading tile: a square box with the 18px glyph centred in it. */
export const cardIconVariants: StaticVariantFn = cva(
  'inline-flex size-card-tile flex-none items-center justify-center rounded-md bg-surface-muted text-text [&_svg]:size-card-glyph',
);

export const cardTitleVariants: StaticVariantFn = cva(
  'block font-ui text-title-sm font-medium text-balance text-text',
);

type CardFooterVariantAxes = { footer?: 'start' | 'end' | 'divided' | 'block' };

/**
 * The root sets the space above the footer (partSpace). A divided footer bleeds to the card edge with a negative margin
 * equal to the inset of the card size less the 1px edge, so its hairline stops at the inside line and never crosses it.
 * The space is the same above and below the hairline: the divider role (24), never more than the inset (xs 12, sm 16).
 */
export const cardFooterVariants: VariantFn<CardFooterVariantAxes> = cva(
  'flex flex-wrap items-center gap-buttons',
  {
    variants: {
      footer: {
        start: '',
        end: 'justify-end',
        divided: [
          '-mx-[calc(var(--spacing-card)-1px)] -mb-[calc(var(--spacing-card)-1px)] border-t border-border-subtle px-card py-divider',
          'group-data-[size=xs]/card:-mx-[calc(var(--spacing-surface)-1px)] group-data-[size=xs]/card:-mb-[calc(var(--spacing-surface)-1px)] group-data-[size=xs]/card:px-surface group-data-[size=xs]/card:py-surface',
          'group-data-[size=sm]/card:-mx-[calc(var(--spacing-card-sm)-1px)] group-data-[size=sm]/card:-mb-[calc(var(--spacing-card-sm)-1px)] group-data-[size=sm]/card:px-card-sm group-data-[size=sm]/card:py-surface',
          'group-data-[size=lg]/card:-mx-[calc(var(--spacing-surface)-1px)] group-data-[size=lg]/card:-mb-[calc(var(--spacing-surface)-1px)] group-data-[size=lg]/card:px-surface',
          // A ghost card has no inset to bleed over: the hairline runs the width of the content.
          'group-data-[variant=ghost]/card:mx-0 group-data-[variant=ghost]/card:mb-0 group-data-[variant=ghost]/card:px-0 group-data-[variant=ghost]/card:pb-0',
        ],
        block: '[&>*]:flex-1',
      },
    },
    defaultVariants: { footer: 'start' },
  },
);

export type CardHeaderVariantProps = VariantProps<typeof cardHeaderVariants>;
export type CardFooterVariantProps = VariantProps<typeof cardFooterVariants>;

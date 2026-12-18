import { cva, type VariantProps } from 'class-variance-authority';
import {
  blockRadiusClass,
  shadowFlatClass,
  type Size,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** Card size: the common scale (xs, sm, md, lg). */
export type CardSize = Exclude<Size, 'xl'>;

/** The emphasis of the card root: borderless matte surface (default) or crisp schematic outline. */
export type CardVariant = 'surface' | 'outline';

type CardVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: CardVariant;
  radius?: BlockRadius;
  shadow?: Shadow;
  flush?: boolean;
  divided?: boolean;
};

/**
 * The card root: the one inset and the one gap, stepped by size (xs 12 / 8, sm 16 / 12, md 24 / 16, lg 32 / 24), its
 * radius, its elevation and its emphasis (variant).
 * - surface (default): pure borderless matte surface fill (bg-surface); luminance separates it from the page canvas.
 * - outline: transparent schematic container with a crisp 1px border (inset-ring-border; hover:inset-ring-border-strong).
 */
export const cardVariants: VariantFn<CardVariantAxes> = cva(
  ['group/card relative flex min-w-0 flex-col overflow-x-clip font-ui text-text'],
  {
    variants: {
      size: {
        xs: 'gap-8 p-12',
        sm: 'gap-12 p-card-sm',
        md: 'gap-16 p-card',
        lg: 'gap-24 p-32',
      },
      variant: {
        surface: 'bg-surface',
        outline:
          'bg-transparent transition-[box-shadow] duration-quick ease-out inset-ring inset-ring-border hover:inset-ring-border-strong',
      },
      radius: blockRadiusClass,
      shadow: shadowFlatClass,
      // flush: no gap and only the 1px edge as padding; the rows run to the line and the card clips them (a list card). divided: a hairline between direct children.
      flush: { true: 'gap-0 overflow-hidden p-px', false: '' },
      divided: { true: '[&>*+*]:border-t [&>*+*]:border-border-subtle', false: '' },
    },
    defaultVariants: {
      size: 'md',
      variant: 'surface',
      radius: 'md',
      shadow: 'none',
      flush: false,
      divided: false,
    },
  },
);

type CardHeaderVariantAxes = { headerAlign?: 'start' | 'center' };

export const cardHeaderVariants: VariantFn<CardHeaderVariantAxes> = cva(
  'group/card-header flex gap-16',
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
 * The footer follows the card's own parent gap (no extra sibling margins). A divided footer bleeds to the card edge with
 * a negative margin equal to the inset of the card size less the 1px edge, so its hairline stops at the inside line and
 * never crosses it, with 1:1 vertical symmetry across the hairline (xs 8, sm 12, md 16, lg 24).
 */
export const cardFooterVariants: VariantFn<CardFooterVariantAxes> = cva(
  'flex flex-wrap items-center gap-actions',
  {
    variants: {
      footer: {
        start: '',
        end: 'justify-end',
        divided: [
          '-mx-[calc(var(--spacing-card)-1px)] -mb-[calc(var(--spacing-card)-1px)] border-t border-border-subtle px-card py-16',
          'group-data-[size=xs]/card:-mx-[calc(var(--spacing-gap-md)-1px)] group-data-[size=xs]/card:-mb-[calc(var(--spacing-gap-md)-1px)] group-data-[size=xs]/card:px-12 group-data-[size=xs]/card:py-8',
          'group-data-[size=sm]/card:-mx-[calc(var(--spacing-card-sm)-1px)] group-data-[size=sm]/card:-mb-[calc(var(--spacing-card-sm)-1px)] group-data-[size=sm]/card:px-card-sm group-data-[size=sm]/card:py-12',
          'group-data-[size=lg]/card:-mx-[calc(var(--spacing-gap-2xl)-1px)] group-data-[size=lg]/card:-mb-[calc(var(--spacing-gap-2xl)-1px)] group-data-[size=lg]/card:px-32 group-data-[size=lg]/card:py-24',
        ],
        block: '[&>*]:flex-1',
      },
    },
    defaultVariants: { footer: 'start' },
  },
);

export type CardHeaderVariantProps = VariantProps<typeof cardHeaderVariants>;
export type CardFooterVariantProps = VariantProps<typeof cardFooterVariants>;

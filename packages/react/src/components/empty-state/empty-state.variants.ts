import { cva } from 'class-variance-authority';
import { radiusClass, type Radius, type Tone } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type EmptyStateVariantAxes = {
  variant?: 'plain' | 'dashed';
  radius?: Radius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Empty state. Three groups stacked one gap apart: the mark (icon or media), the text (title and
// description) and the actions. The one variant axis is the region's outline: plain (default: no outline,
// no fill) or dashed. The icon sits in a quiet matte tile; tone colours the glyph. Media is drawn bare.
export const emptyStateVariants: VariantFn<EmptyStateVariantAxes> = cva(
  'animate-enter grid w-full justify-items-center text-center',
  {
    variants: {
      // plain = no outline or fill (default); dashed = 1px dashed border outline inside the edge.
      variant: {
        plain: '',
        dashed: 'outline-1 -outline-offset-1 outline-dashed outline-border',
      },
      radius: radiusClass,
      // Padding and the gap between the groups (mark, text, actions) step with the size; md is the empty page, sm an empty
      // list result, xs an inline empty region, lg a hero.
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      // md is the blocks role (16); the gaps beside it (12, 12, 16, 24) and the paddings are density steps, so the region keeps
      // its proportions in compact density.
      { size: 'xs', className: 'gap-step-12 p-step-16' },
      { size: 'sm', className: 'gap-step-12 p-step-24' },
      { size: 'md', className: 'gap-blocks p-step-32' },
      { size: 'lg', className: 'gap-step-24 px-step-32 py-step-48' },
    ],
    defaultVariants: { variant: 'plain', radius: 'md', size: 'md' },
  },
);

type EmptyStateIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; tone?: Tone };

// The icon sits in a quiet matte frame; tone colours the glyph.
export const emptyStateIcon: VariantFn<EmptyStateIconVariantAxes> = cva(
  'inline-flex flex-none items-center justify-center rounded-lg border border-border-subtle bg-surface-muted',
  {
    variants: {
      size: {
        xs: 'size-32 [&_svg]:size-icon-sm',
        sm: 'size-40 [&_svg]:size-icon-md',
        md: 'size-48 [&_svg]:size-icon-lg',
        lg: 'size-56 [&_svg]:size-icon-xl',
      },
      tone: {
        neutral: 'text-text-secondary',
        success: 'text-success-text',
        warning: 'text-warning-text',
        danger: 'text-danger-text',
        info: 'text-info-text',
      },
    },
    defaultVariants: { size: 'md', tone: 'neutral' },
  },
);

type EmptyStateTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The title: sans in the root ink. Calm medium/normal weights override the bold default of <b>. */
export const emptyStateTitle: VariantFn<EmptyStateTitleVariantAxes> = cva(
  'text-balance text-text',
  {
    variants: {
      size: {
        xs: 'text-body font-medium',
        sm: 'text-title-sm font-medium',
        md: 'text-title-sm font-medium',
        lg: 'text-title-lg font-normal',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** Reason and next step: secondary body text at measure-narrow (45ch). */
export const emptyStateDescription: StaticVariantFn = cva(
  'm-0 max-w-measure-narrow text-body text-pretty text-text-secondary',
);

type EmptyStateTextVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Title and description: one group, tightly locked (Law 4) so tone separates hierarchy before space. */
export const emptyStateText: VariantFn<EmptyStateTextVariantAxes> = cva(
  'grid justify-items-center',
  {
    variants: {
      size: { xs: 'gap-title-desc', sm: 'gap-title-desc', md: 'gap-title-desc', lg: 'gap-8' },
    },
    defaultVariants: { size: 'md' },
  },
);

type EmptyStateMediaVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Media in place of the icon: icons and images in a centred row. A Caustic icon (svg[data-icon]) takes text-secondary at the size's icon step; any other svg is an illustration and keeps its own size. */
export const emptyStateMedia: VariantFn<EmptyStateMediaVariantAxes> = cva(
  'flex items-center justify-center text-text-secondary',
  {
    variants: {
      size: {
        xs: 'gap-4 [&_img]:max-h-control-md [&_svg[data-icon]]:size-icon-md',
        sm: 'gap-8 [&_img]:max-h-control-lg [&_svg[data-icon]]:size-icon-lg',
        md: 'gap-8 [&_img]:max-h-control-2xl [&_svg[data-icon]]:size-icon-xl',
        lg: 'gap-12 [&_img]:max-h-control-2xl [&_svg[data-icon]]:size-icon-xl',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** One to three buttons, centred, wrapping. The gap follows the button size: 4px between xs buttons (xs and sm), 8px otherwise. */
export const emptyStateActions: VariantFn<{ size?: 'xs' | 'sm' | 'md' | 'lg' }> = cva(
  'flex flex-wrap items-center justify-center',
  {
    variants: {
      size: {
        xs: 'gap-buttons-sm',
        sm: 'gap-buttons-sm',
        md: 'gap-buttons',
        lg: 'gap-buttons',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

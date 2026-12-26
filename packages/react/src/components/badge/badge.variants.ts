import { cva } from 'class-variance-authority';
import { radiusClass, type Radius, type Tone } from '../../lib/common-props.ts';
import type { CategoryHue } from '../../lib/category.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Badge emphasis tiers: soft (default tinted fill) or outline (hairline edge). */
export type BadgeVariant = 'soft' | 'outline';

type BadgeVariantAxes = {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'category';
  variant?: BadgeVariant;
  radius?: Radius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  lead?: boolean;
};

// Badge (2.0). tone is the colour family, variant the emphasis. Neutral is ink: its soft is surface-muted with
// text-secondary. A status tone takes its own wash (soft), edge (outline) and text. Colour is set per tone and variant
// in compounds, so no two colour classes meet on one element. A status outline reads --cs-outline-* first: only a selected row
// sets them, and there the badge takes the solid of its tone with the on text, because its own text is lost on the ink.
// A category outline does the same in categoryTagClass.
// tone category has no compounds of its own: Badge adds the category classes (categoryTagClass, or the token slots of
// badgeCategoryTokenClass) after these, so the neutral and status compounds never apply to a category badge.
// radius: full (pill) by default; xs is the square tag. size is the tag scale shared with Chip: height 20 / 24 / 28 / 32,
// text caption / small / body / body, padding 8 / 8 / 12 / 16, icon 14 / 14 / 16 / 16 (the text role's own). Default xs (a badge sits beside text).
// lead adds its padding in compounds, so ps/pe never stack with px.
export const badgeVariants: VariantFn<BadgeVariantAxes> = cva(
  'inline-flex shrink-0 items-center gap-icon-text-sm whitespace-nowrap font-ui font-medium',
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '', category: '' },
      variant: { soft: '', outline: '' },
      radius: radiusClass,
      size: {
        xs: 'h-control-xs text-caption',
        sm: 'h-control-sm text-small',
        md: 'h-control-md text-body',
        lg: 'h-control-lg gap-icon-text text-body',
      },
      lead: { false: '', true: 'gap-icon-text-sm ps-4 pe-8' },
    },
    compoundVariants: [
      { lead: false, size: 'xs', className: 'px-chip' },
      { lead: false, size: 'sm', className: 'px-chip' },
      { lead: false, size: 'md', className: 'px-12' },
      { lead: false, size: 'lg', className: 'px-16' },
      { tone: 'neutral', variant: 'soft', className: 'bg-surface-muted text-text-secondary' },
      { tone: 'success', variant: 'soft', className: 'bg-success-wash text-success-text' },
      { tone: 'warning', variant: 'soft', className: 'bg-warning-wash text-warning-text' },
      { tone: 'danger', variant: 'soft', className: 'bg-danger-wash text-danger-text' },
      { tone: 'info', variant: 'soft', className: 'bg-info-wash text-info-text' },
      {
        tone: 'neutral',
        variant: 'outline',
        className:
          'bg-transparent text-text-secondary shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
      },
      {
        tone: 'success',
        variant: 'outline',
        className:
          'bg-[var(--cs-outline-success-fill,transparent)] text-[color:var(--cs-outline-success-text,var(--color-success-text))] shadow-[inset_0_0_0_1px_var(--cs-outline-edge,var(--cs-color-success-edge))]',
      },
      {
        tone: 'warning',
        variant: 'outline',
        className:
          'bg-[var(--cs-outline-warning-fill,transparent)] text-[color:var(--cs-outline-warning-text,var(--color-warning-text))] shadow-[inset_0_0_0_1px_var(--cs-outline-edge,var(--cs-color-warning-edge))]',
      },
      {
        tone: 'danger',
        variant: 'outline',
        className:
          'bg-[var(--cs-outline-danger-fill,transparent)] text-[color:var(--cs-outline-danger-text,var(--color-danger-text))] shadow-[inset_0_0_0_1px_var(--cs-outline-edge,var(--cs-color-danger-edge))]',
      },
      {
        tone: 'info',
        variant: 'outline',
        className:
          'bg-[var(--cs-outline-info-fill,transparent)] text-[color:var(--cs-outline-info-text,var(--color-info-text))] shadow-[inset_0_0_0_1px_var(--cs-outline-edge,var(--cs-color-info-edge))]',
      },
    ],
    defaultVariants: { tone: 'neutral', variant: 'soft', radius: 'full', size: 'xs', lead: false },
  },
);

type BadgeIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; token?: boolean };

/** Leading icon: 14 / 14 / 16 / 16px across xs / sm / md / lg, by the badge's text role. In the token form it takes text.tertiary. */
export const badgeIconVariants: VariantFn<BadgeIconVariantAxes> = cva(
  'inline-flex shrink-0 items-center justify-center [&_svg]:size-full',
  {
    variants: {
      size: {
        xs: 'size-icon-caption',
        sm: 'size-icon-small',
        md: 'size-icon-body',
        lg: 'size-icon-body',
      },
      token: { false: '', true: 'text-text-tertiary' },
    },
    defaultVariants: { size: 'xs', token: false },
  },
);

const MONO_SOFT = 'bg-(--tone-fill) text-text shadow-[inset_0_0_0_1px_var(--chip-edge)]';

type BadgeTokenVariantAxes = {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'category';
  variant?: BadgeVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
};

/**
 * The token name form (the token prop): names a design token. The root is the token name in the UI font, with the sm corner
 * (Badge passes it unless a radius is given), 4px start / 8px end padding at md. tone sets the --tone-* slots: neutral is
 * the sunken well with the border edge; each status tone takes its wash and its edge.
 * variant: soft = fill + edge (default); outline = edge only.
 */
export const badgeTokenVariants: VariantFn<BadgeTokenVariantAxes> = cva(
  'inline-flex shrink-0 items-center gap-icon-text-sm whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: '[--tone-fill:var(--color-bg-sunken)] [--chip-edge:var(--cs-color-border-subtle)]',
        success:
          '[--tone-fill:var(--cs-color-success-wash)] [--chip-edge:var(--cs-color-success-edge)]',
        warning:
          '[--tone-fill:var(--cs-color-warning-wash)] [--chip-edge:var(--cs-color-warning-edge)]',
        danger:
          '[--tone-fill:var(--cs-color-danger-wash)] [--chip-edge:var(--cs-color-danger-edge)]',
        info: '[--tone-fill:var(--cs-color-info-wash)] [--chip-edge:var(--cs-color-info-edge)]',
        category: '',
      },
      variant: {
        soft: MONO_SOFT,
        outline: 'bg-transparent text-text shadow-[inset_0_0_0_1px_var(--chip-edge)]',
      },
      size: {
        xs: 'h-control-xs pl-4 pr-8 text-code-sm',
        sm: 'h-control-sm pl-4 pr-8 text-code-sm',
        md: 'h-control-md pl-4 pr-12 text-code-sm',
        lg: 'h-control-lg pl-8 pr-12 text-code',
      },
      radius: radiusClass,
    },
    defaultVariants: { tone: 'neutral', variant: 'soft', radius: 'sm', size: 'xs' },
  },
);

/**
 * The --tone-* slots of a category hue for the token form: the hue's face and its mark at 40% as the edge.
 * Badge adds the class beside the token variant, which reads the slots (no colour class of its own).
 */
export const badgeCategoryTokenClass: Record<CategoryHue, string> = {
  green:
    '[--tone-fill:var(--cs-color-category-green-face)] [--chip-edge:var(--cs-color-category-green-edge)]',
  yellow:
    '[--tone-fill:var(--cs-color-category-yellow-face)] [--chip-edge:var(--cs-color-category-yellow-edge)]',
  coral:
    '[--tone-fill:var(--cs-color-category-coral-face)] [--chip-edge:var(--cs-color-category-coral-edge)]',
  blue: '[--tone-fill:var(--cs-color-category-blue-face)] [--chip-edge:var(--cs-color-category-blue-edge)]',
  purple:
    '[--tone-fill:var(--cs-color-category-purple-face)] [--chip-edge:var(--cs-color-category-purple-edge)]',
  cobalt:
    '[--tone-fill:var(--cs-color-category-cobalt-face)] [--chip-edge:var(--cs-color-category-cobalt-edge)]',
  teal: '[--tone-fill:var(--cs-color-category-teal-face)] [--chip-edge:var(--cs-color-category-teal-edge)]',
  orange:
    '[--tone-fill:var(--cs-color-category-orange-face)] [--chip-edge:var(--cs-color-category-orange-edge)]',
  pink: '[--tone-fill:var(--cs-color-category-pink-face)] [--chip-edge:var(--cs-color-category-pink-edge)]',
};

type BadgeSwatchVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The colour swatch: 12 / 14 / 16 / 20px, xs radius. The ring is border (not a swatch edge): white and paper swatches vanished on the sunken well. The fill is --swatch, set by Badge. */
export const badgeSwatchVariants: VariantFn<BadgeSwatchVariantAxes> = cva(
  'inline-flex shrink-0 overflow-hidden rounded-xs bg-(--swatch) shadow-[inset_0_0_0_1px_var(--cs-color-border)]',
  {
    variants: {
      size: { xs: 'size-icon-xs', sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg' },
    },
    defaultVariants: { size: 'xs' },
  },
);

/** The token label truncates from the front (rtl box, ellipsis at the start), capped at size-graph-node-w (150px). */
export const badgeTokenLabelClass =
  'min-w-0 max-w-(--cs-size-graph-node-w) overflow-hidden text-ellipsis whitespace-nowrap [direction:rtl]';

type BadgeLeadVariantAxes = {
  tone?: Tone;
  on?: BadgeVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The lead badge: the tone's solid with its on colour, no edge, so the grade reads as a badge and not
 * as part of the label. Neutral uses ink.
 * 16 / 16 / 20 / 24px tall so 12/16 caption text never overflows at xs.
 */
export const badgeLeadVariants: VariantFn<BadgeLeadVariantAxes> = cva(
  'inline-flex items-center rounded-xs px-4 text-caption font-medium',
  {
    variants: {
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      on: { soft: '', outline: '' },
      size: { xs: 'h-16', sm: 'h-icon-md', md: 'h-icon-lg', lg: 'h-icon-xl' },
    },
    compoundVariants: [
      {
        on: ['soft', 'outline'],
        tone: 'neutral',
        className: 'bg-surface-inverse text-text-inverse',
      },
      {
        on: ['soft', 'outline'],
        tone: 'success',
        className: 'bg-success-solid text-success-on',
      },
      {
        on: ['soft', 'outline'],
        tone: 'warning',
        className: 'bg-warning-solid text-warning-on',
      },
      {
        on: ['soft', 'outline'],
        tone: 'danger',
        className: 'bg-danger-solid text-danger-on',
      },
      {
        on: ['soft', 'outline'],
        tone: 'info',
        className: 'bg-info-solid text-info-on',
      },
    ],
    defaultVariants: { tone: 'neutral', on: 'soft', size: 'xs' },
  },
);

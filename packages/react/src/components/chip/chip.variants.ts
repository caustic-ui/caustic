import { cva } from 'class-variance-authority';
import { categoryTagClass, type CategoryHue } from '../../lib/category.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/** Chip emphasis tiers: soft (default, matte surface-muted fill) or outline (hairline border). */
export type ChipVariant = 'soft' | 'outline';

// Chip (2.0). Emphasis (variant) and status hue (tone) share one matrix; the state layers come last.
// Rest: soft = surface-muted; outline = inner 1px edge (border-subtle, or the tone's -edge).
// On (aria-pressed): a neutral chip inverts to ink and drops its edge, like a selected item.
// A hued chip keeps its hue: soft takes the wash and tone edge, outline takes the wash and a 1.5px mark edge.
// Every on chip also draws a leading check (chip.tsx).
// Focus is the band alone: it covers a 1px edge, and the 1.5px on edge steps back while focused, so one line shows.
// Category (tone category, a plugin kind or group, never a status): takes categoryTagClass plus chipCategoryClass.
// A category chip never inverts to ink, on or off. block is neutral: chip.tsx gives it the neutral tone.
// Hover and press on a neutral chip that is off use fill-hover and fill-pressed, drawn as a background image over the face.
// These are opaque colours mixed over the neutral surface below, not see-through layers, so an on chip never takes them: they
// would cover the ink under its paper text. It keeps its ink, like every selected item. A status or category chip never
// takes them (they would hide the hue): a status chip shows the tone's wash-hover and wash-pressed faces, a soft category
// chip its face-hover and face-pressed (toneStates in the token source: the face mixed toward its ink, so the hue stays),
// an outline category chip the tint of its own text. Only interactive chips (buttons) react to the pointer.
// Disabled is a colour, not opacity: the tone drops out. Disabled rules come after the rest of each variant.

// Neutral on: the ink inversion. The count inherits the on text colour.
const inverted =
  'aria-pressed:not-disabled:bg-surface-inverse aria-pressed:not-disabled:text-text-inverse aria-pressed:not-disabled:shadow-none aria-pressed:not-disabled:[&_[data-slot=chip-count]]:text-inherit';

type ChipVariantAxes = {
  variant?: ChipVariant;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'category';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  removable?: boolean;
  token?: boolean;
  interactive?: boolean;
};

export const chipVariants: VariantFn<ChipVariantAxes> = cva(
  [
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap align-middle select-none font-ui transition-control',
    'outline-none focus-visible:focus-ring disabled:pointer-events-none disabled:text-text-disabled',
  ],
  {
    variants: {
      variant: {
        soft: 'bg-surface-muted text-text-secondary disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-none disabled:inset-ring-transparent',
        outline:
          'bg-transparent text-text-secondary shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] disabled:bg-transparent disabled:shadow-[inset_0_0_0_1px_var(--color-border-subtle)]',
      },
      // category: its classes come from chipCategoryClass (chip.tsx adds them after this), so the variant itself has none.
      tone: { neutral: '', success: '', warning: '', danger: '', info: '', category: '' },
      // Interactive chip height ladder: control-sm / control-md / control-lg / field-md (24 / 28 / 32 / 36),
      // text caption / small / body / body, inline padding 8 / 12 / 12 / 16, gap 4 / 4 / 8 / 8. Icon boxes: chipIconVariants.
      size: {
        xs: 'h-control-sm gap-icon-text-sm px-8 text-caption font-medium',
        sm: 'h-control-md gap-icon-text-sm px-12 text-small font-medium',
        md: 'h-control-lg gap-icon-text px-12 text-body font-medium',
        lg: 'h-field-md gap-icon-text px-16 text-body font-medium',
      },
      // A removable chip ends on the × target: the end padding is the space that keeps the target concentric (removable
      // compounds below).
      removable: { true: '', false: '' },
      token: { true: '', false: '' },
      // Set by Chip: a chip is a button (onClick, pressed or defaultPressed) or a static span.
      // The height follows density, but a button never goes under the 24px target (xs is 22 in compact density).
      interactive: { true: 'min-h-hit cursor-pointer press', false: '' },
    },
    compoundVariants: [
      // Neutral: soft and outline invert on.
      {
        variant: ['soft', 'outline'],
        tone: 'neutral',
        className: inverted,
      },

      // soft × tone: the wash; on adds the tone's 1px edge.
      {
        variant: 'soft',
        tone: 'success',
        className:
          'bg-success-wash text-success-text aria-pressed:not-disabled:shadow-[inset_0_0_0_1px_var(--color-success-edge)]',
      },
      {
        variant: 'soft',
        tone: 'warning',
        className:
          'bg-warning-wash text-warning-text aria-pressed:not-disabled:shadow-[inset_0_0_0_1px_var(--color-warning-edge)]',
      },
      {
        variant: 'soft',
        tone: 'danger',
        className:
          'bg-danger-wash text-danger-text aria-pressed:not-disabled:shadow-[inset_0_0_0_1px_var(--color-danger-edge)]',
      },
      {
        variant: 'soft',
        tone: 'info',
        className:
          'bg-info-wash text-info-text aria-pressed:not-disabled:shadow-[inset_0_0_0_1px_var(--color-info-edge)]',
      },

      // outline × tone: the tone's edge at rest; on takes the wash and a 1.5px mark edge.
      {
        variant: 'outline',
        tone: 'success',
        className:
          'text-success-text shadow-[inset_0_0_0_1px_var(--color-success-edge)] aria-pressed:not-disabled:bg-success-wash aria-pressed:not-disabled:shadow-[inset_0_0_0_1.5px_var(--color-success)] aria-pressed:not-disabled:focus-visible:shadow-none',
      },
      {
        variant: 'outline',
        tone: 'warning',
        className:
          'text-warning-text shadow-[inset_0_0_0_1px_var(--color-warning-edge)] aria-pressed:not-disabled:bg-warning-wash aria-pressed:not-disabled:shadow-[inset_0_0_0_1.5px_var(--color-warning)] aria-pressed:not-disabled:focus-visible:shadow-none',
      },
      {
        variant: 'outline',
        tone: 'danger',
        className:
          'text-danger-text shadow-[inset_0_0_0_1px_var(--color-danger-edge)] aria-pressed:not-disabled:bg-danger-wash aria-pressed:not-disabled:shadow-[inset_0_0_0_1.5px_var(--color-danger)] aria-pressed:not-disabled:focus-visible:shadow-none',
      },
      {
        variant: 'outline',
        tone: 'info',
        className:
          'text-info-text shadow-[inset_0_0_0_1px_var(--color-info-edge)] aria-pressed:not-disabled:bg-info-wash aria-pressed:not-disabled:shadow-[inset_0_0_0_1.5px_var(--color-info)] aria-pressed:not-disabled:focus-visible:shadow-none',
      },

      // Hover and press exist only on interactive chips (buttons). A neutral chip that is off takes the neutral fills
      // as background images; on, it keeps its ink (the fills are opaque and would cover it); a status chip takes its tone's wash states; a category chip takes
      // its face states from chipCategoryClass.
      {
        interactive: true,
        tone: 'neutral',
        className:
          'not-aria-pressed:hover:bg-[linear-gradient(var(--color-fill-hover),var(--color-fill-hover))] not-aria-pressed:active:bg-[linear-gradient(var(--color-fill-pressed),var(--color-fill-pressed))]',
      },
      {
        interactive: true,
        variant: ['soft', 'outline'],
        tone: 'neutral',
        className: 'not-aria-pressed:hover:text-text',
      },
      {
        interactive: true,
        tone: 'success',
        className: 'hover:bg-success-wash-hover active:bg-success-wash-pressed',
      },
      {
        interactive: true,
        tone: 'warning',
        className: 'hover:bg-warning-wash-hover active:bg-warning-wash-pressed',
      },
      {
        interactive: true,
        tone: 'danger',
        className: 'hover:bg-danger-wash-hover active:bg-danger-wash-pressed',
      },
      {
        interactive: true,
        tone: 'info',
        className: 'hover:bg-info-wash-hover active:bg-info-wash-pressed',
      },

      // Removable: the × target (chipRemoveVariants) sits 4px from the end, concentric with the height.
      { removable: true, size: 'xs', className: 'pe-4' },
      { removable: true, size: 'sm', className: 'pe-4' },
      { removable: true, size: 'md', className: 'pe-4' },
      { removable: true, size: 'lg', className: 'pe-4' },
    ],
    defaultVariants: {
      variant: 'soft',
      tone: 'neutral',
      size: 'sm',
      removable: false,
      token: false,
      interactive: false,
    },
  },
);

// Icon boxes per size: 14 / 14 / 16 / 16, centred in the control height (the chip is items-center with a fixed height,
// so the icon centre and the text centre meet). The token icon dims with the label.
const iconSize = {
  xs: 'size-icon-caption',
  sm: 'size-icon-small',
  md: 'size-icon-body',
  lg: 'size-icon-body',
} as const;
// The quiet parts of a chip (the token icon, the count): tertiary, unless the chip sets --chip-quiet (OUTLINE_QUIET).
const quiet =
  'text-[color:var(--chip-quiet,var(--color-text-tertiary))] in-disabled:text-text-disabled';

type ChipIconVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; token?: boolean };

export const chipIconVariants: VariantFn<ChipIconVariantAxes> = cva(
  'inline-flex shrink-0 items-center justify-center [&_svg]:size-full',
  {
    variants: { size: iconSize, token: { true: quiet, false: '' } },
    defaultVariants: { size: 'sm', token: false },
  },
);

type ChipLabelVariantAxes = { live?: boolean };

/**
 * The label span. live shimmers the label while the item runs: the shimmer utility sweeps a gradient through the text, and
 * the global reduced-motion rule keeps it still.
 */
export const chipLabelVariants: VariantFn<ChipLabelVariantAxes> = cva('min-w-0 truncate', {
  variants: { live: { true: 'shimmer', false: '' } },
  defaultVariants: { live: false },
});

type ChipCheckVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Leading check of an on toggle chip: sized like the icon, in the chip's own text colour (currentColor). */
export const chipCheckVariants: VariantFn<ChipCheckVariantAxes> = cva(
  'inline-flex shrink-0 items-center justify-center animate-pop [&_svg]:size-full',
  {
    variants: { size: iconSize },
    defaultVariants: { size: 'sm' },
  },
);

/** The focus band of a part inside the chip. Where a selected row fills the chip, the band is the text of the chip. */
export const chipPartFocus =
  'focus-visible:focus-ring focus-visible:outline-[color:var(--chip-quiet,var(--cs-color-focus-ring))]';

type ChipRemoveVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg'; token?: boolean };

/**
 * The × target. It takes the chip's own text colour (currentColor), so it follows variant and tone: the tone's -text on
 * soft, outline, ghost, dashed and surface, the on colour on solid and on an inverted (pressed) chip. At rest it is dimmed
 * to 64%; hover and press show it at full strength over a tint of the same colour (12% / 20%), which reads on light,
 * dark, wash and solid faces alike. Fully round on the pill, xs radius on the token form; the box is 16 / 20 / 24 / 24
 * (concentric with the 24 / 28 / 32 / 36 chip heights), the glyph 14 / 14 / 16 / 16, as the chip's icon.
 */
export const chipRemoveVariants: VariantFn<ChipRemoveVariantAxes> = cva(
  [
    'inline-grid shrink-0 place-items-center text-current opacity-64 outline-none transition-control press-sm',
    'hover:opacity-100 hover:bg-tint-hover active:bg-tint-pressed',
    chipPartFocus,
    'focus-visible:opacity-100 in-disabled:opacity-100',
  ],
  {
    variants: {
      size: {
        xs: 'size-16 [&_svg]:size-icon-caption',
        sm: 'size-20 [&_svg]:size-icon-small',
        md: 'size-24 [&_svg]:size-icon-body',
        lg: 'size-24 [&_svg]:size-icon-body',
      },
      token: { true: 'rounded-xs', false: 'rounded-full' },
    },
    defaultVariants: { size: 'sm', token: false },
  },
);

/** Trailing count: tertiary text colour spaced by the parent flex gap. On an ink chip it inherits the on colour. */
export const chipCountVariants: StaticVariantFn = cva(`tabular-nums ${quiet}`);

/** The emphasis values of a chip (the same set as the variant axis). */
export type ChipCategoryVariant = ChipVariant;

/**
 * Per hue, the classes a category chip adds beyond categoryTagClass. Each on class carries the aria-pressed prefix written
 * out, so Tailwind generates it. onFace = the wash when on with the ink made for it (the outline text of the dark theme is lost on the wash), onRing = the mark ring when on (outline), onEdge = the 40% edge when on (soft),
 * faceStates = hover and press of the soft face (the face moved toward its ink: category-<hue>-face-hover and -pressed).
 */
const HUE_CLASSES: Record<
  CategoryHue,
  {
    onFace: string;
    onRing: string;
    onEdge: string;
    faceStates: string;
  }
> = {
  green: {
    onFace:
      'aria-pressed:not-disabled:bg-category-green-face aria-pressed:not-disabled:text-category-green-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-green',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-green/40',
    faceStates: 'hover:bg-category-green-face-hover active:bg-category-green-face-pressed',
  },
  yellow: {
    onFace:
      'aria-pressed:not-disabled:bg-category-yellow-face aria-pressed:not-disabled:text-category-yellow-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-yellow',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-yellow/40',
    faceStates: 'hover:bg-category-yellow-face-hover active:bg-category-yellow-face-pressed',
  },
  coral: {
    onFace:
      'aria-pressed:not-disabled:bg-category-coral-face aria-pressed:not-disabled:text-category-coral-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-coral',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-coral/40',
    faceStates: 'hover:bg-category-coral-face-hover active:bg-category-coral-face-pressed',
  },
  blue: {
    onFace:
      'aria-pressed:not-disabled:bg-category-blue-face aria-pressed:not-disabled:text-category-blue-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-blue',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-blue/40',
    faceStates: 'hover:bg-category-blue-face-hover active:bg-category-blue-face-pressed',
  },
  purple: {
    onFace:
      'aria-pressed:not-disabled:bg-category-purple-face aria-pressed:not-disabled:text-category-purple-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-purple',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-purple/40',
    faceStates: 'hover:bg-category-purple-face-hover active:bg-category-purple-face-pressed',
  },
  cobalt: {
    onFace:
      'aria-pressed:not-disabled:bg-category-cobalt-face aria-pressed:not-disabled:text-category-cobalt-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-cobalt',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-cobalt/40',
    faceStates: 'hover:bg-category-cobalt-face-hover active:bg-category-cobalt-face-pressed',
  },
  teal: {
    onFace:
      'aria-pressed:not-disabled:bg-category-teal-face aria-pressed:not-disabled:text-category-teal-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-teal',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-teal/40',
    faceStates: 'hover:bg-category-teal-face-hover active:bg-category-teal-face-pressed',
  },
  orange: {
    onFace:
      'aria-pressed:not-disabled:bg-category-orange-face aria-pressed:not-disabled:text-category-orange-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-orange',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-orange/40',
    faceStates: 'hover:bg-category-orange-face-hover active:bg-category-orange-face-pressed',
  },
  pink: {
    onFace:
      'aria-pressed:not-disabled:bg-category-pink-face aria-pressed:not-disabled:text-category-pink-ink',
    onRing: 'aria-pressed:not-disabled:inset-ring-category-pink',
    onEdge:
      'aria-pressed:not-disabled:inset-ring aria-pressed:not-disabled:inset-ring-category-pink/40',
    faceStates: 'hover:bg-category-pink-face-hover active:bg-category-pink-face-pressed',
  },
};

/** The on ring of an outline category chip is 1.5px, like the hued outline on (the same width, in the mark). */
const OUTLINE_ON_WIDTH =
  'aria-pressed:not-disabled:inset-ring-[1.5px] aria-pressed:not-disabled:focus-visible:inset-ring-0';

/**
 * The count, the token icon and the running label of an outline category chip take the text of the chip where a selected row
 * fills it, and on the pale face of a chip that is on. Elsewhere the names of the row are not set, and each part keeps its own
 * colour.
 */
const OUTLINE_QUIET =
  '[--chip-quiet:var(--cs-outline-quiet)] aria-pressed:not-disabled:[--chip-quiet:currentColor] [--cs-shimmer-rest:var(--cs-outline-quiet)] [--cs-shimmer-peak:var(--cs-outline-shimmer)]';

/**
 * Hover and press of an outline category chip: the tint of its own text colour (currentColor) drawn as a background image,
 * so it keeps the hue over the clear rest and over the face when on, and the category text stays readable in dark.
 * A selected row fills the chip and sets a light tint in its place, which keeps the dark text on the fill readable.
 */
const OUTLINE_STATES =
  'hover:bg-[linear-gradient(var(--cs-outline-hover,var(--color-tint-hover)),var(--cs-outline-hover,var(--color-tint-hover)))] active:bg-[linear-gradient(var(--cs-outline-pressed,var(--color-tint-pressed)),var(--cs-outline-pressed,var(--color-tint-pressed)))]';

/**
 * The classes of a category chip (tone category, a hued kind or group; block is neutral and takes the neutral classes).
 * Disabled drops the hue to the chip's own disabled colours (the base variant rules and the rules below). An interactive
 * chip (a button) also takes its hover and press, which keep the hue (never the neutral fill-hover and fill-pressed).
 */
export function chipCategoryClass(
  variant: ChipCategoryVariant,
  key: CategoryHue,
  interactive = false,
): string {
  const h = HUE_CLASSES[key];
  switch (variant) {
    case 'soft':
      return `${categoryTagClass('soft', key)} ${h.onEdge}${interactive ? ` ${h.faceStates}` : ''}`;
    case 'outline':
      // The category edge is an inset ring, so the neutral shadow-edge is cleared, and the disabled edge is
      // restated as the neutral border-subtle.
      return `${categoryTagClass('outline', key)} shadow-none disabled:shadow-none disabled:inset-ring-border-subtle ${h.onFace} ${OUTLINE_ON_WIDTH} ${h.onRing} ${OUTLINE_QUIET}${interactive ? ` ${OUTLINE_STATES}` : ''}`;
    default:
      // A value outside the variant type draws no hue class.
      return '';
  }
}

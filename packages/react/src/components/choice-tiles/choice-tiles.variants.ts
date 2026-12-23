import { cva } from 'class-variance-authority';
import {
  gapClass,
  radiusClass,
  shadowFlatClass,
  sizeNoneClass,
  type Gap,
  type Radius,
  type Size,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Choice tiles. A bare grid of equal tiles that invert when chosen.
//   surface  borderless matte bg-surface tile (default)
//   outline  transparent with a 1px schematic hairline
// selection says how a chosen tile is marked: invert (default, ink face with paper text) or tint (a fill-selected wash with a stronger
// edge, text unchanged). Hover is the fill-hover overlay. Disabled is a colour, not opacity, and drops the chosen marking.

export type ChoiceTilesVariant = 'surface' | 'outline';

/** How a chosen tile is marked: ink (invert, the default) or a wash with a stronger edge (tint). */
export type ChoiceTilesSelection = 'invert' | 'tint';

type ChoiceTilesVariantAxes = { columns?: '1' | '2' | '3' | '4' | '5'; gap?: Gap };

/** Root: the grid and its gap. auto keeps the tile gap of 12. */
export const choiceTilesVariants: VariantFn<ChoiceTilesVariantAxes> = cva('grid w-full', {
  variants: {
    columns: {
      '1': 'grid-cols-1',
      '2': 'grid-cols-2',
      '3': 'grid-cols-3',
      '4': 'grid-cols-4',
      '5': 'grid-cols-5',
    },
    gap: gapClass,
  },
  compoundVariants: [{ gap: 'auto', className: 'gap-tiles' }],
  defaultVariants: { columns: '4', gap: 'auto' },
});

type ChoiceTilesItemVariantAxes = {
  glyph?: boolean;
  variant?: ChoiceTilesVariant;
  radius?: Radius;
  size?: Size;
  shadow?: Shadow;
  selection?: 'invert' | 'tint';
};

/**
 * One tile: flat, a face or an inside edge by variant. A tile with an icon (glyph) is laid out glyph over title, a tile
 * without one title over description; the title is the strong line and the description the quiet one.
 * The chosen tile inverts (ink face, paper text, no edge) and the inversion alone marks it. Under tint it takes the
 * wash and a stronger edge and keeps its text. A chosen disabled tile drops the marking and keeps the check as its mark.
 * Disabled is a colour. Focus draws the ring only.
 */
export const choiceTilesItemVariants: VariantFn<ChoiceTilesItemVariantAxes> = cva(
  [
    'group relative grid content-center place-items-center bg-transparent font-ui text-text outline-none transition-control press',
    'focus-visible:shadow-focus',
    // Chosen: no elevation or edge of the tile's own; the selection sets the edge it wants. The focus ring stays.
    'aria-checked:not-disabled:shadow-none aria-checked:not-disabled:focus-visible:shadow-focus',
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'disabled:[&_[data-slot^=choice-tiles-]]:text-text-disabled',
  ],
  {
    variants: {
      glyph: {
        // Title over description: calm medium title, regular secondary description (T0 4px lockup).
        false: 'gap-title-desc [&_[data-slot=choice-tiles-title]]:font-medium',
        // A glyph above the title, 8px apart; the title is medium, in text.
        true: 'gap-icon-text [&_[data-slot=choice-tiles-title]]:font-medium',
      },
      variant: { surface: '', outline: '' },
      radius: radiusClass,
      size: sizeNoneClass,
      shadow: shadowFlatClass,
      selection: {
        invert:
          'aria-checked:not-disabled:bg-surface-inverse aria-checked:not-disabled:text-text-inverse aria-checked:not-disabled:[&_[data-slot^=choice-tiles-]]:text-text-inverse aria-[checked=false]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
        // The chosen tile takes a 1px inside edge; the tint rule below sets its wash and edge.
        tint: 'aria-checked:not-disabled:inset-ring',
      },
    },
    compoundVariants: [
      // Typography steps (title / description): xs 12 / 11, sm 13 / 11, md 15 / 12, lg 17 / 13. Comfortable Polar tile padding & heights.
      {
        glyph: false,
        size: 'xs',
        className:
          'min-h-48 gap-title-desc px-step-12 py-step-8 [&_[data-slot=choice-tiles-title]]:text-small [&_[data-slot=choice-tiles-description]]:text-caption',
      },
      {
        glyph: false,
        size: 'sm',
        className:
          'min-h-option-tile-h gap-title-desc px-step-12 py-step-12 [&_[data-slot=choice-tiles-title]]:text-body [&_[data-slot=choice-tiles-description]]:text-caption',
      },
      {
        glyph: false,
        size: 'md',
        className:
          'min-h-64 gap-title-desc px-step-16 py-step-12 [&_[data-slot=choice-tiles-title]]:text-title-sm [&_[data-slot=choice-tiles-description]]:text-small',
      },
      {
        glyph: false,
        size: 'lg',
        className:
          'min-h-tile-h-lg gap-title-desc px-step-24 py-step-16 [&_[data-slot=choice-tiles-title]]:text-title [&_[data-slot=choice-tiles-description]]:text-body',
      },
      // Glyph tiles take the same title steps: xs 12, sm 13, md 15, lg 17.
      {
        glyph: true,
        size: 'xs',
        className:
          'min-h-56 gap-icon-text-sm px-step-12 py-step-8 [&_[data-slot=choice-tiles-title]]:text-small',
      },
      {
        glyph: true,
        size: 'sm',
        className:
          'min-h-tile-glyph-sm gap-icon-text px-step-12 py-step-12 [&_[data-slot=choice-tiles-title]]:text-body',
      },
      {
        glyph: true,
        size: 'md',
        className:
          'min-h-tile-glyph-md gap-icon-text px-step-16 py-step-16 [&_[data-slot=choice-tiles-title]]:text-title-sm',
      },
      {
        glyph: true,
        size: 'lg',
        className:
          'min-h-80 gap-icon-text px-step-24 py-step-16 [&_[data-slot=choice-tiles-title]]:text-title',
      },
      { variant: 'surface', className: 'bg-surface' },
      { variant: 'outline', className: 'inset-ring inset-ring-border-subtle' },
      // Tint, chosen: the fill-selected wash and a 1px edge one step stronger (border-strong).
      {
        selection: 'tint',
        className:
          'aria-checked:not-disabled:bg-fill-selected aria-checked:not-disabled:inset-ring-border-strong',
      },
      // Tint, unchosen hover: the overlay on surface; an outline tile steps its edge to border-strong instead.
      {
        selection: 'tint',
        variant: 'surface',
        className:
          'aria-[checked=false]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
      },
      {
        selection: 'tint',
        variant: 'outline',
        className: 'aria-[checked=false]:not-disabled:hover:inset-ring-border-strong',
      },
    ],
    defaultVariants: {
      glyph: false,
      variant: emphasisDefault.ChoiceTiles,
      radius: 'md',
      shadow: 'none',
      size: 'md',
      selection: 'invert',
    },
  },
);

export const choiceTilesIconVariants: StaticVariantFn = cva(
  'inline-grid size-check place-items-center text-text [&_svg]:size-full',
);
type ChoiceTilesDescriptionVariantAxes = { selection?: 'invert' | 'tint' };

export const choiceTilesDescriptionVariants: VariantFn<ChoiceTilesDescriptionVariantAxes> = cva(
  'font-normal text-pretty text-text-secondary',
  {
    variants: {
      selection: { invert: 'group-aria-checked:text-text-inverse-secondary', tint: '' },
    },
    defaultVariants: { selection: 'invert' },
  },
);
/** The check of a chosen tile, top-right, 14px. Drawn only when check is on, or for a chosen disabled tile. */
export const choiceTilesCheckVariants: StaticVariantFn = cva(
  'pointer-events-none absolute top-8 right-8 inline-grid size-icon-sm place-items-center text-text animate-pop [&_svg]:size-full',
);

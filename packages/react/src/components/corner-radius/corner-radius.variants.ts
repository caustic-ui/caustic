import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type CornerRadiusVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// Disabled is a colour, not opacity: the fields draw their own disabled colours; the corner glyphs take disabled text.
// size steps the stack gap (8, 12, 14 and 16 px); the fields keep their own control size. The part has one design: no tone,
// variant, radius or shadow (the preview shape is the one ink outline).
export const cornerRadiusVariants: VariantFn<CornerRadiusVariantAxes> = cva(
  'group/corner-radius grid gap-14 font-ui',
  {
    variants: { size: { xs: 'gap-8', sm: 'gap-12', md: '', lg: 'gap-16' } },
    defaultVariants: { size: 'md' },
  },
);

export const cornerRadiusStage: StaticVariantFn = cva(
  'flex items-center justify-center gap-14 rounded-md bg-bg-sunken contrast-edge px-14 py-20',
);

// The radius is data: --r holds the border-radius shorthand derived from the value, --shape the corner-shape derived from
// the smoothing (round at 0 %, a superellipse above; owner 2026-10-27, proposal C). It overrides the system squircle.
// The shape is surface.base with a 1.5px text.primary ring. While a corner field has focus (data-editing = tl / tr / bl / br)
// a second ring is drawn over that corner's quarter of the shape, so the stage answers which corner is being edited.
export const cornerRadiusShape: StaticVariantFn = cva([
  'relative h-radius-preview-h w-radius-preview-w shrink-0 rounded-(--r) [corner-shape:var(--shape)] bg-surface shadow-[inset_0_0_0_1.5px_var(--cs-color-text)]',
  'transition-[border-radius] duration-quick ease-standard motion-reduce:transition-none',
  'after:pointer-events-none after:absolute after:inset-0 after:hidden after:rounded-[inherit] after:shadow-[inset_0_0_0_calc(var(--spacing)*3)_var(--cs-color-text)] after:content-[""] data-editing:after:block data-editing:after:animate-enter',
  'data-[editing=tl]:after:[clip-path:inset(0_50%_50%_0)] data-[editing=tr]:after:[clip-path:inset(0_0_50%_50%)]',
  'data-[editing=bl]:after:[clip-path:inset(50%_50%_0_0)] data-[editing=br]:after:[clip-path:inset(50%_0_0_50%)]',
]);

type CornerRadiusFieldsVariantAxes = { smoothing?: boolean };

/** Radius, smoothing and the link toggle on one row; without smoothing the radius takes the row. */
export const cornerRadiusFields: VariantFn<CornerRadiusFieldsVariantAxes> = cva(
  'grid items-center gap-8',
  {
    variants: { smoothing: { true: 'grid-cols-[1fr_1fr_auto]', false: 'grid-cols-[1fr_auto]' } },
    defaultVariants: { smoothing: true },
  },
);

export const cornerRadiusCorners: StaticVariantFn = cva('grid grid-cols-2 gap-8 animate-enter');

type CornerRadiusGlyphVariantAxes = { corner?: 'tl' | 'tr' | 'bl' | 'br' };

// Top and left edges only, with a 6px top-left radius. The other corners mirror it.
export const cornerRadiusGlyph: VariantFn<CornerRadiusGlyphVariantAxes> = cva(
  'block size-icon-xs rounded-tl-xs border-t-[1.5px] border-l-[1.5px] border-current text-text-tertiary group-data-disabled/corner-radius:text-text-disabled',
  {
    variants: { corner: { tl: '', tr: '-scale-x-100', bl: '-scale-y-100', br: '-scale-100' } },
    defaultVariants: { corner: 'tl' },
  },
);

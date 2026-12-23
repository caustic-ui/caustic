import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// App tile: the plugin tile of a launcher grid. One tile is one target; the trailing slot (a Menu, a badge) sits beside it, not inside it.
// The face is the card surface with the 1px inside line (shadow-edge); hover and press lay the fill overlays over it.
const OVERLAY_HOVER =
  'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';
const OVERLAY_PRESSED =
  'active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]';

/** The wrapper: positions the trailing slot over the tile. */
export const appTileRoot = 'relative min-w-0 font-ui';

/** The tile target: glyph row, name, two-line description. */
export const appTileFace: StaticVariantFn = cva([
  'grid h-full min-h-app-tile-min w-full min-w-0 content-start gap-12 rounded-lg bg-surface p-16 text-left no-underline shadow-edge outline-none',
  'cursor-pointer transition-[box-shadow,background-color] duration-quick ease-out focus-visible:shadow-focus',
  OVERLAY_HOVER,
  OVERLAY_PRESSED,
]);

/** The glyph row: the glyph at the start. */
export const appTileHead = 'flex min-w-0 items-center gap-media-text';

type AppTileGlyphVariantAxes = { muted?: boolean };

/** The glyph box: a 36px rounded square, the glyph 18px centred in it. A muted tile dims the ink. */
export const appTileGlyph: VariantFn<AppTileGlyphVariantAxes> = cva(
  'inline-flex size-card-tile flex-none items-center justify-center rounded-md bg-surface-muted [&_svg]:size-card-glyph',
  {
    variants: { muted: { true: 'text-text-tertiary', false: 'text-text' } },
    defaultVariants: { muted: false },
  },
);

/** The trailing slot: free content at the top right, as high as the glyph box (36) so an xs control sits on the glyph row's centre. Outside the tile target; the box passes clicks through, its children take them. */
export const appTileTrailing =
  'pointer-events-none absolute right-16 top-16 flex h-card-tile items-center gap-8 [&>*]:pointer-events-auto';

/** Title and description: a calm 4px stack, well apart from the glyph row above. */
export const appTileText = 'grid min-w-0 gap-title-desc';

type AppTileTitleVariantAxes = { muted?: boolean };

export const appTileTitle: VariantFn<AppTileTitleVariantAxes> = cva(
  'block truncate font-ui text-title-sm font-medium text-balance',
  {
    variants: { muted: { true: 'text-text-secondary', false: 'text-text' } },
    defaultVariants: { muted: false },
  },
);

export const appTileDescription = 'line-clamp-2 font-ui text-body text-pretty text-text-secondary';

/** The meta slot: a free line under the description, tertiary small text. */
export const appTileMeta =
  'flex min-w-0 items-center gap-icon-text-sm font-ui text-small text-text-tertiary';

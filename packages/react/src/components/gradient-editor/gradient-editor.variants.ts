import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type GradientEditorVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

// size steps the gap between the canvas and the stop list. variant is the face of every field inside the editor (passed to
// NumberField and Input, the shared field faces); the controls keep their own xs size. The preview frame is always the 1px
// swatch.edge hairline: the gradient itself is data.
export const gradientEditorVariants: VariantFn<GradientEditorVariantAxes> = cva(
  'grid grid-cols-[repeat(auto-fit,minmax(min(100%,calc(var(--spacing)*300)),1fr))] gap-16 text-body text-text',
  {
    variants: {
      size: { xs: 'gap-8', sm: 'gap-12', md: '', lg: 'gap-24' },
    },
    defaultVariants: { size: 'md' },
  },
);

// The canvas column: 16px between the preview, the strip, and the controls (owner 2026-10-27: clearer sections).
export const gradientCanvasVariants: StaticVariantFn = cva('flex min-w-0 flex-col gap-16');

/** The strip slot inside the editor canvas column. */
export const gradientStripSlotVariants: StaticVariantFn = cva('');

export const gradientPreviewVariants: StaticVariantFn = cva([
  'relative h-gradient-preview-h touch-none rounded-md select-none',
  'shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]',
  'bg-[image:var(--gradient),conic-gradient(var(--cs-color-surface-muted)_25%,var(--cs-color-surface)_0_50%,var(--cs-color-surface-muted)_0_75%,var(--cs-color-surface)_0)]',
  'bg-size-[100%_100%,calc(var(--spacing)*10)_calc(var(--spacing)*10)]',
]);

export const gradientGuideVariants: StaticVariantFn = cva([
  'pointer-events-none absolute inset-0 size-full overflow-visible',
  '[&_line]:stroke-canvas-handle [&_line]:stroke-[1.5px] [&_line]:[filter:drop-shadow(0_0_1px_var(--cs-color-media-scrim))]',
  '[&_circle]:fill-none [&_circle]:stroke-canvas-handle [&_circle]:stroke-1 [&_circle]:[stroke-dasharray:4_4] [&_circle]:[filter:drop-shadow(0_0_1px_var(--cs-color-media-scrim))]',
]);

type GradientHandleVariantAxes = { end?: boolean; mixed?: boolean };

export const gradientHandleVariants: VariantFn<GradientHandleVariantAxes> = cva(
  [
    'absolute top-(--hy) left-(--hx) z-10 size-icon-md -translate-1/2 cursor-grab touch-none rounded-full outline-none active:cursor-grabbing',
    'data-[disabled]:pointer-events-none',
    // On a stop (data-on-stop, a stop at 0 % or 100 %): a 4px transparent border shrinks the drawn mark to 8px inside the
    // stop diamond; the box and the hit area stay 16px.
    'data-[on-stop]:border-4 data-[on-stop]:border-solid data-[on-stop]:border-transparent data-[on-stop]:bg-clip-padding',
    // Focus grows the mark: over the gradient no single gray is sure to show, so its own white line gets bigger instead of
    // taking the band beside it. Forced colours flatten the paint, so the outline comes back there.
    'transition-[scale] duration-quick ease-out motion-reduce:transition-none focus-visible:scale-150 forced-colors:focus-visible:focus-ring',
  ],
  {
    variants: {
      end: {
        false:
          'bg-canvas-handle shadow-thumb-sm data-[on-stop]:shadow-none data-[disabled]:bg-surface-muted data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
        // The ring is --ring wide: 3px, 2px inside a stop diamond.
        true: '[--ring:calc(var(--spacing)*3)] data-[on-stop]:[--ring:calc(var(--spacing)*2)] bg-transparent shadow-[inset_0_0_0_var(--ring)_var(--cs-color-canvas-handle),var(--cs-elevation-thumb-sm)] data-[on-stop]:shadow-[inset_0_0_0_var(--ring)_var(--cs-color-canvas-handle)] data-[disabled]:shadow-[inset_0_0_0_calc(var(--spacing)*3)_var(--cs-color-surface-muted),inset_0_0_0_calc(var(--spacing)*4)_var(--cs-color-border-subtle)]',
      },
      // A mixed handle has no position to show; it stays reachable and appears while focused.
      mixed: { true: 'opacity-0 focus-visible:opacity-100', false: '' },
    },
    defaultVariants: { end: false, mixed: false },
  },
);

// The stop diamond, the batch thumb on paint (owner 2026-10-27): a 1.5px canvas.handle ring (thinner than 2px) and the
// stronger thumb shadow (thumb + thumb-sm). Selected: the ink ring outside it, no check.
export const gradientDotVariants: StaticVariantFn = cva([
  'absolute top-(--dy) left-(--dx) size-14 -translate-1/2 rotate-45 cursor-grab touch-none rounded-xs bg-(--stop-color) transition-control active:cursor-grabbing',
  'shadow-[0_0_0_1.5px_var(--cs-color-canvas-handle),var(--cs-elevation-thumb),var(--cs-elevation-thumb-sm)]',
  'data-[selected]:shadow-[0_0_0_1.5px_var(--cs-color-canvas-handle),0_0_0_calc(var(--spacing)*3)_var(--cs-color-surface-inverse),var(--cs-elevation-thumb),var(--cs-elevation-thumb-sm)]',
  'data-[disabled]:pointer-events-none',
]);

export const gradientReadoutVariants: StaticVariantFn = cva(
  'glass glass-thick pointer-events-none absolute top-(--ry) left-(--rx) -translate-x-1/2 -translate-y-[calc(100%+var(--spacing)*12)] rounded-sm px-8 py-4 text-center tabular-nums text-code-sm whitespace-nowrap text-text',
);

export const gradientControlsVariants: StaticVariantFn = cva(
  'flex items-center justify-between gap-8',
);

// The stops column: head (8px under it), rows, and Start & end right after the rows (4px), one block (owner 2026-10-27).
export const gradientStopsVariants: StaticVariantFn = cva('grid min-w-0 content-start gap-4');

/** Section titles of the stops column ("Stops", "Start & end"): one type, ui-xs semibold tertiary. */
export const gradientSectionTitleVariants: StaticVariantFn = cva(
  'text-caption font-medium text-text-tertiary',
);

type GradientRowVariantAxes = { enter?: boolean; leaving?: boolean };

/** One stop row. The selected row keeps its fields readable: a surface face with the 1.5px ink selection ring (the one selection colour); in a disabled editor it drops to disabled.fill.
 *  A row added after the first render rises once (enter); a removed row plays its exit and takes no pointer (leaving). */
export const gradientRowVariants: VariantFn<GradientRowVariantAxes> = cva(
  'transition-control grid grid-cols-[calc(var(--spacing)*72)_auto_1fr_auto] items-center gap-8 rounded-md p-8 data-[selected]:not-in-data-[disabled]:bg-surface data-[selected]:not-in-data-[disabled]:shadow-[inset_0_0_0_1.5px_var(--cs-color-surface-inverse)] in-data-[disabled]:data-[selected]:bg-surface-muted',
  {
    variants: {
      enter: { true: 'animate-rise', false: '' },
      leaving: {
        true: 'animate-exit pointer-events-none [--cs-enter-x:0] [--cs-enter-y:0] [--cs-enter-scale:1]',
        false: '',
      },
    },
    defaultVariants: { enter: false, leaving: false },
  },
);

export const gradientSummaryVariants: StaticVariantFn = cva(
  'flex h-control-sm cursor-pointer list-none items-center gap-4 text-caption font-medium text-text-tertiary outline-none focus-visible:focus-ring [&::-webkit-details-marker]:hidden',
);

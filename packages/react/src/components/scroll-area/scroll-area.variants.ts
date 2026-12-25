import { cva } from 'class-variance-authority';
import { clippedFocusClass, regionFocusFrameClass } from '../../lib/region-focus.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type ScrollAreaVariantAxes = { scrollbar?: 'hover' | 'always' };

// Layout primitive: structure only. The root fills the space the parent gives it and clips to the parent's corner;
// it carries no surface, tone or radius of its own. The thumb is always border-strong. The edge-fade band is 24px.
// The ring of a focused viewport is drawn here, inside the edge: the root clips a ring outside it, and the fade masks one on the viewport.
export const scrollAreaVariants: VariantFn<ScrollAreaVariantAxes> = cva(
  [
    regionFocusFrameClass,
    'grid size-full min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-[inherit] [--scroll-area-fade:var(--cs-space-24)] [--scroll-area-thumb:var(--cs-color-border-strong)]',
  ],
  {
    variants: {
      scrollbar: { hover: '', always: '' },
    },
    defaultVariants: { scrollbar: 'hover' },
  },
);

/** Scrollbar thumb: the colour set on the root (see scrollAreaVariants). */
// Width: thin at rest (the base layer); while the pointer is over the area it widens to the platform width so the
// thumb is easier to grab (owner 2026-10-28, A). Both scrollbar modes.
const WIDEN = 'group-hover/scroll-area:[scrollbar-width:auto]';
const THUMB = '[scrollbar-color:var(--scroll-area-thumb)_transparent]';

type ScrollAreaViewportVariantAxes = {
  scrollbar?: 'hover' | 'always';
  orientation?: 'vertical' | 'horizontal' | 'both';
  fade?: boolean;
};

export const scrollAreaViewportVariants: VariantFn<ScrollAreaViewportVariantAxes> = cva(
  [
    'min-h-0 min-w-0 overscroll-contain scroll-auto rounded-[inherit] outline-none focus-visible:shadow-none transition-[scrollbar-color] duration-quick ease-standard',
    WIDEN,
    clippedFocusClass,
  ],
  {
    variants: {
      scrollbar: {
        hover: [
          '[scrollbar-color:transparent_transparent]',
          'group-hover/scroll-area:[scrollbar-color:var(--scroll-area-thumb)_transparent]',
          'focus-within:[scrollbar-color:var(--scroll-area-thumb)_transparent]',
          'data-[scrolling=true]:[scrollbar-color:var(--scroll-area-thumb)_transparent]',
        ],
        always: THUMB,
      },
      orientation: {
        vertical: 'overflow-x-hidden overflow-y-auto',
        horizontal: 'overflow-x-auto overflow-y-hidden',
        both: 'overflow-auto',
      },
      fade: { true: '', false: '' },
    },
    compoundVariants: [
      {
        fade: true,
        orientation: ['vertical', 'both'],
        className: [
          'data-[overflow-y-start=true]:data-[overflow-y-end=true]:[mask-image:linear-gradient(to_bottom,transparent,black_var(--scroll-area-fade),black_calc(100%-var(--scroll-area-fade)),transparent)]',
          'data-[overflow-y-start=true]:data-[overflow-y-end=false]:[mask-image:linear-gradient(to_bottom,transparent,black_var(--scroll-area-fade))]',
          'data-[overflow-y-start=false]:data-[overflow-y-end=true]:[mask-image:linear-gradient(to_bottom,black_calc(100%-var(--scroll-area-fade)),transparent)]',
        ],
      },
      {
        fade: true,
        orientation: 'horizontal',
        className: [
          'data-[overflow-x-start=true]:data-[overflow-x-end=true]:[mask-image:linear-gradient(to_right,transparent,black_var(--scroll-area-fade),black_calc(100%-var(--scroll-area-fade)),transparent)]',
          'data-[overflow-x-start=true]:data-[overflow-x-end=false]:[mask-image:linear-gradient(to_right,transparent,black_var(--scroll-area-fade))]',
          'data-[overflow-x-start=false]:data-[overflow-x-end=true]:[mask-image:linear-gradient(to_right,black_calc(100%-var(--scroll-area-fade)),transparent)]',
        ],
      },
    ],
    defaultVariants: { scrollbar: 'hover', orientation: 'vertical', fade: false },
  },
);

type ScrollAreaContentVariantAxes = { orientation?: 'vertical' | 'horizontal' | 'both' };

export const scrollAreaContentVariants: VariantFn<ScrollAreaContentVariantAxes> = cva('min-w-0', {
  variants: {
    orientation: { vertical: '', horizontal: 'w-max', both: 'w-max' },
  },
  defaultVariants: { orientation: 'vertical' },
});

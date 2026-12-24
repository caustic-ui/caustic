import { cva } from 'class-variance-authority';
import { regionFocusFrameClass } from '../../lib/region-focus.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Horizontal scroll-snap alignment for items inside ScrollRail. */
export type ScrollRailSnap = 'start' | 'center' | 'none';

/** Gap between items along the horizontal rail on the canonical spacing ladder. */
export type ScrollRailGap = 'sm' | 'md' | 'lg' | 'xl';

/** Fixed width preset for ScrollRailItem mapped to Caustic shell tokens, or intrinsic auto width. */
export type ScrollRailItemWidth = 'auto' | 'sm' | 'md' | 'lg';

type ScrollRailVariantAxes = {
  fadeEdges?: boolean;
};

/** Outer container for ScrollRail holding the scrolling track and optional floating navigation controls. */
export const scrollRailVariants: VariantFn<ScrollRailVariantAxes> = cva(
  // The fade masks a band on the track, so the frame draws it.
  [
    regionFocusFrameClass,
    'w-full min-w-0 font-ui text-text [--scroll-rail-fade:var(--cs-space-32)]',
  ],
  {
    variants: {
      fadeEdges: {
        true: '',
        false: '',
      },
    },
    defaultVariants: {
      fadeEdges: true,
    },
  },
);

type ScrollRailTrackVariantAxes = {
  snap?: ScrollRailSnap;
  fadeEdges?: boolean;
};

/** Horizontal scrolling viewport with optional scroll-snap and directional overflow fade masks. */
export const scrollRailTrackVariants: VariantFn<ScrollRailTrackVariantAxes> = cva(
  'w-full min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain scrollbar-none outline-none focus-visible:shadow-none',
  {
    variants: {
      snap: {
        start: 'snap-x snap-mandatory',
        center: 'snap-x snap-mandatory',
        none: 'snap-none',
      },
      fadeEdges: {
        true: [
          'data-[can-scroll-start=true]:data-[can-scroll-end=true]:[mask-image:linear-gradient(to_right,transparent,black_var(--scroll-rail-fade),black_calc(100%-var(--scroll-rail-fade)),transparent)]',
          'data-[can-scroll-start=true]:data-[can-scroll-end=false]:[mask-image:linear-gradient(to_right,transparent,black_var(--scroll-rail-fade))]',
          'data-[can-scroll-start=false]:data-[can-scroll-end=true]:[mask-image:linear-gradient(to_right,black_calc(100%-var(--scroll-rail-fade)),transparent)]',
        ],
        false: '',
      },
    },
    defaultVariants: {
      snap: 'start',
      fadeEdges: true,
    },
  },
);

type ScrollRailContentVariantAxes = {
  gap?: ScrollRailGap;
};

/** Inner flex track holding ScrollRailItem children at their intrinsic or preset widths. */
export const scrollRailContentVariants: VariantFn<ScrollRailContentVariantAxes> = cva(
  'flex w-max min-w-full items-stretch',
  {
    variants: {
      gap: {
        // lg is the cards role; the sizes beside it follow density with it.
        sm: 'gap-step-8',
        md: 'gap-step-12',
        lg: 'gap-cards',
        xl: 'gap-layout-gap-xl',
      },
    },
    defaultVariants: {
      gap: 'lg',
    },
  },
);

type ScrollRailControlVariantAxes = {
  side?: 'start' | 'end';
};

/** Overlay slot positioning the Previous or Next floating control over the rail edge. */
export const scrollRailControlVariants: VariantFn<ScrollRailControlVariantAxes> = cva(
  'pointer-events-none absolute inset-y-0 z-10 flex items-center',
  {
    variants: {
      side: {
        start: 'start-8',
        end: 'end-8',
      },
    },
    defaultVariants: {
      side: 'start',
    },
  },
);

type ScrollRailItemVariantAxes = {
  itemWidth?: ScrollRailItemWidth;
  snap?: ScrollRailSnap;
};

/** Single item slot inside ScrollRail with shrink protection, width preset and snap alignment. */
export const scrollRailItemVariants: VariantFn<ScrollRailItemVariantAxes> = cva(
  'flex min-w-0 shrink-0 flex-col [&>*:only-child]:flex-1',
  {
    variants: {
      itemWidth: {
        auto: 'w-auto',
        sm: 'w-shell-sidebar-md',
        md: 'w-shell-list',
        lg: 'w-shell-list-lg',
      },
      snap: {
        start: 'snap-start',
        center: 'snap-center',
        none: '',
      },
    },
    defaultVariants: {
      itemWidth: 'auto',
      snap: 'start',
    },
  },
);

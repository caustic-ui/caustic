import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Visual frame treatment of the shell: flat hairline dividers, inset nested stage, or desktop connected chrome. */
export type AppShellVariant = 'flat' | 'inset' | 'connected';

/** Top header span: over the stage and aside only, or across the full width including rail and sidebar. */
export type AppShellHeaderSpan = 'stage' | 'full';

/** Width preset of the leading navigation sidebar: sm (220px) or md (248px). */
export type AppShellSidebarWidth = 'sm' | 'md';

/** Width preset of the trailing contextual aside: toc (200px) or inspector (320px). */
export type AppShellAsideWidth = 'toc' | 'inspector';

type AppShellFrameAxes = { contained?: boolean };

/**
 * Query container around the shell grid. Every shell breakpoint (900px sidebar, 1280px aside) is a container query on
 * this element, so it follows the width the shell actually has: an embedded shell or a scaled root (CSS zoom) agrees
 * with its own layout instead of the viewport.
 */
export const appShellFrameVariants: VariantFn<AppShellFrameAxes> = cva(
  '@container w-full min-w-0',
  {
    variants: { contained: { true: 'relative h-full min-h-0 overflow-hidden', false: '' } },
    defaultVariants: { contained: false },
  },
);

type AppShellVariantAxes = {
  variant?: AppShellVariant;
  contained?: boolean;
};

/**
 * Outer application console grid: single column below 900px; optional 60px icon rail, collapsible
 * sidebar, fluid main stage and optional trailing aside at 900px and wider.
 */
export const appShellVariants: VariantFn<AppShellVariantAxes> = cva(
  'grid w-full min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] font-ui text-text @min-[900px]:grid-cols-[auto_auto_minmax(0,1fr)_auto]',
  {
    variants: {
      variant: {
        flat: 'bg-bg [--cs-focus-offset:var(--color-bg)]',
        inset: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)] @min-[900px]:p-8',
        connected: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
      },
      contained: {
        true: 'h-full min-h-0 overflow-hidden',
        false: 'min-h-dvh',
      },
    },
    defaultVariants: {
      variant: 'flat',
      contained: false,
    },
  },
);

type AppShellRailVariantAxes = {
  variant?: AppShellVariant;
  headerSpan?: AppShellHeaderSpan;
  contained?: boolean;
  trafficLightInset?: boolean;
};

/** Optional far-left 60px workspace or module icon rail. Collapses to 0px in the grid when omitted. */
export const appShellRailVariants: VariantFn<AppShellRailVariantAxes> = cva(
  'hidden w-shell-rail shrink-0 flex-col items-center gap-8 px-8 py-12 @min-[900px]:col-start-1 @min-[900px]:flex',
  {
    variants: {
      variant: {
        flat: 'border-e border-border-subtle bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
        inset: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
        connected: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
      },
      headerSpan: {
        stage: '@min-[900px]:row-start-1 @min-[900px]:row-span-2',
        full: '@min-[900px]:row-start-2',
      },
      contained: {
        true: 'min-h-0 overflow-y-auto',
        false: '',
      },
      trafficLightInset: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        contained: false,
        headerSpan: 'stage',
        className:
          '@min-[900px]:sticky @min-[900px]:top-0 @min-[900px]:h-dvh @min-[900px]:overflow-y-auto',
      },
      {
        contained: false,
        headerSpan: 'full',
        className:
          '@min-[900px]:sticky @min-[900px]:top-shell-header-h @min-[900px]:h-[calc(100dvh-var(--cs-shell-header-h))] @min-[900px]:overflow-y-auto',
      },
      {
        headerSpan: 'stage',
        trafficLightInset: true,
        className: '@min-[900px]:pt-shell-header-h',
      },
    ],
    defaultVariants: {
      variant: 'flat',
      headerSpan: 'stage',
      contained: false,
      trafficLightInset: false,
    },
  },
);

type AppShellSidebarVariantAxes = {
  variant?: AppShellVariant;
  headerSpan?: AppShellHeaderSpan;
  width?: AppShellSidebarWidth;
  contained?: boolean;
  open?: boolean;
};

/** Desktop leading sidebar rail. Hidden below 900px where AppShellSidebar renders a left Sheet instead. */
export const appShellSidebarVariants: VariantFn<AppShellSidebarVariantAxes> = cva(
  'hidden min-w-0 flex-col overflow-y-auto @min-[900px]:col-start-2 @min-[900px]:shrink-0',
  {
    variants: {
      variant: {
        flat: 'border-e border-border-subtle bg-surface [--cs-focus-offset:var(--color-surface)]',
        inset: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)] @min-[900px]:pe-8',
        connected: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
      },
      headerSpan: {
        stage: '@min-[900px]:row-start-1 @min-[900px]:row-span-2',
        full: '@min-[900px]:row-start-2',
      },
      width: {
        sm: '@min-[900px]:w-shell-sidebar-sm',
        md: '@min-[900px]:w-shell-sidebar-md',
      },
      contained: {
        true: 'min-h-0',
        false: '',
      },
      open: {
        true: '@min-[900px]:flex',
        false: '',
      },
    },
    compoundVariants: [
      {
        contained: false,
        headerSpan: 'stage',
        className: '@min-[900px]:sticky @min-[900px]:top-0 @min-[900px]:h-dvh',
      },
      {
        contained: false,
        headerSpan: 'full',
        className:
          '@min-[900px]:sticky @min-[900px]:top-shell-header-h @min-[900px]:h-[calc(100dvh-var(--cs-shell-header-h))]',
      },
    ],
    defaultVariants: {
      variant: 'flat',
      headerSpan: 'stage',
      width: 'sm',
      contained: false,
      open: true,
    },
  },
);

type AppShellSidebarHeaderVariantAxes = {
  variant?: AppShellVariant;
  trafficLightInset?: boolean;
  draggable?: boolean;
};

/** 48px top band inside AppShellSidebar aligned to AppShellHeader with automatic traffic-light inset. */
export const appShellSidebarHeaderVariants: VariantFn<AppShellSidebarHeaderVariantAxes> = cva(
  'sticky top-0 z-10 flex min-h-shell-header-h shrink-0 items-center justify-between gap-header-items px-bar py-8',
  {
    variants: {
      variant: {
        flat: 'border-b border-border-subtle bg-surface [--cs-focus-offset:var(--color-surface)]',
        inset: 'bg-bg-sunken px-12 [--cs-focus-offset:var(--color-bg-sunken)]',
        connected: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
      },
      trafficLightInset: {
        true: '@min-[900px]:[padding-inline-start:calc(var(--cs-shell-rail)+var(--cs-space-bar-x))]',
        false: '',
      },
      draggable: {
        true: '[-webkit-app-region:drag] [&_a]:[-webkit-app-region:no-drag] [&_button]:[-webkit-app-region:no-drag] [&_input]:[-webkit-app-region:no-drag] [&_[role=button]]:[-webkit-app-region:no-drag]',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'flat',
      trafficLightInset: false,
      draggable: false,
    },
  },
);

type AppShellHeaderVariantAxes = {
  variant?: AppShellVariant;
  headerSpan?: AppShellHeaderSpan;
  trafficLightInset?: boolean;
  draggable?: boolean;
};

/** Sticky 48px header band spanning the workspace stage or the full desktop window width. */
export const appShellHeaderVariants: VariantFn<AppShellHeaderVariantAxes> = cva(
  'col-start-1 row-start-1 sticky top-0 z-30 flex min-h-shell-header-h min-w-0 items-center justify-between gap-header-items px-bar py-8',
  {
    variants: {
      variant: {
        flat: 'border-b border-border-subtle bg-bg [--cs-focus-offset:var(--color-bg)]',
        inset:
          'border-b border-border-subtle bg-surface [--cs-focus-offset:var(--color-surface)] @min-[900px]:border-b-0 @min-[900px]:bg-bg-sunken @min-[900px]:px-12 @min-[900px]:[--cs-focus-offset:var(--color-bg-sunken)]',
        connected:
          'border-b border-border-subtle bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)] @min-[900px]:border-b-0',
      },
      headerSpan: {
        stage: '@min-[900px]:col-start-3 @min-[900px]:col-span-2',
        full: '@min-[900px]:col-span-full',
      },
      trafficLightInset: {
        true: '[padding-inline-start:calc(var(--cs-shell-rail)+var(--cs-space-bar-x))]',
        false: '',
      },
      draggable: {
        true: '[-webkit-app-region:drag] [&_a]:[-webkit-app-region:no-drag] [&_button]:[-webkit-app-region:no-drag] [&_input]:[-webkit-app-region:no-drag] [&_[role=button]]:[-webkit-app-region:no-drag]',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'flat',
      headerSpan: 'stage',
      trafficLightInset: false,
      draggable: false,
    },
  },
);

type AppShellMainVariantAxes = {
  variant?: AppShellVariant;
  contained?: boolean;
};

/** Primary workspace stage landmark. Owns vertical scroll when the shell is contained. */
export const appShellMainVariants: VariantFn<AppShellMainVariantAxes> = cva(
  'col-start-1 row-start-2 min-w-0 bg-bg [--cs-focus-offset:var(--color-bg)] @min-[900px]:col-start-3',
  {
    variants: {
      variant: {
        flat: '',
        inset: '@min-[900px]:rounded-xl @min-[900px]:border @min-[900px]:border-border-subtle',
        connected:
          '@min-[900px]:rounded-tl-xl @min-[900px]:border-t @min-[900px]:border-s @min-[900px]:border-border-subtle',
      },
      contained: {
        true: 'min-h-0 overflow-y-auto',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'flat',
      contained: false,
    },
  },
);

type AppShellAsideSlotVariantAxes = {
  variant?: AppShellVariant;
  contained?: boolean;
  open?: boolean;
};

/** Structural grid cell for AppShellAside so inset spacing never leaves a phantom gap when closed. */
export const appShellAsideSlotVariants: VariantFn<AppShellAsideSlotVariantAxes> = cva(
  'hidden @min-[1280px]:col-start-4 @min-[1280px]:row-start-2',
  {
    variants: {
      variant: {
        flat: '',
        inset: '@min-[1280px]:ps-8',
        connected: '',
      },
      contained: {
        true: 'min-h-0',
        false: '',
      },
      open: {
        true: '@min-[1280px]:flex',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'flat',
      contained: false,
      open: true,
    },
  },
);

type AppShellAsideVariantAxes = {
  variant?: AppShellVariant;
  width?: AppShellAsideWidth;
  contained?: boolean;
};

/** Trailing contextual aside panel (outline or inspector). Shown at 1280px and wider when asideOpen is true. */
export const appShellAsideVariants: VariantFn<AppShellAsideVariantAxes> = cva(
  'flex min-w-0 shrink-0 flex-col bg-surface [--cs-focus-offset:var(--color-surface)]',
  {
    variants: {
      variant: {
        flat: 'border-s border-border-subtle',
        inset: 'rounded-xl border border-border-subtle',
        connected:
          '@min-[1280px]:border-t @min-[1280px]:border-s @min-[1280px]:border-border-subtle',
      },
      width: {
        toc: '@min-[1280px]:w-shell-toc',
        inspector: '@min-[1280px]:w-shell-inspector',
      },
      contained: {
        true: 'min-h-0 overflow-y-auto',
        false: '@min-[1280px]:sticky @min-[1280px]:top-shell-header-h @min-[1280px]:self-start',
      },
    },
    defaultVariants: {
      variant: 'flat',
      width: 'toc',
      contained: false,
    },
  },
);

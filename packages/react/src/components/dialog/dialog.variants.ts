import { cva } from 'class-variance-authority';
import { radiusClass, shadowClass, type Radius, type Shadow } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

type DialogVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
  pad?: '10' | '12' | '14' | '16' | '20';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
  shadow?: Shadow;
};

// One surface, shared by Dialog (centre only) and Sheet (right, left, bottom), and two frames. The placement axis is internal:
// Dialog has no placement prop (round 3), Sheet passes it through DialogSurface.
// - frame "compact": the parts-only centred dialog (padded stack, 10px gap); width steps 280, 320, 480 or 640.
// - frame "sectioned": header, scrolling body and footer bands. Used when the title prop is given (the former Modal,
//   width steps 320, 380, 480 or 640) and always for the edge placements (the former Sheet).
// The frame is not a prop; DialogSurface derives it (placement !== 'center' || title given).
// Foundation 2.0: the surface is opaque (surface-raised) and lifted by one height shadow (axis shadow: none, sm, md, lg;
// lg default). Axes: placement, size, radius, shadow, pad. radius unset keeps the placement radius (centre and right: lg
// on every corner; bottom: xl top corners, lg bottom corners); another key rounds every corner with that token.
// The radius variant comes after placement so an explicit key wins (tailwind-merge in cn).
export const dialogVariants: VariantFn<DialogVariantAxes> = cva(
  'border border-border-subtle bg-surface-raised text-text outline-none',
  {
    variants: {
      // Motion by placement: a centred dialog fades in at gentle from the centre (scale 0.96); a side sheet slides in from
      // its edge on the drawer curve (enter gentle, exit base).
      placement: {
        center:
          'w-full rounded-lg data-[state=open]:animate-enter-dialog data-[state=closed]:animate-exit enter-scale',
        right:
          'z-60 inset-y-8 right-8 max-w-[calc(100%-var(--cs-space-16))] rounded-lg data-[state=open]:animate-enter-panel data-[state=closed]:animate-exit-panel enter-from-end',
        left: 'z-60 inset-y-8 left-8 max-w-[calc(100%-var(--cs-space-16))] rounded-lg data-[state=open]:animate-enter-panel data-[state=closed]:animate-exit-panel enter-from-start',
        bottom:
          'z-60 inset-x-8 bottom-8 max-h-[70dvh] rounded-t-xl rounded-b-lg pt-8 data-[state=open]:animate-enter-panel data-[state=closed]:animate-exit-panel enter-from-bottom',
      },
      frame: {
        compact: 'grid gap-16 p-24',
        sectioned: 'flex flex-col overflow-hidden',
      },
      // Compact frame inset set by the padding prop (unset keeps the generous Polar inset). Declared after frame and the xs compound so it wins.
      pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
      size: { xs: '', sm: '', md: '', lg: '' },
      radius: radiusClass,
      shadow: shadowClass,
    },
    compoundVariants: [
      // Centred widths: the compact frame keeps the Dialog steps (xs adds the compact inset), the sectioned frame the Modal steps.
      {
        placement: 'center',
        frame: 'compact',
        size: 'xs',
        className: 'max-w-popover-md gap-12 p-16',
      },
      { placement: 'center', frame: 'compact', size: 'sm', className: 'max-w-dialog-sm' },
      { placement: 'center', frame: 'sectioned', size: 'xs', className: 'max-w-dialog-sm' },
      { placement: 'center', frame: 'sectioned', size: 'sm', className: 'max-w-modal-sm' },
      { placement: 'center', size: 'md', className: 'max-w-dialog-md' },
      { placement: 'center', size: 'lg', className: 'max-w-dialog-lg' },
      { placement: 'center', frame: 'compact', pad: '10', className: 'p-16' },
      { placement: 'center', frame: 'compact', pad: '12', className: 'p-24' },
      { placement: 'center', frame: 'compact', pad: '16', className: 'p-32' },
    ],
    defaultVariants: { placement: 'center', frame: 'compact', size: 'md', shadow: 'lg' },
  },
);

/**
 * Header band of the sectioned frame. Centre: 18px inset, items start (icon tile, heading, close); a hairline only with
 * dividers. Edge: the former Sheet band, padding steps with size, a transparent hairline that shows with dividers
 * (owner 2026-10-28: off by default).
 */
/** Edge padding level in px: the size default (xs 10, sm 12, md 14, lg 16) or the Sheet padding prop (sm 12, md 16, lg 20). */
export type EdgePad = '10' | '12' | '14' | '16' | '20';
const edge: ('right' | 'left' | 'bottom')[] = ['right', 'left', 'bottom'];
const edgeHeader =
  'items-center gap-12 border-b has-data-[slot=dialog-description]:items-start has-data-[slot=dialog-description]:[&>[data-slot=dialog-close]]:-mt-1';
type DialogHeaderVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  dividers?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pad?: '10' | '12' | '14' | '16' | '20';
};

export const dialogHeaderVariants: VariantFn<DialogHeaderVariantAxes> = cva('flex shrink-0', {
  variants: {
    placement: {
      center: 'items-start gap-16 px-24 pt-24',
      right: edgeHeader,
      left: edgeHeader,
      bottom:
        'items-center gap-12 border-b has-data-[slot=dialog-description]:items-start has-data-[slot=dialog-description]:[&>[data-slot=dialog-close]]:-mt-2',
    },
    dividers: { true: 'border-border-subtle', false: 'border-transparent' },
    size: { xs: '', sm: '', md: '', lg: '' },
    pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
  },
  compoundVariants: [
    { placement: 'center', dividers: true, className: 'border-b pb-16' },
    // Centre: the padding prop (unset keeps 24). Body and footer bottoms sit cleanly aligned under it.
    { placement: 'center', pad: '12', className: 'px-16 pt-16' },
    { placement: 'center', pad: '16', className: 'px-24 pt-24' },
    { placement: 'center', pad: '20', className: 'px-32 pt-32' },
    // Edge: the body starts under the title; generous horizontal inset.
    { placement: edge, dividers: false, pad: '10', className: 'px-16 pt-16 pb-0' },
    { placement: edge, dividers: false, pad: '12', className: 'px-16 pt-16 pb-0' },
    { placement: edge, dividers: false, pad: '14', className: 'px-24 pt-24 pb-0' },
    { placement: edge, dividers: false, pad: '16', className: 'px-24 pt-24 pb-0' },
    { placement: edge, dividers: false, pad: '20', className: 'px-32 pt-32 pb-0' },
    { placement: edge, dividers: true, pad: '10', className: 'px-16 py-12' },
    { placement: edge, dividers: true, pad: '12', className: 'px-16 py-16' },
    { placement: edge, dividers: true, pad: '14', className: 'px-24 py-16' },
    { placement: edge, dividers: true, pad: '16', className: 'px-24 py-16' },
    { placement: edge, dividers: true, pad: '20', className: 'px-32 py-24' },
    // Bottom: the grabber already takes the top, so the header starts 8px under it (not the padding step) and the title sits
    // close under the grabber.
    { placement: 'bottom', className: 'pt-8' },
  ],
  defaultVariants: { placement: 'center', dividers: false, size: 'md', pad: '14' },
});

type DialogTitleVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * Title. Compact frame: title-3. Sectioned centre: title-2. Edge: steps with size; a bottom sheet takes one step up
 * (title-2 at md) next to its 28px top corners.
 */
export const dialogTitleVariants: VariantFn<DialogTitleVariantAxes> = cva(
  'text-balance text-text',
  {
    variants: {
      placement: { center: '', right: '', left: '', bottom: '' },
      frame: { compact: 'text-title-sm', sectioned: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { placement: 'center', frame: 'sectioned', className: 'text-title-sm' },
      { placement: ['right', 'left'], size: 'xs', className: 'text-body font-medium' },
      { placement: ['right', 'left'], size: 'sm', className: 'text-title-sm' },
      { placement: ['right', 'left'], size: 'md', className: 'text-title-sm' },
      { placement: ['right', 'left'], size: 'lg', className: 'text-title-sm' },
      { placement: 'bottom', size: 'xs', className: 'text-title-sm' },
      { placement: 'bottom', size: 'sm', className: 'text-title-sm' },
      { placement: 'bottom', size: 'md', className: 'text-title-sm' },
      { placement: 'bottom', size: 'lg', className: 'text-title-lg' },
    ],
    defaultVariants: { placement: 'center', frame: 'compact', size: 'md' },
  },
);

type DialogDescriptionVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
};

/** Description: compact and edge ui-dense; the sectioned centre ui-relaxed (13px / 19). */
export const dialogDescriptionVariants: VariantFn<DialogDescriptionVariantAxes> = cva(
  'max-w-measure-narrow text-pretty text-text-secondary',
  {
    variants: {
      placement: { center: '', right: 'text-body', left: 'text-body', bottom: 'text-body' },
      frame: { compact: 'text-body', sectioned: '' },
    },
    compoundVariants: [{ placement: 'center', frame: 'sectioned', className: 'text-body' }],
    defaultVariants: { placement: 'center', frame: 'compact' },
  },
);

type DialogBodyVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
  dividers?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pad?: '10' | '12' | '14' | '16' | '20';
};

/**
 * Body: scrolls. Compact: a plain stack inside the padded surface. Sectioned centre: 24px under the heading (owner
 * 2026-10-28; 16 with dividers). Edge: fills the height; 4px under the header without dividers (6 at padding 20).
 */
export const dialogBodyVariants: VariantFn<DialogBodyVariantAxes> = cva(
  'grid min-h-0 overflow-y-auto text-pretty',
  {
    variants: {
      placement: {
        center: '',
        right: 'flex-1 content-start',
        left: 'flex-1 content-start',
        bottom: 'flex-1 content-start',
      },
      frame: { compact: 'gap-12', sectioned: '' },
      dividers: { true: '', false: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
      pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
    },
    compoundVariants: [
      { placement: 'center', frame: 'sectioned', className: 'gap-16 px-24 pb-24' },
      { placement: 'center', frame: 'sectioned', pad: '12', className: 'px-16 pb-16' },
      { placement: 'center', frame: 'sectioned', pad: '16', className: 'px-24 pb-24' },
      { placement: 'center', frame: 'sectioned', pad: '20', className: 'px-32 pb-24' },
      { placement: 'center', frame: 'sectioned', dividers: false, className: 'pt-16' },
      { placement: 'center', frame: 'sectioned', dividers: true, className: 'pt-16' },
      { placement: edge, size: 'xs', className: 'gap-8' },
      { placement: edge, size: 'sm', className: 'gap-12' },
      { placement: edge, size: 'md', className: 'gap-16' },
      { placement: edge, size: 'lg', className: 'gap-16' },
      { placement: edge, dividers: false, pad: '10', className: 'px-16 py-12' },
      { placement: edge, dividers: false, pad: '12', className: 'px-16 py-16' },
      { placement: edge, dividers: false, pad: '14', className: 'px-24 py-16' },
      { placement: edge, dividers: false, pad: '16', className: 'px-24 py-24' },
      { placement: edge, dividers: false, pad: '20', className: 'px-32 py-24' },
      { placement: edge, dividers: true, pad: '10', className: 'px-16 py-16' },
      { placement: edge, dividers: true, pad: '12', className: 'px-16 py-16' },
      { placement: edge, dividers: true, pad: '14', className: 'px-24 py-24' },
      { placement: edge, dividers: true, pad: '16', className: 'px-24 py-24' },
      { placement: edge, dividers: true, pad: '20', className: 'px-32 py-24' },
    ],
    defaultVariants: {
      placement: 'center',
      frame: 'compact',
      dividers: false,
      size: 'md',
      pad: '14',
    },
  },
);

type DialogFooterVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
  dividers?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pad?: '10' | '12' | '14' | '16' | '20';
};

/**
 * Footer. Compact: actions sit on the parent stack gap (16px).
 * Sectioned centre: aligned with header and body insets; a hairline only with dividers.
 * Edge: the former Sheet band with a transparent hairline that shows with dividers.
 */
export const dialogFooterVariants: VariantFn<DialogFooterVariantAxes> = cva(
  'flex items-center justify-end gap-8 [&>[data-slot=button]]:h-control-md',
  {
    variants: {
      placement: {
        center: '',
        right: 'shrink-0 border-t',
        left: 'shrink-0 border-t',
        bottom: 'shrink-0 border-t',
      },
      frame: { compact: 'flex-wrap', sectioned: '' },
      dividers: { true: 'border-border-subtle', false: 'border-transparent' },
      size: { xs: '', sm: '', md: '', lg: '' },
      pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
    },
    compoundVariants: [
      { placement: 'center', frame: 'sectioned', className: 'shrink-0 px-24 pb-24' },
      { placement: 'center', frame: 'sectioned', pad: '12', className: 'px-16 pb-16' },
      { placement: 'center', frame: 'sectioned', pad: '16', className: 'px-24 pb-24' },
      { placement: 'center', frame: 'sectioned', pad: '20', className: 'px-32 pb-32' },
      { placement: 'center', frame: 'sectioned', dividers: false, className: 'pt-12' },
      { placement: 'center', frame: 'sectioned', dividers: true, className: 'border-t pt-16' },
      { placement: edge, dividers: false, pad: '10', className: 'px-16 pt-8 pb-16' },
      { placement: edge, dividers: false, pad: '12', className: 'px-16 pt-12 pb-16' },
      { placement: edge, dividers: false, pad: '14', className: 'px-24 pt-12 pb-24' },
      { placement: edge, dividers: false, pad: '16', className: 'px-24 pt-12 pb-24' },
      { placement: edge, dividers: false, pad: '20', className: 'px-32 pt-16 pb-32' },
      { placement: edge, dividers: true, pad: '10', className: 'px-16 py-12' },
      { placement: edge, dividers: true, pad: '12', className: 'px-16 py-16' },
      { placement: edge, dividers: true, pad: '14', className: 'px-24 py-16' },
      { placement: edge, dividers: true, pad: '16', className: 'px-24 py-16' },
      { placement: edge, dividers: true, pad: '20', className: 'px-32 py-24' },
    ],
    defaultVariants: {
      placement: 'center',
      frame: 'compact',
      dividers: false,
      size: 'md',
      pad: '14',
    },
  },
);

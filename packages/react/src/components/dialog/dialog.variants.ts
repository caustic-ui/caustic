import { cva } from 'class-variance-authority';
import { radiusClass, shadowClass, type Radius, type Shadow } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { clippedFocusClass } from '../../lib/region-focus.ts';

type DialogVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  frame?: 'compact' | 'sectioned';
  pad?: '10' | '12' | '14' | '16' | '20';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
  shadow?: Shadow;
};

// The space around the parts of the compact frame, a grid with gap-blocks between any two children: the header moves that gap
// to gap-header-body, the footer to gap-body-footer. A footer right after the header follows the header rule. The close
// button is absolute, so it is not a part.
const compactPartSpace = [
  '[&>[data-slot=dialog-header]:has(+:not([data-slot=dialog-close]))]:mb-[calc(var(--spacing-header-body)-var(--spacing-blocks))]',
  '[&>:not([data-slot=dialog-header])+[data-slot=dialog-footer]]:mt-[calc(var(--spacing-body-footer)-var(--spacing-blocks))]',
];

// The surface states its inset once (surface-inset-<px>), and header to body, blocks and body to footer are a share of it:
// 16 gives 12 / 12 / 8, 24 gives 20 / 16 / 12 and 32 gives 28 / 24 / 16. p-surface is that inset, in the frame and in the bands,
// so inset and shares follow density together.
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
        compact: ['surface-inset-24 grid gap-blocks p-dialog', compactPartSpace],
        sectioned: 'surface-inset-24 flex flex-col overflow-hidden',
      },
      // The inset step of the frame. The compact frame pads itself; the bands of the sectioned frame pad themselves (bandInset).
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
        className: 'max-w-popover-md surface-inset-16 p-surface',
      },
      { placement: 'center', frame: 'compact', size: 'sm', className: 'max-w-dialog-sm' },
      { placement: 'center', frame: 'sectioned', size: 'xs', className: 'max-w-dialog-sm' },
      { placement: 'center', frame: 'sectioned', size: 'sm', className: 'max-w-modal-sm' },
      { placement: 'center', size: 'md', className: 'max-w-dialog-md' },
      { placement: 'center', size: 'lg', className: 'max-w-dialog-lg' },
      { frame: 'compact', pad: '10', className: 'surface-inset-16 p-surface' },
      { frame: 'compact', pad: '12', className: 'surface-inset-24 p-surface' },
      { frame: 'compact', pad: '16', className: 'surface-inset-32 p-surface' },
      { frame: 'sectioned', pad: ['10', '12'], className: 'surface-inset-16' },
      { frame: 'sectioned', pad: '20', className: 'surface-inset-32' },
    ],
    defaultVariants: { placement: 'center', frame: 'compact', size: 'md', shadow: 'lg' },
  },
);

/** Inset step in px of the names the props use: the size default (xs 10, sm 12, md 14, lg 16) or the padding prop (sm 12, md 16, lg 20). */
export type EdgePad = '10' | '12' | '14' | '16' | '20';
type DialogHeaderVariantAxes = {
  placement?: 'center' | 'right' | 'left' | 'bottom';
  dividers?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pad?: '10' | '12' | '14' | '16' | '20';
};

// The bands of the sectioned frame (centre and edge alike). Each band takes the inset of the surface at its sides, and at the
// top or bottom edge it touches: steps 10 and 12 are 16px, 14 and 16 are 24px, 20 is 32px.
// Without dividers the bands are separated by space only: the body starts header-body under the header and the footer sits
// body-footer under the body. The body reaches 4px into each of the two (padding bled out again), so a focus ring at an end
// of the scrolling body is not clipped; the rest stays free, so scrolled content never reaches the header or the footer.
// With dividers the space on both sides of a hairline is the divider role (24), never more than the inset (16).
/**
 * Header band: icon tile, heading and close. Items start when there is a description. A dialog with no body and no footer
 * keeps the inset under its header.
 */
export const dialogHeaderVariants: VariantFn<DialogHeaderVariantAxes> = cva(
  'flex shrink-0 items-center gap-header-items has-data-[slot=dialog-description]:items-start',
  {
    variants: {
      placement: { center: '', right: '', left: '', bottom: '' },
      dividers: {
        true: 'border-b border-border-subtle pb-divider',
        false: 'pb-header-body',
      },
      size: { xs: '', sm: '', md: '', lg: '' },
      pad: {
        '10': 'px-surface pt-surface last:pb-surface',
        '12': 'px-surface pt-surface last:pb-surface',
        '14': 'px-dialog pt-dialog last:pb-dialog',
        '16': 'px-dialog pt-dialog last:pb-dialog',
        '20': 'px-surface pt-surface last:pb-surface',
      },
    },
    compoundVariants: [
      { dividers: true, pad: ['10', '12'], className: 'pb-surface' },
      // Bottom: the grabber already takes the top, so the header starts 8px under it (not the inset) and the title sits
      // close under the grabber.
      { placement: 'bottom', className: 'pt-8' },
    ],
    defaultVariants: { placement: 'center', dividers: false, size: 'md', pad: '14' },
  },
);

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
 * Body: scrolls. Its blocks are gap-blocks apart in both frames. Compact: 4px of padding (8 at the
 * sides) bled out again, so the scroll box does not clip a focus ring or the fill of aligned rows. Sectioned: the band between the header and the footer (see the bands above); an edge body fills
 * the height, and a body with no footer keeps the inset under it.
 */
export const dialogBodyVariants: VariantFn<DialogBodyVariantAxes> = cva(
  ['grid min-h-0 gap-blocks overflow-y-auto text-pretty', clippedFocusClass],
  {
    variants: {
      placement: {
        center: '',
        right: 'flex-1 content-start',
        left: 'flex-1 content-start',
        bottom: 'flex-1 content-start',
      },
      frame: { compact: '-mx-8 -my-4 px-8 py-4', sectioned: '' },
      dividers: { true: '', false: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
      pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
    },
    compoundVariants: [
      { frame: 'sectioned', pad: ['10', '12'], className: 'px-surface last:pb-surface' },
      { frame: 'sectioned', pad: ['14', '16'], className: 'px-dialog last:pb-dialog' },
      { frame: 'sectioned', pad: '20', className: 'px-surface last:pb-surface' },
      { frame: 'sectioned', dividers: false, className: '-my-4 py-4 last:mb-0' },
      { frame: 'sectioned', dividers: true, className: 'pt-divider pb-divider' },
      { frame: 'sectioned', dividers: true, pad: ['10', '12'], className: 'pt-surface pb-surface' },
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
 * Footer. Compact: the surface sets the space above it. Sectioned: the last band, aligned with the header and the body; a
 * hairline only with dividers. Right after the header (a dialog with no body) it takes the header-body space.
 */
export const dialogFooterVariants: VariantFn<DialogFooterVariantAxes> = cva(
  'flex items-center justify-end gap-buttons [&>[data-slot=button]]:h-control-md',
  {
    variants: {
      placement: { center: '', right: '', left: '', bottom: '' },
      frame: { compact: 'flex-wrap', sectioned: 'shrink-0' },
      dividers: { true: '', false: '' },
      size: { xs: '', sm: '', md: '', lg: '' },
      pad: { '10': '', '12': '', '14': '', '16': '', '20': '' },
    },
    compoundVariants: [
      { frame: 'sectioned', pad: ['10', '12'], className: 'px-surface pb-surface' },
      { frame: 'sectioned', pad: ['14', '16'], className: 'px-dialog pb-dialog' },
      { frame: 'sectioned', pad: '20', className: 'px-surface pb-surface' },
      {
        frame: 'sectioned',
        dividers: false,
        className: 'pt-body-footer [[data-slot=dialog-header]+&]:pt-0',
      },
      {
        frame: 'sectioned',
        dividers: true,
        className:
          'border-t border-border-subtle pt-divider [[data-slot=dialog-header]+&]:border-t-0',
      },
      { frame: 'sectioned', dividers: true, pad: ['10', '12'], className: 'pt-surface' },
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

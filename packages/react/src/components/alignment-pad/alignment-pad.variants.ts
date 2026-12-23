import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type AlignmentPadVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  radius?: BlockRadius;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Rest is the neutral well; disabled is a colour (disabled fill and edge, marks in disabled slots), not opacity.
// Common props this pad supports (lib/common-props.ts): variant and radius style the well, size sets the pad box.
// Each axis' default is the pad's own look and adds no class:
//   variant  soft = the neutral well with its hairline, outline = the edge only, ghost = no well.
//   radius   the corner of the well (md, the own look).
//   size     the pad box, lg = the own 96px; md 72, sm 64, xs 48 (dense: cells under 24px).
export const alignmentPadVariants: VariantFn<AlignmentPadVariantAxes> = cva(
  'group/pad grid shrink-0 grid-cols-3 grid-rows-3 bg-bg-sunken font-ui aria-disabled:pointer-events-none aria-disabled:bg-surface-muted aria-disabled:inset-ring aria-disabled:inset-ring-border-subtle',
  {
    variants: {
      variant: {
        soft: 'inset-ring inset-ring-field-edge',
        outline: 'bg-transparent inset-ring inset-ring-border',
        ghost: 'bg-transparent',
      },
      radius: blockRadiusClass,
      size: {
        xs: 'size-48 gap-px p-4',
        sm: 'size-64 gap-2 p-4',
        md: 'size-pad-box-md gap-2 p-6',
        lg: 'size-pad-box gap-2 p-6',
      },
    },
    defaultVariants: { variant: emphasisDefault.AlignmentPad, radius: 'md', size: 'lg' },
  },
);

// The selected cell is the current-position thumb (owner 2026-10-27, B): control.raised with the control edge, as the
// segmented thumb, so the bars do not have to carry the selection alone at small sizes. Focus keeps the edge (the focus
// ring composes with the inset edge); a disabled pad drops the thumb.
export const alignmentPadCell: StaticVariantFn = cva([
  'group grid cursor-pointer place-items-center rounded-xs bg-transparent outline-none focus-visible:shadow-focus transition-control',
  'aria-checked:bg-surface-raised aria-checked:inset-ring aria-checked:inset-ring-border',
  'group-aria-disabled/pad:aria-checked:bg-transparent group-aria-disabled/pad:aria-checked:inset-ring-0',
]);

type AlignmentPadMarkVariantAxes = { checked?: boolean; orientation?: 'row' | 'column' };

// Off: a dot (neutral graphic); hovering an off cell previews the selection on the dot (owner 2026-10-27, A): the neutral
// graphic step (text.secondary, as the ink bars have no graphic step). On: three bars along the flow in the ink solid; the
// centre bar is the mark, the other two are its pseudo-elements.
export const alignmentPadMark: VariantFn<AlignmentPadMarkVariantAxes> = cva(
  'relative block transition-colors duration-quick ease-standard',
  {
    variants: {
      checked: {
        false:
          'size-4 rounded-full bg-text-tertiary group-hover:bg-text group-aria-disabled/pad:bg-border-subtle',
        true: 'rounded-xs bg-surface-inverse before:absolute before:rounded-xs before:bg-surface-inverse after:absolute after:rounded-xs after:bg-surface-inverse group-aria-disabled/pad:bg-text-disabled group-aria-disabled/pad:before:bg-text-disabled group-aria-disabled/pad:after:bg-text-disabled',
      },
      orientation: { row: '', column: '' },
    },
    compoundVariants: [
      {
        checked: true,
        orientation: 'row',
        className:
          'h-12 w-2 before:-left-4 before:h-12 before:w-2 after:-right-4 after:h-12 after:w-2',
      },
      {
        checked: true,
        orientation: 'column',
        className:
          'h-2 w-12 before:-top-4 before:h-2 before:w-12 after:-bottom-4 after:h-2 after:w-12',
      },
    ],
    defaultVariants: { checked: false, orientation: 'row' },
  },
);

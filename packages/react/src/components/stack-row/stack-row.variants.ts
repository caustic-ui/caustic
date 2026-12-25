import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  shadowFlatClass,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type StackRowVariantAxes = {
  variant?: 'soft' | 'outline' | 'ghost';
  radius?: BlockRadius;
  shadow?: Shadow;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pressable?: boolean;
};

// Common props (owner 2026-10-26). variant is the row emphasis: ghost = no fill until hover (today); soft = the muted
// row; outline = a 1px border edge. radius / shadow shape the row
// (null when unset keeps the base sm corner and no shadow). size steps the row height (field-compact sm / md / lg; control-lg at xs) and the
// label type (md = 36px / ui-sm, today).
export const stackRowVariants: VariantFn<StackRowVariantAxes> = cva(
  'animate-rise transition-control group/stack-row grid grid-cols-[auto_1fr_auto_auto] items-center gap-6 rounded-sm pl-4 pr-2 font-ui',
  {
    variants: {
      variant: {
        soft: 'bg-surface-muted hover:bg-surface-muted',
        outline: 'shadow-[inset_0_0_0_1px_var(--cs-color-border)] hover:bg-fill-hover',
        ghost: 'hover:bg-fill-hover',
      },
      radius: blockRadiusClass,
      shadow: shadowFlatClass,
      size: {
        xs: 'h-control-lg',
        sm: 'h-field-compact-sm',
        md: 'h-field-compact-md',
        lg: 'h-field-compact-lg',
      },
      // A row that acts as one target (it has an onClick, and is not disabled or readOnly) presses like a control.
      pressable: { true: 'press', false: '' },
    },
    defaultVariants: {
      variant: emphasisDefault.StackRow,
      radius: 'sm',
      shadow: 'none',
      size: 'md',
    },
  },
);

type StackRowLeadVariantAxes = { lead?: 'swatch' | 'icon' };

// A hidden layer (data-state=hidden) takes the disabled colour (PROPOSAL A9): name, detail, meta and icon use
// disabled-text and the meta no longer brightens. The swatch is user paint (content), so it only steps back to 64 %.
export const stackRowLeadVariants: VariantFn<StackRowLeadVariantAxes> = cva(
  'inline-grid shrink-0 transition-control',
  {
    variants: {
      lead: {
        swatch: 'group-data-[state=hidden]/stack-row:opacity-64',
        icon: 'size-control-xs place-items-center rounded-xs bg-fill-pressed contrast-edge text-text-secondary [&_svg]:size-icon-sm group-data-[state=hidden]/stack-row:text-text-disabled',
      },
    },
    defaultVariants: { lead: 'swatch' },
  },
);

type StackRowLabelVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const stackRowLabelVariants: VariantFn<StackRowLabelVariantAxes> = cva(
  'transition-control flex min-w-0 items-baseline gap-6 overflow-hidden whitespace-nowrap font-normal text-text group-data-[state=hidden]/stack-row:text-text-disabled',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-small font-medium',
        md: 'text-small font-medium',
        lg: 'text-body font-medium',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type StackRowTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const stackRowTitleVariants: VariantFn<StackRowTitleVariantAxes> = cva(
  'truncate font-normal text-text group-data-[state=hidden]/stack-row:text-text-disabled',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-small font-medium',
        md: 'text-small font-medium',
        lg: 'text-body font-medium',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

// Tabular figures so values like "24 px" do not shift from row to row (owner 2026-10-28, C).
export const stackRowMetaVariants: StaticVariantFn = cva(
  'shrink-0 text-caption tabular-nums text-text-tertiary group-data-[state=hidden]/stack-row:text-text-disabled',
);

type StackRowControlVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * The field column: the field is one step smaller than the row and sits in the middle of it (owner 2026-11-28: the field
 * must be clearly smaller than the row). Row 32 (xs, sm) takes a 24 field, row 36 (md) a 28 field, row 40 (lg) a 32 field.
 * It applies to every Input and NumberField in the column; pass them the field size whose type matches (xs, xs, xs, sm).
 */
export const stackRowControlVariants: VariantFn<StackRowControlVariantAxes> = cva(
  'inline-flex items-center',
  {
    variants: {
      size: {
        xs: '[&_[data-slot=input]]:h-control-sm [&_[data-slot=number-field]]:h-control-sm',
        sm: '[&_[data-slot=input]]:h-control-sm [&_[data-slot=number-field]]:h-control-sm',
        md: '[&_[data-slot=input]]:h-control-md [&_[data-slot=number-field]]:h-control-md',
        lg: '[&_[data-slot=input]]:h-control-lg [&_[data-slot=number-field]]:h-control-lg',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type StackRowActionsVariantAxes = { actions?: 'hover' | 'always'; pinned?: boolean };

// A hidden layer pins the actions (pinned: always visible), so it can be shown again. A touch screen has no hover, so on a
// coarse pointer the actions are always shown (owner 2026-10-28, B).
export const stackRowActionsVariants: VariantFn<StackRowActionsVariantAxes> = cva(
  'flex items-center transition-control',
  {
    variants: {
      actions: {
        hover:
          'opacity-0 group-hover/stack-row:opacity-100 group-focus-within/stack-row:opacity-100 pointer-coarse:opacity-100',
        always: 'opacity-100',
      },
      // cn() in the component resolves the opacity conflict with the hover mode (last wins).
      pinned: { true: 'opacity-100', false: '' },
    },
    defaultVariants: { actions: 'hover', pinned: false },
  },
);

import { cva } from 'class-variance-authority';
import type { BlockRadius, OptionRowSize, Shadow } from '../../lib/common-props.ts';
import { blockRadiusClass, optionRowSize, shadowClass } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// The raised fill, and the same colour for the ring of an avatar presence dot inside the panel.
const raised = 'bg-surface-raised [--cs-focus-offset:var(--color-surface-raised)]';

/**
 * The floating surface: a single crisp Polar matte bg-surface-raised floating overlay with quiet border-subtle
 * hairline and elevation shadow. Select, Combobox and DatePicker import it: edit the anatomy here only.
 */
const menuSurfaceCva = cva(
  `relative min-w-menu-min p-4 text-body text-text outline-none ${raised} border border-border-subtle`,
  {
    variants: {
      // css plays the CSS enter and exit keyframes. none leaves the motion to the component (Menu and Select use motion/react).
      enter: {
        css: 'data-[state=open]:animate-enter data-[state=closed]:animate-exit enter-scale enter-from-side',
        none: '',
      },
      radius: blockRadiusClass,
      shadow: shadowClass,
    },
    defaultVariants: { enter: 'css', radius: 'md', shadow: 'md' },
  },
);

export interface MenuSurfaceProps {
  radius?: BlockRadius | undefined;
  shadow?: Shadow | undefined;
  /** css (default) plays the CSS enter and exit. none when the component animates the surface itself. */
  enter?: 'css' | 'none';
}

/** Classes for the floating surface. */
export function menuSurfaceVariants(props: MenuSurfaceProps = {}): string {
  return menuSurfaceCva({
    enter: props.enter,
    radius: props.radius,
    shadow: props.shadow,
  });
}

/**
 * The height of a floating Menu: never past the room the window leaves (Radix measures it), and the rest scrolls. The rows
 * keep their height, and the row the keys move to stops at the surface padding (scroll-py-4), not on the edge.
 */
export const menuFloatingBound =
  'max-h-(--radix-dropdown-menu-content-available-height) scroll-py-4 overflow-y-auto overscroll-contain *:shrink-0';

type MenuHeadingVariantAxes = { caps?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * Group heading: non-interactive label. Uses padding (pt-8 pb-4, first:pt-4) with zero sibling margins.
 * caps (Menu and the Combobox groups) is the uppercase tracked caption (tracking-kicker), as the List
 * heading, so the groups read at a glance; caps false is the sentence-case label role for Select.
 */
export const menuHeadingVariants: VariantFn<MenuHeadingVariantAxes> = cva(
  'pb-4 pt-8 first:pt-4 text-balance text-text-tertiary',
  {
    variants: {
      caps: {
        false: 'text-caption font-medium',
        true: 'text-caption font-medium uppercase tracking-kicker',
      },
      // The heading starts where the item label starts (the item's inline padding, optionRowSize).
      size: { xs: 'px-option', sm: 'px-option', md: 'px-option', lg: 'px-16' },
    },
    defaultVariants: { caps: false, size: 'md' },
  },
);

/**
 * The option row scale (from `@caustic-ui/ir` via `common-props.ts`), shared by every row that lists choices in a floating
 * surface or sidebar: Menu items, Select options, Combobox options/rows, CommandPalette items, and NavList rows. Matches
 * the trigger/field height ladder 1:1: xs 28 (row-xs), sm 32 (row-sm), md 36 (row-md, default), lg 40 (row-lg); inline
 * padding 12 / 12 / 12 / 16, gap 8 / 8 / 8 / 12, body text, 16px icons centred on the row.
 */
export { optionRowSize, type OptionRowSize };

type MenuItemVariantAxes = { danger?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * One action or choice. The item corner is sm, concentric inside the md surface. Rows are 4px apart, the same as the
 * surface padding. Hover and the keyboard highlight share fill-hover; a destructive item uses danger-wash
 * under the pointer and the highlight. The selected item takes fill-selected and keeps its text colours;
 * the trailing check marks the choice. Disabled is colour: a disabled selected item is surface-muted with disabled text.
 */
export const menuItemVariants: VariantFn<MenuItemVariantAxes> = cva(
  [
    // Item corner sm (8): concentric inside the md (14) surface with its 4px padding.
    'flex w-full min-w-0 cursor-pointer items-center rounded-sm text-left text-body outline-none transition-control',
    'hover:bg-fill-hover data-[highlighted]:bg-fill-hover data-[highlighted]:contrast-cursor',
    // No focus ring on items: focus follows the pointer, and the highlight fill already marks the active
    // item for keyboard users, so the ring is suppressed. Select options inherit this.
    'focus-visible:bg-fill-hover focus-visible:contrast-cursor focus-visible:shadow-none',
    'data-[danger]:hover:bg-danger-wash data-[danger]:data-[highlighted]:bg-danger-wash data-[danger]:focus-visible:bg-danger-wash',
    'data-[selected]:not-data-[disabled]:bg-fill-selected data-[selected]:not-data-[disabled]:hover:bg-fill-selected data-[selected]:not-data-[disabled]:data-[highlighted]:bg-fill-selected',
    'data-[disabled]:pointer-events-none data-[disabled]:text-text-disabled data-[disabled]:data-[selected]:bg-surface-muted',
  ],
  {
    variants: {
      // A destructive item colours its label and its icon (menuIconVariants) in the danger text colour.
      danger: { true: 'text-danger-text', false: 'text-text' },
      /** The option row scale (optionRowSize): xs 28, sm 32, md 36 (default), lg 40. */
      size: optionRowSize,
    },
    defaultVariants: { danger: false, size: 'md' },
  },
);

type MenuIconVariantAxes = { danger?: boolean };

/**
 * Leading icon / swatch: 16px, tertiary; the danger text colour on a destructive item; primary
 * on the selected item (it reads at full strength on the selected fill). Disabled is colour and the danger colour drops: the group-data
 * rules (0,2,0) beat the danger class, and the stacked disabled + selected rule (0,3,0) beats the selected one whatever their CSS order.
 */
export const menuIconVariants: VariantFn<MenuIconVariantAxes> = cva(
  'inline-flex shrink-0 items-center [&_svg]:size-icon-body group-data-[selected]:text-text group-data-[disabled]:text-text-disabled group-data-[disabled]:group-data-[selected]:text-text-disabled',
  {
    variants: {
      danger: { true: 'text-danger-text', false: 'text-text-tertiary' },
    },
    defaultVariants: { danger: false },
  },
);

/** Label and description on one baseline (the Combobox option pattern): the label keeps its width, the description truncates first. */
export const menuTextVariants: StaticVariantFn = cva('flex min-w-0 flex-1 items-baseline gap-8');

export const menuDescriptionVariants: StaticVariantFn = cva(
  'min-w-0 truncate text-caption text-text-tertiary group-data-[selected]:not-group-data-[disabled]:text-text-secondary group-data-[disabled]:text-text-disabled',
);

/** Trailing meta text, shortcut chord or check, pushed to the end. Tertiary (the selected item keeps it); disabled colour. */
export const menuEndVariants: StaticVariantFn = cva(
  'ms-auto flex shrink-0 items-center gap-chips ps-12 text-small text-pretty text-text-tertiary group-data-[disabled]:text-text-disabled',
);

type MenuCheckVariantAxes = { end?: boolean };

/** The selection mark of a radio or checkbox item: a 16px box after the label (and after any end content) that holds the check when chosen and stays empty when not, so the end content lines up across the items. Secondary, as the chosen option check of Combobox and Select; disabled colour. */
export const menuCheckVariants: VariantFn<MenuCheckVariantAxes> = cva(
  'flex size-icon-body shrink-0 items-center justify-center text-text-secondary group-data-[disabled]:text-text-disabled [&_svg]:size-full',
  {
    variants: { end: { true: '', false: 'ms-auto' } },
    defaultVariants: { end: false },
  },
);

/** A 1px rule. The list gap spaces it symmetrically from the rows. */
export const menuSeparatorVariants: StaticVariantFn = cva('h-px w-full shrink-0 bg-border-subtle');

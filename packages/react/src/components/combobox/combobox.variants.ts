import { optionRowSize } from '../menu/menu.variants.ts';
import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type ComboboxVariantAxes = { mode?: 'inline' | 'popup'; size?: 'sm' | 'md' | 'lg' };

/**
 * The stack. The field the user sees takes variant and size: the search Input in inline mode, the PickerTrigger in
 * popup mode. The floating surface (the listbox in inline mode, the panel in popup mode) takes radius, and the popup panel
 * also takes shadow; nothing else changes its look. The field family sizes (32, 36, 40) and the option row sizes
 * share the same names, so a row lines up with its field.
 * inline mode: the Input, 6px, then the listbox. popup mode rendered in place: the trigger, then the panel below
 * (font picker; the gap steps with the size: sm 12, md 12, lg 16). Floating, the root holds only the trigger.
 */
export const comboboxVariants: VariantFn<ComboboxVariantAxes> = cva(
  'grid min-w-0 gap-8 outline-none',
  {
    variants: {
      mode: { inline: '', popup: 'gap-12' },
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { mode: 'popup', size: 'sm', className: 'gap-12' },
      { mode: 'popup', size: 'lg', className: 'gap-16' },
    ],
    defaultVariants: { mode: 'inline', size: 'md' },
  },
);

type ComboboxListboxVariantAxes = { mode?: 'inline' | 'popup'; grouped?: boolean };

/**
 * The listbox. inline mode: it is the menu surface itself (applied in the component), follows the input width and
 * scrolls past 220px. popup mode: a plain block inside a panel. Spacing above the list comes from the panel's flex gap.
 */
export const comboboxListboxVariants: VariantFn<ComboboxListboxVariantAxes> = cva('grid min-w-0', {
  variants: {
    mode: {
      // The floating list also stays inside the window when that leaves less than 220px.
      inline:
        'max-h-[min(var(--cs-size-listbox-max),var(--radix-popover-content-available-height,100dvh))] scroll-py-4 overflow-y-auto overscroll-contain',
      popup: '',
    },
    grouped: { true: 'gap-4', false: 'gap-options' },
  },
  defaultVariants: { mode: 'inline', grouped: false },
});

/** One group: heading, then its options 4px apart (the surface padding). */
export const comboboxGroupVariants: StaticVariantFn = cva('grid gap-options');

/**
 * Option state on top of the menu item anatomy: the chosen option takes the light fill-selected and keeps its text
 * colours, with a trailing check (owner 2026-11-12, as the menu item), never a coloured wash and never the focus ring.
 * Hover or highlight is the grey fill only (owner 2026-10-27: no outline); on the chosen option it is an overlay of
 * fill-hover over fill-selected. A disabled chosen option is surface-muted. The row is at least the menu item height and
 * grows with two-line content (renderOption). Applied after the menu item classes.
 */
export const comboboxOptionVariants: StaticVariantFn = cva([
  // Height, padding and gap come from the option row scale (menuItemVariants size = optionRowSize); the row grows from its
  // min-height with two-line content. Selected is the same fill-selected as Menu and Select.
  'px-option py-step-4',
  'data-[selected]:not-data-[disabled]:bg-fill-selected',
  'data-[selected]:not-data-[disabled]:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] data-[selected]:not-data-[disabled]:data-[highlighted]:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
  'data-[disabled]:data-[selected]:bg-surface-muted',
]);

/** Leading swatch, icon or tile: icons take the size of the option's text. Tertiary; secondary on the chosen option; disabled on a disabled option, which never takes the chosen colour. Direct icons only, so a tile keeps its own glyph size. */
export const comboboxLeadingVariants: StaticVariantFn = cva(
  'inline-flex shrink-0 items-center justify-center text-text-tertiary group-data-[selected]:not-group-data-[disabled]:text-text-secondary group-data-[disabled]:text-text-disabled [&>svg]:size-icon-body',
);

/** Label and description on one baseline (owner 2026-10-28, model menu): the label keeps its width, the description truncates first. */
export const comboboxTextVariants: StaticVariantFn = cva(
  'flex min-w-0 flex-1 items-baseline gap-chips',
);

export const comboboxLabelVariants: StaticVariantFn = cva('max-w-full shrink-0 truncate');

/** One-line summary after the label. Tertiary; secondary on the chosen option; disabled on a disabled option, which never takes the chosen colour. */
export const comboboxDescriptionVariants: StaticVariantFn = cva(
  'min-w-0 truncate text-caption text-text-tertiary group-data-[selected]:not-group-data-[disabled]:text-text-secondary group-data-[disabled]:text-text-disabled',
);

type ComboboxCheckVariantAxes = { end?: boolean; size?: 'sm' | 'md' | 'lg' };

/** Trailing check of the chosen option (secondary); it takes the end position when there is no meta. */
export const comboboxCheckVariants: VariantFn<ComboboxCheckVariantAxes> = cva(
  'inline-flex shrink-0 items-center text-text-secondary group-data-[disabled]:text-text-disabled',
  {
    variants: {
      end: { true: 'ms-auto', false: '' },
      size: {
        sm: '[&_svg]:size-icon-body',
        md: '[&_svg]:size-icon-body',
        lg: '[&_svg]:size-icon-body',
      },
    },
    defaultVariants: { end: true, size: 'md' },
  },
);

/** Right-aligned type or hint (color, dimension). Tertiary; secondary on the chosen option, and never on a disabled one. */
export const comboboxMetaVariants: StaticVariantFn = cva(
  'ms-auto shrink-0 text-caption tabular-nums text-text-tertiary group-data-[selected]:not-group-data-[disabled]:text-text-secondary',
);

/** Trailing badge (Project, Missing) of an option that is not chosen; the check takes its place on the chosen one. */
export const comboboxBadgeVariants: StaticVariantFn = cva('inline-flex shrink-0 items-center');

type ComboboxEmptyVariantAxes = { size?: 'sm' | 'md' | 'lg' };

export const comboboxEmptyVariants: VariantFn<ComboboxEmptyVariantAxes> = cva(
  'flex items-center px-option text-body text-pretty text-text-tertiary',
  {
    variants: {
      size: { sm: optionRowSize.sm, md: optionRowSize.md, lg: optionRowSize.lg },
    },
    defaultVariants: { size: 'md' },
  },
);

type ComboboxPanelVariantAxes = { inline?: boolean; width?: 'trigger' | 'content' };

/**
 * popup mode: the panel is the Menu surface (raised face, md corner, shadow md by default) holding the search, the listbox
 * and the footer. Parent gap owns the separation between search, listbox and footer. The panel is as wide as the trigger.
 */
export const comboboxPanelVariants: VariantFn<ComboboxPanelVariantAxes> = cva(
  'flex min-w-0 flex-col gap-8 p-tray',
  {
    variants: {
      // The panel is as wide as the trigger. In place there is no Radix trigger variable: it follows the width of the combobox, which is the trigger's.
      // In place the panel enters once it mounted (it is conditionally mounted, so it has no exit).
      inline: {
        true: 'w-full animate-enter enter-scale origin-top',
        // Floating, it stays inside the window and its list scrolls, so the search and the footer stay in view.
        false:
          'z-60 max-h-(--radix-popover-content-available-height) overflow-y-auto [&>[role=listbox]]:min-h-0 [&>[role=listbox]]:overflow-y-auto [&>[role=listbox]]:overscroll-contain',
      },
      // trigger (default): as wide as the trigger. content: as wide as the widest option, never narrower than the trigger and
      // never wider than the room the viewport leaves (popup panel only; in place the panel follows the combobox).
      width: {
        trigger: '',
        content: '',
      },
    },
    compoundVariants: [
      { inline: false, width: 'trigger', className: 'w-[var(--radix-popover-trigger-width)]' },
      {
        inline: false,
        width: 'content',
        className:
          'w-max min-w-[var(--radix-popover-trigger-width)] max-w-(--radix-popover-content-available-width)',
      },
    ],
    defaultVariants: { inline: false, width: 'trigger' },
  },
);

/** The search Input wrapper inside the popup panel (spaced by the panel's flex gap). */
export const comboboxSearchVariants: StaticVariantFn = cva('text-body');

/** Footer rows after the listbox, 2px apart and 2px under it. */
export const comboboxFooterVariants: StaticVariantFn = cva('grid gap-options');

type ComboboxRowVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/**
 * A footer action row (model menu "Connect provider…"): the option box in tertiary text. It is a Tab stop, so focus
 * draws the ring.
 */
export const comboboxRowVariants: VariantFn<ComboboxRowVariantAxes> = cva(
  [
    'flex w-full min-w-0 cursor-pointer items-center rounded-sm text-left text-body text-text-tertiary outline-none',
    'hover:bg-fill-hover focus-visible:bg-fill-hover focus-visible:focus-ring transition-control press',
  ],
  {
    variants: {
      size: { sm: optionRowSize.sm, md: optionRowSize.md, lg: optionRowSize.lg },
    },
    defaultVariants: { size: 'md' },
  },
);

type ComboboxRowLabelVariantAxes = { shimmer?: boolean };

/**
 * The row label. shimmer (owner 2026-10-28, model menu): the shimmer sweeps the tertiary label, so the row reads as an
 * action waiting to happen rather than a disabled option (flags.agent shimmer=true). Reduced motion stops the sweep.
 */
export const comboboxRowLabelVariants: VariantFn<ComboboxRowLabelVariantAxes> = cva(
  'min-w-0 truncate',
  {
    variants: { shimmer: { true: 'shimmer', false: '' } },
    defaultVariants: { shimmer: false },
  },
);

/**
 * 18px tile with one centred capital or a 12px glyph, on the track fill with a secondary glyph. Disabled fill and text on a
 * disabled option.
 */
export const comboboxTileVariants: StaticVariantFn = cva(
  'inline-grid size-check shrink-0 place-items-center rounded-sm bg-surface-muted text-caption font-medium text-text-secondary group-data-[disabled]:bg-surface-muted group-data-[disabled]:text-text-disabled [&_svg]:size-icon-xs',
);

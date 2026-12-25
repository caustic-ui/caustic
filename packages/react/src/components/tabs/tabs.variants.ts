import { cva } from 'class-variance-authority';
import type { IndicatorShape } from '../../hooks/use-indicator.ts';
import { gapClass, radiusClass, type Size, type Gap, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// Axes (FOUNDATION D8). Tabs are not floating, so they take no elevation.
// variant underline (default): text tabs on a hairline, one 1.5px bar under the selected tab.
// variant soft: clean rounded-md Polar soft tabs (pass radius="full" for pills). The selected tab takes ink (text).

const TABS_VARIANTS = ['underline', 'soft'] as const;
export type TabsVariant = (typeof TABS_VARIANTS)[number];
/** Trigger heights: sm 28, md 34 (tab-h, default), lg 40. There is no xs or xl. */
export type TabsSize = Extract<Size, 'sm' | 'md' | 'lg'>;

// The root sets the --tab-* slots of the selected tab: bar (the underline and the sliding thumb), soft (pill fill) and text.
// Tabs carry no status colour.
export const tabsRootClass =
  'flex flex-col [--tab-bar:var(--cs-color-surface-inverse)] [--tab-soft:var(--cs-color-fill-selected)] [--tab-text:var(--cs-color-text)]';

type TabsListVariantAxes = { variant?: TabsVariant; gap?: Gap };

// relative: the sliding thumb is drawn in the list, under the triggers. group/tabs-list: the moving state (data-moving).
export const tabsListVariants: VariantFn<TabsListVariantAxes> = cva(
  'relative group/tabs-list flex',
  {
    variants: {
      variant: {
        // The track line is a half-pixel hairline: one device pixel on a 2x screen, so it reads thinner than the 1.5px bar.
        underline: 'border-b-[0.5px] border-border-subtle',
        soft: '',
      },
      // Space between triggers (D8 gap axis). auto: 24 on underline, 4 between pills.
      gap: gapClass,
    },
    compoundVariants: [
      { gap: 'auto', variant: 'underline', className: 'gap-24' },
      { gap: 'auto', variant: 'soft', className: 'gap-4' },
    ],
    defaultVariants: { variant: 'underline', gap: 'auto' },
  },
);

type TabsTriggerVariantAxes = {
  variant?: TabsVariant;
  size?: 'sm' | 'md' | 'lg';
  radius?: Radius;
};

export const tabsTriggerVariants: VariantFn<TabsTriggerVariantAxes> = cva(
  [
    'group relative inline-flex items-center gap-icon-text whitespace-nowrap font-ui text-text-secondary [:where(&)_svg]:shrink-0',
    'transition-control outline-none hover:text-text focus-visible:focus-ring',
    // Disabled is colour and the ink drops: the stacked disabled + active rule (0,3,0) beats the active text, and the bar greys out.
    'data-[state=active]:text-text disabled:pointer-events-none disabled:text-text-disabled disabled:data-[state=active]:text-text-disabled',
  ],
  {
    variants: {
      // While the list slides its thumb (data-moving), a pill's selected fill is hidden at once (the thumb paints it) and
      // the pills do not transition. A disabled selected pill takes the disabled fill.
      variant: {
        // The label has no side padding, so the band sits outside the tab and the bar takes its colour (tabsIndicatorVariants).
        underline: 'focus-visible:shadow-none focus-visible:outline-offset-0',
        soft: 'px-16 hover:bg-fill-hover data-[state=active]:not-disabled:contrast-selected data-[state=active]:bg-(--tab-soft) data-[state=active]:text-(--tab-text) disabled:data-[state=active]:bg-surface-muted group-data-[moving]/tabs-list:transition-none group-data-[moving]/tabs-list:data-[state=active]:not-disabled:bg-transparent',
      },
      size: {
        sm: 'h-control-md text-small font-medium [:where(&)_svg]:size-icon-small',
        md: 'h-tab-h text-body font-medium [:where(&)_svg]:size-icon-body',
        lg: 'h-control-xl text-body font-medium [:where(&)_svg]:size-icon-body',
      },
      // The soft tab corner. Underline tabs draw none: the list passes 'none' for them.
      radius: radiusClass,
    },
    defaultVariants: { variant: 'underline', size: 'md', radius: 'md' },
  },
);

/** The count after the label: a small surface-muted pill (full radius, 8px inline padding), so it reads as a count, not
 *  part of the name. Tertiary numerals; text.disabled when the tab is disabled. */
export const tabsCountVariants: StaticVariantFn = cva(
  'inline-flex items-center rounded-full bg-surface-muted px-chip text-caption tabular-nums text-text-secondary group-disabled:text-text-disabled',
);

type TabsIndicatorVariantAxes = { variant?: TabsVariant };

/** The 1.5px bar under each underline tab, on the list hairline. The selected tab shows it; hovering an unselected tab shows
 *  it in border as a hint that it is clickable. On a focused tab the bar takes the colour of the focus band, so the two are one line. While the list slides its thumb, no bar of its own is shown, so the
 *  thumb is the only bar. */
export const tabsIndicatorVariants: VariantFn<TabsIndicatorVariantAxes> = cva(
  'absolute inset-x-0 -bottom-[0.5px] h-[1.5px] rounded-full bg-(--tab-bar) opacity-0 transition-[opacity,background-color] duration-base ease-out group-focus-visible:bg-focus-ring group-data-[state=active]:opacity-100 group-data-[state=inactive]:group-hover:bg-border group-data-[state=inactive]:group-hover:opacity-100 group-disabled:bg-text-disabled group-data-[moving]/tabs-list:transition-none group-data-[moving]/tabs-list:group-data-[state=active]:opacity-0',
  {
    variants: { variant: { underline: '', soft: 'hidden' } },
    defaultVariants: { variant: 'underline' },
  },
);

type TabsThumbVariantAxes = { look?: TabsVariant; shape?: IndicatorShape };

/**
 * The sliding thumb of the list: the bar of an underline list, or the fill of a selected pill, drawn once under the
 * triggers at the selected tab's box (--thumb-* from useIndicator). Invisible at rest, where the tab draws its own look.
 * While the list has data-moving it is opaque and slides; after the move it stays opaque until the tab's own look is back
 * (the opacity delay), so nothing flickers. A disabled selected tab takes the disabled look.
 * For soft tabs, shape selects rounded-full / rounded-none explicitly so circular pills skip base.css's squircle rule.
 */
export const tabsThumbVariants: VariantFn<TabsThumbVariantAxes> = cva(
  [
    'pointer-events-none absolute opacity-0',
    '[transition-property:translate,width,height,opacity] ease-snappy',
    '[transition-duration:var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-snappy),var(--cs-duration-instant)]',
    '[transition-delay:var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-instant),var(--cs-duration-quick)]',
    'group-data-[moving]/tabs-list:opacity-100 group-data-[moving]/tabs-list:[transition-delay:var(--cs-duration-instant)]',
  ],
  {
    variants: {
      look: {
        underline:
          '-bottom-[0.5px] left-0 h-[1.5px] w-(--thumb-w) translate-x-(--thumb-x) rounded-full bg-(--tab-bar) group-has-[[role=tab][data-state=active]:disabled]/tabs-list:bg-text-disabled',
        soft: 'top-0 left-0 h-(--thumb-h) w-(--thumb-w) translate-x-(--thumb-x) translate-y-(--thumb-y) bg-(--tab-soft) group-has-[[role=tab][data-state=active]:disabled]/tabs-list:bg-surface-muted group-has-[[role=tab][data-state=active]:disabled]/tabs-list:shadow-none',
      },
      shape: {
        squircle: '',
        full: '',
        none: '',
      },
    },
    compoundVariants: [
      { look: 'soft', shape: 'squircle', className: 'rounded-(--thumb-r)' },
      { look: 'soft', shape: 'full', className: 'rounded-full' },
      { look: 'soft', shape: 'none', className: 'rounded-none' },
    ],
    defaultVariants: { look: 'underline', shape: 'full' },
  },
);

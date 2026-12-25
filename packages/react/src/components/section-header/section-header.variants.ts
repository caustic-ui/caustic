import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type SectionHeaderVariantAxes = { divided?: boolean };

// Layout and typography only: no band or radius. size steps the title (sm title-sm, md title, lg title-lg),
// the count and the description. divided draws the divider token (shadow-divider) under the header, with the divider role (24) between the text and the line.

export const sectionHeaderVariants: VariantFn<SectionHeaderVariantAxes> = cva('flex w-full', {
  variants: { divided: { true: 'pb-divider shadow-divider', false: '' } },
  defaultVariants: { divided: false },
});

type SectionHeaderLayoutAxes = { layout?: 'beside' | 'stacked' };

/**
 * The text and the action. The DOM order is always title, description, action.
 * - beside: a grid that puts the action on the row of the title; the description runs under both.
 * - stacked: the action follows the description. Also the layout of a header without an action. The second column holds
 *   nothing: it counts the width of the action into the widest size of the header, so a parent as wide as its content can
 *   grow back to the width where the action fits.
 */
export const sectionHeaderRow: VariantFn<SectionHeaderLayoutAxes> = cva(
  'grid min-w-0 flex-1 gap-x-header-items',
  {
    variants: {
      layout: {
        // The action column has no least width, so a header never holds its parent open and always gets to stack.
        beside: 'grid-cols-[1fr_minmax(0,max-content)] gap-y-title-desc',
        stacked: 'grid-cols-[1fr_minmax(0,var(--section-header-action,0px))] gap-y-header-items',
      },
    },
    defaultVariants: { layout: 'stacked' },
  },
);

/** Eyebrow, title and description. Beside the action they are cells of the row's grid; only the title shares its row. */
export const sectionHeaderText: VariantFn<SectionHeaderLayoutAxes> = cva('', {
  variants: {
    layout: {
      beside:
        'contents [&>*]:col-span-full [&>[data-slot=section-header-heading]]:col-span-1 [&>[data-slot=section-header-heading]]:col-start-1 [&>[data-slot=section-header-heading]]:self-center',
      stacked: 'col-span-full flex min-w-0 flex-col gap-title-desc',
    },
  },
  defaultVariants: { layout: 'stacked' },
});

/** The kicker: always muted (text-tertiary), uppercase caption type with widened Latin tracking (0em in Korean via tracking-kicker / .cs-caption). */
export const sectionHeaderEyebrow: StaticVariantFn = cva(
  'cs-caption font-medium tracking-kicker text-text-tertiary',
);

type SectionHeaderTitleVariantAxes = { size?: 'sm' | 'md' | 'lg' };

export const sectionHeaderTitle: VariantFn<SectionHeaderTitleVariantAxes> = cva(
  'font-ui text-text text-balance',
  {
    variants: {
      size: {
        sm: 'text-title-sm font-medium',
        md: 'text-title font-normal',
        lg: 'text-title-lg font-normal',
      },
    },
    defaultVariants: { size: 'sm' },
  },
);

type SectionHeaderDescriptionVariantAxes = { size?: 'sm' | 'md' | 'lg' };

export const sectionHeaderDescription: VariantFn<SectionHeaderDescriptionVariantAxes> = cva(
  'max-w-measure-body font-ui text-pretty text-text-secondary',
  {
    variants: { size: { sm: 'text-body', md: 'text-body', lg: 'text-prose' } },
    defaultVariants: { size: 'sm' },
  },
);

type SectionHeaderCountVariantAxes = { size?: 'sm' | 'md' | 'lg' };

/** The count after the title: regular weight, tabular numerals, text-tertiary, one step below the title on the same baseline. */
export const sectionHeaderCount: VariantFn<SectionHeaderCountVariantAxes> = cva(
  'flex-none font-ui font-normal tabular-nums text-text-tertiary',
  {
    variants: { size: { sm: 'text-body', md: 'text-body', lg: 'text-prose' } },
    defaultVariants: { size: 'sm' },
  },
);

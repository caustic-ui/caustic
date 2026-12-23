import { cva } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type SectionHeaderVariantAxes = { divided?: boolean };

// Layout and typography only: no band or radius. size steps the title (sm title-sm, md title, lg title-lg),
// the count and the description. divided draws the divider token (shadow-divider) under the header, with the divider role (24) between the text and the line.

export const sectionHeaderVariants: VariantFn<SectionHeaderVariantAxes> = cva('flex w-full', {
  variants: { divided: { true: 'pb-divider shadow-divider', false: '' } },
  defaultVariants: { divided: false },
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

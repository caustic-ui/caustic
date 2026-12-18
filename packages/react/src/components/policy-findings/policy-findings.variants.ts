import { cva, type VariantProps } from 'class-variance-authority';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

/**
 * The panel content: summary, then the findings, 14px apart. A bare column (the ghost look only; there is no panel face).
 * size steps the finding rows (policyFindingsFindingVariants); the severity belongs to each row (policyFindingsSeverityVariants).
 */
export const policyFindingsVariants: StaticVariantFn = cva(
  'grid gap-14 font-ui text-body text-text',
);

/** Counts: a wrapping row of three Chip sm. */
export const policyFindingsSummaryVariants: StaticVariantFn = cva(
  'flex flex-wrap items-center gap-inline',
);

/** The ul: list style removed. */
export const policyFindingsListVariants: StaticVariantFn = cva('m-0 list-none p-0');

type PolicyFindingsFindingVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * One finding: line / 1fr / auto, no rule between rows (owner 2026-10-28): the block padding separates them.
 * The severity line stretches the row; the action cell centres. size steps the block padding and type:
 * xs 6 / ui-xs, sm 8 / ui-sm, md 10 / ui-dense, lg 12 / ui (the title follows).
 * The rows of one check enter as a group: rise and stagger by their index (set by PolicyFindings).
 */
export const policyFindingsFindingVariants: VariantFn<PolicyFindingsFindingVariantAxes> = cva(
  'grid grid-cols-[auto_1fr_auto] items-stretch gap-12 text-text animate-rise stagger',
  {
    variants: {
      size: {
        xs: 'py-6 text-caption',
        sm: 'py-8 text-small font-medium',
        md: 'py-10 text-body',
        lg: 'py-12 text-body',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type PolicyFindingsSeverityVariantAxes = { severity?: 'error' | 'warning' | 'pass' };

/**
 * Severity mark: a 3px line at the row start, full height, in the status solid colour (proposal A). The glyph is
 * not drawn; the visually hidden word still names the severity.
 */
export const policyFindingsSeverityVariants: VariantFn<PolicyFindingsSeverityVariantAxes> = cva(
  'w-severity-w self-stretch rounded-full [&_svg]:hidden',
  {
    variants: {
      severity: {
        error: 'bg-danger-solid',
        warning: 'bg-warning-solid',
        pass: 'bg-success-solid',
      },
    },
    defaultVariants: { severity: 'error' },
  },
);
export type PolicyFindingsVariantProps = VariantProps<typeof policyFindingsSeverityVariants>;

export const policyFindingsBodyVariants: StaticVariantFn = cva('grid min-w-0 content-center gap-2');

type PolicyFindingsTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Title: the list title role (ui-md at md), stepped with size. */
export const policyFindingsTitleVariants: VariantFn<PolicyFindingsTitleVariantAxes> = cva(
  'font-medium text-text',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-body font-medium',
        md: 'text-body font-medium',
        lg: 'text-body font-medium',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type PolicyFindingsLocationVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Where it applies: the regular-weight footnote in tertiary, under the title. */
export const policyFindingsLocationVariants: VariantFn<PolicyFindingsLocationVariantAxes> = cva(
  'font-normal text-text-tertiary',
  {
    variants: {
      size: { xs: 'text-caption', sm: 'text-caption', md: 'text-small', lg: 'text-small' },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The action cell: centred in the row; the consumer passes a small soft Button (xs). */
export const policyFindingsActionVariants: StaticVariantFn = cva('flex items-center self-center');

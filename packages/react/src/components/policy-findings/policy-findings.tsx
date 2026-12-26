'use client';
import { Check, TriangleAlert, X } from '../../icons/index.ts';
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { Size } from '../../lib/common-props.ts';
import { Chip } from '../chip/chip.tsx';
import {
  policyFindingsActionVariants,
  policyFindingsBodyVariants,
  policyFindingsFindingVariants,
  policyFindingsListVariants,
  policyFindingsLocationVariants,
  policyFindingsSeverityVariants,
  policyFindingsSummaryVariants,
  policyFindingsTitleVariants,
  policyFindingsVariants,
  type PolicyFindingsVariantProps,
} from './policy-findings.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

type Severity = 'error' | 'warning' | 'pass';

/** The hidden word of each severity, for a screen reader; sighted readers see the colour and the mark. */
export interface PolicyFindingsLabels {
  error: string;
  warning: string;
  pass: string;
}

const DEFAULT_LABELS: PolicyFindingsLabels = { error: 'Error', warning: 'Warning', pass: 'Pass' };

const ListContext = createContext<{ size: Exclude<Size, 'xl'>; labels: PolicyFindingsLabels }>({
  size: 'md',
  labels: DEFAULT_LABELS,
});

/** The bare column that holds the parts: the root is only layout, so a summary and a list can be placed in it together or each on its own. */
export type PolicyFindingsProps = ComponentProps<'div'>;

export interface PolicyFindingsSummaryProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Counts shown in the summary chips. */
  counts: { errors: number; warnings: number; passes: number };
  /** Visible text of a chip, count included ("2 warnings"). Unset, a chip shows the mark of its severity and the number. */
  countLabel?: (severity: 'error' | 'warning' | 'pass', count: number) => string;
  /** Hidden word before the number while countLabel is unset; a key left out keeps its English default (Error, Warning, Pass). */
  labels?: Partial<PolicyFindingsLabels>;
  /** Names the three counts as a group; unset, they are no group. */
  'aria-label'?: string;
}

export interface PolicyFindingsListProps extends ComponentProps<'ul'> {
  /** Type and block padding of the finding rows: xs, sm, md (default), lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Hidden severity word before each title; a key left out keeps its English default (Error, Warning, Pass). */
  labels?: Partial<PolicyFindingsLabels>;
  /** PolicyFindingsItem rows: violations first, passes last. */
  children?: ReactNode;
}

export interface PolicyFindingsItemProps
  extends Omit<ComponentProps<'li'>, 'title'>, PolicyFindingsVariantProps {
  // severity (error, warning, pass) is a row prop: it comes from PolicyFindingsVariantProps.
  /** Finding title. */
  title: ReactNode;
  /** Where it applies. */
  location: ReactNode;
  /** A small soft Button (xs) at the end, centred in the row; leave it out for a pass. */
  action?: ReactNode;
}

const GLYPH = { error: X, warning: TriangleAlert, pass: Check } as const;
const TONE = { error: 'danger', warning: 'warning', pass: 'success' } as const;

/** The result of the policy check, as a bare column. Put a PolicyFindingsSummary and a PolicyFindingsList inside, or use either one alone. */
export function PolicyFindings({ className, ...props }: PolicyFindingsProps): JSX.Element {
  return (
    <div
      data-slot="policy-findings"
      className={cn(policyFindingsVariants(), className)}
      {...props}
    />
  );
}

/** The counts of errors, warnings and passes as three chips: the mark of the severity and the number, or the text of countLabel. */
export function PolicyFindingsSummary({
  counts,
  countLabel,
  labels,
  className,
  ...props
}: PolicyFindingsSummaryProps): JSX.Element {
  const words = { ...DEFAULT_LABELS, ...labels };
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;
  const chip = (severity: Severity, count: number) => {
    const Glyph = GLYPH[severity];
    return countLabel ? (
      <Chip tone={TONE[severity]} size="sm">
        {countLabel(severity, count)}
      </Chip>
    ) : (
      <Chip tone={TONE[severity]} size="sm" icon={<Glyph />}>
        <span className="sr-only">{words[severity]}: </span>
        {count}
      </Chip>
    );
  };
  return (
    <div
      data-slot="policy-findings-summary"
      role={named ? 'group' : undefined}
      className={cn(policyFindingsSummaryVariants(), className)}
      {...props}
    >
      {chip('error', counts.errors)}
      {chip('warning', counts.warnings)}
      {chip('pass', counts.passes)}
    </div>
  );
}

/** The findings, one PolicyFindingsItem per row. Size steps every row; the rows enter with a stagger by their index. */
export function PolicyFindingsList({
  size = 'md',
  labels,
  className,
  children,
  ...props
}: PolicyFindingsListProps): JSX.Element {
  const context = useMemo(
    () => ({ size, labels: { ...DEFAULT_LABELS, ...labels } }),
    [size, labels],
  );
  return (
    <ListContext.Provider value={context}>
      <ul
        data-slot="policy-findings-list"
        role="list"
        className={cn(policyFindingsListVariants(), className)}
        {...props}
      >
        {Children.map(children, (child, i) =>
          isValidElement<{ style?: CSSProperties }>(child)
            ? cloneElement(child, {
                style: { ...cssVars({ '--cs-stagger-index': i }), ...child.props.style },
              })
            : child,
        )}
      </ul>
    </ListContext.Provider>
  );
}

/** One finding: a severity mark, the title with where it happens, and an optional action. */
export function PolicyFindingsItem({
  severity,
  title,
  location,
  action,
  className,
  ...props
}: PolicyFindingsItemProps): JSX.Element {
  const Glyph = GLYPH[severity ?? 'error'];
  const { size, labels } = useContext(ListContext);
  return (
    <li
      data-slot="policy-findings-finding"
      data-severity={severity ?? 'error'}
      className={cn(policyFindingsFindingVariants({ size }), className)}
      {...props}
    >
      <span
        data-slot="policy-findings-severity"
        className={policyFindingsSeverityVariants({ severity })}
      >
        <Glyph aria-hidden />
        <span className="sr-only">{labels[severity ?? 'error']}</span>
      </span>
      <div data-slot="policy-findings-body" className={policyFindingsBodyVariants()}>
        <b data-slot="policy-findings-title" className={policyFindingsTitleVariants({ size })}>
          {title}
        </b>
        <div
          data-slot="policy-findings-location"
          className={policyFindingsLocationVariants({ size })}
        >
          {location}
        </div>
      </div>
      {action !== null && action !== undefined && (
        <div data-slot="policy-findings-action" className={policyFindingsActionVariants()}>
          {action}
        </div>
      )}
    </li>
  );
}

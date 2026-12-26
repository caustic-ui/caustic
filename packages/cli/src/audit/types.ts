import type { AuditRuleId, CheckSeverity } from '@caustic-ui/catalog';

export type AuditTheme = 'light' | 'dark';

/** What one rule found on one page: the element, what was measured and what to do. */
export type RawAuditFinding = {
  rule: AuditRuleId;
  /** Index of the element in the snapshot. */
  node: number;
  message: string;
  fix: string;
  measured: Record<string, number | string>;
};

export type AuditFinding = {
  rule: AuditRuleId;
  severity: CheckSeverity;
  url: string;
  /** The size of the window it was measured at, as `1440x900`. */
  viewport: string;
  /** The themes that show it. */
  themes: AuditTheme[];
  /** A CSS selector that finds the element in the browser's dev tools. */
  selector: string;
  /** The element in words: its slot or tag and its label. */
  element: string;
  measured: Record<string, number | string>;
  message: string;
  fix: string;
  docs: string;
};

/** Whether a rule ran on one page at one size, and why not. */
export type AuditRuleRun = {
  rule: AuditRuleId;
  url: string;
  viewport: string;
} & ({ status: 'ran' } | { status: 'skipped'; reason: string });

export type AuditSummary = {
  pages: number;
  errors: number;
  warnings: number;
  advisory: number;
};

export type AuditResult = {
  findings: AuditFinding[];
  summary: AuditSummary;
  /** Every rule on every page and size, with the reason when it did not run. */
  rules: AuditRuleRun[];
  /** What the person should know about the open tab afterwards. Left out when there is nothing. */
  notices?: string[];
};

/** A problem outside the page under audit: no browser, no answer from the URL, a bad option. Exit code 2. */
export class AuditError extends Error {}

/** The first line of an error that is not empty. */
export const firstLine = (e: unknown): string =>
  (e instanceof Error ? e.message : String(e)).split('\n').find((l) => l.trim()) ?? '';

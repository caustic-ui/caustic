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

export type AuditSummary = {
  pages: number;
  errors: number;
  warnings: number;
  advisory: number;
};

/** A problem outside the page under audit: no browser, no answer from the URL, a bad option. Exit code 2. */
export class AuditError extends Error {}

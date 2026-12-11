// What the site says about the library, read from packages/catalog/generated/bundles/site-meta.json (written by
// `pnpm site-meta`, checked by `pnpm site-meta:check`). Use these values instead of hand-written counts.
import siteMetaJson from '../../../packages/catalog/generated/bundles/site-meta.json';

export type SiteMetaSeverity = 'error' | 'warning' | 'advisory';
export type SiteMetaFinding = {
  readonly line: number;
  readonly rule: string;
  readonly severity: SiteMetaSeverity;
  readonly message: string;
};
export type SiteMetaDriftFile = {
  /** Repo-relative path, e.g. apps/docs/src/pages/site/screens/billing.drift.tsx. */
  readonly file: string;
  readonly errors: number;
  readonly warnings: number;
  /** Sorted by line. */
  readonly findings: readonly SiteMetaFinding[];
};
export type SiteMeta = {
  /** @caustic-ui/react version. */
  readonly version: string;
  /** Public (scope "core") components in the catalog. */
  readonly publicComponentCount: number;
  readonly archetypeCount: number;
  readonly checkRuleCount: number;
  readonly iconCount: number;
  /** MCP tool names, in the order `caustic mcp` lists them. */
  readonly mcpTools: readonly string[];
  /** `caustic check` findings for each drift screen, sorted by file. */
  readonly driftFindings: readonly SiteMetaDriftFile[];
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isSeverity = (v: unknown): v is SiteMetaSeverity =>
  v === 'error' || v === 'warning' || v === 'advisory';
const isFinding = (v: unknown): v is SiteMetaFinding =>
  isRecord(v) &&
  isCount(v.line) &&
  typeof v.rule === 'string' &&
  isSeverity(v.severity) &&
  typeof v.message === 'string';
const isDriftFile = (v: unknown): v is SiteMetaDriftFile =>
  isRecord(v) &&
  typeof v.file === 'string' &&
  isCount(v.errors) &&
  isCount(v.warnings) &&
  Array.isArray(v.findings) &&
  v.findings.every(isFinding);

function isSiteMeta(v: unknown): v is SiteMeta {
  return (
    isRecord(v) &&
    typeof v.version === 'string' &&
    isCount(v.publicComponentCount) &&
    isCount(v.archetypeCount) &&
    isCount(v.checkRuleCount) &&
    isCount(v.iconCount) &&
    Array.isArray(v.mcpTools) &&
    v.mcpTools.every((t) => typeof t === 'string') &&
    Array.isArray(v.driftFindings) &&
    v.driftFindings.every(isDriftFile)
  );
}

const raw: unknown = siteMetaJson;
if (!isSiteMeta(raw))
  throw new Error(
    'packages/catalog/generated/bundles/site-meta.json does not match the site-meta shape. Rebuild it with `pnpm site-meta`.',
  );
export const SITE_META: SiteMeta = raw;

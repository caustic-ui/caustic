// Generates packages/catalog/generated/bundles/site-meta.json: the numbers and lists the docs site prints about the
// library (version, public component count, archetypes, check rules, icons, MCP tools) and the real `caustic check`
// findings for the drift screens (apps/docs/src/pages/site/screens/*.drift.tsx). Every value is read from code, so the
// site never carries a hand-written count. Lives in gateway, not in the catalog pipeline, because it reads the CLI.
//   pnpm site-meta          write the file
//   pnpm site-meta:check    write nothing; exit 1 when the file is missing or stale
// Run after `pnpm catalog`: counts and findings read packages/catalog/generated/bundles/catalog.json.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECK_RULES, type Catalog, type CheckSeverity } from '@caustic-ui/catalog';
import { run as runCheck } from '@caustic-ui/cli/check';
import { TOOLS } from '@caustic-ui/cli/mcp';
import { iconMeta } from '@caustic-ui/icons/meta';
import { root } from './paths.ts';

export type SiteMetaFinding = {
  line: number;
  rule: string;
  severity: CheckSeverity;
  message: string;
};
export type SiteMetaDriftFile = {
  file: string;
  errors: number;
  warnings: number;
  findings: SiteMetaFinding[];
};
export type SiteMeta = {
  version: string;
  publicComponentCount: number;
  archetypeCount: number;
  checkRuleCount: number;
  iconCount: number;
  mcpTools: string[];
  driftFindings: SiteMetaDriftFile[];
};

export const siteMetaFile: string = join(root, 'packages/catalog/generated/bundles/site-meta.json');
export const driftScreensDir: string = join(root, 'apps/docs/src/pages/site/screens');
const catalogFile = join(root, 'packages/catalog/generated/bundles/catalog.json');

const posixRel = (abs: string): string => relative(root, abs).split('\\').join('/');

/** The drift screens, repo-relative and sorted. */
export function driftScreenFiles(): string[] {
  return readdirSync(driftScreensDir)
    .filter((f) => f.endsWith('.drift.tsx'))
    .toSorted()
    .map((f) => posixRel(join(driftScreensDir, f)));
}

function readCatalog(): Catalog {
  if (!existsSync(catalogFile))
    throw new Error(`${posixRel(catalogFile)} is missing: run \`pnpm catalog\` first.`);
  return JSON.parse(readFileSync(catalogFile, 'utf8'));
}

export async function buildSiteMeta(): Promise<SiteMeta> {
  const catalog = readCatalog();
  const reactPkg: { version: string } = JSON.parse(
    readFileSync(join(root, 'packages/react/package.json'), 'utf8'),
  );
  const files = driftScreenFiles();
  if (!files.length) throw new Error(`no *.drift.tsx files in ${posixRel(driftScreensDir)}`);
  const { findings } = await runCheck(files, { cwd: root }, catalog);
  const driftFindings = files.map((file): SiteMetaDriftFile => {
    const own = findings
      .filter((f) => f.file === file)
      .toSorted((a, b) => a.line - b.line || a.column - b.column || a.rule.localeCompare(b.rule));
    return {
      file,
      errors: own.filter((f) => f.severity === 'error').length,
      warnings: own.filter((f) => f.severity === 'warning').length,
      findings: own.map((f) => ({
        line: f.line,
        rule: f.rule,
        severity: f.severity,
        message: f.message,
      })),
    };
  });
  return {
    version: reactPkg.version,
    publicComponentCount: Object.values(catalog.components).filter((c) => c.scope === 'core')
      .length,
    archetypeCount: catalog.archetypes.length,
    checkRuleCount: CHECK_RULES.length,
    iconCount: iconMeta.length,
    mcpTools: TOOLS.map((t) => t.name),
    driftFindings,
  };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = `${JSON.stringify(await buildSiteMeta(), null, 2)}\n`;
  const current = existsSync(siteMetaFile) ? readFileSync(siteMetaFile, 'utf8') : undefined;
  const label = posixRel(siteMetaFile);
  if (process.argv.includes('--check')) {
    if (current !== text) {
      process.stderr.write(`site-meta:check failed: ${label} is stale (run pnpm site-meta)\n`);
      process.exit(1);
    }
    process.stderr.write(`site-meta:check ok (${label})\n`);
  } else {
    if (current !== text) writeFileSync(siteMetaFile, text);
    process.stderr.write(`site-meta: ${current === text ? 'up to date' : 'wrote'} ${label}\n`);
  }
}

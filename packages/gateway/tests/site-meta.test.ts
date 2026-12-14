// site-meta.json must agree with the live sources it summarises, and with a fresh build.
//   tsx --test packages/gateway/tests/site-meta.test.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { CHECK_RULES, type Catalog } from '@caustic-ui/catalog';
import { TOOLS } from '@caustic-ui/cli/mcp';
import { iconCount, iconMeta } from '@caustic-ui/icons/meta';
import { root } from '../src/paths.ts';
import { buildSiteMeta, driftScreenFiles, siteMetaFile, type SiteMeta } from '../src/site-meta.ts';

const readJson = (f: string): unknown => JSON.parse(readFileSync(f, 'utf8'));
const meta: SiteMeta = JSON.parse(readFileSync(siteMetaFile, 'utf8'));
const catalog: Catalog = JSON.parse(
  readFileSync(join(root, 'packages/catalog/generated/bundles/catalog.json'), 'utf8'),
);

void test('counts match the live sources', () => {
  const reactPkg = readJson(join(root, 'packages/react/package.json'));
  assert.ok(typeof reactPkg === 'object' && reactPkg !== null && 'version' in reactPkg);
  assert.equal(meta.version, reactPkg.version);
  assert.equal(
    meta.publicComponentCount,
    Object.values(catalog.components).filter((c) => c.scope === 'core').length,
  );
  assert.ok('tree' in catalog.components, 'Tree is in the catalog');
  assert.equal(meta.archetypeCount, catalog.archetypes.length);
  assert.equal(meta.checkRuleCount, CHECK_RULES.length);
  assert.equal(meta.iconCount, iconMeta.length);
  assert.equal(meta.iconCount, iconCount);
  assert.deepEqual(
    meta.mcpTools,
    TOOLS.map((t) => t.name),
  );
});

void test('every drift screen has real findings, sorted and totalled', () => {
  assert.deepEqual(
    meta.driftFindings.map((d) => d.file),
    driftScreenFiles(),
  );
  for (const d of meta.driftFindings) {
    assert.ok(d.findings.length > 0, `${d.file} has no findings`);
    assert.ok(!d.file.startsWith('/'), `${d.file} must be repo-relative`);
    assert.equal(d.errors, d.findings.filter((f) => f.severity === 'error').length, d.file);
    assert.equal(d.warnings, d.findings.filter((f) => f.severity === 'warning').length, d.file);
    const lines = d.findings.map((f) => f.line);
    assert.deepEqual(
      lines,
      lines.toSorted((a, b) => a - b),
      `${d.file} findings are sorted by line`,
    );
  }
});

void test('site-meta.json is up to date (pnpm site-meta)', async () => {
  assert.deepEqual(meta, await buildSiteMeta());
});

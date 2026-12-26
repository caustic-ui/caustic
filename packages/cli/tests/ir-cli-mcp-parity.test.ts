// Automated contract-verification & drift-prevention suite across:
//   @caustic-ui/ir -> @caustic-ui/tokens -> @caustic-ui/catalog -> @caustic-ui/cli & MCP -> docs/READMEs.
// Fails CI whenever IR enums, IR bundles, Tailwind-compiled token utilities, generated CSS skip headers,
// check rules/predicates, catalog specs, or public package READMEs drift out of sync.
//   pnpm -s test:catalog
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_FAMILIES,
  AUDIT_RULE_IDS,
  AUDIT_RULES,
  CANONICAL_ELEVATION_KEYS,
  CHECK_RULE_IDS,
  FONT_SETUP,
  SCROLL_MODELS,
  SECTION_PLACES,
  SURFACE_MODES,
  designGrammar,
  gapPx,
  hasTopPadding,
  uniformPadPx,
} from '@caustic-ui/catalog';
import { AUDIT_THEMES } from '../src/audit/index.ts';
import { analyzeCssFile } from '../src/check/css.ts';
import { run as runCheck } from '../src/check/index.ts';
import { loadTheme } from '../src/check/theme.ts';
import { ARCHETYPE_UNITS } from '../src/archetypes.ts';
import { SCOPES } from '../src/discover.ts';
import { FONT_MODES, fontSetupGuidance } from '../src/fonts.ts';
import { iconsBundleFacetEnums } from '../src/icons.ts';
import { grammarDomainNames, readGrammarJson } from '../src/info.ts';
import { semanticValuesData } from '../src/values.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(repo, 'packages/cli/src/bin.ts');
const bundlesDir = join(repo, 'packages/catalog/generated/bundles');
const catalog = testCatalog();

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function propEnum(schema: unknown, propName: string): string[] | undefined {
  if (!isRecord(schema) || !isRecord(schema.properties)) return undefined;
  const prop = schema.properties[propName];
  if (!isRecord(prop)) return undefined;
  if (Array.isArray(prop.enum) && prop.enum.every((x) => typeof x === 'string')) {
    return prop.enum;
  }
  if (
    isRecord(prop.items) &&
    Array.isArray(prop.items.enum) &&
    prop.items.enum.every((x) => typeof x === 'string')
  ) {
    return prop.items.enum;
  }
  return undefined;
}

function runCli(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const res = spawnSync(process.execPath, ['--no-deprecation', '--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: repo,
  });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

void describe('IR -> Catalog -> CLI -> MCP automated parity contracts', () => {
  let client: Client;

  before(async () => {
    client = new Client({ name: 'parity-test', version: '0.0.0' });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ['--no-deprecation', '--import', 'tsx', bin, 'mcp'],
        cwd: repo,
      }),
    );
  });

  after(async () => {
    await client.close();
  });

  void it('keeps MCP tool inputSchema enums 1:1 synchronized with @caustic-ui/ir and CLI SSOT', async () => {
    const { tools } = await client.listTools();
    const byName = new Map(tools.map((t) => [t.name, t.inputSchema]));

    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'unit'), [...ARCHETYPE_UNITS]);
    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'place'), [...SECTION_PLACES]);
    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'family'), [...ARCHETYPE_FAMILIES]);
    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'surface'), [...SURFACE_MODES]);
    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'density'), [...ARCHETYPE_DENSITIES]);
    assert.deepEqual(propEnum(byName.get('list_archetypes'), 'scroll'), [...SCROLL_MODELS]);

    assert.deepEqual(propEnum(byName.get('discover_components'), 'scope'), [...SCOPES]);
    assert.deepEqual(propEnum(byName.get('list_components'), 'scope'), [...SCOPES]);

    assert.deepEqual(propEnum(byName.get('grammar'), 'domain'), [
      ...Object.keys(designGrammar.domains),
      ...('pagePolicies' in designGrammar ? ['page-layout'] : []),
    ]);
    assert.deepEqual(
      propEnum(byName.get('grammar'), 'domain'),
      grammarDomainNames(readGrammarJson()),
    );
    assert.deepEqual(propEnum(byName.get('check'), 'rules'), [...CHECK_RULE_IDS]);
    assert.deepEqual(propEnum(byName.get('audit'), 'rules'), [...AUDIT_RULE_IDS]);
    assert.deepEqual(propEnum(byName.get('audit'), 'theme'), [...AUDIT_THEMES]);
    assert.deepEqual(
      AUDIT_RULES.map((r) => r.id),
      [...AUDIT_RULE_IDS],
    );
    assert.deepEqual(propEnum(byName.get('fonts'), 'mode'), [...FONT_MODES]);
    assert.deepEqual(propEnum(byName.get('tokens'), 'theme'), ['light', 'dark']);
    const iconFacets = iconsBundleFacetEnums();
    assert.deepEqual(propEnum(byName.get('find_icons'), 'category'), iconFacets.categories);
    assert.deepEqual(propEnum(byName.get('find_icons'), 'domain'), iconFacets.domains);
  });

  void it('exposes every lightweight IR bundle via MCP resources and CLI info/tokens', async () => {
    const { resources } = await client.listResources();
    const uris = new Set(resources.map((r) => r.uri));

    // Every JSON bundle in packages/catalog/generated/bundles/ (except L2/L3 catalog giants
    // and docs-only site-meta.json, which carries docs counts & drift screen findings)
    // must be reachable as an MCP resource.
    const excludedBundles = new Set(['catalog.json', 'docs-catalog.json', 'site-meta.json']);
    const bundleFiles = readdirSync(bundlesDir).filter(
      (f) => f.endsWith('.json') && !excludedBundles.has(f),
    );
    for (const file of bundleFiles) {
      const expectedUri = file === 'grammar.json' ? 'caustic://grammar' : `caustic://${file}`;
      assert.ok(
        uris.has(expectedUri),
        `missing MCP resource for IR bundle ${file} (${expectedUri})`,
      );
    }

    // Every declared MCP resource must read cleanly without throwing.
    const resourceReads = await Promise.all(
      resources.map(async (r) => ({ r, res: await client.readResource({ uri: r.uri }) })),
    );
    for (const { r, res } of resourceReads) {
      const first = res.contents[0];
      assert.ok(
        first && 'text' in first && typeof first.text === 'string' && first.text.length > 0,
        r.uri,
      );
      if (r.mimeType === 'application/json') {
        assert.doesNotThrow(() => JSON.parse(first.text), `invalid JSON in ${r.uri}`);
      }
    }

    // CLI `info --json` must expose the exact IR fingerprint from ir-fingerprint.json.
    const fpRaw: unknown = JSON.parse(
      readFileSync(join(bundlesDir, 'ir-fingerprint.json'), 'utf8'),
    );
    assert.ok(isRecord(fpRaw) && typeof fpRaw.dsFingerprint === 'string');
    const infoRes = runCli('info', '--json');
    assert.equal(infoRes.status, 0, infoRes.stderr);
    const infoJson: unknown = JSON.parse(infoRes.stdout);
    assert.ok(isRecord(infoJson) && isRecord(infoJson.ir));
    assert.equal(infoJson.ir.dsFingerprint, fpRaw.dsFingerprint);

    // CLI `tokens --values scales --json` must return token-scales.json intact.
    const scalesRaw: unknown = JSON.parse(
      readFileSync(join(bundlesDir, 'token-scales.json'), 'utf8'),
    );
    const scalesData = semanticValuesData(catalog, 'scales', undefined);
    assert.deepEqual(scalesData.scales, scalesRaw);

    // exports-manifest.json must include all 5 public packages including @caustic-ui/cli.
    const manifestRaw: unknown = JSON.parse(
      readFileSync(join(bundlesDir, 'exports-manifest.json'), 'utf8'),
    );
    assert.ok(isRecord(manifestRaw) && isRecord(manifestRaw.packages));
    for (const pkg of [
      '@caustic-ui/tokens',
      '@caustic-ui/icons',
      '@caustic-ui/react',
      '@caustic-ui/catalog',
      '@caustic-ui/cli',
    ]) {
      assert.ok(pkg in manifestRaw.packages, `exports-manifest.json must include ${pkg}`);
    }
  });

  void it('answers `audit` the same way in the CLI and over MCP, and documents every audit rule', async () => {
    const doc = readFileSync(
      join(repo, 'packages/catalog/skills/caustic/reference/check.md'),
      'utf8',
    );
    for (const id of AUDIT_RULE_IDS)
      assert.ok(doc.includes(`<a id="${id}"></a>`), `check.md has no section for ${id}`);

    const mcpText = async (args: Record<string, unknown>): Promise<string> => {
      const res = await client.callTool({ name: 'audit', arguments: args });
      const first: unknown = Array.isArray(res.content) ? res.content[0] : undefined;
      return isRecord(first) && typeof first.text === 'string' ? first.text : '';
    };
    const listed: unknown = JSON.parse(await mcpText({ listRules: true }));
    assert.ok(isRecord(listed) && listed.count === AUDIT_RULE_IDS.length);

    // Problems found before a browser starts have the same text on both sides, and exit code 2 in the CLI.
    const cases = [
      { cli: ['ftp://localhost'], mcp: { url: 'ftp://localhost' } },
      {
        cli: ['http://localhost:1', '--rules', 'audit-nope'],
        mcp: { url: 'http://localhost:1', rules: ['audit-nope'] },
      },
      {
        cli: ['http://localhost:1', '--route', 'https://example.com/x'],
        mcp: { url: 'http://localhost:1', routes: ['https://example.com/x'] },
      },
      ...['1440', '390x', '0x900', '1440x900,390x844', '99999x900'].map((size) => ({
        cli: ['http://localhost:1', '--viewport', '1440x900', '--viewport', size],
        mcp: { url: 'http://localhost:1', viewports: ['1440x900', size] },
      })),
      ...['9222', 'file:///tmp', 'not an address'].map((cdp) => ({
        cli: ['--cdp', cdp],
        mcp: { cdp },
      })),
      {
        cli: ['--cdp', 'http://127.0.0.1:1', '--theme', 'dark'],
        mcp: { cdp: 'http://127.0.0.1:1', theme: 'dark' },
      },
      {
        cli: ['http://localhost:1', '--cdp', 'http://127.0.0.1:1', '--route', '/inbox'],
        mcp: { url: 'http://localhost:1', cdp: 'http://127.0.0.1:1', routes: ['/inbox'] },
      },
      // Nothing listens there; a token in the address is not repeated.
      {
        cli: ['--cdp', 'http://127.0.0.1:1/?token=secret'],
        mcp: { cdp: 'http://127.0.0.1:1/?token=secret' },
      },
    ];
    const answers = await Promise.all(cases.map(({ mcp }) => mcpText(mcp)));
    for (const [i, { cli }] of cases.entries()) {
      const res = runCli('audit', ...cli, '--json');
      assert.equal(res.status, 2, res.stderr);
      const out: unknown = JSON.parse(res.stdout);
      assert.ok(isRecord(out) && typeof out.error === 'string');
      assert.equal(answers[i], out.error);
      assert.doesNotMatch(out.error, /secret/);
    }

    // Without an address both say the same; in the CLI it is a usage error.
    const usage = runCli('audit');
    assert.equal(usage.status, 1);
    assert.ok(usage.stderr.includes(await mcpText({})));

    // An older Playwright would change the focus and media settings of the browser it attaches to.
    const app = mkdtempSync(join(tmpdir(), 'caustic-audit-'));
    try {
      const old = join(app, 'node_modules/playwright');
      mkdirSync(old, { recursive: true });
      writeFileSync(join(old, 'package.json'), '{"name":"playwright","version":"1.59.1"}');
      writeFileSync(join(old, 'index.js'), 'exports.chromium = { launch() {} };');
      const tsx = import.meta.resolve('tsx');
      const res = spawnSync(
        process.execPath,
        ['--import', tsx, bin, 'audit', '--cdp', 'http://127.0.0.1:1'],
        { cwd: app, encoding: 'utf8' },
      );
      assert.equal(res.status, 2, res.stderr);
      assert.match(res.stderr, /needs playwright 1\.60 or newer, and 1\.59\.1 is installed/);
    } finally {
      rmSync(app, { recursive: true, force: true });
    }
  });

  void it('keeps font setup in CLI and MCP derived from IR FONT_SETUP with cross-runtime local guidance', async () => {
    const guidance = fontSetupGuidance();
    assert.equal(guidance.urls.geist, FONT_SETUP.fontHref);
    assert.equal(guidance.urls.suit, FONT_SETUP.suitFontHref);
    assert.equal(guidance.urls.suitWoff2, FONT_SETUP.suitWoff2Url);
    assert.equal(guidance.hangulUnicodeRange, FONT_SETUP.hangulUnicodeRange);

    // Next.js --cs-font-ui stack must preserve macOS/Windows system fallbacks.
    const nextCode = guidance.modes.next.snippets.map((s) => s.code).join('\n');
    assert.match(nextCode, /-apple-system/);
    assert.match(nextCode, /Segoe UI/);

    // Local mode must recommend runtime-agnostic @fontsource-variable/geist, not Next-only geist/font/sans.
    const localCode = guidance.modes.local.snippets.map((s) => s.code).join('\n');
    assert.match(localCode, /@fontsource-variable\/geist/);
    assert.doesNotMatch(localCode, /geist\/font\/sans/);

    // MCP `fonts` tool must work and return the same setup contract.
    const mcpFonts = await client.callTool({ name: 'fonts', arguments: { mode: 'local' } });
    assert.equal(Boolean(mcpFonts.isError), false);
    const body =
      Array.isArray(mcpFonts.content) &&
      isRecord(mcpFonts.content[0]) &&
      typeof mcpFonts.content[0].text === 'string'
        ? mcpFonts.content[0].text
        : '';
    assert.match(body, /@fontsource-variable\/geist/);
    assert.doesNotMatch(body, /geist\/font\/sans/);
  });

  void it('only prints Tailwind utility classes in `tokens --values` that actually compile under Tailwind v4', async () => {
    const theme = await loadTheme(join(repo, 'packages/tokens/dist/theme.css'));

    // Motion utilities: every uiDuration compiles as `duration-*`, every spring compiles as
    // `duration-spring-*` and `ease-spring-*`, and loopDuration is printed only as CSS var `--cs-duration-*`.
    const motionRes = runCli('tokens', '--values', 'motion');
    assert.equal(motionRes.status, 0, motionRes.stderr);
    const motionOut = motionRes.stdout;
    assert.doesNotMatch(
      motionOut,
      /(?<!-)duration-(?:spin|indeterminate|orb|shimmer|slide|scan|agent)\b/,
    );
    assert.match(motionOut, /--cs-duration-spin=/);
    assert.match(motionOut, /\bduration-snappy=/);
    assert.match(motionOut, /\bease-snappy=/);

    const motionUtils = [
      ...motionOut.matchAll(/(?:^|[\s,])((?:duration|ease)-[a-z0-9-]+)(?==)/gm),
    ].map((m) => m[1] ?? '');
    assert.ok(motionUtils.length > 0, 'expected motion utility classes in tokens --values motion');
    for (const util of motionUtils) {
      assert.equal(theme.verdict(util), null, `printed motion utility "${util}" does not compile`);
    }

    // Shadow utilities: every canonical shadow key must compile as `shadow-*`.
    const shadowRes = runCli('tokens', '--values', 'shadow');
    assert.equal(shadowRes.status, 0, shadowRes.stderr);
    for (const k of CANONICAL_ELEVATION_KEYS) {
      assert.equal(
        theme.verdict(`shadow-${k}`),
        null,
        `canonical elevation utility "shadow-${k}" does not compile`,
      );
    }

    // Every semantic color token name must compile as `bg-*`, `text-*`, or `border-*` per group.
    const sem = catalog.semantic;
    assert.ok(sem, 'catalog.semantic must exist');
    for (const [name, tok] of Object.entries(sem.tokens)) {
      const prefix = tok.group === 'border' ? 'border' : tok.group === 'text' ? 'text' : 'bg';
      assert.equal(
        theme.verdict(`${prefix}-${name}`),
        null,
        `semantic token utility "${prefix}-${name}" does not compile`,
      );
    }
  });

  void it('skips all IR-generated token and React CSS files with zero false-positive check findings', () => {
    const enabled = new Set(CHECK_RULE_IDS);
    const generatedCssPaths = [
      join(repo, 'packages/tokens/dist/caustic.css'),
      join(repo, 'packages/tokens/dist/caustic.tokens.css'),
      join(repo, 'packages/tokens/dist/theme.css'),
      join(repo, 'packages/react/src/styles.css'),
    ];
    for (const abs of generatedCssPaths) {
      const css = readFileSync(abs, 'utf8');
      const findings = analyzeCssFile(
        `src/caustic/${abs.split('/').at(-1) ?? 'tokens.css'}`,
        css,
        enabled,
      );
      assert.deepEqual(
        findings,
        [],
        `generated stylesheet ${abs} produced unexpected check findings`,
      );
    }
  });

  void it('enforces IR semantic spacing predicates, v2 check rules, and prerelease/icons version mismatch', async () => {
    assert.equal(hasTopPadding('pt-md'), true);
    assert.equal(hasTopPadding('py-lg'), true);
    assert.equal(uniformPadPx('p-md'), 12);
    assert.equal(gapPx('gap-y-xl'), 24);
    assert.equal(gapPx('gap-xs'), 4);
    // Space roles resolve to their default-density size, read from the token scale.
    assert.equal(gapPx('gap-header-body'), 20);
    assert.equal(gapPx('gap-y-title-desc'), 4);
    assert.equal(gapPx('gap-buttons'), 8);
    assert.equal(uniformPadPx('p-dialog'), 24);
    assert.equal(uniformPadPx('p-card'), 24);
    // p-cell is 8px block and 16px inline padding, so it has no single uniform size.
    assert.equal(uniformPadPx('p-cell'), null);
    assert.equal(hasTopPadding('pt-divider'), true);

    const dir = mkdtempSync(join(tmpdir(), 'caustic-parity-check-'));
    try {
      mkdirSync(join(dir, 'node_modules/@caustic-ui/icons'), { recursive: true });
      writeFileSync(
        join(dir, 'node_modules/@caustic-ui/icons/package.json'),
        JSON.stringify({ name: '@caustic-ui/icons', version: '2.0.0-alpha.99' }),
      );
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({
          dependencies: {
            '@caustic-ui/react': catalog.version,
            '@caustic-ui/icons': '2.0.0-alpha.99',
          },
        }),
      );
      writeFileSync(
        join(dir, 'App.tsx'),
        [
          "import { Button, IconButton } from '@caustic-ui/react';",
          'export function App() {',
          '  return (',
          '    <section className="flex flex-col gap-gap-md p-[1.5em]">',
          '      <div className="shadow-card shadow-lift shadow-well shadow-artboard shadow-agent" />',
          '      <div className="inset-ring-red-500 inset-ring-1 shadow-md" />',
          '      <p className="font-thin font-extralight font-light">text</p>',
          '      <div className="flex gap-8">',
          '        <Button variant="solid">Save</Button>',
          '        <IconButton variant="solid" aria-label="Publish">P</IconButton>',
          '      </div>',
          '    </section>',
          '  );',
          '}',
          '',
        ].join('\n'),
      );

      const res = await runCheck([join(dir, 'App.tsx')], { cwd: dir }, catalog);
      const byRule = (rule: string) => res.findings.filter((f) => f.rule === rule);

      const unknownSnippets = byRule('token-unknown-class').map((f) => f.snippet);
      for (const bad of [
        'shadow-card',
        'shadow-lift',
        'shadow-well',
        'shadow-artboard',
        'shadow-agent',
        'inset-ring-red-500',
      ]) {
        assert.ok(
          unknownSnippets.some((s) => s.includes(bad)),
          `expected token-unknown-class for ${bad}; got: ${unknownSnippets.join(', ')}`,
        );
      }

      const literalSnippets = byRule('token-literal').map((f) => f.snippet);
      assert.ok(
        literalSnippets.some((s) => s.includes('p-[1.5em]')),
        'expected token-literal for p-[1.5em]',
      );

      const weightSnippets = byRule('typo-semibold-banned').map((f) => f.snippet);
      for (const w of ['font-thin', 'font-extralight', 'font-light']) {
        assert.ok(
          weightSnippets.some((s) => s.includes(w)),
          `expected typo-semibold-banned for ${w}`,
        );
      }

      assert.ok(byRule('layout-polar-ladder').some((f) => f.snippet.includes('gap-gap-md')));
      assert.ok(
        byRule('geometry-depth-double').length >= 1,
        'expected geometry-depth-double for inset-ring-1 + shadow-md',
      );
      assert.ok(
        byRule('compose-multi-primary').length >= 1,
        'expected compose-multi-primary for Button + IconButton solid',
      );
      assert.ok(
        byRule('cli-version-mismatch').some((f) => f.message.includes('@caustic-ui/icons')),
        'expected cli-version-mismatch to detect prerelease drift on @caustic-ui/icons',
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('guards catalog specs, package manifests, gateway g0, and public READMEs against v1/packaging drift', () => {
    const bannedV1Pattern =
      /BlockRadius2|\bglass-shadow(?!-)\b|Default 2xl|\bDefault [1-5]\b|\bui-(?:xs|sm|md|lg|strong)\b|\b(?:neutral|accent|warning|success|danger|info|diff|text|surface|border|disabled|selection)\.(?:hover|pressed|selected|solid|text|border|fill|soft|wash|track|well|base|canvas|elevated|raised|sunken|subtle|default|strong|primary|secondary|tertiary|muted|on|add|remove|icon|fg)\b/;

    const entriesDir = join(repo, 'packages/catalog/src/specs/entries');
    for (const file of readdirSync(entriesDir).filter((f) => f.endsWith('.ts'))) {
      const text = readFileSync(join(entriesDir, file), 'utf8');
      const hit = bannedV1Pattern.exec(text);
      assert.equal(hit, null, `v1 token relic "${hit?.[0] ?? ''}" found in specs/entries/${file}`);
    }

    const catalogJsonText = readFileSync(join(bundlesDir, 'catalog.json'), 'utf8');
    const catalogHit = bannedV1Pattern.exec(catalogJsonText);
    assert.equal(
      catalogHit,
      null,
      `v1 token relic "${catalogHit?.[0] ?? ''}" found in generated catalog.json`,
    );

    // Every public package must document all of its publishConfig.exports subpaths in README.md.
    for (const pkg of ['tokens', 'icons', 'react', 'catalog', 'cli']) {
      const pkgJsonRaw: unknown = JSON.parse(
        readFileSync(join(repo, 'packages', pkg, 'package.json'), 'utf8'),
      );
      assert.ok(isRecord(pkgJsonRaw));
      const pub = pkgJsonRaw.publishConfig;
      const readme = readFileSync(join(repo, 'packages', pkg, 'README.md'), 'utf8');
      if (isRecord(pub) && isRecord(pub.exports)) {
        for (const subpath of Object.keys(pub.exports)) {
          if (subpath === '.' || subpath === './package.json') continue;
          const full = `@caustic-ui/${pkg}/${subpath.replace(/^\.\//, '')}`;
          assert.ok(
            readme.includes(full),
            `packages/${pkg}/README.md is missing documented export "${full}"`,
          );
        }
      }
    }

    // @caustic-ui/react must declare tailwindcss ^4 in peerDependencies.
    const reactPkgRaw: unknown = JSON.parse(
      readFileSync(join(repo, 'packages/react/package.json'), 'utf8'),
    );
    assert.ok(isRecord(reactPkgRaw) && isRecord(reactPkgRaw.peerDependencies));
    const twPeer = reactPkgRaw.peerDependencies.tailwindcss;
    assert.equal(typeof twPeer, 'string');
    if (typeof twPeer === 'string') assert.match(twPeer, /\^4/);

    // Docs and READMEs must never recommend bare `npx @caustic-ui/cli mcp` without -p @modelcontextprotocol/sdk.
    const bareMcpRe = /npx\s+(?:-y\s+)?@caustic-ui\/cli(?:@next)?\s+mcp\b/;
    for (const rel of ['README.md', 'packages/cli/README.md', 'apps/docs/src/pages/agents.tsx']) {
      const text = readFileSync(join(repo, rel), 'utf8');
      assert.doesNotMatch(
        text,
        bareMcpRe,
        `${rel} must not print broken bare npx @caustic-ui/cli mcp`,
      );
    }

    // packages/tokens/README.md must use layer(base) on caustic.css.
    const tokensReadme = readFileSync(join(repo, 'packages/tokens/README.md'), 'utf8');
    assert.match(
      tokensReadme,
      /@import\s+['"]@caustic-ui\/tokens\/caustic\.css['"]\s+layer\(base\)/,
    );

    // Gateway g0-foundation must run build.mjs in --check mode (read-only).
    const g0 = readFileSync(join(repo, 'packages/gateway/src/checks/g0-foundation.ts'), 'utf8');
    assert.match(g0, /build\.mjs['"]\),\s*['"]--check['"]/);
  });
});

// `caustic prompt`, `caustic info`, `caustic tokens --values` and the generated markdown, against the generated catalog.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promptFor } from '@caustic-ui/catalog';
import { coreArchetypes } from '../src/archetypes.ts';
import { causticBlock } from '../src/client.ts';
import { compactGrammar, readGrammarJson } from '../src/info.ts';
import { planFor, planLines } from '../src/plan.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, '../src/bin.ts');
const dist = join(here, '../../catalog/dist');
const bundles = join(here, '../../catalog/generated/bundles');
const contexts = join(here, '../../catalog/generated/contexts');
const catalog = testCatalog();
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: join(here, '../../..'),
  });

void describe('generated markdown', () => {
  void it('has only grammar.md and guide.md in contexts without components, roles, constitution.md, DESIGN.md, tokens.md, llms.txt, or llms-full.txt', () => {
    assert.ok(!existsSync(join(contexts, 'components')), 'components folder removed');
    assert.ok(!existsSync(join(contexts, 'roles')), 'roles folder removed');
    assert.ok(!existsSync(join(contexts, 'recipes')), 'recipes folder removed');
    assert.ok(!existsSync(join(contexts, 'constitution.md')), 'constitution.md removed');
    assert.ok(!existsSync(join(contexts, 'DESIGN.md')), 'DESIGN.md removed from contexts');
    assert.ok(!existsSync(join(here, '../../../DESIGN.md')), 'repo-root DESIGN.md removed');
    assert.ok(!existsSync(join(contexts, 'tokens.md')), 'tokens.md removed');
    assert.ok(!existsSync(join(contexts, 'llms.txt')), 'llms.txt removed');
    assert.ok(!existsSync(join(contexts, 'llms-full.txt')), 'llms-full.txt removed');
    for (const f of [
      'agent-index.json',
      'archetype-graph.json',
      'catalog.json',
      'docs-catalog.json',
      'grammar.json',
    ])
      assert.ok(existsSync(join(bundles, f)), f);
    for (const f of ['guide.md', 'grammar.md']) assert.ok(existsSync(join(contexts, f)), f);
    for (const stale of [
      'agent-index.json',
      'archetype-graph.json',
      'catalog.json',
      'docs-catalog.json',
      'grammar.json',
      'constitution.md',
      'llms.txt',
      'llms-full.txt',
      'guide.md',
      'tokens.md',
      'DESIGN.md',
      'grammar.md',
      'components',
      'roles',
    ])
      assert.ok(!existsSync(join(dist, stale)), `dist/ must not contain ${stale}`);
  });
  void it('guide.md covers choosing, building, and checking without DESIGN.md or llms.txt', () => {
    const txt = readFileSync(join(contexts, 'guide.md'), 'utf8');
    assert.match(txt, /npx @caustic-ui\/cli check/);
    assert.doesNotMatch(txt, /DESIGN\.md/);
    assert.doesNotMatch(txt, /llms\.txt/);
  });
});

void describe('caustic prompt', () => {
  void it('names both install paths, the rules and the checks', () => {
    const p = promptFor(catalog, 'button');
    assert.equal(p?.kind, 'component');
    assert.match(p?.text ?? '', /npm install @caustic-ui\/react/);
    assert.match(p?.text ?? '', /npx @caustic-ui\/cli(?:@next)? add button --install/);
    assert.match(p?.text ?? '', /## Do not change/);
    assert.match(p?.text ?? '', /## Check before you finish/);
    assert.match(p?.text ?? '', /source is not included/);
  });
  void it('includes the source files when given', () => {
    const p = promptFor(catalog, 'button', {
      source: [{ path: 'src/components/button/button.tsx', content: 'export const x = `a`;' }],
    });
    assert.match(p?.text ?? '', /### src\/components\/button\/button\.tsx/);
    assert.match(p?.text ?? '', /export const x/);
  });
  void it('CLI prints a component prompt and rejects unknown ids', () => {
    const r = run('prompt', 'dialog');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /npx @caustic-ui\/cli(?:@next)? add dialog --install\n/);
    assert.equal(run('prompt', 'nope').status, 1);
  });
});

void describe('generated text', () => {
  void it('never tells the reader to run the bare bin name through npx, which fetches an unrelated package; it names @caustic-ui/cli', () => {
    const bareBinCommand = ['npx', 'caustic'].join(' ');
    const texts = [
      promptFor(catalog, 'button')?.text ?? '',
      promptFor(catalog, 'dialog')?.text ?? '',
      planLines(planFor(coreArchetypes(catalog), 'an analytics dashboard with filters')).join('\n'),
      causticBlock('files'),
      causticBlock('commands'),
    ];
    const bare = new RegExp(`${bareBinCommand}\\b`);
    for (const t of texts) assert.ok(!bare.test(t), `found "${bareBinCommand}" in generated text`);
    assert.match(texts[0] ?? '', /npx @caustic-ui\/cli(?:@next)? add button/);
    assert.match(texts[1] ?? '', /npx @caustic-ui\/cli(?:@next)? add dialog/);
    assert.match(
      texts[4] ?? '',
      /npx -y -p @caustic-ui\/cli(?:@next)? -p @modelcontextprotocol\/sdk@1\.32\.2 caustic mcp/,
    );
  });
});

void describe('caustic docs', () => {
  void it('prints each bundled doc as it is in @caustic-ui/catalog', () => {
    for (const [name, file] of [['guide', 'guide.md']] as const) {
      const r = run('docs', name);
      assert.equal(r.status, 0, r.stderr);
      assert.equal(r.stdout, readFileSync(join(contexts, file), 'utf8'), name);
    }
  });
  void it('rejects a missing name, removed docs, and an unknown one, with the names it takes', () => {
    const none = run('docs');
    assert.equal(none.status, 1);
    assert.match(none.stderr, /guide/);
    assert.equal(run('docs', 'constitution').status, 1);
    assert.equal(run('roles').status, 1);
    assert.equal(run('docs', 'design').status, 1);
    assert.equal(run('docs', 'tokens').status, 1);
    assert.equal(run('docs', 'llms').status, 1);
    assert.equal(run('docs', 'llms-full').status, 1);
    const unknown = run('docs', 'gude');
    assert.equal(unknown.status, 1);
    assert.match(unknown.stderr, /closest: guide/);
  });
});

void describe('caustic grammar', () => {
  void it('prints compact grammar.md by default and compact grammar JSON with --json', () => {
    const md = run('grammar');
    assert.equal(md.status, 0, md.stderr);
    assert.equal(md.stdout, readFileSync(join(contexts, 'grammar.md'), 'utf8'));

    const js = run('grammar', '--json');
    assert.equal(js.status, 0, js.stderr);
    const rawGrammar = readGrammarJson();
    const rawFromDisk: unknown = JSON.parse(readFileSync(join(bundles, 'grammar.json'), 'utf8'));
    assert.deepEqual(rawGrammar, rawFromDisk);
    assert.deepEqual(JSON.parse(js.stdout), compactGrammar(rawGrammar, 'cli'));
  });
  void it('filters to a single domain in markdown or --json and rejects unknown domains', () => {
    const md = run('grammar', 'spatial');
    assert.equal(md.status, 0, md.stderr);
    assert.match(md.stdout, /^## Domain B: Spatial Decision Matrix/);
    assert.doesNotMatch(md.stdout, /^## Domain C:/m);

    const js = run('grammar', 'spatial', '--json');
    assert.equal(js.status, 0, js.stderr);
    const parsed = JSON.parse(js.stdout);
    assert.equal(parsed.id, 'spatial');
    assert.ok(parsed.SL1);

    const bad = run('grammar', 'spatal');
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /closest: spatial/);

    const pageLayout = run('grammar', 'page-layout');
    assert.equal(pageLayout.status, 0, pageLayout.stderr);
    assert.match(pageLayout.stdout, /^## Domain K: Page Layout/);
    const pageLayoutJson = run('grammar', 'page-layout', '--json');
    assert.equal(pageLayoutJson.status, 0, pageLayoutJson.stderr);
    assert.ok(Array.isArray(JSON.parse(pageLayoutJson.stdout).policies));
  });
});

void describe('caustic info and tokens --values', () => {
  void it('info --json reports packages, catalog digest and tokens', () => {
    const r = run('info', '--json');
    assert.equal(r.status, 0, r.stderr);
    const info = JSON.parse(r.stdout);
    assert.match(info.catalog.digest, /^sha256:[0-9a-f]{64}$/);
    assert.equal(info.catalog.components, Object.keys(catalog.components).length);
    assert.ok('@caustic-ui/react' in info.packages);
    assert.ok(info.tokens.semanticTokens > 50);
  });
  void it('tokens --values lists color, elevation (shadow), and motion values', () => {
    const r = run('tokens', '--values', 'text', '--json');
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.match(out.tokens.text.light.css, /^#[0-9a-f]{6}/);
    assert.ok(out.tokens.text.dark.css);
    assert.ok(out.tokens.text.use.length > 10);

    const shadowTxt = run('tokens', '--values', 'shadow');
    assert.equal(shadowTxt.status, 0, shadowTxt.stderr);
    assert.match(shadowTxt.stdout, /shadow-edge/);
    assert.match(shadowTxt.stdout, /shadow-sm/);
    assert.doesNotMatch(shadowTxt.stdout, /shadow-1\b|shadow-card\b/);
    const shadowJson = run('tokens', '--values', 'shadow', '--json');
    assert.equal(shadowJson.status, 0, shadowJson.stderr);
    const shadowOut = JSON.parse(shadowJson.stdout);
    assert.deepEqual(shadowOut.canonicalKeys, ['edge', 'edge-strong', 'sm', 'md', 'lg']);
    assert.deepEqual(Object.keys(shadowOut.elevation.light).slice(0, 5), [
      'edge',
      'edge-strong',
      'sm',
      'md',
      'lg',
    ]);
    assert.deepEqual(Object.keys(shadowOut.elevation.dark).slice(0, 5), [
      'edge',
      'edge-strong',
      'sm',
      'md',
      'lg',
    ]);
    assert.ok('outline' in shadowOut.elevation.light);
    assert.ok('divider' in shadowOut.elevation.light);
    assert.ok('thumb' in shadowOut.elevation.light);
    assert.ok(shadowOut.elevation.light.sm);
    assert.ok(shadowOut.elevation.dark.sm);

    const motionTxt = run('tokens', '--values', 'motion');
    assert.equal(motionTxt.status, 0, motionTxt.stderr);
    assert.match(motionTxt.stdout, /duration-quick=120ms/);
    const motionJson = run('tokens', '--values', 'motion', '--json');
    assert.equal(motionJson.status, 0, motionJson.stderr);
    const motionOut = JSON.parse(motionJson.stdout);
    assert.equal(motionOut.motion.duration.quick, 120);
    assert.ok(motionOut.motion.easing.standard);

    const allJson = run('tokens', '--values', '--json');
    assert.equal(allJson.status, 0, allJson.stderr);
    const allOut = JSON.parse(allJson.stdout);
    assert.ok(allOut.tokens.text);
    assert.ok(allOut.elevation.light);
    assert.ok(allOut.motion.duration);

    assert.equal(run('tokens', '--values', 'nonsense').status, 1);
    const badTheme = run('tokens', '--theme', 'sepia');
    assert.equal(badTheme.status, 1);
    assert.match(badTheme.stderr, /--theme must be light or dark/);
    const themeNoValues = run('tokens', '--theme', 'dark');
    assert.equal(themeNoValues.status, 1);
    assert.match(themeNoValues.stderr, /--theme requires --values/);
  });
});

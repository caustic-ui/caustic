// `caustic mcp`: the stdio server answers discover, list, find, info, prompt, tokens, grammar, check, plan, and docs.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { MCP_CLI_PACKAGE, MCP_SDK_VERSION } from '../src/client.ts';
import { testCatalog } from './check/cli.ts';
import { PACK_ARCHETYPES } from './support/pack.ts';

const expectedArchetypeCount = testCatalog().archetypes.length;

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(repo, 'packages/cli/src/bin.ts');
const fixture = join(repo, 'packages/cli/tests/check/fixtures');

let client: Client;
before(async () => {
  client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['--import', 'tsx', bin, 'mcp'],
      cwd: repo,
      stderr: 'ignore',
    }),
  );
});
after(async () => {
  await client.close();
});

type Json = Record<string, unknown>;
const isRecord = (v: unknown): v is Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function record(v: unknown): Json {
  if (!isRecord(v)) throw new Error(`expected an object, got ${JSON.stringify(v)}`);
  return v;
}
function list(v: unknown): unknown[] {
  if (!Array.isArray(v)) throw new Error(`expected a list, got ${JSON.stringify(v)}`);
  return v;
}
function text(v: unknown): string {
  if (typeof v !== 'string') throw new Error(`expected text, got ${JSON.stringify(v)}`);
  return v;
}
function num(v: unknown): number {
  if (typeof v !== 'number') throw new Error(`expected a number, got ${JSON.stringify(v)}`);
  return v;
}
const field = (v: unknown, key: string): unknown => record(v)[key];

async function call(
  name: string,
  args: Json,
): Promise<{ isError: boolean; body: string; data: unknown }> {
  const r = await client.callTool({ name, arguments: args });
  const first = Array.isArray(r.content) ? r.content[0] : undefined;
  const body = first && first.type === 'text' ? first.text : '';
  const isError = r.isError === true;
  const data: unknown = isError ? undefined : JSON.parse(body);
  return { isError, body, data };
}

void describe('caustic mcp', () => {
  void it('lists the progressive-disclosure tools without recipes or roles', async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).toSorted(), [
      'audit',
      'check',
      'component_info',
      'compose_archetypes',
      'discover_components',
      'docs',
      'find_components',
      'find_icons',
      'fonts',
      'grammar',
      'info',
      'list_archetypes',
      'list_components',
      'plan',
      'prompt',
      'tokens',
    ]);
    assert.equal(
      tools.some((t) => t.name === 'roles'),
      false,
    );
    assert.match(client.getInstructions() ?? '', /Surface discipline/);
  });

  void it('discovers, lists and finds components', async () => {
    const disc = await call('discover_components', {});
    assert.equal(field(disc.data, 'scope'), 'core');
    assert.equal(list(field(disc.data, 'archetypes')).length, expectedArchetypeCount);

    const all = await call('list_components', { scope: 'all' });
    assert.ok(list(all.data).some((c) => isRecord(c) && c.id === 'button'));
    const byCategory = await call('list_components', { category: 'form' });
    assert.ok(list(byCategory.data).length > 0);
    assert.ok(list(byCategory.data).every((c) => isRecord(c) && c.category === 'form'));
    const badCategory = await call('list_components', { category: 'nope-category' });
    assert.equal(badCategory.isError, true);
    const found = await call('find_components', {
      need: 'pick one of a few modes',
      category: 'form',
      limit: 3,
    });
    const foundResults = list(field(found.data, 'results'));
    assert.equal(foundResults.length, 3);
    assert.ok(
      foundResults.every(
        (c) =>
          isRecord(c) && typeof c.category === 'string' && !('roles' in c) && !('alsoFits' in c),
      ),
    );
  });

  void it('returns Root + Compound Sub-part exportProps at depth api and reports unknown ids', async () => {
    const info = await call('component_info', { id: 'dialog', depth: 'api' });
    assert.equal(field(info.data, 'id'), 'dialog');
    const expProps = record(field(info.data, 'exportProps'));
    assert.ok(expProps.Dialog);
    assert.ok(expProps.DialogTitle);
    assert.equal(field(info.data, 'labelRequired'), true);
    assert.ok(Array.isArray(field(info.data, 'guidance')));
    assert.ok(Array.isArray(field(info.data, 'consider')));
    assert.ok(Array.isArray(field(info.data, 'pairs')));
    assert.deepEqual(field(info.data, 'jobs'), []);
    const tabs = await call('component_info', { id: 'tabs', depth: 'brief' });
    assert.deepEqual(field(tabs.data, 'jobs'), ['pick-view']);

    const offer = await call('component_info', { id: 'choice-offer' });
    assert.equal(field(offer.data, 'unit'), 'module');
    for (const key of ['layout', 'blueprint', 'method', 'standsIn'])
      assert.ok(field(offer.data, key), key);
    assert.doesNotMatch(offer.body, /sampleQueries/);
    const options = await call('component_info', { id: 'pinned-footer-comparison-grid' });
    const composed = await call('compose_archetypes', { ids: ['pinned-footer-comparison-grid'] });
    const planned = await call('plan', { requirement: 'compare plans side by side' });
    for (const { body } of [options, composed, planned])
      assert.match(body, /alignParts and threshold=[\s\S]*"use":\s*"switcher"/);

    const bad = await call('component_info', { id: 'nope-nope' });
    assert.equal(bad.isError, true);
    assert.match(text(bad.body), /unknown component or archetype/);
  });

  void it('builds a component prompt, tokens, and a compositional plan', async () => {
    const prompt = await call('prompt', { id: 'button' });
    assert.equal(field(prompt.data, 'kind'), 'component');
    const names = await call('tokens', { group: 'radius' });
    assert.ok(list(field(names.data, 'names')).length > 0);
    const fontTokens = await call('tokens', { group: 'font' });
    const fontSetup = record(field(fontTokens.data, 'setup'));
    const fontModes = record(fontSetup.modes);
    for (const m of ['cdn', 'next', 'local', 'system']) assert.ok(isRecord(fontModes[m]), m);
    assert.ok(isRecord(fontSetup.urls));
    assert.equal(typeof fontSetup.hangulUnicodeRange, 'string');
    const values = await call('tokens', { values: true, group: 'text', theme: 'dark' });
    assert.ok(
      Object.values(record(field(values.data, 'tokens'))).every(
        (t) => isRecord(t) && Boolean(t.dark),
      ),
    );
    const shadowValues = await call('tokens', { values: true, group: 'shadow', theme: 'light' });
    const elevation = record(field(shadowValues.data, 'elevation'));
    assert.ok(isRecord(elevation.light) && !('dark' in elevation));
    assert.deepEqual(field(shadowValues.data, 'canonicalKeys'), [
      'edge',
      'edge-strong',
      'sm',
      'md',
      'lg',
    ]);
    assert.deepEqual(Object.keys(elevation.light).slice(0, 5), [
      'edge',
      'edge-strong',
      'sm',
      'md',
      'lg',
    ]);
    assert.ok('outline' in elevation.light);
    assert.ok('divider' in elevation.light);
    const allTokenGroups = await call('tokens', {});
    assert.equal(allTokenGroups.isError, false);
    const fontGroup = record(field(allTokenGroups.data, 'font'));
    assert.equal(typeof fontGroup.fontSetupHint, 'string');
    assert.equal('setup' in fontGroup, false);
    const themeWithoutValues = await call('tokens', { theme: 'dark' });
    assert.equal(themeWithoutValues.isError, true);
    assert.match(text(themeWithoutValues.body), /theme requires values: true/);
    const motionValues = await call('tokens', { values: true, group: 'motion' });
    assert.ok(isRecord(field(motionValues.data, 'motion')));
    const allValues = await call('tokens', { values: true });
    assert.ok(isRecord(field(allValues.data, 'tokens')));
    assert.ok(isRecord(field(allValues.data, 'elevation')));
    assert.ok(isRecord(field(allValues.data, 'motion')));
    const plan = await call('plan', { requirement: 'an analytics dashboard with filters' });
    const archetypes = list(field(plan.data, 'archetypes'));
    assert.equal(field(archetypes[0], 'id'), 'recessed-metric-well');
    assert.equal(field(list(field(plan.data, 'layout'))[0], 'id'), 'recessed-metric-well');
  });

  void it('checks files', async () => {
    const r = await call('check', { files: [fixture], rules: ['token-unknown-class'] });
    assert.ok(num(field(field(r.data, 'summary'), 'files')) > 0);
    assert.ok(Array.isArray(field(r.data, 'findings')));
    assert.equal((await call('check', { files: [] })).isError, true);
  });

  void it('exposes design grammar, context docs, and agent-index via tools and resources', async () => {
    const full = await call('grammar', {});
    assert.equal(full.isError, false);
    assert.equal(field(full.data, 'version'), '2.1.0');
    assert.ok(field(field(full.data, 'domains'), 'spatial'));
    const compDomain = record(field(field(full.data, 'domains'), 'composition'));
    assert.equal(compDomain.archetypeCount, expectedArchetypeCount);
    assert.ok(isRecord(compDomain.archetypeFamilyCounts));
    assert.equal(compDomain.archetypeLookup, 'plan / list_archetypes / component_info');
    assert.equal('archetypes' in compDomain, false);

    const domain = await call('grammar', { domain: 'typography' });
    assert.equal(field(domain.data, 'id'), 'typography');
    const tl4 = record(field(domain.data, 'TL4'));
    const tl4Modes = record(field(tl4.fontSetup, 'modes'));
    for (const m of ['cdn', 'next', 'local', 'system'])
      assert.equal(typeof tl4Modes[m], 'string', m);

    const md = await call('grammar', { domain: 'geometry', format: 'markdown' });
    assert.match(text(field(md.data, 'text')), /^## Domain E: Geometry/);

    const pageLayout = await call('grammar', { domain: 'page-layout', format: 'markdown' });
    assert.match(text(field(pageLayout.data, 'text')), /^## Domain K: Page Layout/);

    const bad = await call('grammar', { domain: 'nope' });
    assert.equal(bad.isError, true);
    assert.match(text(bad.body), /unknown grammar domain/);

    const infoRes = await call('info', {});
    assert.ok(field(infoRes.data, 'catalog'));
    const docsRes = await call('docs', { name: 'guide' });
    assert.match(text(field(docsRes.data, 'text')), /## Choosing/);

    const { resources } = await client.listResources();
    assert.deepEqual(resources.map((r) => r.uri).toSorted(), [
      'caustic://agent-index.json',
      'caustic://archetype-graph.json',
      'caustic://archetype.schema.json',
      'caustic://exports-manifest.json',
      'caustic://grammar',
      'caustic://grammar.md',
      'caustic://guide.md',
      'caustic://icons.json',
      'caustic://ir-fingerprint.json',
      'caustic://token-scales.json',
    ]);
    const archList = await call('list_archetypes', { family: 'narrative' });
    assert.equal(archList.isError, false);
    assert.ok(list(field(archList.data, 'matches')).length >= 1);
    assert.equal(typeof field(archList.data, 'hasMore'), 'boolean');
    assert.equal(typeof field(archList.data, 'returned'), 'number');
    assert.equal(
      'signature' in record(field(list(field(archList.data, 'matches'))[0], 'node')),
      false,
    );

    const badQueryKey = await call('list_archetypes', { bogusKey: 'x' });
    assert.equal(badQueryKey.isError, true);

    const goneKey = await call('list_archetypes', { tier: 'section' });
    assert.match(goneKey.body, /tier is gone: use unit frame, section or module/);

    const badLimit = await call('list_archetypes', { limit: 0 });
    assert.equal(badLimit.isError, true);

    const strSlotCompose = await call('compose_archetypes', {
      root: 'contextual-product-shell',
      slots: { 'work-stage': 'recessed-metric-well' },
    });
    assert.equal(strSlotCompose.isError, false);
    assert.equal(list(field(strSlotCompose.data, 'slots')).length, 1);
    const withComponent = await call('compose_archetypes', {
      ids: ['recessed-metric-well'],
      slots: { 'data-grid': ['table'] },
    });
    assert.deepEqual(field(withComponent.data, 'diagnostics'), []);

    const badComposeKey = await call('compose_archetypes', { slot: 'work-stage' });
    assert.equal(badComposeKey.isError, true);

    const colorValues = await call('tokens', { values: true, group: 'color', theme: 'light' });
    assert.equal(colorValues.isError, false);
    assert.ok(record(field(colorValues.data, 'tokens')).surface);

    const mcpPlan = await call('plan', { requirement: 'an analytics dashboard with filters' });
    assert.ok(
      list(field(mcpPlan.data, 'next')).some((n) => text(n).includes('compose_archetypes')),
    );
    assert.ok(list(field(mcpPlan.data, 'next')).every((n) => !text(n).startsWith('npx')));
    assert.match(client.getInstructions() ?? '', /discover_components/);

    const none = await call('plan', { requirement: 'kanban board for issues' });
    assert.match(text(field(none.data, 'choose')), /use/);
    assert.match(none.body, /"choice-offer": "A plan/);
    const listed = await call('list_archetypes', { brief: true });
    assert.deepEqual(field(none.data, 'choices'), listed.data);
    assert.equal((await call('list_archetypes', { brief: true, q: 'x' })).isError, true);
    const chosen = await call('plan', { requirement: 'gym', use: ['choice-offer'] });
    assert.equal(field(list(field(chosen.data, 'layout'))[0], 'id'), 'choice-offer');
    assert.equal((await call('plan', { requirement: 'gym', use: 'choice-offer' })).isError, true);

    const badPlanKey = await call('plan', { bogus: 'x' });
    assert.equal(badPlanKey.isError, true);

    const badCompErr = await call('component_info', { id: 'nonexistent-widget' });
    assert.equal(badCompErr.isError, true);
    assert.match(text(badCompErr.body), /find_components/);

    const composed = await call('compose_archetypes', {
      ids: [
        'asymmetric-narrative-chapter',
        'concentric-bento-tray',
        'pinned-footer-comparison-grid',
      ],
    });
    assert.equal(composed.isError, false);
    assert.equal(list(field(composed.data, 'sequence')).length, 3);
    assert.equal(list(field(composed.data, 'transitions')).length, 2);

    const idxRes = await client.readResource({ uri: 'caustic://agent-index.json' });
    const idxEntry = idxRes.contents[0];
    assert.ok(idxEntry && 'text' in idxEntry);
    const idxParsed: unknown = JSON.parse(idxEntry.text);
    assert.equal(list(field(idxParsed, 'archetypes')).length, expectedArchetypeCount);

    const mdRes = await client.readResource({ uri: 'caustic://guide.md' });
    const mdEntry = mdRes.contents[0];
    assert.ok(mdEntry && 'text' in mdEntry);
    assert.match(mdEntry.text, /## Choosing/);

    await assert.rejects(
      () => client.readResource({ uri: 'caustic://nope.json' }),
      /unknown resource/,
    );

    const badTokenTheme = await call('tokens', { values: true, group: 'text', theme: 'blue' });
    assert.equal(badTokenTheme.isError, true);
    assert.match(text(badTokenTheme.body), /--theme must be light or dark/);

    const badDiscoverKey = await call('discover_components', { nope: true });
    assert.equal(badDiscoverKey.isError, true);

    const badFindLimit = await call('find_components', { need: 'button', limit: 0 });
    assert.equal(badFindLimit.isError, true);

    const badCheckRules = await call('check', { files: [fixture], rules: 'not-an-array' });
    assert.equal(badCheckRules.isError, true);

    const pascalPrompt = await call('prompt', { id: 'Button', source: false });
    assert.equal(pascalPrompt.isError, false);
    assert.equal(field(pascalPrompt.data, 'id'), 'button');

    const badPromptId = await call('prompt', { id: 'Buton' });
    assert.equal(badPromptId.isError, true);
    assert.match(text(badPromptId.body), /button/);

    assert.equal((await call('tokens', { theme: 'sepia' })).isError, true);
    assert.equal((await call('tokens', { group: 123 })).isError, true);
    assert.equal((await call('tokens', { values: 'true' })).isError, true);
    assert.equal((await call('prompt', { id: 'button', source: 'false' })).isError, true);
    assert.equal((await call('check', { files: [fixture], advisory: 'yes' })).isError, true);
    assert.equal((await call('check', { files: [fixture], rules: [''] })).isError, true);
    assert.equal((await call('check', { files: [fixture], rules: ['   '] })).isError, true);
    assert.equal((await call('list_archetypes', { family: 123 })).isError, true);
    assert.equal(
      (
        await call('compose_archetypes', {
          root: 'contextual-product-shell',
          slots: {
            'work-stage': ['recessed-metric-well'],
            ' work-stage ': ['filterable-collection-index'],
          },
        })
      ).isError,
      true,
    );
  });
});

const runCli = (env: Record<string, string>, ...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: repo,
    env,
  });

void describe('caustic mcp with an archetype pack', () => {
  const [packSection] = PACK_ARCHETYPES;
  let dir = '';
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'caustic-mcp-pack-'));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  /** Runs `ask` against a server started with the pack, and gives it the environment to run the CLI the same way. */
  async function withPack(
    archetypes: readonly unknown[],
    ask: (
      tool: (name: string, args: Json) => Promise<{ isError: boolean; body: string }>,
      env: Record<string, string>,
      read: (uri: string) => Promise<unknown>,
    ) => Promise<void>,
  ): Promise<void> {
    const file = join(dir, 'pack.json');
    writeFileSync(file, JSON.stringify({ name: 'test-pack', archetypes }));
    const inherited = Object.entries(process.env).flatMap(([k, v]) =>
      v === undefined ? [] : [[k, v]],
    );
    const env = { ...Object.fromEntries(inherited), CAUSTIC_ARCHETYPE_PACKS: file };
    const own = new Client({ name: 'test', version: '0.0.0' });
    await own.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ['--import', 'tsx', bin, 'mcp'],
        cwd: repo,
        env,
        stderr: 'ignore',
      }),
    );
    try {
      await ask(
        async (name, args) => {
          const r = await own.callTool({ name, arguments: args });
          const first = Array.isArray(r.content) ? r.content[0] : undefined;
          return {
            isError: r.isError === true,
            body: first && first.type === 'text' ? first.text : '',
          };
        },
        env,
        async (uri) => {
          const [entry] = (await own.readResource({ uri })).contents;
          return entry && 'text' in entry ? JSON.parse(entry.text) : undefined;
        },
      );
    } finally {
      await own.close();
    }
  }
  void it('answers every archetype tool from the merged set, with the same data as the CLI', async () => {
    await withPack(PACK_ARCHETYPES, async (tool, env, read) => {
      const requirement = 'tide levels of a harbour';
      const planned: unknown = JSON.parse((await tool('plan', { requirement })).body);
      const first = list(field(planned, 'archetypes'))[0];
      assert.equal(field(first, 'id'), packSection.id);
      assert.equal(field(first, 'origin'), 'test-pack');
      const fromCli: unknown = JSON.parse(runCli(env, 'plan', requirement, '--json').stdout);
      for (const key of ['archetypes', 'layout', 'components'])
        assert.deepEqual(field(planned, key), field(fromCli, key), key);

      const requirementNone = 'kanban board for issues';
      const none: unknown = JSON.parse((await tool('plan', { requirement: requirementNone })).body);
      assert.deepEqual(field(none, 'archetypes'), []);
      const noneCli: unknown = JSON.parse(runCli(env, 'plan', requirementNone, '--json').stdout);
      assert.deepEqual(field(none, 'choices'), field(noneCli, 'choices'));

      const disc: unknown = JSON.parse((await tool('discover_components', {})).body);
      assert.deepEqual(field(disc, 'archetypeSources'), [
        { name: 'core', archetypes: expectedArchetypeCount },
        { name: 'test-pack', archetypes: PACK_ARCHETYPES.length },
      ]);
      const listed: unknown = JSON.parse((await tool('list_archetypes', { q: 'harbour' })).body);
      const match = list(field(listed, 'matches'))[0];
      assert.equal(field(field(match, 'node'), 'id'), packSection.id);
      assert.equal(field(match, 'origin'), 'test-pack');
      const composed: unknown = JSON.parse(
        (await tool('compose_archetypes', { ids: [packSection.id] })).body,
      );
      assert.equal(field(field(composed, 'origin'), packSection.id), 'test-pack');

      const index = await read('caustic://agent-index.json');
      const short = list(field(index, 'archetypes')).find((a) => field(a, 'id') === packSection.id);
      assert.equal(field(short, 'origin'), 'test-pack');
      const graph = await read('caustic://archetype-graph.json');
      assert.ok(record(field(graph, 'nodes'))[packSection.id], 'the graph resource has the pack');
      assert.equal(record(field(graph, 'origin'))[packSection.id], 'test-pack');
    });
  });

  void it('reports a broken pack in the words of the CLI and keeps the other tools working', async () => {
    await withPack([{ ...packSection, keywords: ['one'] }], async (tool, env) => {
      const failed = runCli(env, 'plan', 'settings');
      assert.equal(failed.status, 2);
      const calls: [string, Json][] = [
        ['plan', { requirement: 'settings' }],
        ['discover_components', {}],
        ['list_archetypes', {}],
        ['compose_archetypes', { ids: ['recessed-metric-well'] }],
        ['info', {}],
      ];
      const results = await Promise.all(calls.map(([name, args]) => tool(name, args)));
      for (const [i, res] of results.entries()) {
        assert.equal(res.isError, true, calls[i]?.[0] ?? '');
        assert.equal(`caustic: ${res.body}`, failed.stderr.trim(), calls[i]?.[0] ?? '');
      }
      assert.equal((await tool('tokens', { group: 'radius' })).isError, false);
    });
  });
});

void describe('caustic mcp without the MCP SDK', () => {
  void it('exits 2 and says how to run the server, on one line', () => {
    const register = join(here, 'support/no-mcp-sdk.register.mjs');
    const r = spawnSync(
      process.execPath,
      ['--no-deprecation', '--import', 'tsx', '--import', register, bin, 'mcp'],
      {
        encoding: 'utf8',
        cwd: repo,
      },
    );
    assert.equal(r.status, 2, r.stderr);
    assert.equal(r.stdout, '');
    const lines = r.stderr.trim().split('\n');
    assert.equal(lines.length, 1, r.stderr);
    assert.match(lines[0] ?? '', /^npx @caustic-ui\/cli mcp needs @modelcontextprotocol\/sdk/);
    assert.ok(
      (lines[0] ?? '').endsWith(
        `Run it with: npx -y -p ${MCP_CLI_PACKAGE} -p @modelcontextprotocol/sdk@${MCP_SDK_VERSION} caustic mcp`,
      ),
      lines[0] ?? '',
    );
  });
});

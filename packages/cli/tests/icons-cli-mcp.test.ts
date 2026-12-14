// `caustic icons`, MCP `find_icons`, `@caustic-ui/catalog/icons.json`, and discovery surfacing tests.
//   pnpm -s test:catalog
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { iconsPath, loadIcons, type IconsBundle } from '@caustic-ui/catalog';
import { causticBlock } from '../src/client.ts';
import { discover, discoverLines } from '../src/discover.ts';
import { DEFAULT_ICON_LIMIT, queryIcons } from '../src/icons.ts';
import { collectInfo, infoLines } from '../src/info.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(repo, 'packages/cli/src/bin.ts');
const distBin = join(repo, 'packages/cli/dist/bin.js');
const catalog = testCatalog();

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function runCli(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const res = spawnSync(process.execPath, ['--no-deprecation', '--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: repo,
  });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

function runBuiltCli(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const res = spawnSync(process.execPath, [distBin, ...args], {
    encoding: 'utf8',
    cwd: repo,
  });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

void describe('@caustic-ui/catalog icons bundle', () => {
  void it('exposes iconsPath() and loadIcons() matching generated/bundles/icons.json', () => {
    const resolved = iconsPath();
    const raw: unknown = JSON.parse(
      readFileSync(join(repo, 'packages/catalog/generated/bundles/icons.json'), 'utf8'),
    );
    const loaded: IconsBundle = loadIcons(resolved);
    assert.deepEqual(loaded, raw);
    assert.equal(loaded.count, 330);
    assert.equal(loaded.icons.length, 330);
    assert.equal(loaded.importPath, '@caustic-ui/react/icons');
    assert.equal(loaded.categories.length, 12);
    assert.equal(loaded.domains.length, 8);
    assert.ok(loaded.icons.some((i) => i.name === 'Copy' && i.kebab === 'copy'));
    assert.ok(loaded.icons.some((i) => i.name === 'LogOut' && i.kebab === 'log-out'));
  });
});

void describe('caustic icons CLI', () => {
  void it('prints compact summary when invoked bare and structured summary with --json', () => {
    const bare = runCli('icons');
    assert.equal(bare.status, 0, bare.stderr);
    assert.match(bare.stdout, /330 MIT icons/);
    assert.match(bare.stdout, /import \{ IconName \} from '@caustic-ui\/react\/icons'/);
    assert.match(bare.stdout, /categories \(12\):/);
    assert.match(bare.stdout, /actions \(34\)/);
    assert.match(bare.stdout, /status \(24\)/);
    assert.match(bare.stdout, /domains \(8\):/);
    assert.match(bare.stdout, /core \(156\)/);
    assert.match(bare.stdout, /icons search/);
    assert.match(bare.stdout, /icons --category status/);

    const bareJson = runCli('icons', '--json');
    assert.equal(bareJson.status, 0, bareJson.stderr);
    const parsed: unknown = JSON.parse(bareJson.stdout);
    assert.ok(isRecord(parsed));
    assert.equal(parsed.mode, 'summary');
    assert.equal(parsed.count, 330);
    assert.equal(parsed.solidCount, 206);
    assert.equal(parsed.importPath, '@caustic-ui/react/icons');
    assert.ok(Array.isArray(parsed.categories) && parsed.categories.length === 12);
    assert.ok(Array.isArray(parsed.domains) && parsed.domains.length === 8);
  });

  void it('supports ranked multi-term queries, kebab/category/domain/solid metadata, and import line', () => {
    const res = runCli('icons', 'logout', 'copy');
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /icons "logout copy" \(3 matches\)/);
    assert.match(res.stdout, /\bCopy\b.*copy.*actions\/core.*\[solid\]/);
    assert.match(res.stdout, /\bLogOut\b.*log-out.*identity\/identity/);
    assert.match(
      res.stdout,
      /import \{ Copy, LogOut, Clipboard \} from '@caustic-ui\/react\/icons';/,
    );

    const jsonRes = runCli('icons', 'logout copy', '--json');
    assert.equal(jsonRes.status, 0, jsonRes.stderr);
    const data: unknown = JSON.parse(jsonRes.stdout);
    assert.ok(isRecord(data));
    assert.equal(data.mode, 'search');
    assert.equal(data.query, 'logout copy');
    assert.equal(data.importPath, '@caustic-ui/react/icons');
    assert.equal(
      data.importStatement,
      "import { Copy, LogOut, Clipboard } from '@caustic-ui/react/icons';",
    );
    assert.ok(Array.isArray(data.results));
    const names = data.results.map((r) => (isRecord(r) ? r.name : undefined));
    assert.deepEqual(names.slice(0, 2), ['Copy', 'LogOut']);

    const searchExact = runBuiltCli('icons', 'search', '--json');
    assert.equal(searchExact.status, 0, searchExact.stderr);
    const searchData: unknown = JSON.parse(searchExact.stdout);
    assert.ok(isRecord(searchData) && Array.isArray(searchData.results));
    const first = searchData.results[0];
    assert.ok(isRecord(first) && first.name === 'Search');

    const phraseRes = queryIcons(loadIcons(), { query: 'alert octagon' });
    assert.equal(phraseRes.mode, 'search');
    if (phraseRes.mode === 'search') {
      assert.equal(phraseRes.results[0]?.name, 'AlertOctagon');
    }
  });

  void it('filters by --category, --domain, --solid, and --limit, and rejects invalid arguments', () => {
    const filtered = runCli('icons', '--category', 'status', '--solid', '--limit', '5', '--json');
    assert.equal(filtered.status, 0, filtered.stderr);
    const data: unknown = JSON.parse(filtered.stdout);
    assert.ok(isRecord(data) && Array.isArray(data.results));
    assert.equal(data.mode, 'search');
    assert.equal(data.returned, 5);
    assert.equal(data.limit, 5);
    assert.equal(data.hasMore, true);
    assert.ok(
      data.results.every((r) => isRecord(r) && r.category === 'status' && r.hasSolid === true),
    );
    assert.equal(typeof data.importStatement, 'string');
    if (typeof data.importStatement === 'string') {
      assert.match(data.importStatement, /^import \{ .+ \} from '@caustic-ui\/react\/icons';$/);
    }

    const domFiltered = runCli('icons', '--domain', 'ai-agentic', '--json');
    assert.equal(domFiltered.status, 0, domFiltered.stderr);
    const domData: unknown = JSON.parse(domFiltered.stdout);
    assert.ok(isRecord(domData) && Array.isArray(domData.results));
    assert.equal(domData.totalMatches, 29);
    assert.equal(domData.returned, DEFAULT_ICON_LIMIT);
    assert.equal(domData.hasMore, true);

    const empty = runCli('icons', 'zzzznonexistenticon');
    assert.equal(empty.status, 0, empty.stderr);
    assert.match(empty.stdout, /\(0 matches\)/);
    assert.match(empty.stdout, /no matching icons/);

    const badCat = runCli('icons', '--category', 'statu');
    assert.equal(badCat.status, 1);
    assert.match(badCat.stderr, /unknown icon category "statu"/);
    assert.match(badCat.stderr, /closest: status/);

    const badDom = runCli('icons', '--domain', 'billin');
    assert.equal(badDom.status, 1);
    assert.match(badDom.stderr, /unknown icon domain "billin"/);
    assert.match(badDom.stderr, /closest: billing/);

    const badLimit = runCli('icons', 'copy', '--limit', '0');
    assert.equal(badLimit.status, 1);
    assert.match(badLimit.stderr, /--limit must be a positive integer/);
  });

  void it('appears in help output', () => {
    const help = runCli('help');
    assert.equal(help.status, 0, help.stderr);
    assert.match(
      help.stdout,
      /icons \[query\] \[--category c\] \[--domain d\] \[--solid\] \[--limit n\]/,
    );
    assert.match(help.stdout, /find_icons/);
  });
});

void describe('caustic icons MCP tool and resource', () => {
  let client: Client;

  before(async () => {
    client = new Client({ name: 'icons-test', version: '0.0.0' });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ['--no-deprecation', '--import', 'tsx', bin, 'mcp'],
        cwd: repo,
        stderr: 'ignore',
      }),
    );
  });

  after(async () => {
    await client.close();
  });

  void it('exposes find_icons tool, caustic://icons.json resource, and instructions', async () => {
    assert.match(client.getInstructions() ?? '', /@caustic-ui\/react\/icons/);
    assert.match(client.getInstructions() ?? '', /find_icons/);

    const summaryRes = await client.callTool({ name: 'find_icons', arguments: {} });
    assert.equal(Boolean(summaryRes.isError), false);
    const summaryText =
      Array.isArray(summaryRes.content) &&
      isRecord(summaryRes.content[0]) &&
      typeof summaryRes.content[0].text === 'string'
        ? summaryRes.content[0].text
        : '';
    const summary: unknown = JSON.parse(summaryText);
    assert.ok(isRecord(summary));
    assert.equal(summary.mode, 'summary');
    assert.equal(summary.count, 330);
    assert.equal(summary.importPath, '@caustic-ui/react/icons');

    const queryRes = await client.callTool({
      name: 'find_icons',
      arguments: { query: 'logout copy', solid: false, limit: 5 },
    });
    assert.equal(Boolean(queryRes.isError), false);
    const queryText =
      Array.isArray(queryRes.content) &&
      isRecord(queryRes.content[0]) &&
      typeof queryRes.content[0].text === 'string'
        ? queryRes.content[0].text
        : '';
    const queryData: unknown = JSON.parse(queryText);
    assert.ok(isRecord(queryData) && Array.isArray(queryData.results));
    assert.equal(queryData.mode, 'search');
    assert.equal(
      queryData.importStatement,
      "import { Copy, LogOut, Clipboard } from '@caustic-ui/react/icons';",
    );

    const solidOnly = await client.callTool({
      name: 'find_icons',
      arguments: { category: 'actions', domain: 'core', solid: true, limit: 10 },
    });
    assert.equal(Boolean(solidOnly.isError), false);
    const solidText =
      Array.isArray(solidOnly.content) &&
      isRecord(solidOnly.content[0]) &&
      typeof solidOnly.content[0].text === 'string'
        ? solidOnly.content[0].text
        : '';
    const solidData: unknown = JSON.parse(solidText);
    assert.ok(isRecord(solidData) && Array.isArray(solidData.results));
    assert.ok(
      solidData.results.every(
        (r) =>
          isRecord(r) && r.category === 'actions' && r.domain === 'core' && r.hasSolid === true,
      ),
    );

    const badCat = await client.callTool({
      name: 'find_icons',
      arguments: { category: 'bogus-category' },
    });
    assert.equal(badCat.isError, true);

    const badLimit = await client.callTool({
      name: 'find_icons',
      arguments: { limit: 0 },
    });
    assert.equal(badLimit.isError, true);

    const resourceRes = await client.readResource({ uri: 'caustic://icons.json' });
    const first = resourceRes.contents[0];
    assert.ok(first && 'text' in first);
    const bundle: unknown = JSON.parse(first.text);
    assert.ok(isRecord(bundle));
    assert.equal(bundle.count, 330);
    assert.equal(bundle.importPath, '@caustic-ui/react/icons');
  });
});

void describe('icons surfacing across status, discover, info, and client instructions', () => {
  void it('surfaces @caustic-ui/react/icons and 330 MIT icons in startup status (text and --json)', () => {
    const statusText = runCli();
    assert.equal(statusText.status, 0, statusText.stderr);
    assert.match(statusText.stdout, /330 MIT icons/);
    assert.match(statusText.stdout, /@caustic-ui\/react\/icons/);
    assert.match(statusText.stdout, /icons \[query\]/);

    const statusJson = runCli('--json');
    assert.equal(statusJson.status, 0, statusJson.stderr);
    const data: unknown = JSON.parse(statusJson.stdout);
    assert.ok(isRecord(data) && isRecord(data.icons));
    assert.equal(data.icons.count, 330);
    assert.equal(data.icons.importPath, '@caustic-ui/react/icons');
  });

  void it('surfaces @caustic-ui/react/icons in discover (unit, CLI, and --json)', () => {
    const disc = discover(catalog);
    assert.ok(disc.icons);
    assert.equal(disc.icons.count, 330);
    assert.equal(disc.icons.importPath, '@caustic-ui/react/icons');
    assert.equal(disc.icons.mcpTool, 'find_icons');
    const discText = discoverLines(disc).join('\n');
    assert.match(discText, /330 MIT icons/);
    assert.match(discText, /@caustic-ui\/react\/icons/);
    assert.match(discText, /icons <query>/);

    const cliDisc = runCli('discover', '--json');
    assert.equal(cliDisc.status, 0, cliDisc.stderr);
    const cliData: unknown = JSON.parse(cliDisc.stdout);
    assert.ok(isRecord(cliData) && isRecord(cliData.icons));
    assert.equal(cliData.icons.count, 330);
  });

  void it('surfaces @caustic-ui/react/icons in info (unit, CLI, and --json)', () => {
    const info = collectInfo(
      catalog,
      join(repo, 'packages/catalog/generated/bundles/catalog.json'),
      repo,
    );
    assert.ok(info.icons);
    assert.equal(info.icons.count, 330);
    assert.equal(info.icons.importPath, '@caustic-ui/react/icons');
    const text = infoLines(info).join('\n');
    assert.match(text, /330 MIT icons/);
    assert.match(text, /@caustic-ui\/react\/icons/);
    assert.match(text, /never hand-code inline <svg>/);

    const cliInfo = runCli('info', '--json');
    assert.equal(cliInfo.status, 0, cliInfo.stderr);
    const cliData: unknown = JSON.parse(cliInfo.stdout);
    assert.ok(isRecord(cliData) && isRecord(cliData.icons));
    assert.equal(cliData.icons.count, 330);
  });

  void it('surfaces @caustic-ui/react/icons and find_icons in client.ts causticBlock', () => {
    const plain = causticBlock('files', false);
    assert.match(plain, /@caustic-ui\/react\/icons/);
    assert.match(plain, /330 MIT icons/);
    assert.match(plain, /never hand-code inline `<svg>`/);
    assert.match(plain, /npx @caustic-ui\/cli icons/);

    const withMcp = causticBlock('files', true);
    assert.match(withMcp, /find_icons/);
    assert.match(withMcp, /@caustic-ui\/react\/icons/);
  });
});

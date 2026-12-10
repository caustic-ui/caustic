// caustic init / add / diff / update against a small synthetic registry and against the built one (apps/docs/public/registry).
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseArgs } from '../../src/args.ts';
import {
  INIT_FLAGS,
  REGISTRY_COMMANDS,
  initProject,
  registryCommand,
} from '../../src/registry/commands.ts';
import {
  FORMAT_VERSION,
  parseIndex,
  parseItem,
  RegistryFormatError,
  sha256,
  type RegistryItem,
} from '../../src/registry/item.ts';
import {
  openRegistry,
  REGISTRY_TOKEN_ENV,
  RegistryUnavailableError,
} from '../../src/registry/source.ts';
import { rewriteImports, unifiedDiff } from '../../src/registry/rewrite.ts';

const here = dirname(fileURLToPath(import.meta.url));
const builtRegistry = join(here, '../../../../apps/docs/public/registry');

const tmp = () => mkdtempSync(join(tmpdir(), 'caustic-registry-'));

function item(
  id: string,
  files: Record<string, string>,
  registryDependencies: string[] = [],
  version = '1.0.0',
  dependencies: Record<string, string> = {},
): RegistryItem {
  return {
    formatVersion: FORMAT_VERSION,
    id,
    kind: 'component',
    title: id,
    version,
    dependencies,
    registryDependencies,
    files: Object.entries(files).map(([path, content]) => ({
      path,
      content,
      sha256: sha256(content),
    })),
  };
}

function writeRegistry(dir: string, items: RegistryItem[], version = items[0]?.version ?? '1.0.0') {
  mkdirSync(dir, { recursive: true });
  const entries = items.map((i) => ({
    id: i.id,
    kind: i.kind,
    title: i.title,
    files: i.files.map((f) => f.path),
    dependencies: i.dependencies,
    registryDependencies: i.registryDependencies,
  }));
  writeFileSync(
    join(dir, 'index.json'),
    JSON.stringify({ formatVersion: FORMAT_VERSION, version, items: entries }),
  );
  for (const i of items) writeFileSync(join(dir, `${i.id}.json`), JSON.stringify(i));
}

/** Runs one CLI command in-process; returns its exit code and what it printed. */
async function run(argv: string[]): Promise<{ code: number; out: string }> {
  const [name, ...rest] = argv;
  const chunks: string[] = [];
  const write = process.stdout.write.bind(process.stdout);
  const errWrite = console.error;
  process.stdout.write = (chunk: string | Uint8Array) => {
    chunks.push(String(chunk));
    return true;
  };
  console.error = (...a: unknown[]) => {
    chunks.push(a.join(' '));
  };
  try {
    if (name === 'init') {
      const p = parseArgs(rest, ['json', 'force', ...INIT_FLAGS.bools], [...INIT_FLAGS.values]);
      await initProject(p, String(p.flags.cwd));
      return { code: 0, out: '' };
    }
    if (name !== 'add' && name !== 'diff' && name !== 'update')
      throw new Error(`unknown command ${name}`);
    const spec = REGISTRY_COMMANDS[name];
    const p = parseArgs(rest, ['json', ...spec.bools], [...spec.values]);
    const code = await registryCommand(name, p);
    return { code, out: chunks.join('') };
  } finally {
    process.stdout.write = write;
    console.error = errWrite;
  }
}

const read = (...p: string[]) => readFileSync(join(...p), 'utf8');

void describe('rewriteImports', () => {
  void it('keeps same-folder imports relative and drops .ts endings', () => {
    assert.equal(
      rewriteImports(
        "import { a } from './button.variants.ts';",
        'components/button/button.tsx',
        '@/c',
      ),
      "import { a } from './button.variants';",
    );
  });
  void it('uses the alias for imports into another folder', () => {
    assert.equal(
      rewriteImports(
        'import { cn } from \'../../lib/cn.ts\';\nexport * from "../icon-button/index.ts";',
        'components/button/button.tsx',
        '@/caustic',
      ),
      'import { cn } from \'@/caustic/lib/cn\';\nexport * from "@/caustic/components/icon-button/index";',
    );
  });
  void it('falls back to relative paths without an alias', () => {
    assert.equal(
      rewriteImports("import { cn } from '../../lib/cn.ts';", 'components/button/button.tsx', ''),
      "import { cn } from '../../lib/cn';",
    );
  });
  void it('keeps json and css endings and handles side-effect and dynamic imports', () => {
    assert.equal(
      rewriteImports(
        "import s from '../tokens/tw-merge.json' with { type: 'json' };\nimport './x.ts';\nconst m = import('../hooks/use.ts');",
        'lib/cn.ts',
        '',
      ),
      "import s from '../tokens/tw-merge.json' with { type: 'json' };\nimport './x';\nconst m = import('../hooks/use');",
    );
  });
  void it('leaves package imports alone', () => {
    const src = "import { cva } from 'class-variance-authority';";
    assert.equal(rewriteImports(src, 'components/button/button.tsx', '@/c'), src);
  });
});

void describe('unifiedDiff', () => {
  void it('is empty for equal text and marks changed lines otherwise', () => {
    assert.equal(unifiedDiff('a\nb', 'a\nb', 'x', 'y'), '');
    const d = unifiedDiff('a\nb\nc', 'a\nB\nc', 'x', 'y');
    assert.match(d, /^--- x\n\+\+\+ y\n@@/);
    assert.match(d, /-b\n\+B/);
  });
});

void describe('registry items', () => {
  void it('rejects a file whose sha256 does not match and an unknown format version', () => {
    const good = item('a', { 'lib/a.ts': 'export const a = 1;\n' });
    assert.equal(parseItem(JSON.parse(JSON.stringify(good))).id, 'a');
    assert.throws(
      () => parseItem({ ...good, files: [{ ...good.files[0], content: 'changed' }] }),
      RegistryFormatError,
    );
    assert.throws(() => parseItem({ ...good, formatVersion: 2 }), /not supported/);
  });

  void it('rejects empty/dot/null f.path, unsafe id/registryDependencies, and invalid file: URLs', async () => {
    for (const badPath of ['', '.', './', './.', 'lib/a\0b.ts']) {
      const content = 'export const x = 1;\n';
      assert.throws(
        () =>
          parseItem({
            formatVersion: FORMAT_VERSION,
            id: 'a',
            kind: 'lib',
            title: 'a',
            version: '1.0.0',
            dependencies: {},
            registryDependencies: [],
            files: [{ path: badPath, content, sha256: sha256(content) }],
          }),
        RegistryFormatError,
      );
    }
    const validFile = {
      path: 'lib/a.ts',
      content: 'export const x = 1;\n',
      sha256: sha256('export const x = 1;\n'),
    };
    for (const badId of ['', '.', '..', 'a/b', 'a\\b', 'a..b', 'a\0b']) {
      assert.throws(
        () =>
          parseItem({
            formatVersion: FORMAT_VERSION,
            id: badId,
            kind: 'lib',
            title: 'a',
            version: '1.0.0',
            dependencies: {},
            registryDependencies: [],
            files: [validFile],
          }),
        RegistryFormatError,
      );
      assert.throws(
        () =>
          parseItem({
            formatVersion: FORMAT_VERSION,
            id: 'ok',
            kind: 'lib',
            title: 'a',
            version: '1.0.0',
            dependencies: {},
            registryDependencies: [badId],
            files: [validFile],
          }),
        RegistryFormatError,
      );
      assert.throws(
        () =>
          parseIndex({
            formatVersion: FORMAT_VERSION,
            version: '1.0.0',
            items: [
              {
                id: badId,
                kind: 'lib',
                title: 'a',
                files: ['lib/a.ts'],
                dependencies: {},
                registryDependencies: [],
              },
            ],
          }),
        RegistryFormatError,
      );
    }
    await assert.rejects(
      () => openRegistry('file://not-a-valid-host/path').index(),
      RegistryUnavailableError,
    );
  });
});

void describe('init, add, diff, update (synthetic registry)', () => {
  const regDir = tmp();
  const app = tmp();
  const v1 = [
    item('lib-util', { 'lib/util.ts': 'export const util = 1;\n' }),
    item(
      'thing',
      {
        'components/thing/thing.tsx':
          "import { util } from '../../lib/util.ts';\nexport const Thing = () => util;\n",
        'components/thing/index.ts': "export * from './thing.tsx';\n",
      },
      ['lib-util'],
      '1.0.0',
      { cva: '1.0.0', react: '19.0.0' },
    ),
    item('styles', { 'styles.css': '@import "tailwindcss";\n' }),
  ];
  writeRegistry(regDir, v1);
  writeFileSync(join(app, 'package.json'), JSON.stringify({ dependencies: { react: '19.0.0' } }));
  mkdirSync(join(app, 'src'));
  writeFileSync(
    join(app, 'tsconfig.json'),
    '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
  );

  void it('init detects the folder, the alias and writes caustic.json', async () => {
    await run(['init', '--cwd', app, '--registry', regDir]);
    const config = JSON.parse(read(app, 'caustic.json'));
    assert.equal(config.dir, 'src/caustic');
    assert.equal(config.alias, '@/caustic');
    assert.equal(config.registry, regDir);
    assert.deepEqual(config.installed, {});
  });

  void it('add copies the item and its registry dependencies, rewrites imports and lists the npm packages', async () => {
    const r = await run(['add', 'thing', '--cwd', app, '--json']);
    assert.equal(r.code, 0);
    const result = JSON.parse(r.out);
    assert.deepEqual(result.items, ['lib-util', 'thing', 'styles']);
    assert.equal(
      read(app, 'src/caustic/components/thing/thing.tsx'),
      "import { util } from '@/caustic/lib/util';\nexport const Thing = () => util;\n",
    );
    assert.equal(read(app, 'src/caustic/components/thing/index.ts'), "export * from './thing';\n");
    assert.deepEqual(result.packages, [{ name: 'cva', version: '1.0.0' }]);
    assert.deepEqual(result.installCommand.slice(0, 2), ['npm', 'install']);
    assert.equal(read(app, 'src/index.css'), '@import "./caustic/styles.css";\n');
    const config = JSON.parse(read(app, 'caustic.json'));
    assert.equal(config.installed.thing.version, '1.0.0');
    assert.equal(
      config.installed.thing.files['components/thing/thing.tsx'],
      sha256(read(app, 'src/caustic/components/thing/thing.tsx')),
    );
  });

  void it('add skips installed items and refuses to overwrite an unknown file that differs', async () => {
    const again = JSON.parse((await run(['add', 'thing', '--cwd', app, '--json'])).out);
    assert.deepEqual(again.skipped, ['thing']);
    await assert.rejects(run(['add', 'nope', '--cwd', app]), /unknown registry item "nope"/);
  });

  void it('exit code 2 when the registry cannot be read', async () => {
    const r = await run(['add', 'thing', '--cwd', app, '--registry', join(app, 'missing')]);
    assert.equal(r.code, 2);
  });

  void it('diff is empty while nothing changed, update keeps local edits and refuses conflicts without --force', async () => {
    assert.match((await run(['diff', '--cwd', app])).out, /matches the registry/);
    const thing = join(app, 'src/caustic/components/thing/thing.tsx');
    writeFileSync(thing, `${read(thing)}// local note\n`);
    const edited = (await run(['diff', 'thing', '--cwd', app])).out;
    assert.match(edited, /edited in the app/);
    assert.match(edited, /-\/\/ local note|\+?\/\/ local note/);
    // Registry 1.1.0 changes thing.tsx and lib/util.ts.
    writeRegistry(regDir, [
      item('lib-util', { 'lib/util.ts': 'export const util = 2;\n' }, [], '1.1.0'),
      item(
        'thing',
        {
          'components/thing/thing.tsx':
            "import { util } from '../../lib/util.ts';\nexport const Thing = () => util + 1;\n",
          'components/thing/index.ts': "export * from './thing.tsx';\n",
        },
        ['lib-util'],
        '1.1.0',
        { cva: '1.0.0' },
      ),
      item('styles', { 'styles.css': '@import "tailwindcss";\n' }),
    ]);
    assert.match((await run(['diff', 'lib-util', '--cwd', app])).out, /newer version/);
    const refused = await run(['update', '--cwd', app]);
    assert.equal(refused.code, 1);
    assert.match(refused.out, /refused src\/caustic\/components\/thing\/thing\.tsx/);
    assert.match(read(app, 'src/caustic/lib/util.ts'), /util = 2/);
    assert.match(read(thing), /local note/);
    const forced = await run(['update', 'thing', '--force', '--cwd', app]);
    assert.equal(forced.code, 0);
    assert.doesNotMatch(read(thing), /local note/);
    assert.equal(JSON.parse(read(app, 'caustic.json')).installed.thing.version, '1.1.0');
  });

  void it('--dry-run writes nothing', async () => {
    writeRegistry(regDir, [
      item('lib-util', { 'lib/util.ts': 'export const util = 3;\n' }, [], '1.2.0'),
      item('thing', { 'components/thing/thing.tsx': 'x\n' }, [], '1.2.0'),
      item('styles', { 'styles.css': '@import "tailwindcss";\n' }),
    ]);
    const r = await run(['update', 'lib-util', '--dry-run', '--cwd', app]);
    assert.match(r.out, /would update/);
    assert.match(read(app, 'src/caustic/lib/util.ts'), /util = 2/);
  });

  void it('updates existing CSS entry in place without duplicating on repeat runs', async () => {
    const appTw = tmp();
    const appCustom = tmp();
    try {
      mkdirSync(join(appTw, 'src'), { recursive: true });
      writeFileSync(
        join(appTw, 'package.json'),
        JSON.stringify({ dependencies: { react: '19.0.0' } }),
      );
      writeFileSync(join(appTw, 'src/index.css'), '@import "tailwindcss";\nbody { margin: 0; }\n');
      await run(['init', '--cwd', appTw, '--registry', regDir, '--no-skill']);
      const twOut = await run(['add', 'thing', '--cwd', appTw]);
      assert.equal(twOut.code, 0);
      assert.equal(
        read(appTw, 'src/index.css'),
        '@import "./caustic/styles.css";\nbody { margin: 0; }\n',
      );

      mkdirSync(join(appCustom, 'src'), { recursive: true });
      writeFileSync(
        join(appCustom, 'package.json'),
        JSON.stringify({ dependencies: { react: '19.0.0' } }),
      );
      writeFileSync(join(appCustom, 'src/index.css'), ':root { color: black; }\n');
      await run(['init', '--cwd', appCustom, '--registry', regDir, '--no-skill']);
      await run(['add', 'thing', '--cwd', appCustom]);
      assert.equal(
        read(appCustom, 'src/index.css'),
        '@import "./caustic/styles.css";\n:root { color: black; }\n',
      );
      await run(['add', 'thing', '--force', '--cwd', appCustom]);
      assert.equal(read(appCustom, 'src/index.css').split('./caustic/styles.css').length, 2);
    } finally {
      rmSync(appTw, { recursive: true, force: true });
      rmSync(appCustom, { recursive: true, force: true });
    }
  });

  void it('handles removed upstream items gracefully in diff and update and refreshes outdated shared deps', async () => {
    const reg2 = tmp();
    const app2 = tmp();
    try {
      mkdirSync(join(app2, 'src'), { recursive: true });
      writeFileSync(
        join(app2, 'package.json'),
        JSON.stringify({ dependencies: { react: '19.0.0' } }),
      );
      writeFileSync(join(app2, 'src/index.css'), '@import "tailwindcss";\n');
      writeRegistry(reg2, [
        item('lib-util', { 'lib/util.ts': 'export const util = 1;\n' }, [], '1.0.0'),
        item(
          'thing',
          {
            'components/thing/thing.tsx':
              "import { util } from '../../lib/util.ts';\nexport const Thing = () => util;\n",
          },
          ['lib-util'],
          '1.0.0',
        ),
        item(
          'legacy',
          { 'components/legacy/legacy.tsx': 'export const Legacy = () => null;\n' },
          [],
          '1.0.0',
        ),
        item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
      ]);
      assert.equal((await run(['init', '--cwd', app2, '--registry', reg2, '--no-skill'])).code, 0);
      assert.equal((await run(['add', 'thing', 'legacy', '--cwd', app2])).code, 0);

      // Upstream v2 removes `legacy`, updates `lib-util` to 2.0.0, and adds `thing2` depending on `lib-util`.
      writeRegistry(reg2, [
        item('lib-util', { 'lib/util.ts': 'export const util = 2;\n' }, [], '2.0.0'),
        item(
          'thing',
          {
            'components/thing/thing.tsx':
              "import { util } from '../../lib/util.ts';\nexport const Thing = () => util;\n",
          },
          ['lib-util'],
          '2.0.0',
        ),
        item(
          'thing2',
          {
            'components/thing2/thing2.tsx':
              "import { util } from '../../lib/util.ts';\nexport const Thing2 = () => util;\n",
          },
          ['lib-util'],
          '2.0.0',
        ),
        item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '2.0.0'),
      ]);

      // Adding `thing2` must refresh outdated shared dependency `lib-util` from 1.0.0 -> 2.0.0.
      const add2 = await run(['add', 'thing2', '--cwd', app2]);
      assert.equal(add2.code, 0, add2.out);
      assert.match(read(app2, 'src/caustic/lib/util.ts'), /util = 2/);
      assert.equal(JSON.parse(read(app2, 'caustic.json')).installed['lib-util'].version, '2.0.0');

      // `diff` and `update` with no args must not crash when `legacy` was removed upstream.
      const diffRes = await run(['diff', '--cwd', app2]);
      assert.equal(diffRes.code, 0, diffRes.out);
      assert.match(diffRes.out, /legacy.*removed from the upstream registry/i);

      const updRes = await run(['update', '--cwd', app2]);
      assert.equal(updRes.code, 0, updRes.out);
      assert.match(updRes.out, /skip legacy: removed from the upstream registry/i);
    } finally {
      rmSync(reg2, { recursive: true, force: true });
      rmSync(app2, { recursive: true, force: true });
    }
  });

  void it('cleans up', () => {
    rmSync(regDir, { recursive: true, force: true });
    rmSync(app, { recursive: true, force: true });
  });
});

void describe('template items and dotted ids', () => {
  const regDir = tmp();
  const app = tmp();
  const block = item(
    'marketing.pricing.04',
    {
      'blocks/marketing/pricing-04/index.tsx':
        "import { util } from '../../../lib/util.ts';\nexport const Pricing = () => util;\n",
    },
    ['lib-util'],
  );
  const template = {
    ...item(
      'launch.landing',
      {
        'templates/launch.landing/page.tsx':
          "import { Pricing } from '../../blocks/marketing/pricing-04/index.tsx';\nexport const Page = Pricing;\n",
      },
      ['marketing.pricing.04'],
    ),
    kind: 'template' as const,
  };
  writeRegistry(regDir, [
    item('lib-util', { 'lib/util.ts': 'export const util = 1;\n' }),
    block,
    template,
    item('styles', { 'styles.css': '@import "tailwindcss";\n' }),
  ]);
  writeFileSync(join(app, 'package.json'), JSON.stringify({ dependencies: { react: '19.0.0' } }));
  mkdirSync(join(app, 'src'));

  void it('parses the template kind in items and in the index', async () => {
    assert.equal(parseItem(JSON.parse(JSON.stringify(template))).kind, 'template');
    const index = await openRegistry(regDir).index();
    assert.equal(index.items.find((e) => e.id === 'launch.landing')?.kind, 'template');
    assert.throws(() => parseItem({ ...template, kind: 'page' }), /unknown kind page/);
  });

  void it('reads a dotted id as <id>.json and installs it under its file paths', async () => {
    assert.ok(existsSync(join(regDir, 'marketing.pricing.04.json')));
    assert.equal(
      (await openRegistry(regDir).item('marketing.pricing.04')).id,
      'marketing.pricing.04',
    );
    await run(['init', '--cwd', app, '--registry', regDir]);
    const r = await run(['add', 'launch.landing', '--cwd', app, '--json']);
    assert.equal(r.code, 0, r.out);
    const result = JSON.parse(r.out);
    assert.deepEqual(result.items.toSorted(), [
      'launch.landing',
      'lib-util',
      'marketing.pricing.04',
      'styles',
    ]);
    assert.equal(
      read(app, 'src/caustic/templates/launch.landing/page.tsx'),
      "import { Pricing } from '../../blocks/marketing/pricing-04/index';\nexport const Page = Pricing;\n",
    );
    assert.equal(
      read(app, 'src/caustic/blocks/marketing/pricing-04/index.tsx'),
      "import { util } from '../../../lib/util';\nexport const Pricing = () => util;\n",
    );
    const config = JSON.parse(read(app, 'caustic.json'));
    assert.equal(config.installed['marketing.pricing.04'].version, '1.0.0');
    assert.equal(config.installed['launch.landing'].version, '1.0.0');
    const diff = await run(['diff', 'launch.landing', '--cwd', app, '--json']);
    assert.equal(diff.code, 0, diff.out);
  });

  void it('cleans up', () => {
    rmSync(regDir, { recursive: true, force: true });
    rmSync(app, { recursive: true, force: true });
  });
});

void describe('registry token', () => {
  const token = 'test-token-123';
  const index = { formatVersion: FORMAT_VERSION, version: '1.0.0', items: [] };
  const seen: (string | undefined)[] = [];
  const server = createServer((req, res) => {
    seen.push(req.headers.authorization);
    if (req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401).end();
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(index));
  });
  let base = '';

  void it('starts a loopback registry', async () => {
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const address = server.address();
    assert.ok(address !== null && typeof address === 'object');
    base = `http://127.0.0.1:${address.port}`;
  });

  void it('sends the token as a bearer header and explains a 401 without one', async () => {
    assert.equal((await openRegistry(base, { token }).index()).version, '1.0.0');
    assert.equal(seen.at(-1), `Bearer ${token}`);
    await assert.rejects(
      openRegistry(base).index(),
      (e: unknown) =>
        e instanceof RegistryUnavailableError &&
        e.message.includes('answered 401') &&
        e.message.includes(REGISTRY_TOKEN_ENV),
    );
    assert.equal(seen.at(-1), undefined);
  });

  void it('reads the token from the environment in caustic add', async () => {
    const app = tmp();
    writeFileSync(join(app, 'package.json'), '{}');
    mkdirSync(join(app, 'src'));
    await run(['init', '--cwd', app, '--registry', base]);
    const before = process.env[REGISTRY_TOKEN_ENV];
    try {
      delete process.env[REGISTRY_TOKEN_ENV];
      const denied = await run(['add', 'x', '--cwd', app, '--json']);
      assert.equal(denied.code, 2);
      assert.match(denied.out, /answered 401; this registry may need a token/);
      process.env[REGISTRY_TOKEN_ENV] = token;
      await assert.rejects(run(['add', 'x', '--cwd', app]), /unknown registry item "x"/);
      assert.equal(seen.at(-1), `Bearer ${token}`);
    } finally {
      if (before === undefined) delete process.env[REGISTRY_TOKEN_ENV];
      else process.env[REGISTRY_TOKEN_ENV] = before;
      rmSync(app, { recursive: true, force: true });
    }
  });

  void it('never sends the token over plain http to another host', async () => {
    const count = seen.length;
    await assert.rejects(
      openRegistry('http://registry.example.invalid', { token }).index(),
      (e: unknown) =>
        e instanceof RegistryUnavailableError && e.message.includes('only sent over https'),
    );
    assert.equal(seen.length, count);
  });

  void it('stops the registry', async () => {
    await new Promise<void>((done) => server.close(() => done()));
  });
});

void describe('add from the built registry', () => {
  void it(
    'copies composer with its dependencies into an app without an alias',
    { skip: !existsSync(join(builtRegistry, 'index.json')) },
    async () => {
      const app = tmp();
      try {
        writeFileSync(join(app, 'package.json'), '{}');
        await run(['init', '--cwd', app, '--registry', builtRegistry]);
        const r = JSON.parse((await run(['add', 'composer', '--cwd', app, '--json'])).out);
        for (const id of [
          'composer',
          'button',
          'icon-button',
          'icons',
          'lib-cn',
          'styles',
          'tokens',
        ])
          assert.ok(r.items.includes(id), `${id} was added`);
        const composer = read(app, 'caustic/components/composer/composer.tsx');
        assert.doesNotMatch(composer, /from '\.\.?\/[^']*\.tsx?'/);
        assert.match(composer, /from '\.\.\/button\/button'/);
        assert.match(read(app, 'caustic/lib/cn.ts'), /from '\.\.\/tokens\/tw-merge\.json'/);
        assert.ok(r.packages.some((p: { name: string }) => p.name === 'class-variance-authority'));
      } finally {
        rmSync(app, { recursive: true, force: true });
      }
    },
  );
});

void describe('registry atomic update, dependency failure propagation, cssStep self-import, and alias detection', () => {
  void it('blocks dependents when dependency clashes in add, updates atomically per item, treats unrecorded diff as conflict, skips self-import css, and resolves extended tsconfig aliases', async () => {
    const reg = tmp();
    const app = tmp();
    try {
      const regItems = [
        item('dep-a', { 'lib/dep-a.ts': 'export const a = 1;\n' }, [], '1.0.0'),
        item(
          'comp-b',
          {
            'components/comp-b/b.tsx': 'export const B = 1;\n',
            'components/comp-b/c.tsx': 'export const C = 1;\n',
          },
          ['dep-a'],
          '1.0.0',
        ),
        item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
      ];
      writeRegistry(reg, regItems);

      // 1. Extended tsconfig with "@/*": ["*"] and longest prefix match + dir === "."
      mkdirSync(join(app, 'config'), { recursive: true });
      mkdirSync(join(app, 'src'), { recursive: true });
      writeFileSync(
        join(app, 'config/tsconfig.base.json'),
        JSON.stringify({
          compilerOptions: {
            baseUrl: '..',
            paths: { '@/*': ['*'], '@ui/*': ['src/*'] },
          },
        }),
      );
      writeFileSync(
        join(app, 'tsconfig.json'),
        JSON.stringify({ extends: './config/tsconfig.base.json' }),
      );
      await run(['init', '--cwd', app, '--registry', reg, '--target', '.', '--css', 'styles.css']);
      const rootCfg = JSON.parse(read(app, 'caustic.json'));
      assert.equal(rootCfg.alias, '@');

      // 2. add with conflicting dependency does not install dependent item
      mkdirSync(join(app, 'lib'), { recursive: true });
      writeFileSync(join(app, 'lib/dep-a.ts'), '// user file\n');
      const clashAdd = await run(['add', 'comp-b', '--cwd', app, '--json']);
      assert.equal(clashAdd.code, 1);
      assert.equal(existsSync(join(app, 'components/comp-b/b.tsx')), false);
      const afterClashCfg = JSON.parse(read(app, 'caustic.json'));
      assert.equal(afterClashCfg.installed['dep-a'], undefined);
      assert.equal(afterClashCfg.installed['comp-b'], undefined);

      // 3. cssStep avoids self-import when css === styles.css
      assert.equal(read(app, 'styles.css'), '@import "tailwindcss";\n');

      // 4. Clean install of comp-b, then test atomic update + unrecorded conflict + dep failure
      const app2 = tmp();
      try {
        mkdirSync(join(app2, 'src'), { recursive: true });
        writeFileSync(
          join(app2, 'tsconfig.json'),
          JSON.stringify({ compilerOptions: { paths: { '@/*': ['*'] } } }),
        );
        await run(['init', '--cwd', app2, '--registry', reg]);
        assert.equal(JSON.parse(read(app2, 'caustic.json')).alias, '@/src/caustic');
        assert.equal((await run(['add', 'comp-b', '--cwd', app2])).code, 0);

        // Edit comp-b/c.tsx locally and bump both b.tsx and c.tsx + dep-a in registry
        writeFileSync(join(app2, 'src/caustic/components/comp-b/c.tsx'), '// local edit\n');
        writeRegistry(reg, [
          item('dep-a', { 'lib/dep-a.ts': 'export const a = 2;\n' }, [], '1.1.0'),
          item(
            'comp-b',
            {
              'components/comp-b/b.tsx': 'export const B = 2;\n',
              'components/comp-b/c.tsx': 'export const C = 2;\n',
            },
            ['dep-a'],
            '1.1.0',
          ),
          item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
        ]);
        const atomicRes = await run(['update', 'comp-b', '--cwd', app2]);
        assert.equal(atomicRes.code, 1);
        // b.tsx MUST NOT be updated when c.tsx conflicted
        assert.equal(read(app2, 'src/caustic/components/comp-b/b.tsx'), 'export const B = 1;\n');

        // Unrecorded file on disk with different bytes => conflict
        writeFileSync(join(app2, 'src/caustic/lib/extra.ts'), '// local unrecorded\n');
        writeRegistry(reg, [
          item(
            'dep-a',
            {
              'lib/dep-a.ts': 'export const a = 2;\n',
              'lib/extra.ts': 'export const extra = 2;\n',
            },
            [],
            '1.2.0',
          ),
          item(
            'comp-b',
            {
              'components/comp-b/b.tsx': 'export const B = 2;\n',
              'components/comp-b/c.tsx': 'export const C = 2;\n',
            },
            ['dep-a'],
            '1.2.0',
          ),
          item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
        ]);
        // Force-less update of all items: dep-a conflicts on extra.ts, so comp-b (dep on dep-a) is skipped
        const depFailRes = await run(['update', '--cwd', app2]);
        assert.equal(depFailRes.code, 1);
        assert.match(depFailRes.out, /refused src\/caustic\/lib\/extra\.ts/);
        assert.equal(read(app2, 'src/caustic/lib/dep-a.ts'), 'export const a = 1;\n');
        assert.equal(read(app2, 'src/caustic/components/comp-b/b.tsx'), 'export const B = 1;\n');
      } finally {
        rmSync(app2, { recursive: true, force: true });
      }

      // 5. Multi-new-dep update atomicity: if dep-2 clashes, dep-1 must NOT be written on disk or in caustic.json
      const app3 = tmp();
      try {
        mkdirSync(join(app3, 'src'), { recursive: true });
        writeRegistry(reg, [
          item('comp-c', { 'components/comp-c/c.tsx': 'export const C = 1;\n' }, [], '1.0.0'),
          item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
        ]);
        await run(['init', '--cwd', app3, '--registry', reg, '--no-skill']);
        assert.equal((await run(['add', 'comp-c', '--cwd', app3])).code, 0);
        mkdirSync(join(app3, 'src/caustic/lib'), { recursive: true });
        writeFileSync(join(app3, 'src/caustic/lib/new-dep-2.ts'), '// user owns this\n');
        writeRegistry(reg, [
          item('new-dep-1', { 'lib/new-dep-1.ts': 'export const d1 = 1;\n' }, [], '1.1.0'),
          item('new-dep-2', { 'lib/new-dep-2.ts': 'export const d2 = 1;\n' }, [], '1.1.0'),
          item(
            'comp-c',
            { 'components/comp-c/c.tsx': 'export const C = 2;\n' },
            ['new-dep-1', 'new-dep-2'],
            '1.1.0',
          ),
          item('styles', { 'styles.css': '@import "tailwindcss";\n' }, [], '1.0.0'),
        ]);
        const multiDepFail = await run(['update', 'comp-c', '--cwd', app3]);
        assert.equal(multiDepFail.code, 1);
        assert.equal(existsSync(join(app3, 'src/caustic/lib/new-dep-1.ts')), false);
        assert.equal(read(app3, 'src/caustic/lib/new-dep-2.ts'), '// user owns this\n');
        assert.equal(read(app3, 'src/caustic/components/comp-c/c.tsx'), 'export const C = 1;\n');
        const cfg3 = JSON.parse(read(app3, 'caustic.json'));
        assert.equal(cfg3.installed['new-dep-1'], undefined);
        assert.equal(cfg3.installed['new-dep-2'], undefined);
        assert.equal(cfg3.installed['comp-c'].version, '1.0.0');
      } finally {
        rmSync(app3, { recursive: true, force: true });
      }
    } finally {
      rmSync(reg, { recursive: true, force: true });
      rmSync(app, { recursive: true, force: true });
    }
  });
});

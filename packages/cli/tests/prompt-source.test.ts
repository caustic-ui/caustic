// `caustic prompt` source lookup: the app's own copy (caustic.json), the package's source, a registry folder.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readComponentSource } from '../src/prompt.ts';
import { sha256 } from '../src/registry/item.ts';

const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, '../src/bin.ts');
const tsx = join(here, '../../../node_modules/.bin/tsx');

const tmp = () => mkdtempSync(join(tmpdir(), 'caustic-prompt-'));
const config = (dir: string, installed: Record<string, unknown>) =>
  writeFileSync(
    join(dir, 'caustic.json'),
    JSON.stringify({
      formatVersion: 1,
      registry: 'x',
      dir: 'src/caustic',
      alias: '',
      css: 'src/index.css',
      installed,
    }),
  );

void describe('readComponentSource', () => {
  void it('reads the installed copy first, at the path caustic.json gives', () => {
    const app = tmp();
    mkdirSync(join(app, 'src/caustic/components/button'), { recursive: true });
    writeFileSync(join(app, 'src/caustic/components/button/button.tsx'), '// edited in the app\n');
    config(app, {
      button: { version: '1.0.0', files: { 'components/button/button.tsx': sha256('x') } },
    });
    const files = readComponentSource('button', app);
    assert.equal(files?.length, 1);
    assert.equal(files?.[0]?.path, 'src/caustic/components/button/button.tsx');
    assert.match(files?.[0]?.content ?? '', /edited in the app/);
  });
  void it('falls back to the source that ships with the package', () => {
    const app = tmp();
    const files = readComponentSource('button', app);
    assert.ok(files?.some((f) => f.path === 'src/components/button/button.tsx'));
    assert.ok(files?.every((f) => !/\.fixture\./.test(f.path)));
  });
  void it('then reads a registry folder given with --registry', () => {
    const app = tmp();
    const reg = join(app, 'reg');
    mkdirSync(reg);
    writeFileSync(
      join(reg, 'zz-only-in-registry.json'),
      JSON.stringify({
        files: [{ path: 'components/zz/zz.tsx', content: 'export const zz = 1;' }],
      }),
    );
    assert.equal(readComponentSource('zz-only-in-registry', app), undefined);
    const files = readComponentSource('zz-only-in-registry', app, 'reg');
    assert.deepEqual(files, [{ path: 'components/zz/zz.tsx', content: 'export const zz = 1;' }]);
    assert.ok(readComponentSource('zz-only-in-registry', app, `file://${reg}`));
  });
  void it('returns undefined when nothing has the component', () => {
    assert.equal(readComponentSource('zz-nothing', tmp()), undefined);
  });
  void it('reports a caustic.json that is not valid JSON, naming the file, instead of skipping it', () => {
    const app = tmp();
    writeFileSync(join(app, 'caustic.json'), '{ "formatVersion": ');
    assert.throws(() => readComponentSource('button', app), /caustic\.json is not valid JSON/);
  });
  void it('reports a caustic.json that exists but cannot be read, naming the file', () => {
    const app = tmp();
    mkdirSync(join(app, 'caustic.json'));
    assert.throws(() => readComponentSource('button', app), /caustic\.json cannot be read/);
  });
  void it('prints the error and exits 1 from the prompt command', () => {
    const app = tmp();
    writeFileSync(join(app, 'caustic.json'), '{ "formatVersion": ');
    // The app folder is outside the repo, so tsx is run from the repo's node_modules, with the app as the working directory.
    const r = spawnSync(tsx, [bin, 'prompt', 'button'], { encoding: 'utf8', cwd: app });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /caustic: caustic\.json is not valid JSON/);
    assert.equal(r.stdout, '');
  });
  void it('prefers explicit --registry over local/bundled source, wraps invalid file: URLs, and accepts export names', () => {
    const app = tmp();
    try {
      const reg = join(app, 'custom-reg');
      mkdirSync(reg, { recursive: true });
      writeFileSync(
        join(reg, 'button.json'),
        JSON.stringify({
          files: [{ path: 'components/button/button.tsx', content: '// from custom --registry\n' }],
        }),
      );
      const fromReg = readComponentSource('button', app, reg);
      assert.equal(fromReg?.[0]?.content, '// from custom --registry\n');

      assert.throws(
        () => readComponentSource('button', app, 'file://bad host/x'),
        /invalid --registry file URL/,
      );

      const badUrlCli = spawnSync(
        tsx,
        [bin, 'prompt', 'button', '--registry', 'file://bad host/x'],
        {
          encoding: 'utf8',
          cwd: app,
        },
      );
      assert.equal(badUrlCli.status, 1);
      assert.match(badUrlCli.stderr, /invalid --registry file URL/);

      const pascalCli = spawnSync(tsx, [bin, 'prompt', 'Button', '--no-source'], {
        encoding: 'utf8',
        cwd: app,
      });
      assert.equal(pascalCli.status, 0, pascalCli.stderr);
    } finally {
      rmSync(app, { recursive: true, force: true });
    }
  });
});

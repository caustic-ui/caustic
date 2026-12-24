// Installs Caustic into an empty Vite + React + Tailwind 4 app both ways and checks that it type-checks, builds and renders:
//   1. npm: the packed @caustic-ui/tokens and @caustic-ui/react tarballs (what `pnpm publish` would upload)
//   2. registry: `caustic init` and `caustic add` from the built registry folder (no network)
// Everything installs from the local pnpm store (`--offline`). Run: pnpm -s test:install
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import {
  caustic,
  installOffline,
  missingClasses,
  must,
  registryDir,
  repo,
  scaffoldVite,
  tempApp,
  write,
} from './support.ts';

const dirs: string[] = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

const entry = (imports: string) => `${imports}
import { renderToString } from 'react-dom/server';
import type { ReactElement } from 'react';

const page = (
  <main>
    <Button>Save</Button>
    <Badge tone="success">Live</Badge>
    <Composer inputLabel="Message" sendLabel="Send" />
  </main>
);
export const render = (): ReactElement => page;
export const renderHtml = (): string => renderToString(page);
`;

function verify(app: string) {
  must('pnpm', ['exec', 'tsc', '--noEmit', '-p', 'tsconfig.json'], app);
  must('pnpm', ['exec', 'vite', 'build', '--logLevel', 'error'], app);
  const assets = join(app, 'dist/assets');
  const css = readdirSync(assets)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(assets, f), 'utf8'))
    .join('\n');
  const html = must('node', ['render.mjs'], app);
  assert.match(html, /data-slot="button"/);
  assert.match(html, /data-slot="badge"/);
  assert.match(html, /data-slot="composer"/);
  assert.deepEqual(
    missingClasses(html, css),
    [],
    'every token utility the components render is in the built CSS',
  );
  return html;
}

void describe('empty Vite app', () => {
  void it('installs @caustic-ui/react from packed tarballs', () => {
    const app = tempApp('npm');
    dirs.push(app);
    const packs = tempApp('packs');
    dirs.push(packs);
    for (const pkg of ['tokens', 'icons', 'react'])
      must('pnpm', ['pack', '--pack-destination', packs], join(repo, 'packages', pkg));
    const tars = readdirSync(packs)
      .filter((f) => f.endsWith('.tgz'))
      .map((f) => join(packs, f));
    assert.equal(tars.length, 3);
    const tokensTar = tars.find((t) => t.includes('tokens'));
    const iconsTar = tars.find((t) => t.includes('icons'));
    const overrides: Record<string, string> = {};
    if (tokensTar) overrides['@caustic-ui/tokens'] = `file:${tokensTar}`;
    if (iconsTar) overrides['@caustic-ui/icons'] = `file:${iconsTar}`;
    scaffoldVite(app, {
      alias: false,
      overrides,
    });
    installOffline(app);
    must('pnpm', ['add', '--offline', ...tars], app);
    const installed = JSON.parse(
      readFileSync(join(app, 'node_modules/@caustic-ui/react/package.json'), 'utf8'),
    );
    assert.equal(
      installed.exports['.'].default,
      './dist/index.js',
      'publishConfig.exports is applied to the tarball',
    );
    assert.equal(installed.exports['./fixtures'], undefined, 'fixtures are not published');
    assert.ok(existsSync(join(app, 'node_modules/@caustic-ui/react/dist/styles.css')));
    write(app, {
      'src/index.css': '@import "@caustic-ui/react/styles.css";\n',
      'src/entry-client.tsx': "export { render } from './entry-server';\n",
      'src/entry-server.tsx': entry("import { Badge, Button, Composer } from '@caustic-ui/react';"),
    });
    verify(app);
  });

  void it('installs components with caustic add from the local registry', () => {
    const app = tempApp('registry');
    dirs.push(app);
    scaffoldVite(app, { alias: true });
    installOffline(app);
    let r = caustic(app, ['init', '--no-skill', '--registry', registryDir]);
    assert.equal(r.status, 0, r.stderr);
    const config = JSON.parse(readFileSync(join(app, 'caustic.json'), 'utf8'));
    assert.equal(config.alias, '@/caustic');
    r = caustic(app, ['add', 'button', 'badge', 'composer', '--json']);
    assert.equal(r.status, 0, r.stderr);
    const added = JSON.parse(r.stdout);
    assert.ok(added.installCommand, 'lists the npm packages to install');
    must(added.installCommand[0], [...added.installCommand.slice(1), '--offline'], app);
    write(app, {
      'src/entry-client.tsx': "export { render } from './entry-server';\n",
      'src/entry-server.tsx': entry(
        "import { Badge } from '@/caustic/components/badge';\nimport { Button } from '@/caustic/components/button';\nimport { Composer } from '@/caustic/components/composer';",
      ),
    });
    verify(app);
    // caustic check covers the copied files and the code that imports them.
    const check = caustic(app, ['check', 'src', '--json']);
    assert.equal(
      check.status,
      0,
      `caustic check found problems in the copied files:\n${check.stdout}${check.stderr}`,
    );
    // diff and update on a fresh copy find nothing to do.
    assert.match(caustic(app, ['diff']).stdout, /matches the registry/);
    assert.match(caustic(app, ['update']).stdout, /up to date/);
  });

  void it('packs all 5 packages and runs the installed caustic CLI binary cleanly', () => {
    const app = tempApp('cli-5pkg');
    dirs.push(app);
    const packs = tempApp('packs-5pkg');
    dirs.push(packs);
    for (const pkg of ['tokens', 'icons', 'react', 'catalog', 'cli'])
      must('pnpm', ['pack', '--pack-destination', packs], join(repo, 'packages', pkg));
    const tars = readdirSync(packs)
      .filter((f) => f.endsWith('.tgz'))
      .map((f) => join(packs, f));
    assert.equal(tars.length, 5);
    const overrides: Record<string, string> = {};
    for (const pkg of ['tokens', 'icons', 'react', 'catalog']) {
      const tar = tars.find((t) => t.includes(`caustic-ui-${pkg}-`));
      if (tar) overrides[`@caustic-ui/${pkg}`] = `file:${tar}`;
    }
    scaffoldVite(app, { alias: false, overrides });
    installOffline(app);
    must('pnpm', ['add', '--offline', ...tars], app);
    write(app, {
      'src/index.css': '@import "@caustic-ui/react/styles.css";\n',
      'src/App.tsx':
        "import { Button } from '@caustic-ui/react';\nexport const App = () => <Button>Save</Button>;\n",
    });

    const binPath = join(app, 'node_modules/.bin/caustic');
    assert.ok(existsSync(binPath), 'installed CLI binary exists');
    const runBin = (args: string[]) => {
      const r = spawnSync(binPath, args, { cwd: app, encoding: 'utf8' });
      assert.equal(
        r.status,
        0,
        `${args.join(' ')} failed (${r.status}):\n${r.stdout}\n${r.stderr}`,
      );
      return r.stdout;
    };

    const infoJson: unknown = JSON.parse(runBin(['info', '--json']));
    assert.ok(infoJson && typeof infoJson === 'object' && 'catalog' in infoJson);

    const discoverJson: unknown = JSON.parse(runBin(['discover', '--json']));
    assert.ok(discoverJson && typeof discoverJson === 'object' && 'archetypes' in discoverJson);

    const archJson: unknown = JSON.parse(runBin(['archetypes', '--json']));
    assert.ok(archJson && typeof archJson === 'object' && 'matches' in archJson);

    const composeJson: unknown = JSON.parse(
      runBin(['compose', 'asymmetric-narrative-chapter', '--json']),
    );
    assert.ok(composeJson && typeof composeJson === 'object' && 'sequence' in composeJson);

    const grammarJson: unknown = JSON.parse(runBin(['grammar', '--json']));
    assert.ok(grammarJson && typeof grammarJson === 'object' && 'domains' in grammarJson);

    const guideText = runBin(['docs', 'guide']);
    assert.match(guideText, /## Choosing/);

    // Playwright is an optional install: without it `audit` says how to get it and exits 2, and opens nothing.
    assert.ok(!existsSync(join(app, 'node_modules/playwright')), 'the app has no playwright');
    const audit = spawnSync(binPath, ['audit', 'http://localhost:1'], {
      cwd: app,
      encoding: 'utf8',
      // The pnpm shim that runs this test puts the packages of this repository on NODE_PATH, playwright among them.
      env: { ...process.env, NODE_PATH: '' },
    });
    assert.equal(audit.status, 2, audit.stderr);
    assert.equal(audit.stdout, '');
    assert.equal(
      audit.stderr,
      'caustic audit: npx @caustic-ui/cli audit needs playwright, which is not installed. Install it with: npm i -D playwright && npx playwright install chromium\n',
    );

    const checkJson: unknown = JSON.parse(runBin(['check', 'src', '--json']));
    assert.ok(
      checkJson &&
        typeof checkJson === 'object' &&
        'summary' in checkJson &&
        typeof checkJson.summary === 'object' &&
        checkJson.summary !== null &&
        'errors' in checkJson.summary &&
        checkJson.summary.errors === 0,
    );
  });
});

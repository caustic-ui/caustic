// Install checks for empty Next.js App Router and Pages Router apps using BOTH:
//   1. Packed npm tarballs (@caustic-ui/tokens, @caustic-ui/icons, @caustic-ui/react)
//   2. Registry source install (`caustic init` + `caustic add` + `caustic check`)
// Next.js is not in a typical offline pnpm store, so this test runs when CAUSTIC_INSTALL_NEXT=1.
// Run: pnpm -s test:install:next
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { caustic, must, pinned, registryDir, repo, tempApp, write } from './support.ts';

const enabled = process.env.CAUSTIC_INSTALL_NEXT === '1';
const dirs: string[] = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

const serverPage = (imports: string) => `${imports}
import { InteractiveDemo } from './interactive';

export default function Page() {
  return (
    <main className="p-24">
      <Button>Save</Button>
      <Badge tone="success">Live</Badge>
      <InteractiveDemo />
    </main>
  );
}
`;

const clientInteractive = (imports: string) => `'use client';
import { useState } from 'react';
${imports}

export function InteractiveDemo() {
  const [mode, setMode] = useState('cli');
  return (
    <section className="grid gap-12 pt-16">
      <Field label="Workspace">
        <Input placeholder="caustic-prod" />
      </Field>
      <SegmentedControl aria-label="Install method" value={mode} onValueChange={setMode}>
        <SegmentedControlItem value="cli">CLI</SegmentedControlItem>
        <SegmentedControlItem value="import">Import</SegmentedControlItem>
      </SegmentedControl>
      <Toast inline tone="info" title="Enabled Global Edge Routing" />
      <span className="inline-flex items-center gap-4 text-small text-text-secondary">
        <Check size={14} /> Ready
      </span>
    </section>
  );
}
`;

const pagesApp = (cssImport: string) => `import '${cssImport}';
import type { AppProps } from 'next/app';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
`;

const pagesHome = (imports: string) => `import { useState } from 'react';
${imports}

export default function HomePage() {
  const [mode, setMode] = useState('cli');
  return (
    <main className="grid gap-12 p-24">
      <Button>Save</Button>
      <Badge tone="success">Live</Badge>
      <Field label="Workspace">
        <Input placeholder="caustic-prod" />
      </Field>
      <SegmentedControl aria-label="Install method" value={mode} onValueChange={setMode}>
        <SegmentedControlItem value="cli">CLI</SegmentedControlItem>
        <SegmentedControlItem value="import">Import</SegmentedControlItem>
      </SegmentedControl>
      <Toast inline tone="info" title="Enabled Global Edge Routing" />
      <span className="inline-flex items-center gap-4 text-small text-text-secondary">
        <Check size={14} /> <Info size={14} /> Ready
      </span>
    </main>
  );
}
`;

function workspaceYaml(overrides: Record<string, string>): string {
  const entries = Object.entries(overrides)
    .map(([name, spec]) => `  '${name}': '${spec}'`)
    .join('\n');
  return `packages: []\nminimumReleaseAge: 0\n${entries ? `overrides:\n${entries}\n` : ''}`;
}

function scaffold(app: string, router: 'app' | 'pages', overrides: Record<string, string> = {}) {
  const files: Record<string, string> = {
    'pnpm-workspace.yaml': workspaceYaml(overrides),
    'package.json': JSON.stringify(
      {
        name: `caustic-next-${router}`,
        private: true,
        type: 'module',
        scripts: { build: 'next build' },
        dependencies: { next: '16.3.1', ...pinned(['react', 'react-dom']) },
        devDependencies: {
          ...pinned([
            'typescript',
            '@types/react',
            '@types/react-dom',
            '@types/node',
            'tailwindcss',
          ]),
          '@tailwindcss/postcss': pinned(['tailwindcss']).tailwindcss ?? '4.3.3',
        },
      },
      null,
      2,
    ),
    'postcss.config.mjs': "export default { plugins: { '@tailwindcss/postcss': {} } };\n",
    'next.config.mjs': 'export default {};\n',
    'tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['dom', 'dom.iterable', 'esnext'],
          strict: true,
          noEmit: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          skipLibCheck: true,
          incremental: true,
          isolatedModules: true,
          ...(router === 'app' ? { plugins: [{ name: 'next' }] } : {}),
          paths: { '@/*': ['./*'] },
        },
        include:
          router === 'app'
            ? ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts']
            : ['next-env.d.ts', '**/*.ts', '**/*.tsx'],
        exclude: ['node_modules'],
      },
      null,
      2,
    ),
  };

  if (router === 'app') {
    files['app/layout.tsx'] =
      "import './globals.css';\nimport type { ReactNode } from 'react';\nexport default function Layout({ children }: { children: ReactNode }) { return <html lang=\"en\"><body>{children}</body></html>; }\n";
  }

  write(app, files);
}

function collectCss(dir: string): string {
  if (!existsSync(dir)) return '';
  let out = '';
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out += collectCss(abs);
    else if (entry.name.endsWith('.css')) out += `${readFileSync(abs, 'utf8')}\n`;
  }
  return out;
}

function verifyBuilt(app: string, htmlRelPath: string) {
  must('pnpm', ['exec', 'tsc', '--noEmit', '-p', 'tsconfig.json'], app);
  must('pnpm', ['exec', 'next', 'build'], app);
  const html = readFileSync(join(app, htmlRelPath), 'utf8');
  const css = collectCss(join(app, '.next/static'));
  assert.match(html, /data-slot="button"/);
  assert.match(html, /data-slot="badge"/);
  assert.match(html, /data-slot="field"/);
  assert.match(html, /data-slot="segmented-control"/);
  assert.match(html, /data-slot="toast"/);
  assert.match(css, /\.rounded-/);
  assert.match(css, /--cs-color-track-surface/);
  assert.match(css, /--cs-focus-field/);
}

function packCoreTarballs(): { tars: string[]; overrides: Record<string, string> } {
  const packs = tempApp('next-packs');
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
  return { tars, overrides };
}

void describe('Next.js App Router & Pages Router', { skip: !enabled }, () => {
  void it('App Router: installs @caustic-ui/react tarballs and builds', () => {
    const app = tempApp('next-app-npm');
    dirs.push(app);
    const { tars, overrides } = packCoreTarballs();
    scaffold(app, 'app', overrides);
    must('pnpm', ['install'], app);
    must('pnpm', ['add', ...tars], app);
    write(app, {
      'app/globals.css': '@import "@caustic-ui/react/styles.css";\n',
      'app/page.tsx': serverPage("import { Badge, Button } from '@caustic-ui/react';"),
      'app/interactive.tsx': clientInteractive(
        "import { Check, Info } from '@caustic-ui/icons';\nimport { Field, Input, SegmentedControl, SegmentedControlItem, Toast } from '@caustic-ui/react';",
      ),
    });
    verifyBuilt(app, '.next/server/app/index.html');
  });

  void it('App Router: installs components with caustic add and passes caustic check', () => {
    const app = tempApp('next-app-reg');
    dirs.push(app);
    scaffold(app, 'app');
    must('pnpm', ['install'], app);
    assert.equal(
      caustic(app, [
        'init',
        '--no-skill',
        '--target',
        'caustic',
        '--css',
        'app/globals.css',
        '--registry',
        registryDir,
      ]).status,
      0,
    );
    const added = JSON.parse(
      caustic(app, [
        'add',
        'button',
        'badge',
        'field',
        'input',
        'segmented-control',
        'toast',
        '--json',
      ]).stdout,
    );
    must(added.installCommand[0], added.installCommand.slice(1), app);
    write(app, {
      'app/page.tsx': serverPage(
        "import { Badge } from '@/caustic/components/badge';\nimport { Button } from '@/caustic/components/button';",
      ),
      'app/interactive.tsx': clientInteractive(
        [
          "import { Check, Info } from '@/caustic/icons';",
          "import { Field } from '@/caustic/components/field';",
          "import { Input } from '@/caustic/components/input';",
          "import { SegmentedControl, SegmentedControlItem } from '@/caustic/components/segmented-control';",
          "import { Toast } from '@/caustic/components/toast';",
        ].join('\n'),
      ),
    });
    verifyBuilt(app, '.next/server/app/index.html');
    const chk = caustic(app, ['check', 'app', 'caustic']);
    assert.equal(chk.status, 0, `${chk.stdout}\n${chk.stderr}`);
  });

  void it('Pages Router: installs @caustic-ui/react tarballs and builds', () => {
    const app = tempApp('next-pages-npm');
    dirs.push(app);
    const { tars, overrides } = packCoreTarballs();
    scaffold(app, 'pages', overrides);
    must('pnpm', ['install'], app);
    must('pnpm', ['add', ...tars], app);
    write(app, {
      'styles/globals.css': '@import "@caustic-ui/react/styles.css";\n',
      'pages/_app.tsx': pagesApp('@/styles/globals.css'),
      'pages/index.tsx': pagesHome(
        "import { Check, Info } from '@caustic-ui/icons';\nimport { Badge, Button, Field, Input, SegmentedControl, SegmentedControlItem, Toast } from '@caustic-ui/react';",
      ),
    });
    verifyBuilt(app, '.next/server/pages/index.html');
  });

  void it('Pages Router: installs components with caustic add and passes caustic check', () => {
    const app = tempApp('next-pages-reg');
    dirs.push(app);
    scaffold(app, 'pages');
    must('pnpm', ['install'], app);
    assert.equal(
      caustic(app, [
        'init',
        '--no-skill',
        '--target',
        'caustic',
        '--css',
        'styles/globals.css',
        '--registry',
        registryDir,
      ]).status,
      0,
    );
    const added = JSON.parse(
      caustic(app, [
        'add',
        'button',
        'badge',
        'field',
        'input',
        'segmented-control',
        'toast',
        '--json',
      ]).stdout,
    );
    must(added.installCommand[0], added.installCommand.slice(1), app);
    write(app, {
      'pages/_app.tsx': pagesApp('@/styles/globals.css'),
      'pages/index.tsx': pagesHome(
        [
          "import { Check, Info } from '@/caustic/icons';",
          "import { Badge } from '@/caustic/components/badge';",
          "import { Button } from '@/caustic/components/button';",
          "import { Field } from '@/caustic/components/field';",
          "import { Input } from '@/caustic/components/input';",
          "import { SegmentedControl, SegmentedControlItem } from '@/caustic/components/segmented-control';",
          "import { Toast } from '@/caustic/components/toast';",
        ].join('\n'),
      ),
    });
    verifyBuilt(app, '.next/server/pages/index.html');
    const chk = caustic(app, ['check', 'pages', 'caustic']);
    assert.equal(chk.status, 0, `${chk.stdout}\n${chk.stderr}`);
  });
});

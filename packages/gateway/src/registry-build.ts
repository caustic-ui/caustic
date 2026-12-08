// Builds the Caustic registry: one JSON item per component, per shared lib, hook, effect, the icons and the token CSS
// (format: packages/cli/src/registry/item.ts). Output: apps/docs/public/registry/<id>.json and index.json, which the docs
// site serves at /registry/. `--check` fails when the files on disk differ from a fresh build.
// Usage: pnpm registry:build | pnpm registry:check
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import {
  FORMAT_VERSION,
  sha256,
  type ItemKind,
  type RegistryFile,
  type RegistryIndex,
  type RegistryItem,
} from '@caustic-ui/cli/registry-item';
import { componentsDir, reactSrc, root, tokensDist } from './paths.ts';
import { assertShippable } from './registry-ext.ts';

const outDir = join(root, 'apps/docs/public/registry');
const reactDir = join(root, 'packages/react');
const reactPkg: { version: string; dependencies: Record<string, string> } = JSON.parse(
  readFileSync(join(reactDir, 'package.json'), 'utf8'),
);
const iconsPkgSrc = join(root, 'packages/icons/src');

const BINARY = /\.(woff2?|ttf|otf|png|jpg|jpeg|gif|webp)$/;
const FIXTURE = /\.fixture\.tsx$/;
const SKIP_DEPS = new Set(['react', 'react-dom']);

type Draft = {
  id: string;
  kind: ItemKind;
  title: string;
  files: { path: string; abs: string; content: string; encoding?: 'base64' }[];
};

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? listFiles(join(dir, e.name)) : [join(dir, e.name)]))
    .toSorted();
}

function draftFile(abs: string, path: string): Draft['files'][number] {
  assertShippable(abs);
  if (BINARY.test(abs))
    return { path, abs, content: readFileSync(abs).toString('base64'), encoding: 'base64' };
  return { path, abs, content: readFileSync(abs, 'utf8') };
}

const stem = (file: string) => file.replace(/\.[^.]+$/, '');

function collectDrafts(): Draft[] {
  const drafts: Draft[] = [];
  for (const id of readdirSync(componentsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .toSorted()) {
    const dir = join(componentsDir, id);
    const files = listFiles(dir)
      .filter((f) => !FIXTURE.test(f))
      .map((f) =>
        draftFile(f, posix.join('components', id, relative(dir, f).split('\\').join('/'))),
      );
    if (files.length) drafts.push({ id, kind: 'component', title: id, files });
  }
  const perFile = (folder: string, prefix: string) => {
    const dir = join(reactSrc, folder);
    for (const name of readdirSync(dir).toSorted()) {
      if (
        !statSync(join(dir, name)).isFile() ||
        FIXTURE.test(name) ||
        (folder === 'lib' && name === 'fixture.ts')
      )
        continue;
      drafts.push({
        id: `${prefix}-${stem(name)}`,
        kind: 'lib',
        title: `${folder}/${name}`,
        files: [draftFile(join(dir, name), `${folder}/${name}`)],
      });
    }
  };
  perFile('lib', 'lib');
  perFile('hooks', 'hook');
  perFile('effects', 'effect');
  const iconsDir = join(reactSrc, 'icons');
  // The orb marks import the orb animation package, so they are their own item. Icons never import them.
  const orbFile = join(iconsDir, 'dot-orb.tsx');
  const causticIconFiles = [
    'types.ts',
    'stroke-spec.generated.ts',
    'emphasis.tsx',
    'create-icon.tsx',
    'icons.ts',
  ].map((f) => draftFile(join(iconsPkgSrc, f), `icons/caustic/${f}`));
  const causticEntryContent = [
    "'use client';",
    "export type { CausticIcon, CausticIconProps, GlyphData, IconCategory, IconDef, IconDomain, IconEmphasis, IconMeta, SolidSpec, SvgPrimitive } from './types.ts';",
    "export { IconEmphasisProvider, useIconEmphasis, type IconEmphasisProviderProps } from './emphasis.tsx';",
    "export { createCausticIcon } from './create-icon.tsx';",
    "export * from './icons.ts';",
    '',
  ].join('\n');
  drafts.push({
    id: 'icons',
    kind: 'lib',
    title: 'icons (Caustic dedicated icon set, drawn check, kind glyph)',
    files: [
      ...listFiles(iconsDir)
        .filter((f) => f !== orbFile)
        .map((f) => draftFile(f, `icons/${relative(iconsDir, f).split('\\').join('/')}`)),
      ...causticIconFiles,
      {
        path: 'icons/caustic/index.ts',
        abs: join(iconsPkgSrc, 'index.ts'),
        content: causticEntryContent,
      },
      draftFile(join(reactDir, 'ICONS-NOTICE.md'), 'icons/ICONS-NOTICE.md'),
    ],
  });
  drafts.push({
    id: 'icons-orbs',
    kind: 'lib',
    title: 'orb marks (animated status dot and progress orb)',
    files: [draftFile(orbFile, 'icons/dot-orb.tsx')],
  });
  drafts.push({
    id: 'tokens',
    kind: 'tokens',
    title: 'token CSS (variables, Tailwind 4 theme) and the tailwind-merge scales',
    files: ['caustic.css', 'theme.css', 'tw-merge.json'].map((f) =>
      draftFile(join(tokensDist, f), `tokens/${f}`),
    ),
  });
  // The stylesheet entry: the package's styles.css with the token imports pointed at the copied token files.
  const styles = readFileSync(join(reactSrc, 'styles.css'), 'utf8')
    .replaceAll('@caustic-ui/tokens/caustic.css', './tokens/caustic.css')
    .replaceAll('@caustic-ui/tokens/theme.css', './tokens/theme.css');
  drafts.push({
    id: 'styles',
    kind: 'tokens',
    title: 'stylesheet entry: imports Tailwind, the token CSS and scans the copied files',
    files: [{ path: 'styles.css', abs: join(reactSrc, 'styles.css'), content: styles }],
  });
  return drafts;
}

/** Maps a package-relative tokens specifier to the file the registry copies it to. */
const tokenTarget = (spec: string, tokenFiles: Set<string>): string | undefined => {
  const name = spec.replace('@caustic-ui/tokens/', '');
  return tokenFiles.has(`tokens/${name}`) ? `tokens/${name}` : undefined;
};

function packageOf(spec: string): string {
  const parts = spec.split('/');
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] ?? spec);
}

function build(): { items: RegistryItem[]; index: RegistryIndex } {
  const drafts = collectDrafts();
  const owner = new Map<string, string>(); // absolute source path -> item id
  const targetOwner = new Map<string, string>(); // registry path -> item id
  for (const d of drafts)
    for (const f of d.files) {
      owner.set(f.abs, d.id);
      targetOwner.set(f.path, d.id);
    }
  const tokenFiles = new Set(
    drafts.filter((d) => d.kind === 'tokens').flatMap((d) => d.files.map((f) => f.path)),
  );
  const items: RegistryItem[] = [];

  for (const d of drafts) {
    const deps = new Set<string>();
    const registryDeps = new Set<string>();
    const files: RegistryFile[] = [];
    for (const f of d.files) {
      let content = f.content;
      if (f.encoding === undefined && /\.(tsx?|jsx?)$/.test(f.path)) {
        for (const ref of ts.preProcessFile(content, true, true).importedFiles) {
          const spec = ref.fileName;
          if (spec.startsWith('.')) {
            const target = owner.get(join(dirname(f.abs), spec));
            if (!target)
              throw new Error(
                `${d.id}: ${f.path} imports ${spec}, which no registry item contains`,
              );
            if (target !== d.id) registryDeps.add(target);
          } else if (spec === '@caustic-ui/icons' || spec === '@caustic-ui/icons/icons') {
            const target =
              spec === '@caustic-ui/icons/icons'
                ? 'icons/caustic/icons.ts'
                : 'icons/caustic/index.ts';
            const rel = posix.relative(posix.dirname(f.path), target);
            content = content
              .replaceAll(`'${spec}'`, `'${rel.startsWith('.') ? rel : `./${rel}`}'`)
              .replaceAll(`"${spec}"`, `"${rel.startsWith('.') ? rel : `./${rel}`}"`);
            registryDeps.add('icons');
          } else if (spec.startsWith('@caustic-ui/icons/')) {
            throw new Error(
              `${d.id}: ${f.path} imports unsupported @caustic-ui/icons subpath "${spec}"; only @caustic-ui/icons and @caustic-ui/icons/icons are bundled in the registry`,
            );
          } else if (spec.startsWith('@caustic-ui/tokens/')) {
            const target = tokenTarget(spec, tokenFiles);
            if (!target)
              throw new Error(
                `${d.id}: ${f.path} imports ${spec}, which the tokens item does not copy`,
              );
            const rel = posix.relative(posix.dirname(f.path), target);
            content = content
              .replaceAll(`'${spec}'`, `'${rel.startsWith('.') ? rel : `./${rel}`}'`)
              .replaceAll(`"${spec}"`, `"${rel.startsWith('.') ? rel : `./${rel}`}"`);
            registryDeps.add(targetOwner.get(target) ?? 'tokens');
          } else {
            const pkg = packageOf(spec);
            if (SKIP_DEPS.has(pkg)) continue;
            const version = reactPkg.dependencies[pkg];
            if (!version)
              throw new Error(
                `${d.id}: ${f.path} imports ${spec}, but ${pkg} is not a dependency of @caustic-ui/react`,
              );
            deps.add(pkg);
          }
        }
      }
      const bytes =
        f.encoding === 'base64' ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8');
      files.push({
        path: f.path,
        content,
        ...(f.encoding ? { encoding: f.encoding } : {}),
        sha256: sha256(bytes),
      });
    }
    if (d.id === 'styles') {
      registryDeps.add('tokens');
      registryDeps.add('icons');
    }
    registryDeps.delete(d.id);
    items.push({
      formatVersion: FORMAT_VERSION,
      id: d.id,
      kind: d.kind,
      title: d.title,
      version: reactPkg.version,
      files,
      dependencies: Object.fromEntries(
        [...deps].toSorted().map((p) => [p, reactPkg.dependencies[p] ?? '']),
      ),
      registryDependencies: [...registryDeps].toSorted(),
    });
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  const index: RegistryIndex = {
    formatVersion: FORMAT_VERSION,
    version: reactPkg.version,
    items: items.map((i) => ({
      id: i.id,
      kind: i.kind,
      title: i.title,
      files: i.files.map((f) => f.path),
      dependencies: i.dependencies,
      registryDependencies: i.registryDependencies,
    })),
  };
  return { items, index };
}

/** The files to write, by name relative to the output folder. */
export function buildRegistryFiles(): Map<string, string> {
  const { items, index } = build();
  const out = new Map<string, string>();
  out.set('index.json', `${JSON.stringify(index, null, 2)}\n`);
  for (const item of items) out.set(`${item.id}.json`, `${JSON.stringify(item, null, 2)}\n`);
  return out;
}

function main() {
  const check = process.argv.includes('--check');
  let wanted: Map<string, string>;
  try {
    wanted = buildRegistryFiles();
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  }
  const have = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.endsWith('.json')) : [];
  if (check) {
    const stale = [
      ...[...wanted]
        .filter(
          ([name, text]) =>
            !existsSync(join(outDir, name)) || readFileSync(join(outDir, name), 'utf8') !== text,
        )
        .map(([name]) => name),
      ...have.filter((name) => !wanted.has(name)),
    ];
    if (stale.length) {
      console.error(
        `registry is stale (${stale.length} file${stale.length === 1 ? '' : 's'}: ${stale.slice(0, 6).join(', ')}${stale.length > 6 ? ', ...' : ''}). Run \`pnpm registry:build\` and commit apps/docs/public/registry.`,
      );
      process.exit(1);
    }
    console.log(`registry is up to date (${wanted.size - 1} items)`);
    return;
  }
  mkdirSync(outDir, { recursive: true });
  for (const name of have) if (!wanted.has(name)) rmSync(join(outDir, name));
  for (const [name, text] of wanted)
    if (!existsSync(join(outDir, name)) || readFileSync(join(outDir, name), 'utf8') !== text)
      writeFileSync(join(outDir, name), text);
  console.log(`wrote ${wanted.size - 1} items to ${relative(root, outDir)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main();
}

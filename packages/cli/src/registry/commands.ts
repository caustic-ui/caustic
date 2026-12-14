// `caustic init | add | diff | update`: copy Caustic components from a registry into the app and keep them current.
// Everything the commands write is tracked in caustic.json (version and a sha256 per file), so `update` can tell a file the
// app has edited from one it has not.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, isAbsolute, join, posix, relative, resolve } from 'node:path';
import type * as tsNamespace from 'typescript';
import { closest, str, UsageError, type Parsed } from '../args.ts';
import {
  CONFIG_FILE,
  ConfigError,
  DEFAULT_PRO_REGISTRY,
  DEFAULT_REGISTRY,
  PRO_REGISTRY_ENV,
  readConfig,
  writeConfig,
  type CausticConfig,
} from './config.ts';
import { fileBytes, RegistryFormatError, sha256, type RegistryItem } from './item.ts';
import { rewriteImports, unifiedDiff } from './rewrite.ts';
import {
  openRegistry,
  REGISTRY_TOKEN_ENV,
  RegistryUnavailableError,
  type RegistrySource,
} from './source.ts';
import { run } from '../run.ts';

export const REGISTRY_COMMANDS = {
  add: { bools: ['force', 'install'], values: ['cwd', 'registry', 'pro-registry'] },
  diff: { bools: [], values: ['cwd', 'registry', 'pro-registry'] },
  update: { bools: ['force', 'dry-run', 'install'], values: ['cwd', 'registry', 'pro-registry'] },
} as const;

/** Extra init flags for caustic.json (init itself lives in cli.ts because it also installs the skill). */
export const INIT_FLAGS = {
  bools: ['no-skill'],
  values: ['target', 'alias', 'css', 'registry', 'cwd'],
} as const;

const out = (lines: string[]) => process.stdout.write(`${lines.join('\n')}\n`);
const json = (v: unknown) => process.stdout.write(`${JSON.stringify(v, null, 2)}\n`);
const toPosix = (p: string) => p.split('\\').join('/');
const TEXT = /\.(tsx?|jsx?|mts|cts)$/;

// ---- init ----

type TsConfigReader = {
  readConfigFile: typeof tsNamespace.readConfigFile;
  sys: { readFile: (path: string, encoding?: string) => string | undefined };
};

type ResolvedTsConfig = {
  baseUrl?: string;
  paths?: Record<string, unknown>;
  pathsDir?: string;
};

function resolveTsConfigOptions(
  filePath: string,
  seen: Set<string>,
  ts: TsConfigReader,
): ResolvedTsConfig {
  const abs = resolve(filePath);
  if (seen.has(abs) || !existsSync(abs)) return {};
  seen.add(abs);
  const parsed = ts.readConfigFile(abs, (file: string) => ts.sys.readFile(file));
  if (!parsed.config || typeof parsed.config !== 'object') return {};

  const baseDir = dirname(abs);
  let merged: ResolvedTsConfig = {};
  const ext: unknown = parsed.config.extends;
  for (const rawExt of Array.isArray(ext) ? ext : typeof ext === 'string' ? [ext] : []) {
    if (typeof rawExt !== 'string' || (!rawExt.startsWith('.') && !isAbsolute(rawExt))) continue;
    const candidate = rawExt.endsWith('.json')
      ? resolve(baseDir, rawExt)
      : resolve(baseDir, `${rawExt}.json`);
    const parent = resolveTsConfigOptions(
      existsSync(candidate) ? candidate : resolve(baseDir, rawExt),
      new Set(seen),
      ts,
    );
    merged = {
      ...((parent.baseUrl ?? merged.baseUrl) ? { baseUrl: parent.baseUrl ?? merged.baseUrl } : {}),
      ...((parent.paths ?? merged.paths)
        ? {
            paths: parent.paths ?? merged.paths,
            pathsDir: parent.paths ? parent.pathsDir : merged.pathsDir,
          }
        : {}),
    };
  }

  const opts: unknown = parsed.config.compilerOptions;
  if (typeof opts === 'object' && opts !== null) {
    const rawBase: unknown = Reflect.get(opts, 'baseUrl');
    if (typeof rawBase === 'string') merged.baseUrl = resolve(baseDir, rawBase);
    const rawPaths: unknown = Reflect.get(opts, 'paths');
    if (typeof rawPaths === 'object' && rawPaths !== null && !Array.isArray(rawPaths)) {
      const pathsObj: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(rawPaths)) pathsObj[k] = v;
      merged.paths = pathsObj;
      merged.pathsDir = baseDir;
    }
  }
  return merged;
}

function matchPathsAlias(
  opts: ResolvedTsConfig,
  absDir: string,
): { alias: string; prefixLen: number } | undefined {
  if (!opts.paths) return undefined;
  const effectiveBase = opts.baseUrl ?? opts.pathsDir;
  if (!effectiveBase) return undefined;
  let best: { alias: string; prefixLen: number } | undefined;
  for (const [key, value] of Object.entries(opts.paths)) {
    if (!key.endsWith('/*') || !Array.isArray(value)) continue;
    const aliasBase = key.slice(0, -2);
    for (const targetPattern of value) {
      if (typeof targetPattern !== 'string') continue;
      let sub: string | undefined;
      if (targetPattern === '*') sub = '.';
      else if (targetPattern.endsWith('/*')) sub = targetPattern.slice(0, -2) || '.';
      if (sub === undefined) continue;
      const absTarget = resolve(effectiveBase, sub);
      const rel = toPosix(relative(absTarget, absDir));
      if (rel !== '' && (rel.startsWith('..') || isAbsolute(rel))) continue;
      const prefixLen = toPosix(absTarget).length;
      if (!best || prefixLen > best.prefixLen) {
        best = { alias: rel ? `${aliasBase}/${rel}` : aliasBase, prefixLen };
      }
      break;
    }
  }
  return best;
}

function readTsAliasFromFile(
  filePath: string,
  absDir: string,
  seen: Set<string>,
  ts: TsConfigReader,
): string {
  const abs = resolve(filePath);
  if (seen.has(abs) || !existsSync(abs)) return '';
  seen.add(abs);
  const resolved = resolveTsConfigOptions(abs, new Set(), ts);
  const direct = matchPathsAlias(resolved, absDir);
  if (direct) return direct.alias;

  const parsed = ts.readConfigFile(abs, (file: string) => ts.sys.readFile(file));
  if (!parsed.config || typeof parsed.config !== 'object') return '';
  const baseDir = dirname(abs);
  const refs: unknown = parsed.config.references;
  if (Array.isArray(refs)) {
    for (const ref of refs) {
      if (
        typeof ref === 'object' &&
        ref !== null &&
        'path' in ref &&
        typeof ref.path === 'string'
      ) {
        const refPath = resolve(baseDir, ref.path);
        const refFile = existsSync(join(refPath, 'tsconfig.json'))
          ? join(refPath, 'tsconfig.json')
          : refPath;
        const hit = readTsAliasFromFile(refFile, absDir, seen, ts);
        if (hit) return hit;
      }
    }
  }
  return '';
}

async function detectAlias(cwd: string, dir: string): Promise<string> {
  const path = join(cwd, 'tsconfig.json');
  if (!existsSync(path)) return '';
  const ts = (await import('typescript')).default;
  return readTsAliasFromFile(path, resolve(cwd, dir), new Set(), ts);
}

export type InitResult = { path: string; created: boolean; config: CausticConfig };

/** Writes caustic.json. The folder, alias and CSS entry default to what the app already has. */
export async function initProject(p: Parsed, cwd: string): Promise<InitResult> {
  const path = join(cwd, CONFIG_FILE);
  if (existsSync(path) && !p.flags.force)
    throw new UsageError(
      `${CONFIG_FILE} already exists; pass --force to replace it (the record of installed items is kept)`,
    );
  let previous: CausticConfig | undefined;
  try {
    previous = readConfig(cwd);
  } catch {
    previous = undefined;
  }
  const hasSrc = existsSync(join(cwd, 'src'));
  const dir =
    toPosix(str(p.flags.target) ?? (hasSrc ? 'src/caustic' : 'caustic'))
      .replace(/^(?:\.\/)+/, '')
      .replace(/\/+$/, '') || '.';
  const alias = str(p.flags.alias) ?? (await detectAlias(cwd, dir));
  const cssCandidates = [
    'src/index.css',
    'src/app/globals.css',
    'app/globals.css',
    'src/styles.css',
    'src/globals.css',
    'styles/globals.css',
    'src/style.css',
  ];
  const css = toPosix(
    str(p.flags.css) ??
      cssCandidates.find((c) => existsSync(join(cwd, c))) ??
      (hasSrc ? 'src/index.css' : 'globals.css'),
  );
  const config: CausticConfig = {
    formatVersion: 1,
    registry: str(p.flags.registry) ?? DEFAULT_REGISTRY,
    dir,
    alias,
    css,
    installed: previous?.installed ?? {},
  };
  writeConfig(cwd, config);
  return { path, created: true, config };
}

// ---- shared ----

const PRO_PREFIX = 'pro/';
const isProId = (id: string): boolean => id.startsWith(PRO_PREFIX);
const stripProPrefix = (id: string): string => (isProId(id) ? id.slice(PRO_PREFIX.length) : id);

type Context = {
  cwd: string;
  config: CausticConfig;
  source: RegistrySource;
  proSource: RegistrySource;
  asJson: boolean;
};

function resolveLocation(cwd: string, raw: string): string {
  return /^(https?|file):/.test(raw) || isAbsolute(raw) ? raw : resolve(cwd, raw);
}

function context(p: Parsed): Context {
  const cwd = resolve(str(p.flags.cwd) ?? '.');
  const config = readConfig(cwd);
  const explicitRegistry = str(p.flags.registry);
  const location = explicitRegistry ?? process.env.CAUSTIC_REGISTRY ?? config.registry;
  const explicitProRegistry = str(p.flags['pro-registry']);
  const proLocation =
    explicitProRegistry ??
    process.env[PRO_REGISTRY_ENV] ??
    config.proRegistry ??
    DEFAULT_PRO_REGISTRY;
  const token = process.env[REGISTRY_TOKEN_ENV];
  return {
    cwd,
    config,
    source: openRegistry(resolveLocation(cwd, location), { token }),
    proSource: openRegistry(resolveLocation(cwd, proLocation), { token }),
    asJson: Boolean(p.flags.json),
  };
}

type Materialized = { path: string; abs: string; bytes: Buffer; hash: string };

/** The files of an item as they are written into the app. */
function materialize(ctx: Context, item: RegistryItem): Materialized[] {
  return item.files.map((file) => {
    const abs = join(ctx.cwd, ctx.config.dir, file.path);
    const bytes =
      file.encoding === 'base64' || !TEXT.test(file.path)
        ? fileBytes(file)
        : Buffer.from(rewriteImports(file.content, file.path, ctx.config.alias), 'utf8');
    return { path: file.path, abs, bytes, hash: sha256(bytes) };
  });
}

async function normalizeProItem(
  ctx: Context,
  bareId: string,
  proValid: ReadonlySet<string>,
): Promise<RegistryItem> {
  const raw = await ctx.proSource.item(bareId);
  return {
    ...raw,
    id: `${PRO_PREFIX}${raw.id}`,
    registryDependencies: raw.registryDependencies.map((dep) =>
      isProId(dep) ? dep : proValid.has(dep) ? `${PRO_PREFIX}${dep}` : dep,
    ),
  };
}

async function fetchInstalledItem(ctx: Context, id: string): Promise<RegistryItem> {
  if (isProId(id)) {
    const proIdx = await ctx.proSource.index();
    const proValid = new Set(proIdx.items.map((i) => i.id));
    return normalizeProItem(ctx, stripProPrefix(id), proValid);
  }
  return ctx.source.item(id);
}

/** The ids to install, dependencies first. Already-installed transitive deps are skipped only when their version matches the registry index. */
async function resolveItems(
  ctx: Context,
  ids: string[],
  skip: ReadonlySet<string>,
): Promise<RegistryItem[]> {
  const seen = new Set<string>();
  const order: RegistryItem[] = [];
  let indexCache: Awaited<ReturnType<Context['source']['index']>> | undefined;
  let proIndexCache: Awaited<ReturnType<Context['proSource']['index']>> | undefined;

  const ensureIndex = async () => {
    if (!indexCache) indexCache = await ctx.source.index();
    return indexCache;
  };

  const ensureProIndex = async () => {
    if (!proIndexCache) proIndexCache = await ctx.proSource.index();
    return proIndexCache;
  };

  const visit = async (id: string, requested: boolean): Promise<void> => {
    const pro = isProId(id);
    const bareId = stripProPrefix(id);
    const idx = pro ? await ensureProIndex() : await ensureIndex();
    const valid = idx.items.map((i) => i.id);
    if (!valid.includes(bareId)) {
      const candidates = pro ? valid.map((v) => `${PRO_PREFIX}${v}`) : valid;
      throw new UsageError(`unknown registry item "${id}"`, closest(id, candidates));
    }
    const installedVersion = ctx.config.installed[id]?.version;
    const upToDateInstalled =
      skip.has(id) && (installedVersion === undefined || installedVersion === idx.version);
    if (seen.has(id) || (!requested && upToDateInstalled)) return;
    seen.add(id);

    const item = pro
      ? await normalizeProItem(ctx, bareId, new Set(valid))
      : await ctx.source.item(id);
    await eachSequentially(item.registryDependencies, (dep) => visit(dep, false));
    order.push(item);
  };

  await eachSequentially(ids, (id) => visit(id, true));
  return order;
}

type Pkg = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

function missingPackages(cwd: string, items: RegistryItem[]): { name: string; version: string }[] {
  let pkg: Pkg = {};
  try {
    pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
  } catch {
    pkg = {};
  }
  const have = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
    ...Object.keys(pkg.peerDependencies ?? {}),
  ]);
  const wanted = new Map<string, string>();
  for (const item of items)
    for (const [name, version] of Object.entries(item.dependencies))
      if (!have.has(name)) wanted.set(name, version);
  return [...wanted]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([name, version]) => ({ name, version }));
}

function* ancestorDirs(start: string): Generator<string> {
  for (let dir = start; ; dir = dirname(dir)) {
    yield dir;
    if (dirname(dir) === dir) return;
  }
}

function installCommand(cwd: string, packages: { name: string; version: string }[]): string[] {
  const specs = packages.map((p) => `${p.name}@${p.version}`);
  for (const dir of ancestorDirs(cwd)) {
    if (existsSync(join(dir, 'pnpm-lock.yaml')) || existsSync(join(dir, 'pnpm-workspace.yaml')))
      return ['pnpm', 'add', ...specs];
    if (existsSync(join(dir, 'yarn.lock'))) return ['yarn', 'add', ...specs];
    if (existsSync(join(dir, 'bun.lock')) || existsSync(join(dir, 'bun.lockb')))
      return ['bun', 'add', ...specs];
    if (existsSync(join(dir, 'package-lock.json'))) return ['npm', 'install', ...specs];
  }
  return ['npm', 'install', ...specs];
}

function write(file: Materialized) {
  mkdirSync(dirname(file.abs), { recursive: true });
  writeFileSync(file.abs, file.bytes);
}

const readIfExists = (abs: string): Buffer | undefined =>
  existsSync(abs) ? readFileSync(abs) : undefined;
const sameBytes = (a: Buffer | undefined, b: Buffer) => a !== undefined && a.equals(b);

function packagesStep(
  ctx: Context,
  items: RegistryItem[],
  install: boolean,
  lines: string[],
): { name: string; version: string }[] {
  const missing = missingPackages(ctx.cwd, items);
  if (!missing.length) return missing;
  const command = installCommand(ctx.cwd, missing);
  if (install) {
    lines.push(`running: ${command.join(' ')}`);
    const [bin, ...args] = command;
    const result = spawnSync(bin ?? 'npm', args, { cwd: ctx.cwd, stdio: 'inherit' });
    if (result.status !== 0)
      lines.push(
        `the install command failed (exit ${result.status ?? 'unknown'}); run it yourself`,
      );
  } else {
    lines.push('', 'install the npm packages these files import:', `  ${command.join(' ')}`);
  }
  return missing;
}

/** The CSS entry needs one import of the copied styles.css. Creates or updates the file automatically. */
function cssStep(ctx: Context, lines: string[]) {
  const cssPath = join(ctx.cwd, ctx.config.css);
  const stylesPath = join(ctx.cwd, ctx.config.dir, 'styles.css');
  if (resolve(cssPath) === resolve(stylesPath)) return;
  let rel = toPosix(relative(dirname(cssPath), stylesPath));
  if (!rel.startsWith('.')) rel = `./${rel}`;
  const line = `@import "${rel}";`;
  if (!existsSync(cssPath)) {
    mkdirSync(dirname(cssPath), { recursive: true });
    writeFileSync(cssPath, `${line}\n`);
    lines.push(`created ${ctx.config.css} with ${line}`);
    return;
  }
  const existing = readFileSync(cssPath, 'utf8');
  if (existing.includes(line) || existing.includes(`@import '${rel}';`)) return;
  const twImport = /^@import\s+['"]tailwindcss['"];?[ \t]*$/m;
  if (twImport.test(existing)) {
    writeFileSync(cssPath, existing.replace(twImport, line));
    lines.push(`updated ${ctx.config.css} (replaced @import "tailwindcss" with ${line})`);
    return;
  }
  const charsetMatch = existing.match(/^(@charset\s+['"][^'"]+['"];?[ \t]*\r?\n)/i);
  const updated = charsetMatch?.[1]
    ? `${charsetMatch[1]}${line}\n${existing.slice(charsetMatch[1].length)}`
    : `${line}\n${existing}`;
  writeFileSync(cssPath, updated);
  lines.push(`updated ${ctx.config.css} with ${line}`);
}

// ---- add ----

type AddResult = {
  added: string[];
  unchanged: string[];
  skipped: string[];
  conflicts: string[];
  items: string[];
};

async function addCommand(p: Parsed): Promise<number> {
  const ctx = context(p);
  if (!p.positionals.length)
    throw new UsageError(
      `usage: ${run('add <id…> [--force] [--install] [--registry location]')}; ids come from \`${run('list')}\``,
    );
  const force = Boolean(p.flags.force);
  const installed = new Set(Object.keys(ctx.config.installed));
  const requested = [...p.positionals];
  const items = await resolveItems(
    ctx,
    requested.concat(installed.has('styles') ? [] : ['styles']),
    force ? new Set() : installed,
  );
  const lines: string[] = [];
  const result: AddResult = { added: [], unchanged: [], skipped: [], conflicts: [], items: [] };
  const done: RegistryItem[] = [];
  const failedIds = new Set<string>();
  for (const item of items) {
    const prev = ctx.config.installed[item.id];
    const isOutdatedDep =
      !requested.includes(item.id) && prev !== undefined && prev.version !== item.version;
    if (installed.has(item.id) && !force && !isOutdatedDep) {
      result.skipped.push(item.id);
      lines.push(`${item.id}: already installed (use \`${run(`update ${item.id}`)}\`)`);
      continue;
    }
    const failedDep = item.registryDependencies.find((d) => failedIds.has(d));
    if (failedDep) {
      failedIds.add(item.id);
      lines.push(`${item.id}: not copied because dependency "${failedDep}" has conflicts`);
      continue;
    }
    const files = materialize(ctx, item);
    const clash = files.filter((f) => {
      const have = readIfExists(f.abs);
      if (have === undefined || sameBytes(have, f.bytes)) return false;
      if (isOutdatedDep) {
        const st = stateOf(ctx, item.id, f);
        return st !== 'outdated' && st !== 'unchanged' && st !== 'missing' && st !== 'new';
      }
      return true;
    });
    if (clash.length && !force) {
      failedIds.add(item.id);
      result.conflicts.push(...clash.map((f) => f.path));
      lines.push(
        `${item.id}: not copied, ${clash.length} existing file${clash.length === 1 ? '' : 's'} differ (${clash.map((f) => f.path).join(', ')}); review them or pass --force`,
      );
      continue;
    }
    for (const f of files) {
      if (sameBytes(readIfExists(f.abs), f.bytes)) {
        result.unchanged.push(f.path);
        continue;
      }
      write(f);
      result.added.push(f.path);
      lines.push(`wrote ${toPosix(join(ctx.config.dir, f.path))}`);
    }
    ctx.config.installed[item.id] = {
      version: item.version,
      files: Object.fromEntries(files.map((f) => [f.path, f.hash])),
    };
    result.items.push(item.id);
    done.push(item);
  }
  writeConfig(ctx.cwd, ctx.config);
  if (done.some((i) => i.id === 'styles')) cssStep(ctx, lines);
  const missing = packagesStep(ctx, done, Boolean(p.flags.install), lines);
  // Component hint: print exact import statement for copied component files.
  const picked = items.filter((i) => requested.includes(i.id) && ctx.config.installed[i.id]);
  const ids = picked.filter((i) => i.kind === 'component').map((i) => i.id);
  if (ids.length && !ctx.asJson) {
    lines.push(
      '',
      `import from ${ctx.config.alias || ctx.config.dir}/components/<id>, for example:`,
    );
    for (const id of ids.slice(0, 3))
      lines.push(
        `  import { ${id
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(
            '',
          )} } from '${ctx.config.alias ? `${ctx.config.alias}/components/${id}` : `./${posix.join(ctx.config.dir, 'components', id)}`}';`,
      );
  }
  if (ctx.asJson)
    json({
      ...result,
      packages: missing,
      installCommand: missing.length ? installCommand(ctx.cwd, missing) : undefined,
    });
  else out(lines.length ? lines : ['nothing to do']);
  return result.conflicts.length ? 1 : 0;
}

// ---- diff and update ----

type FileState = 'unchanged' | 'edited' | 'outdated' | 'conflict' | 'missing' | 'new';

/** edited: the app changed it, the registry did not. outdated: the registry changed it, the app did not. conflict: both. */
function stateOf(ctx: Context, id: string, file: Materialized): FileState {
  const recorded = ctx.config.installed[id]?.files[file.path];
  const have = readIfExists(file.abs);
  if (have === undefined) return recorded === undefined ? 'new' : 'missing';
  const local = sha256(have);
  if (local === file.hash) return 'unchanged';
  if (recorded === undefined) return 'conflict';
  const edited = local !== recorded;
  const outdated = file.hash !== recorded;
  if (edited && outdated) return 'conflict';
  return edited ? 'edited' : 'outdated';
}

function targets(ctx: Context, p: Parsed): string[] {
  const ids = Object.keys(ctx.config.installed);
  if (!p.positionals.length) return ids;
  for (const id of p.positionals)
    if (!ctx.config.installed[id])
      throw new UsageError(`"${id}" is not installed in this app`, closest(id, ids));
  return p.positionals;
}

/** Runs `fn` for each value one after another; the first rejection stops the rest. */
async function eachSequentially<T>(
  values: readonly T[],
  fn: (value: T) => Promise<void>,
): Promise<void> {
  await values.reduce<Promise<void>>(
    (prev, value) => prev.then(() => fn(value)),
    Promise.resolve(),
  );
}

async function mapSequentially<T, R>(
  values: readonly T[],
  fn: (value: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  await eachSequentially(values, async (value) => {
    results.push(await fn(value));
  });
  return results;
}

async function diffCommand(p: Parsed): Promise<number> {
  const ctx = context(p);
  const lines: string[] = [];
  const report: { id: string; path: string; state: FileState | 'removed' }[] = [];
  const ids = targets(ctx, p);
  const explicit = p.positionals.length > 0;
  let availableIds: Set<string> | undefined;
  let availableProIds: Set<string> | undefined;
  if (!explicit) {
    try {
      availableIds = new Set((await ctx.source.index()).items.map((i) => i.id));
    } catch {
      /* fall through to per-item fetch so RegistryUnavailableError surfaces as before */
    }
    if (ids.some(isProId)) {
      try {
        availableProIds = new Set(
          (await ctx.proSource.index()).items.map((i) => `${PRO_PREFIX}${i.id}`),
        );
      } catch {
        /* fall through to per-item fetch */
      }
    }
  }
  const activeIds: string[] = [];
  for (const id of ids) {
    const checkSet = isProId(id) ? availableProIds : availableIds;
    if (checkSet && !checkSet.has(id)) {
      const files = Object.keys(ctx.config.installed[id]?.files ?? {});
      for (const path of files.length ? files : [id]) {
        report.push({ id, path, state: 'removed' });
        lines.push(`${toPosix(join(ctx.config.dir, path))}: removed from the upstream registry`);
      }
      continue;
    }
    activeIds.push(id);
  }
  const fetched = await mapSequentially(activeIds, (id) => fetchInstalledItem(ctx, id));
  for (const [n, id] of activeIds.entries()) {
    const item = fetched[n];
    if (!item) throw new Error(`registry item "${id}" was not fetched`);
    for (const f of materialize(ctx, item)) {
      const state = stateOf(ctx, id, f);
      report.push({ id, path: f.path, state });
      if (state === 'unchanged') continue;
      const label = toPosix(join(ctx.config.dir, f.path));
      lines.push(
        `${label}: ${state === 'edited' ? 'edited in the app, same as the registry version you installed' : state === 'outdated' ? 'the registry has a newer version' : state === 'conflict' ? 'edited in the app and changed in the registry' : state === 'missing' ? 'deleted from the app' : 'new in the registry'}`,
      );
      const have = readIfExists(f.abs);
      if (TEXT.test(f.path) || /\.(css|json|md)$/.test(f.path))
        lines.push(
          unifiedDiff(
            have ? have.toString('utf8') : '',
            f.bytes.toString('utf8'),
            `app/${label}`,
            `registry/${f.path}`,
          ),
          '',
        );
    }
  }
  if (ctx.asJson) json({ files: report });
  else out(report.every((r) => r.state === 'unchanged') ? ['the app matches the registry'] : lines);
  return 0;
}

type UpdateResult = {
  updated: string[];
  kept: string[];
  refused: string[];
  added: string[];
  removed?: string[];
};

type PlannedUpdate =
  | { kind: 'skip-dep'; item: RegistryItem; failedDep: string }
  | { kind: 'refuse-new'; item: RegistryItem; clash: Materialized[] }
  | { kind: 'add-new'; item: RegistryItem; files: Materialized[] }
  | {
      kind: 'refuse-conflict';
      item: RegistryItem;
      conflicts: { f: Materialized; state: FileState }[];
    }
  | {
      kind: 'update-existing';
      item: RegistryItem;
      states: { f: Materialized; state: FileState }[];
    };

async function updateCommand(p: Parsed): Promise<number> {
  const ctx = context(p);
  const force = Boolean(p.flags.force);
  const dry = Boolean(p.flags['dry-run']);
  const ids = targets(ctx, p);
  const explicit = p.positionals.length > 0;
  const lines: string[] = [];
  const result: UpdateResult = { updated: [], kept: [], refused: [], added: [] };
  const touched: RegistryItem[] = [];
  const failedIds = new Set<string>();
  const installed = new Set(Object.keys(ctx.config.installed));
  let activeIds = ids;
  if (!explicit) {
    const idx = await ctx.source.index();
    const available = new Set(idx.items.map((i) => i.id));
    if (ids.some(isProId)) {
      const proIdx = await ctx.proSource.index();
      for (const item of proIdx.items) available.add(`${PRO_PREFIX}${item.id}`);
    }
    const removed = ids.filter((id) => !available.has(id));
    if (removed.length) {
      result.removed = removed;
      for (const id of removed) {
        lines.push(`skip ${id}: removed from the upstream registry (local files kept)`);
      }
      activeIds = ids.filter((id) => available.has(id));
    }
  }
  const items = activeIds.length ? await resolveItems(ctx, activeIds, installed) : [];

  // Pre-validate every resolved item before writing any file or caustic.json entry so a failing
  // dependency or dependent never leaves partial new dependencies behind.
  const plans: PlannedUpdate[] = [];
  for (const item of items) {
    const failedDep = item.registryDependencies.find((d) => failedIds.has(d));
    if (failedDep) {
      failedIds.add(item.id);
      plans.push({ kind: 'skip-dep', item, failedDep });
      continue;
    }
    if (!installed.has(item.id)) {
      // A new registry dependency of an updated item.
      const files = materialize(ctx, item);
      const clash = files.filter((f) => {
        const have = readIfExists(f.abs);
        return have !== undefined && !sameBytes(have, f.bytes);
      });
      if (clash.length && !force) {
        failedIds.add(item.id);
        plans.push({ kind: 'refuse-new', item, clash });
        continue;
      }
      plans.push({ kind: 'add-new', item, files });
      continue;
    }
    const states = materialize(ctx, item).map((f) => ({ f, state: stateOf(ctx, item.id, f) }));
    const conflicts = states.filter((s) => s.state === 'conflict');
    if (conflicts.length && !force) {
      failedIds.add(item.id);
      plans.push({ kind: 'refuse-conflict', item, conflicts });
      continue;
    }
    plans.push({ kind: 'update-existing', item, states });
  }

  // Only apply implicit dependencies (new or outdated transitive deps not explicitly targeted)
  // that are still required by at least one non-failed explicitly targeted item.
  const requestedSet = new Set(activeIds);
  const planById = new Map(plans.map((pl) => [pl.item.id, pl]));
  const neededImplicitDeps = new Set<string>();
  const activeQueue = plans
    .filter((pl) => pl.kind === 'update-existing' && requestedSet.has(pl.item.id))
    .map((pl) => pl.item);
  for (let i = 0; i < activeQueue.length; i++) {
    const cur = activeQueue[i];
    if (!cur) continue;
    for (const depId of cur.registryDependencies) {
      if (requestedSet.has(depId) || neededImplicitDeps.has(depId)) continue;
      const depPlan = planById.get(depId);
      if (depPlan?.kind === 'add-new' || depPlan?.kind === 'update-existing') {
        neededImplicitDeps.add(depId);
        activeQueue.push(depPlan.item);
      }
    }
  }

  for (const pl of plans) {
    const { item } = pl;
    if (pl.kind === 'skip-dep') {
      lines.push(`${item.id}: skipped because dependency "${pl.failedDep}" was refused`);
      continue;
    }
    if (pl.kind === 'refuse-new') {
      result.refused.push(...pl.clash.map((f) => f.path));
      lines.push(
        `${item.id}: not added, ${pl.clash.length} existing file${pl.clash.length === 1 ? '' : 's'} differ (${pl.clash.map((f) => f.path).join(', ')}); review them or pass --force`,
      );
      continue;
    }
    if (pl.kind === 'add-new') {
      if (!neededImplicitDeps.has(item.id)) {
        lines.push(`${item.id}: skipped because dependent update was refused`);
        continue;
      }
      for (const f of pl.files) {
        if (!dry) write(f);
        result.added.push(f.path);
        lines.push(`${dry ? 'would add' : 'added'} ${toPosix(join(ctx.config.dir, f.path))}`);
      }
      if (!dry)
        ctx.config.installed[item.id] = {
          version: item.version,
          files: Object.fromEntries(pl.files.map((f) => [f.path, f.hash])),
        };
      touched.push(item);
      continue;
    }
    if (pl.kind === 'refuse-conflict') {
      for (const { f } of pl.conflicts) {
        const label = toPosix(join(ctx.config.dir, f.path));
        result.refused.push(f.path);
        lines.push(
          `refused ${label}: edited in the app and changed in the registry. Review \`${run(`diff ${item.id}`)}\`; pass --force to overwrite.`,
        );
      }
      continue;
    }
    if (!requestedSet.has(item.id) && !neededImplicitDeps.has(item.id)) {
      lines.push(`${item.id}: skipped because dependent update was refused`);
      continue;
    }
    const record = ctx.config.installed[item.id];
    const nextFiles: Record<string, string> = { ...record?.files };
    let allApplied = true;
    for (const { f, state } of pl.states) {
      const label = toPosix(join(ctx.config.dir, f.path));
      if (state === 'unchanged') {
        nextFiles[f.path] = f.hash;
        continue;
      }
      if (state === 'edited') {
        result.kept.push(f.path);
        lines.push(`kept ${label} (your edits; the registry did not change it)`);
        allApplied = false;
        continue;
      }
      if (!dry) write(f);
      nextFiles[f.path] = f.hash;
      result.updated.push(f.path);
      lines.push(`${dry ? 'would update' : 'updated'} ${label}`);
    }
    if (!dry)
      ctx.config.installed[item.id] = {
        version: allApplied ? item.version : (record?.version ?? item.version),
        files: nextFiles,
      };
    touched.push(item);
  }
  if (!dry && touched.length > 0) writeConfig(ctx.cwd, ctx.config);
  const missing = packagesStep(ctx, touched, Boolean(p.flags.install) && !dry, lines);
  if (ctx.asJson)
    json({
      ...result,
      packages: missing,
      ...(missing.length ? { installCommand: installCommand(ctx.cwd, missing) } : {}),
    });
  else out(lines.length ? lines : ['everything is up to date']);
  return result.refused.length ? 1 : 0;
}

// ---- dispatch ----

/** Runs add, diff or update. Registry and config failures exit 2, like an unreadable catalog. */
export async function registryCommand(name: 'add' | 'diff' | 'update', p: Parsed): Promise<number> {
  try {
    if (name === 'add') return await addCommand(p);
    if (name === 'diff') return await diffCommand(p);
    return await updateCommand(p);
  } catch (e) {
    if (
      e instanceof RegistryUnavailableError ||
      e instanceof RegistryFormatError ||
      e instanceof ConfigError
    ) {
      if (p.flags.json) json({ error: e.message });
      else process.stderr.write(`caustic: ${e.message}\n`);
      return 2;
    }
    throw e;
  }
}

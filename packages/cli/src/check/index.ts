// `caustic check <files…>`: static analysis of consumer code against the Caustic tokens and the component catalog.
// Writes its own output (human on stderr, --json on stdout, --github annotations on stdout) and returns the exit code:
// 0 no errors, 1 errors found, 2 the input, the config or the theme could not be read.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import type { Catalog } from '@caustic-ui/catalog';
import {
  analyzeFile,
  indexCatalog,
  inspectBarrelSource,
  type BarrelResolution,
  type BarrelResolver,
  type CatalogIndex,
  type RawFinding,
} from './analyze.ts';
import { analyzeCssFile } from './css.ts';
import { docsFor, isRuleId, ruleIds, rules, type RuleId, type Severity } from './rules.ts';
import { readConfig as readCausticJson } from '../registry/config.ts';
import { loadTheme, type Theme } from './theme.ts';
import { defined } from './text.ts';
import { catalogFile, collectInfo } from '../info.ts';
import { run as npx } from '../run.ts';
import { findStyles } from '../styles.ts';

export type CheckOptions = {
  rules?: string[];
  json?: boolean;
  github?: boolean;
  advisory?: boolean;
  listRules?: boolean;
  cwd: string;
};

export type Finding = {
  rule: RuleId;
  severity: Severity;
  file: string;
  line: number;
  column: number;
  snippet: string;
  message: string;
  fix: string;
  docs: string;
};
export type CheckSummary = {
  files: number;
  errors: number;
  warnings: number;
  advisory: number;
  suppressed: number;
};

export { rules } from './rules.ts';

const EXTENSIONS = /\.(tsx|jsx|ts|js|mjs|cjs|mts|cts|css)$/;
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.next',
  'out',
  'coverage',
  '.turbo',
  '.vercel',
]);

export class InputError extends Error {}

/** The message of a caught value. A throw that is not an Error has no message, so its string form is shown. */
const errorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));
const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');
const plural = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;
/** Escapes a GitHub annotation message: %, CR and LF. */
const escapeAnnotation = (s: string): string =>
  s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

export async function check(
  files: string[],
  opts: CheckOptions,
  catalog: Catalog,
): Promise<number> {
  if (opts.listRules) return listRules(opts.json);
  try {
    const result = await run(files, opts, catalog);
    emit(result.findings, result.summary, opts);
    return result.summary.errors > 0 ? 1 : 0;
  } catch (e) {
    if (e instanceof InputError) {
      if (opts.json) {
        process.stdout.write(JSON.stringify({ error: e.message }, null, 2) + '\n');
      } else {
        process.stderr.write(`caustic check: ${e.message}\n`);
      }
      return 2;
    }
    throw e;
  }
}

/** Version comparison key: major.minor for stable releases, full version when either side is a prerelease (e.g. 2.0.0-alpha.0). */
const majorMinor = (v: string | undefined): string | undefined => v?.match(/^(\d+\.\d+)/)?.[1];
const versionsCompatible = (a: string | undefined, b: string | undefined): boolean => {
  if (!a || !b) return true;
  if (a.includes('-') || b.includes('-')) return a === b;
  const am = majorMinor(a);
  const bm = majorMinor(b);
  return !am || !bm || am === bm;
};

export async function run(
  files: string[],
  opts: CheckOptions,
  catalog: Catalog,
): Promise<{ findings: Finding[]; summary: CheckSummary }> {
  if (!catalog || typeof catalog.components !== 'object' || !Object.keys(catalog.components).length)
    throw new InputError('the catalog has no components (run `pnpm catalog`).');
  const selected = selectRules(opts.rules);
  const config = readConfig(opts.cwd);
  for (const r of config.ignoreRules) if (isRuleId(r)) selected.delete(r);
  if (!files.length)
    throw new InputError(`no files given. Usage: ${npx('check <files or directories…>')}`);

  const copiedDir = copiedRootDir(opts.cwd);
  const copiedRel = copiedDir ? toPosix(relative(real(opts.cwd), copiedDir)) : undefined;
  const explicitFiles = new Set<string>();
  const explicitDirs: string[] = [];
  for (const input of files) {
    const p = resolve(opts.cwd, input);
    if (!existsSync(p)) continue;
    const rp = relPath(opts.cwd, p);
    const st = statSync(p);
    if (st.isFile()) explicitFiles.add(rp);
    else if (
      st.isDirectory() &&
      copiedRel !== undefined &&
      (rp === copiedRel || rp.startsWith(`${copiedRel}/`))
    ) {
      explicitDirs.push(rp);
    }
  }
  const paths = collect(files, opts.cwd).filter((f) => {
    const rf = relPath(opts.cwd, f);
    if (config.ignore(rf)) return false;
    if (copiedRel !== undefined && (rf === copiedRel || rf.startsWith(`${copiedRel}/`))) {
      const isExplicit =
        explicitFiles.has(rf) || explicitDirs.some((d) => rf === d || rf.startsWith(`${d}/`));
      if (!isExplicit) return false;
    }
    return true;
  });
  let theme: Theme | undefined;
  if (selected.has('token-unknown-class')) {
    const styles = findStyles(opts.cwd);
    if (!styles)
      throw new InputError(
        'cannot find @caustic-ui/react/styles.css to compile classes against (install @caustic-ui/react, or pass --rules without token-unknown-class).',
      );
    try {
      theme = await loadTheme(styles);
    } catch (e) {
      throw new InputError(`cannot compile the Caustic theme from ${styles}: ${errorMessage(e)}`);
    }
  }

  const idx = indexCatalog(catalog);
  // Caustic data-slot values are a component id or start with one (nav-list-meta); anything else is the app's own slot.
  const componentIds = Object.values(catalog.components).map((c) => c.id);
  const isCausticSlot = (slot: string): boolean =>
    componentIds.some((id) => slot === id || slot.startsWith(`${id}-`));
  const copied = copiedModules(opts.cwd);
  const resolveBarrel = createBarrelResolver(opts.cwd, copied, idx);
  const findings: Finding[] = [];
  let suppressed = 0;

  if (selected.has('cli-version-mismatch')) {
    const info = collectInfo(catalog, catalogFile(), opts.cwd);
    const cliVer = info.cli.version ?? catalog.version;
    if (process.env.CAUSTIC_CATALOG && info.cli.version) {
      if (!versionsCompatible(catalog.version, info.cli.version)) {
        findings.push({
          rule: 'cli-version-mismatch',
          severity: 'warning',
          file: 'package.json',
          line: 1,
          column: 1,
          snippet: `CAUSTIC_CATALOG@${catalog.version} vs @caustic-ui/cli@${info.cli.version}`,
          message: `Loaded CAUSTIC_CATALOG (${catalog.version}) does not match @caustic-ui/cli (${info.cli.version}).`,
          fix: 'Align CAUSTIC_CATALOG and @caustic-ui/cli to the same version before trusting check results.',
          docs: docsFor('cli-version-mismatch'),
        });
      }
    }
    const reactPkg = info.packages['@caustic-ui/react'];
    let tokensPkg = info.packages['@caustic-ui/tokens'];
    if (!tokensPkg) {
      const transitiveTokens = resolveTransitivePackageVersion(
        opts.cwd,
        reactPkg?.path,
        '@caustic-ui/tokens',
      );
      if (transitiveTokens) {
        tokensPkg = {
          installed: transitiveTokens,
          source: 'node_modules',
          path: 'node_modules/@caustic-ui/tokens',
        };
      }
    }
    let iconsPkg = info.packages['@caustic-ui/icons'];
    if (!iconsPkg) {
      const transitiveIcons = resolveTransitivePackageVersion(
        opts.cwd,
        reactPkg?.path,
        '@caustic-ui/icons',
      );
      if (transitiveIcons) {
        iconsPkg = {
          installed: transitiveIcons,
          source: 'node_modules',
          path: 'node_modules/@caustic-ui/icons',
        };
      }
    }
    for (const [pkgName, pkg] of [
      ['@caustic-ui/react', reactPkg],
      ['@caustic-ui/tokens', tokensPkg],
      ['@caustic-ui/icons', iconsPkg],
    ] as const) {
      if (pkg && !versionsCompatible(pkg.installed, cliVer)) {
        findings.push({
          rule: 'cli-version-mismatch',
          severity: 'warning',
          file: 'package.json',
          line: 1,
          column: 1,
          snippet: `${pkgName}@${pkg.installed} vs @caustic-ui/cli@${cliVer}`,
          message: `Installed ${pkgName} (${pkg.installed}) does not match @caustic-ui/cli (${cliVer}).`,
          fix: `Align @caustic-ui/cli and ${pkgName} to the same version before trusting check results.`,
          docs: docsFor('cli-version-mismatch'),
        });
      }
    }
    if (reactPkg?.source !== 'node_modules') {
      try {
        const cfg = readCausticJson(opts.cwd);
        const mismatched = Object.entries(cfg.installed).filter(
          ([, item]) => !versionsCompatible(item.version, cliVer),
        );
        if (mismatched.length) {
          const versions = [...new Set(mismatched.map(([, item]) => item.version))].join(', ');
          const sample = mismatched
            .slice(0, 3)
            .map(([id, item]) => `${id}@${item.version}`)
            .join(', ');
          findings.push({
            rule: 'cli-version-mismatch',
            severity: 'warning',
            file: 'caustic.json',
            line: 1,
            column: 1,
            snippet: `${sample}${mismatched.length > 3 ? ` (+${mismatched.length - 3} more)` : ''} vs @caustic-ui/cli@${cliVer}`,
            message: `Copied registry items in caustic.json (${versions}) do not match @caustic-ui/cli (${cliVer}).`,
            fix: `Update copied components with \`${npx('update')}\` (or \`${npx('add <id…> --force')}\`) or align @caustic-ui/cli to the same version.`,
            docs: docsFor('cli-version-mismatch'),
          });
        }
      } catch {
        /* no caustic.json */
      }
    }
  }

  for (const file of paths) {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch (e) {
      throw new InputError(`cannot read ${file}: ${errorMessage(e)}`);
    }
    const rel = relPath(opts.cwd, file);
    const lines = text.split('\n');
    const rawFindings = file.endsWith('.css')
      ? analyzeCssFile(rel, text, selected, isCausticSlot)
      : analyzeFile(file, text, idx, theme, selected, copied, resolveBarrel);
    for (const f of rawFindings) {
      const s = suppression(lines, f);
      if (s === 'ok') {
        suppressed++;
        continue;
      }
      const extra =
        s === 'no-reason'
          ? ' (the caustic-disable-next-line above has no reason, so it does not apply: add ": why")'
          : '';
      findings.push({ ...f, message: f.message + extra, file: rel, docs: docsFor(f.rule) });
    }
  }
  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column);
  const count = (s: Severity) => findings.filter((f) => f.severity === s).length;
  const summary: CheckSummary = {
    files: paths.length,
    errors: count('error'),
    warnings: count('warning'),
    advisory: count('advisory'),
    suppressed,
  };
  return {
    findings: opts.advisory ? findings : findings.filter((f) => f.severity !== 'advisory'),
    summary,
  };
}

function copiedRootDir(cwd: string): string | undefined {
  let config;
  try {
    config = readCausticJson(cwd);
  } catch {
    return undefined;
  }
  const normalized = toPosix(config.dir).replace(/^\.\//, '').replace(/\/+$/, '');
  if (!normalized || normalized === '.') return undefined;
  const resolved = real(resolve(cwd, normalized));
  const root = real(cwd);
  const relToRoot = toPosix(relative(resolved, root));
  if (relToRoot === '' || (!relToRoot.startsWith('..') && !isAbsolute(relToRoot))) {
    return undefined;
  }
  return resolved;
}

/** Components copied by `caustic add` are imported from `<alias>/components/<id>` or a relative path ending in `<dir>/components/<id>`; they count as Caustic imports. */
function copiedModules(cwd: string): RegExp | undefined {
  let config;
  try {
    config = readCausticJson(cwd);
  } catch {
    return undefined;
  }
  const dir = toPosix(config.dir).replace(/\/+$/, '');
  const alias = toPosix(config.alias).replace(/\/+$/, '');
  const leaf = dir.split('/').pop() || dir;
  const tail = `components/[a-z0-9-]+(?:/index)?$`;
  const parts = [
    leaf && leaf !== '.'
      ? `(?:\\.{1,2}/)+(?:[^'"]*/)?${escapeRegExp(leaf)}/${tail}`
      : `(?:\\.{1,2}/)+${tail}`,
  ];
  if (alias) parts.push(`${escapeRegExp(alias)}/${tail}`);
  return new RegExp(`^(?:${parts.join('|')})`);
}

function resolveTransitivePackageVersion(
  cwd: string,
  reactRelPath: string | undefined,
  packageName: string,
): string | undefined {
  try {
    const candidate = reactRelPath ? resolve(cwd, reactRelPath, 'package.json') : undefined;
    const reactPkgJson =
      candidate && existsSync(candidate)
        ? candidate
        : createRequire(join(cwd, 'package.json')).resolve('@caustic-ui/react/package.json');
    const depPkgJson = createRequire(real(reactPkgJson)).resolve(`${packageName}/package.json`);
    const parsed: unknown = JSON.parse(readFileSync(depPkgJson, 'utf8'));
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      typeof parsed.version === 'string'
    ) {
      return parsed.version;
    }
  } catch {
    /* transitive package not resolvable */
  }
  return undefined;
}

function createBarrelResolver(
  cwd: string,
  copied: RegExp | undefined,
  idx: CatalogIndex,
): BarrelResolver {
  let alias = '';
  let aliasDir = '';
  try {
    const cfg = readCausticJson(cwd);
    alias = toPosix(cfg.alias).replace(/\/+$/, '');
    const dir = toPosix(cfg.dir).replace(/\/+$/, '');
    aliasDir = resolve(cwd, dir || '.');
  } catch {
    /* no caustic.json */
  }

  const cache = new Map<string, BarrelResolution | null>();

  const resolveModuleFile = (fromFile: string, spec: string): string | undefined => {
    let basePath: string | undefined;
    if (spec === '.' || spec === '..' || spec.startsWith('./') || spec.startsWith('../')) {
      basePath = resolve(dirname(fromFile), spec);
    } else if (alias && (spec === alias || spec.startsWith(`${alias}/`))) {
      const sub = spec === alias ? '' : spec.slice(alias.length + 1);
      basePath = sub ? resolve(aliasDir, sub) : aliasDir;
    } else {
      return undefined;
    }
    const candidates: string[] = [];
    if (/\.(?:[cm]?ts|[jt]sx)$/.test(basePath)) {
      candidates.push(basePath);
    } else if (/\.(?:[cm]?js)$/.test(basePath)) {
      const stem = basePath.replace(/\.(?:[cm]?js)$/, '');
      candidates.push(`${stem}.ts`, `${stem}.tsx`, basePath);
    } else {
      candidates.push(
        `${basePath}.ts`,
        `${basePath}.tsx`,
        join(basePath, 'index.ts'),
        join(basePath, 'index.tsx'),
      );
    }
    for (const cand of candidates) {
      try {
        if (existsSync(cand) && statSync(cand).isFile()) return real(cand);
      } catch {
        /* ignore fs errors */
      }
    }
    return undefined;
  };

  const inspectAt = (
    fromFile: string,
    spec: string,
    depth: number,
    visiting: Set<string>,
  ): BarrelResolution | undefined => {
    if (depth > 2) return undefined;
    const resolved = resolveModuleFile(fromFile, spec);
    if (!resolved || visiting.has(resolved)) return undefined;
    if (cache.has(resolved)) return cache.get(resolved) ?? undefined;

    visiting.add(resolved);
    let text: string;
    try {
      text = readFileSync(resolved, 'utf8');
    } catch {
      visiting.delete(resolved);
      cache.set(resolved, null);
      return undefined;
    }
    const result = inspectBarrelSource(
      resolved,
      text,
      idx,
      copied,
      depth < 2 ? (subSpec) => inspectAt(resolved, subSpec, depth + 1, visiting) : undefined,
    );
    visiting.delete(resolved);
    cache.set(resolved, result ?? null);
    return result;
  };

  return (fromFile, specifier) => inspectAt(fromFile, specifier, 0, new Set());
}

function selectRules(list: string[] | undefined): Set<RuleId> {
  const ids = (list ?? [])
    .flatMap((r) => r.split(','))
    .map((r) => r.trim())
    .filter(Boolean);
  if (!ids.length) return new Set(ruleIds);
  const unknown = ids.filter((r) => !isRuleId(r));
  if (unknown.length)
    throw new InputError(
      `unknown rule ${unknown.join(', ')}. Run \`${npx('check --list-rules')}\`.`,
    );
  return new Set(ids.filter(isRuleId));
}

const real = (p: string): string => {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
};

const toPosix = (p: string): string => p.split('\\').join('/');
const relPath = (cwd: string, f: string) => toPosix(relative(real(cwd), real(f))) || toPosix(f);

function collect(inputs: string[], cwd: string): string[] {
  const out = new Set<string>();
  const walk = (dir: string) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (ent.isDirectory()) {
        if (!SKIP_DIRS.has(ent.name) && !ent.name.startsWith('.')) walk(join(dir, ent.name));
      } else if (EXTENSIONS.test(ent.name) && !/\.d\.[mc]?ts$/.test(ent.name))
        out.add(join(dir, ent.name));
    }
  };
  for (const input of inputs) {
    const p = resolve(cwd, input);
    if (!existsSync(p)) throw new InputError(`${input} does not exist.`);
    if (statSync(p).isDirectory()) walk(p);
    else out.add(p);
  }
  return [...out].toSorted();
}

// ---- .caustic/config.json ----

function readConfig(cwd: string): { ignoreRules: string[]; ignore: (rel: string) => boolean } {
  const file = join(cwd, '.caustic', 'config.json');
  if (!existsSync(file)) return { ignoreRules: [], ignore: () => false };
  let cfg: { ignoreRules?: unknown; ignoreFiles?: unknown };
  try {
    cfg = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new InputError(`.caustic/config.json is not valid JSON: ${errorMessage(e)}`);
  }
  const strings = (v: unknown, key: string): string[] => {
    if (v === undefined) return [];
    if (!isStringArray(v))
      throw new InputError(`.caustic/config.json: ${key} must be an array of strings.`);
    return v;
  };
  const ignoreRules = strings(cfg.ignoreRules, 'ignoreRules');
  const unknown = ignoreRules.filter((r) => !isRuleId(r));
  if (unknown.length)
    throw new InputError(`.caustic/config.json: unknown rule ${unknown.join(', ')}.`);
  const globs = strings(cfg.ignoreFiles, 'ignoreFiles').map(globToRegExp);
  return { ignoreRules, ignore: (rel) => globs.some((g) => g.test(rel)) };
}

/** Minimal glob: ** any path, * any name part, ? one character; a pattern without a slash matches a name anywhere. */
export function globToRegExp(glob: string): RegExp {
  let g = toPosix(glob).replace(/^\.\//, '').replace(/\/+$/, '');
  if (!g) return /(?!)/;
  if (!g.includes('/')) g = '**/' + g;
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g.charAt(i);
    if (c === '*' && g[i + 1] === '*') {
      const slash = g[i + 2] === '/';
      re += slash ? '(?:.*/)?' : '.*';
      i += slash ? 2 : 1;
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}(?:/.*)?$`);
}

// ---- suppression: // caustic-disable-next-line rule-a, rule-b: reason ----

const DISABLE =
  /caustic-disable-next-line\s+([a-z0-9-]+(?:\s*,\s*[a-z0-9-]+)*)\s*(?::\s*(.*?))?\s*(?:\*\/\s*\}?)?\s*$/;

function suppression(lines: string[], f: RawFinding): 'ok' | 'no-reason' | 'none' {
  // The comment sits on the line above the finding; other comment lines in between are skipped.
  for (let i = f.line - 2; i >= 0 && i >= f.line - 4; i--) {
    const line = defined(lines[i], 'a source line above a finding');
    const m = line.match(DISABLE);
    if (m) {
      const listed = defined(m[1], 'rule list of a suppression comment')
        .split(',')
        .map((s) => s.trim());
      if (!listed.includes(f.rule)) continue;
      return m[2] && m[2].trim() ? 'ok' : 'no-reason';
    }
    if (line.trim() && !/^\s*(\/\/|\{?\s*\/\*|\*)/.test(line)) break;
  }
  return 'none';
}

// ---- output ----

function emit(findings: Finding[], summary: CheckSummary, opts: CheckOptions) {
  if (opts.json) {
    process.stdout.write(JSON.stringify({ findings, summary }, null, 2) + '\n');
    return;
  }
  if (opts.github) {
    const level = { error: 'error', warning: 'warning', advisory: 'notice' } as const;
    for (const f of findings)
      process.stdout.write(
        `::${level[f.severity]} file=${f.file},line=${f.line},col=${f.column}::${escapeAnnotation(`[${f.rule}] ${f.message} ${f.fix}`)}\n`,
      );
  }
  const out: string[] = [];
  let file = '';
  for (const f of findings) {
    if (f.file !== file) {
      if (file) out.push('');
      out.push(f.file);
      file = f.file;
    }
    const tag = f.severity === 'error' ? '' : ` (${f.severity})`;
    out.push(`  line ${f.line}: [${f.rule}]${tag} ${f.snippet}`);
    out.push(`    ${f.message}`);
    out.push(`    → ${f.fix}`);
  }
  if (findings.length) out.push('');
  const adv = opts.advisory
    ? `, ${summary.advisory} advisory`
    : summary.advisory
      ? `, ${summary.advisory} advisory hidden (--advisory)`
      : '';
  const sup = summary.suppressed ? `, ${summary.suppressed} suppressed` : '';
  out.push(
    `${plural(summary.errors, 'error')}, ${plural(summary.warnings, 'warning')}${adv}${sup} in ${plural(summary.files, 'file')}`,
  );
  process.stderr.write(out.join('\n') + '\n');
}

function listRules(json: boolean | undefined): number {
  if (json) {
    process.stdout.write(
      JSON.stringify({ rules: rules.map((r) => ({ ...r, docs: docsFor(r.id) })) }, null, 2) + '\n',
    );
    return 0;
  }
  const w = Math.max(...rules.map((r) => r.id.length));
  process.stdout.write(
    rules.map((r) => `${r.id.padEnd(w)}  ${r.severity.padEnd(8)}  ${r.description}`).join('\n') +
      '\n',
  );
  return 0;
}

// Shared pieces of the agent-context evaluation: brief loading, the run directory layout, and the check runner.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root: string = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const evalsDir: string = dirname(fileURLToPath(import.meta.url));
export const briefsFile: string = join(evalsDir, 'briefs.json');
export const catalogFile: string = join(root, 'packages/catalog/generated/bundles/catalog.json');
const cliBin = join(root, 'packages/cli/src/bin.ts');

export type Brief = {
  id: string;
  requirement: string;
  expect: string[];
  forbidHandBuilt: string[];
  notes?: string;
};

/** Raw markup that a Caustic component replaces, by component id. A brief's `forbidHandBuilt` names ids from this table. */
export const HAND_BUILT: Record<string, RegExp> = {
  button: /<button[\s>]/g,
  input: /<input[\s/>]/g,
  textarea: /<textarea[\s>]/g,
  select: /<select[\s>]/g,
  dialog: /<dialog[\s>]|role=["']dialog["']/g,
  progress: /<progress[\s>]|<meter[\s>]|role=["']progressbar["']/g,
  table: /<table[\s>]/g,
  tabs: /role=["']tab(list)?["']/g,
  switch: /role=["']switch["']/g,
  menu: /role=["']menu["']/g,
  tooltip: /role=["']tooltip["']/g,
  checkbox: /type=["']checkbox["']/g,
  'radio-group': /type=["']radio["']/g,
  slider: /type=["']range["']/g,
  separator: /<hr[\s/>]/g,
  alert: /role=["']alert["']/g,
};

export type Catalog = {
  components: Record<string, { exports?: string[] }>;
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

export function loadCatalog(): Catalog {
  const raw: unknown = JSON.parse(readFileSync(catalogFile, 'utf8'));
  if (!isRecord(raw) || !isRecord(raw.components))
    throw new Error(`${catalogFile} is not a catalog (run \`pnpm catalog\`).`);
  const components: Catalog['components'] = {};
  for (const [id, c] of Object.entries(raw.components))
    components[id] = { exports: isRecord(c) && isStrings(c.exports) ? c.exports : [] };
  return { components };
}

/** Reads and validates briefs.json (or another file). Throws with every problem listed. */
export function loadBriefs(file: string = briefsFile, catalog: Catalog = loadCatalog()): Brief[] {
  const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(raw)) throw new Error(`${file}: expected an array of briefs.`);
  const problems: string[] = [];
  const seen = new Set<string>();
  const briefs: Brief[] = [];
  raw.forEach((b: unknown, i) => {
    const at = `brief #${i + 1}`;
    if (
      !isRecord(b) ||
      typeof b.id !== 'string' ||
      typeof b.requirement !== 'string' ||
      !isStrings(b.expect) ||
      !isStrings(b.forbidHandBuilt)
    ) {
      problems.push(`${at}: needs id, requirement, expect[] and forbidHandBuilt[].`);
      return;
    }
    const { id, requirement, expect, forbidHandBuilt } = b;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) problems.push(`${at}: id "${id}" is not kebab-case.`);
    if (seen.has(id)) problems.push(`${at}: duplicate id "${id}".`);
    seen.add(id);
    for (const c of expect)
      if (!catalog.components[c])
        problems.push(`${id}: expected component "${c}" is not in the catalog.`);
    for (const c of forbidHandBuilt)
      if (!HAND_BUILT[c])
        problems.push(
          `${id}: forbidHandBuilt "${c}" has no pattern (known: ${Object.keys(HAND_BUILT).join(', ')}).`,
        );
    briefs.push({
      id,
      requirement,
      expect,
      forbidHandBuilt,
      ...(typeof b.notes === 'string' ? { notes: b.notes } : {}),
    });
  });
  if (problems.length) throw new Error(`${file}:\n  ${problems.join('\n  ')}`);
  return briefs;
}

const SOURCE = /\.(tsx|jsx|ts|js|mjs|cjs|mts|cts)$/;
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', '.next', 'out', 'coverage']);

/** The source files under a directory, as `caustic check` collects them (absolute paths, sorted). */
export function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (d: string) => {
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      if (ent.isDirectory()) {
        if (!SKIP.has(ent.name) && !ent.name.startsWith('.')) walk(join(d, ent.name));
      } else if (SOURCE.test(ent.name) && !/\.d\.[mc]?ts$/.test(ent.name))
        out.push(join(d, ent.name));
    }
  };
  walk(dir);
  return out.toSorted();
}

export type CheckFinding = { rule: string; severity: string; file: string; line: number };

/** Runs `caustic check --json` once over the given files (cwd is the repository root) and returns its findings. */
export function runCheck(files: string[]): CheckFinding[] {
  if (!files.length) return [];
  const r = spawnSync(process.execPath, ['--import', 'tsx', cliBin, 'check', '--json', ...files], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.status !== 0 && r.status !== 1)
    throw new Error(`caustic check failed (exit ${String(r.status)}): ${r.stderr || r.stdout}`);
  const parsed: unknown = JSON.parse(r.stdout);
  if (!isRecord(parsed) || !Array.isArray(parsed.findings))
    throw new Error('caustic check --json: unexpected output.');
  const out: CheckFinding[] = [];
  for (const f of parsed.findings) {
    if (
      isRecord(f) &&
      typeof f.rule === 'string' &&
      typeof f.severity === 'string' &&
      typeof f.file === 'string' &&
      typeof f.line === 'number'
    )
      out.push({ rule: f.rule, severity: f.severity, file: f.file, line: f.line });
  }
  return out;
}

/** The path `caustic check` prints for a file (relative to the repository root, forward slashes). */
export const checkPath = (abs: string): string => relative(root, abs).replace(/\\/g, '/');

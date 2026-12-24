// `caustic info`: what is installed in this project and which catalog, tokens and skill the agent is working with. Changes
// nothing. An agent calls it before it writes code, so it does not guess versions.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BANNED_WEIGHT_UTILS,
  SPACE_CANONICAL_PX,
  buildArchetypeGraph,
  bundlesDir,
  catalogPath as catalogBundlePath,
  contextsDir,
  loadArchetypeGraph,
  loadIcons,
  loadIrFingerprint,
  skillsDir,
  type ArchetypeGraph,
  type Catalog,
} from '@caustic-ui/catalog';
import {
  archetypeSources,
  sourcesText,
  type ArchetypeOrigins,
  type ArchetypeSource,
} from './origin.ts';
import { run } from './run.ts';

/** The catalog file the CLI reads: CAUSTIC_CATALOG, else the one @caustic-ui/catalog ships. */
export function catalogFile(): string | undefined {
  if (process.env.CAUSTIC_CATALOG) return process.env.CAUSTIC_CATALOG;
  try {
    return catalogBundlePath();
  } catch {
    return undefined;
  }
}

/** Resolves a bundled JSON file from custom CAUSTIC_CATALOG dir or @caustic-ui/catalog/generated/bundles. */
export function bundleFile(file: string): string | undefined {
  const candidates: string[] = [];
  const custom = process.env.CAUSTIC_CATALOG;
  if (custom) candidates.push(join(dirname(custom), file));
  try {
    const shipped = join(bundlesDir(), file);
    if (!candidates.includes(shipped)) candidates.push(shipped);
  } catch {
    /* @caustic-ui/catalog not resolvable */
  }
  return candidates.find((p) => existsSync(p));
}

/** Resolves a bundled Markdown context file from @caustic-ui/catalog/generated/contexts or custom --catalog/CAUSTIC_CATALOG fallback. */
export function contextFile(file: string): string | undefined {
  const candidates: string[] = [];
  const custom = process.env.CAUSTIC_CATALOG;
  if (custom) {
    candidates.push(join(dirname(custom), '../contexts', file));
    candidates.push(join(dirname(custom), file));
  }
  try {
    const shipped = join(contextsDir(), file);
    if (!candidates.includes(shipped)) candidates.push(shipped);
  } catch {
    /* @caustic-ui/catalog not resolvable */
  }
  return candidates.find((p) => existsSync(p));
}

const BANNED_WEIGHTS_HINT = [...BANNED_WEIGHT_UTILS].join(', ');

export const TOKEN_USE: Record<string, string> = {
  color: 'bg-* text-* border-* fill-* stroke-* ring-* inset-ring-* outline-* divide-*',
  size: 'h-* w-* size-* min-h-* min-w-* max-h-* max-w-* (includes row-*, field-*, control-*, icon-*, measure-*, page-*, shell-*, studio-*; also p-*, gap-* where a size fits)',
  spacing: `p-* m-* gap-* inset-* (1px scale; canonical Polar steps ${SPACE_CANONICAL_PX.join(', ')}; space siblings with parent gap-*, never space-*)`,
  radius: 'rounded-*',
  shadow: 'shadow-*',
  text: 'text-* (a type role sets size, line height, tracking and weight)',
  font: `font-* (ui | mono family; normal (400) | medium (500) weight, emphasis only for words inside body text; never ${BANNED_WEIGHTS_HINT})`,
  motion: 'full utilities: duration-*, ease-*, animate-*',
  tracking: 'tracking-* (e.g. tracking-kicker on uppercase labels)',
  blur: 'blur-* / backdrop-blur-*',
  breakpoint:
    'compact:* / medium:* / wide:* semantic viewport breakpoints (Tailwind default sm..2xl are removed)',
  z: 'z-* (canvas=0 through palette=100)',
  opacity: 'opacity-* (never use disabled:opacity-*; use disabled semantic tokens)',
  material:
    'full utilities (selected, transition-control, transition-thumb, press, enter-*, reveal, stagger, focus-ring, focus-field, scrollbar-none, glass*; orb, shimmer, and spectrum-* only on agent components)',
};

export type GrammarDoc = {
  version: string;
  title: string;
  summary: string;
  domains: Record<string, Record<string, unknown>>;
  pagePolicies?: Record<string, unknown>;
};

export function grammarDomainNames(g: GrammarDoc): string[] {
  return [...Object.keys(g.domains), ...(g.pagePolicies ? ['page-layout'] : [])];
}

export function resolveGrammarDomain(
  g: GrammarDoc,
  domain: string,
): { key: string; section: Record<string, unknown> } | undefined {
  const section = g.domains[domain];
  if (section) return { key: domain, section };
  if ((domain === 'page-layout' || domain === 'pagePolicies') && g.pagePolicies)
    return { key: 'page-layout', section: g.pagePolicies };
  return undefined;
}

/**
 * Compacts `grammar.json` by replacing the inline `domains.composition.archetypes`
 * array with summary counts and Hop 1/2 lookup guidance while keeping `moodInvariants`,
 * `antiPatterns`, and all other domains intact.
 */
export function compactGrammar(grammar: GrammarDoc, mode: 'cli' | 'mcp' = 'cli'): GrammarDoc {
  const comp = grammar.domains.composition;
  if (!comp || !Array.isArray(comp.archetypes)) return grammar;
  const archetypeFamilyCounts: Record<string, number> = {};
  for (const arch of comp.archetypes) {
    if (isRecord(arch) && typeof arch.family === 'string') {
      archetypeFamilyCounts[arch.family] = (archetypeFamilyCounts[arch.family] ?? 0) + 1;
    }
  }
  const restComp = Object.fromEntries(Object.entries(comp).filter(([key]) => key !== 'archetypes'));
  return {
    ...grammar,
    domains: {
      ...grammar.domains,
      composition: {
        ...restComp,
        archetypeCount: comp.archetypes.length,
        archetypeFamilyCounts,
        archetypeLookup:
          mode === 'mcp' ? 'list_archetypes / compose_archetypes' : run('archetypes --family <f>'),
      },
    },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isGrammarDoc(v: unknown): v is GrammarDoc {
  if (!isRecord(v)) return false;
  if (typeof v.version !== 'string' || typeof v.title !== 'string' || typeof v.summary !== 'string')
    return false;
  if (!isRecord(v.domains)) return false;
  if (!Object.values(v.domains).every(isRecord)) return false;
  if ('pagePolicies' in v && v.pagePolicies !== undefined && !isRecord(v.pagePolicies))
    return false;
  return true;
}

/** The compiled grammar file (grammar.json in bundles/ or grammar.md in contexts/) shipped by @caustic-ui/catalog. */
export function grammarFile(format: 'json' | 'md'): string | undefined {
  return format === 'json' ? bundleFile('grammar.json') : contextFile('grammar.md');
}

function archetypeGraphFile(): string | undefined {
  return bundleFile('archetype-graph.json');
}

const graphByCatalog = new WeakMap<Catalog, { key: string; graph: ArchetypeGraph }>();
const graphByDigest = new Map<string, ArchetypeGraph>();

function sameStringList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function isGraphSynchronized(loaded: ArchetypeGraph, catalog: Catalog): boolean {
  const archs = catalog.archetypes ?? [];
  if (
    loaded.version !== catalog.version ||
    loaded.generatedFrom !== catalog.generatedFrom ||
    loaded.totalArchetypes !== archs.length ||
    Object.keys(loaded.nodes).length !== archs.length
  ) {
    return false;
  }
  return archs.every((a) => {
    const n = loaded.nodes[a.id];
    if (!n) return false;
    return (
      n.name === a.name &&
      n.tier === a.tier &&
      sameStringList(n.alsoFitsTiers, a.alsoFitsTiers ?? []) &&
      n.family === a.family &&
      sameStringList(n.secondaryFamilies, a.secondaryFamilies ?? []) &&
      n.surfaceMode === a.surfaceMode &&
      n.density === a.density &&
      n.pageWidth === a.pageWidth &&
      n.measure === a.measure &&
      n.scrollModel === a.scrollModel &&
      n.flowAxis === a.flowAxis &&
      n.topologyKind === a.topology.kind &&
      n.tracks === a.topology.tracks &&
      sameStringList(n.typographyPairings, a.typographyPairings) &&
      sameStringList(n.keywords, a.keywords ?? []) &&
      sameStringList(
        n.zoneSlots,
        a.zones.map((z) => z.slot),
      ) &&
      n.summary === a.summary &&
      n.bestFor === a.bestFor &&
      a.mixes.every(
        (m) =>
          (loaded.adj.out[a.id]?.some((e) => e.target === m.with && e.relation === m.relation) ??
            false) ||
          (loaded.adj.in[a.id]?.some((e) => e.target === m.with && e.relation === m.relation) ??
            false),
      )
    );
  });
}

/**
 * Returns the archetype graph synchronized with `catalog`: memoized by catalog reference and digest,
 * reading a co-located `archetype-graph.json` when fresh across all node/version fields,
 * otherwise compiling a fresh graph in-memory.
 */
export function graphForCatalog(catalog: Catalog): ArchetypeGraph {
  const archs = catalog.archetypes ?? [];
  const custom = process.env.CAUSTIC_CATALOG ?? '';
  const digest = sha256(
    `${custom}\0${catalog.version}\0${catalog.generatedFrom}\0${JSON.stringify(archs)}`,
  );
  const refHit = graphByCatalog.get(catalog);
  if (refHit && refHit.key === digest) return refHit.graph;
  const digestHit = graphByDigest.get(digest);
  if (digestHit) {
    graphByCatalog.set(catalog, { key: digest, graph: digestHit });
    return digestHit;
  }

  let graph: ArchetypeGraph | undefined;
  const colocated = custom ? join(dirname(custom), 'archetype-graph.json') : undefined;
  const path =
    colocated && existsSync(colocated) ? colocated : custom ? undefined : archetypeGraphFile();
  if (path) {
    try {
      const loaded = loadArchetypeGraph(path);
      if (isGraphSynchronized(loaded, catalog)) {
        graph = loaded;
      }
    } catch {
      /* rebuild from catalog */
    }
  }
  graph ??= buildArchetypeGraph(archs, catalog.version, catalog.generatedFrom);
  graphByCatalog.set(catalog, { key: digest, graph });
  if (graphByDigest.size >= 8) {
    const oldest = graphByDigest.keys().next().value;
    if (oldest !== undefined) graphByDigest.delete(oldest);
  }
  graphByDigest.set(digest, graph);
  return graph;
}

/** Reads and validates the compiled grammar.json shipped by @caustic-ui/catalog. */
export function readGrammarJson(): GrammarDoc {
  const path = grammarFile('json');
  if (!path)
    throw new Error(
      'grammar.json is missing from the installed @caustic-ui/catalog; in the Caustic repo run `pnpm catalog`, otherwise reinstall @caustic-ui/cli.',
    );
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isGrammarDoc(parsed)) throw new Error(`${path} is not a valid Caustic design grammar`);
  return parsed;
}

/** Reads the compiled grammar.md shipped by @caustic-ui/catalog. */
export function readGrammarMarkdown(): string {
  const path = grammarFile('md');
  if (!path)
    throw new Error(
      'grammar.md is missing from the installed @caustic-ui/catalog; in the Caustic repo run `pnpm catalog`, otherwise reinstall @caustic-ui/cli.',
    );
  return readFileSync(path, 'utf8');
}

/** Extracts one domain's `## ...` section from grammar.md by its title. */
export function grammarDomainMarkdown(md: string, domainTitle: string): string {
  const lines = md.split('\n');
  const start = lines.findIndex((line) => line.startsWith('## ') && line.includes(domainTitle));
  if (start < 0) throw new Error(`grammar section "${domainTitle}" was not found in grammar.md`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i]?.startsWith('## ')) {
      end = i;
      break;
    }
  }
  return `${lines.slice(start, end).join('\n').trimEnd()}\n`;
}

const PACKAGES = ['react', 'icons', 'tokens', 'catalog', 'cli'] as const;

type Found = { version: string; path: string; source: 'node_modules' | 'workspace' | 'transitive' };

function readJson(file: string): Record<string, unknown> | undefined {
  try {
    const v: unknown = JSON.parse(readFileSync(file, 'utf8'));
    return typeof v === 'object' && v !== null && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v))
      : undefined;
  } catch {
    return undefined;
  }
}
const versionOf = (file: string): string | undefined => {
  const v = readJson(file)?.version;
  return typeof v === 'string' ? v : undefined;
};

function* ancestors(start: string): Generator<string> {
  for (let dir = start; ; dir = dirname(dir)) {
    yield dir;
    if (dirname(dir) === dir) return;
  }
}

function findPackage(name: string, cwd: string): Found | undefined {
  for (const dir of ancestors(cwd)) {
    for (const [base, source] of [
      [join(dir, 'node_modules/@caustic-ui', name), 'node_modules'],
      [join(dir, 'packages', name), 'workspace'],
    ] as const) {
      const version = versionOf(join(base, 'package.json'));
      if (
        version &&
        (source === 'node_modules' ||
          readJson(join(base, 'package.json'))?.name === `@caustic-ui/${name}`)
      )
        return { version, path: base, source };
    }
  }
  return undefined;
}

/** Resolves a transitive dependency (e.g. @caustic-ui/tokens or @caustic-ui/icons under pnpm) via @caustic-ui/react. */
function findTransitivePackage(
  name: string,
  cwd: string,
  reactPath: string | undefined,
): Found | undefined {
  try {
    const reactPkgJson = reactPath
      ? join(cwd, reactPath, 'package.json')
      : createRequire(join(cwd, 'package.json')).resolve('@caustic-ui/react/package.json');
    if (!existsSync(reactPkgJson)) return undefined;
    const pkgJson = createRequire(reactPkgJson).resolve(`@caustic-ui/${name}/package.json`);
    const version = versionOf(pkgJson);
    if (!version) return undefined;
    return { version, path: dirname(pkgJson), source: 'transitive' };
  } catch {
    return undefined;
  }
}

/** The range the nearest package.json declares for a package. */
function declared(name: string, cwd: string): string | undefined {
  for (const dir of ancestors(cwd)) {
    const pkg = readJson(join(dir, 'package.json'));
    if (!pkg) continue;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const deps = pkg[field];
      if (typeof deps === 'object' && deps !== null && `@caustic-ui/${name}` in deps) {
        const range = Object.entries(deps).find(([k]) => k === `@caustic-ui/${name}`)?.[1];
        if (typeof range === 'string') return range;
      }
    }
    return undefined;
  }
  return undefined;
}

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

/** Digest of a folder: every file's relative path and bytes, in path order. */
function folderDigest(dir: string): string {
  const hash = createHash('sha256');
  const walk = (d: string) => {
    for (const name of readdirSync(d).toSorted()) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else hash.update(relative(dir, full)).update('\0').update(readFileSync(full)).update('\0');
    }
  };
  walk(dir);
  return hash.digest('hex');
}

function skillVersion(dir: string): string | undefined {
  const head = readFileSync(join(dir, 'SKILL.md'), 'utf8').split('---')[1] ?? '';
  return /^version:\s*"?([^"\n]+)"?\s*$/m.exec(head)?.[1]?.trim();
}

/** The skill folder this CLI ships (packages/catalog/skills/caustic in the monorepo, or skills/ inside @caustic-ui/catalog). */
export function bundledSkill(): string | undefined {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const dir of ancestors(here)) {
    const monorepo = join(dir, 'packages/catalog/skills/caustic');
    if (existsSync(join(monorepo, 'SKILL.md'))) return monorepo;
  }
  try {
    const pkgSkill = join(skillsDir(), 'caustic');
    if (existsSync(join(pkgSkill, 'SKILL.md'))) return pkgSkill;
  } catch {
    /* @caustic-ui/catalog skills not resolvable */
  }
  for (const dir of ancestors(here)) {
    const packed = join(dir, 'skills/caustic');
    if (existsSync(join(packed, 'SKILL.md'))) return packed;
  }
  return undefined;
}

const SKILL_DIRS = ['.claude/skills/caustic', '.agents/skills/caustic', '.cursor/skills/caustic'];

export type Info = {
  cwd: string;
  cli: { version: string | undefined };
  packages: Record<
    string,
    { installed: string; declared?: string; source: string; path: string } | null
  >;
  catalog: {
    version: string;
    generatedFrom: string;
    components: number;
    archetypes: number;
    /** Where the archetypes come from, when packs are merged over the core ones. */
    archetypeSources?: ArchetypeSource[];
    digest: string;
    path: string | undefined;
  };
  ir: {
    dsFingerprint: string;
    version: string;
    generatedFrom: string;
  } | null;
  tokens: { designVersion: string; name: string; package: string | null; semanticTokens: number };
  icons: {
    count: number;
    solidCount: number;
    importPath: string;
    categories: number;
    domains: number;
    command: string;
  } | null;
  skill: {
    path: string;
    version: string | null;
    digest: string;
    bundledDigest: string | null;
    upToDate: boolean | null;
  } | null;
};

export function collectInfo(
  catalog: Catalog,
  catalogPath: string | undefined,
  cwd: string,
  origin: ArchetypeOrigins = {},
): Info {
  const sources = archetypeSources(origin);
  const packages: Info['packages'] = {};
  for (const name of PACKAGES) {
    const found = findPackage(name, cwd);
    const range = declared(name, cwd);
    packages[`@caustic-ui/${name}`] = found
      ? {
          installed: found.version,
          ...(range ? { declared: range } : {}),
          source: found.source,
          path: relative(cwd, found.path) || '.',
        }
      : null;
  }
  const reactRelPath = packages['@caustic-ui/react']?.path;
  for (const transitiveName of ['tokens', 'icons'] as const) {
    const key = `@caustic-ui/${transitiveName}`;
    if (!packages[key]) {
      const found = findTransitivePackage(transitiveName, cwd, reactRelPath);
      if (found) {
        const range = declared(transitiveName, cwd);
        packages[key] = {
          installed: found.version,
          ...(range ? { declared: range } : {}),
          source: found.source,
          path: relative(cwd, found.path) || '.',
        };
      }
    }
  }
  let ir: Info['ir'] = null;
  const irPath = bundleFile('ir-fingerprint.json');
  if (irPath) {
    try {
      const fp = loadIrFingerprint(irPath);
      ir = {
        dsFingerprint: fp.dsFingerprint,
        version: fp.version,
        generatedFrom: fp.generatedFrom,
      };
    } catch {
      /* ignore unreadable fingerprint bundle */
    }
  }
  let icons: Info['icons'] = null;
  const iconsBundlePath = bundleFile('icons.json');
  if (iconsBundlePath) {
    try {
      const b = loadIcons(iconsBundlePath);
      icons = {
        count: b.count,
        solidCount: b.icons.filter((ic) => ic.hasSolid).length,
        importPath: b.importPath,
        categories: b.categories.length,
        domains: b.domains.length,
        command: run('icons <query>'),
      };
    } catch {
      /* ignore unreadable icons bundle */
    }
  }
  let skill: Info['skill'] = null;
  for (const dir of ancestors(cwd)) {
    const hit = SKILL_DIRS.map((d) => join(dir, d)).find((d) => existsSync(join(d, 'SKILL.md')));
    if (!hit) continue;
    const bundled = bundledSkill();
    const digest = folderDigest(hit);
    const bundledDigest = bundled ? folderDigest(bundled) : null;
    skill = {
      path: relative(cwd, hit) || '.',
      version: skillVersion(hit) ?? null,
      digest,
      bundledDigest,
      upToDate: bundledDigest === null ? null : bundledDigest === digest,
    };
    break;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const cliPkg = [...ancestors(here)]
    .map((d) => join(d, 'package.json'))
    .find((f) => readJson(f)?.name === '@caustic-ui/cli');
  return {
    cwd,
    cli: { version: cliPkg ? versionOf(cliPkg) : undefined },
    packages,
    catalog: {
      version: catalog.version,
      generatedFrom: catalog.generatedFrom,
      components: Object.keys(catalog.components).length,
      archetypes: catalog.archetypes?.length ?? 0,
      ...(sources.length > 1 ? { archetypeSources: sources } : {}),
      digest:
        catalogPath && existsSync(catalogPath)
          ? `sha256:${sha256(readFileSync(catalogPath))}`
          : 'unknown',
      path: catalogPath,
    },
    ir,
    tokens: {
      designVersion: catalog.semantic?.version ?? 'unknown',
      name: catalog.semantic?.name ?? 'unknown',
      package: packages['@caustic-ui/tokens']?.installed ?? null,
      semanticTokens: Object.keys(catalog.semantic?.tokens ?? {}).length,
    },
    icons,
    skill,
  };
}

export function infoLines(i: Info): string[] {
  const lines = [`caustic ${i.cli.version ?? '(unknown version)'} in ${i.cwd}`, '', 'packages:'];
  for (const [name, p] of Object.entries(i.packages))
    lines.push(
      `  ${name.padEnd(17)} ${p ? `${p.installed}${p.declared ? ` (declared ${p.declared})` : ''}, ${p.source} ${p.path}` : 'not installed'}`,
    );
  lines.push(
    '',
    `catalog: ${i.catalog.version}, ${i.catalog.components} components, ${i.catalog.archetypes} archetypes${i.catalog.archetypeSources ? ` (${sourcesText(i.catalog.archetypeSources)})` : ''}`,
    `  built from ${i.catalog.generatedFrom}`,
    `  digest ${i.catalog.digest.slice(0, 19)}${i.ir ? `, ir ${i.ir.dsFingerprint}` : ''}`,
  );
  lines.push(
    '',
    `tokens: ${i.tokens.name} ${i.tokens.designVersion}, ${i.tokens.semanticTokens} semantic tokens${i.tokens.package ? `, package ${i.tokens.package}` : ', package not installed'}`,
  );
  if (i.icons) {
    lines.push(
      '',
      `icons: ${i.icons.count} MIT icons (${i.icons.solidCount} Optical Solid, ${i.icons.categories} categories, ${i.icons.domains} domains) from ${i.icons.importPath}`,
      `  search with \`${i.icons.command}\` (never hand-code inline <svg>)`,
    );
  }
  if (i.skill)
    lines.push(
      '',
      `skill: ${i.skill.path}, ${i.skill.version ? `version ${i.skill.version}, ` : ''}digest sha256:${i.skill.digest.slice(0, 12)}${i.skill.upToDate === null ? '' : i.skill.upToDate ? ', matches the skill this CLI ships' : `, differs from the skill this CLI ships (${run('init --force')} updates it)`}`,
    );
  else lines.push('', `skill: not installed (${run('init')} installs it)`);
  lines.push(
    '',
    `next: ${run('discover')}; ${run('archetypes --family <f>')}; ${run('find "<need>"')}; ${run('icons <query>')}`,
  );
  return lines;
}

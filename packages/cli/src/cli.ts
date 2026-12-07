// `caustic`: query the Caustic component catalog and check code against it. Every command takes --json.
// Exit codes: 0 ok, 1 bad usage or unknown id (closest ids printed), 2 the catalog (or check input) could not be read.
import { cpSync, existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Catalog, CatalogComponent, CatalogProp } from '@caustic-ui/catalog';
import { closest, parseArgs, str, UsageError, type Parsed } from './args.ts';
import {
  archetypesLines,
  composeLines,
  loadGraphForCli,
  parseSlotFlags,
  queryOptionsFromParsed,
  runArchetypesQuery,
  runCompose,
} from './archetypes.ts';
import { discover, discoverLines, SCOPES, type ScopeFilter } from './discover.ts';
import { find } from './find.ts';
import {
  TOKEN_USE,
  bundledSkill,
  catalogFile,
  collectInfo,
  contextFile,
  grammarDomainMarkdown,
  grammarDomainNames,
  infoLines,
  readGrammarJson,
  readGrammarMarkdown,
  resolveGrammarDomain,
} from './info.ts';
import { promptCommand } from './prompt.ts';
import { planFor, planLines } from './plan.ts';
import { run } from './run.ts';
import { component, DEPTHS, showData, type Depth } from './show.ts';
import { MCP_RUN, detectClients, parseClient, writeClient, type ClientResult } from './client.ts';
import { FontError, detectFontMode, formatFontsLines, parseFontMode, runFonts } from './fonts.ts';
import { assertTheme, valuesCommand } from './values.ts';
import {
  INIT_FLAGS,
  REGISTRY_COMMANDS,
  initProject,
  registryCommand,
} from './registry/commands.ts';

class CatalogError extends Error {}

const NEXT: readonly (readonly [string, string])[] = [
  [run('discover'), 'compact directory of core components + Hop 0 Archetype Super-Graph'],
  [run('archetypes --family <f>'), 'Hop 1 filter & graph traversal across archetypes'],
  [run('compose <id1> <id2…>'), 'Hop 2 multi-band / slot-tree blueprint + transition rules'],
  [
    run('plan "<requirement>"'),
    'compose Grammar Archetypes + category-grouped components for a screen',
  ],
  [run('find "<need>"'), 'route a need to fitting components'],
  [run('show <id…> --depth api'), 'full Root + Compound Sub-part props, variants, and guidance'],
  [run('tokens | grammar'), 'the tokens and 7-domain design grammar'],
  [run('prompt <id>'), 'a ready prompt that installs and fits a component'],
  [run('info'), 'installed versions, catalog digest, tokens and skill'],
  [run('check <files…>'), 'check code against the tokens and the component API'],
];

/** Usage lines of the help text: the command to run (after the package prefix) and, when it needs one, a description. */
const USAGE: readonly (readonly [string, string?])[] = [
  ['', 'status and next commands'],
  [
    'discover [--scope core|studio|all] [--category c]',
    'compact map of components and Hop 0 Archetype Super-Graph',
  ],
  [
    'archetypes [--tier t] [--family f] [--topology k] [--surface m] [--density d] [--scroll s] [--after id] [--before id] [--inside id] [--slot s] [--q text] [--limit n]',
    'Hop 1 faceted filter and graph-neighbor walk over the Archetype Knowledge Graph',
  ],
  [
    'compose [--root id] <id…> [--slot name=id1,id2 | --slot host.name=id] (repeatable or `;`-separated)',
    'Hop 2 assemble multi-band or nested archetypes with transitions, rhythm checks, and layout primitives',
  ],
  ['list [--tree] [--scope core|studio|all] [--category c]'],
  ['find "<need>" [--scope core|studio|all] [--category c] [--limit n]'],
  [
    'show <id…> [--depth brief|api|full]',
    'Root and Compound Sub-part props, guidance, and consider',
  ],
  [
    'tokens [group] [--values [--theme light|dark]]',
    '--values: semantic colors with light and dark values',
  ],
  [
    'grammar [domain]',
    'the design grammar (markdown, or --json for the typed schema; domain: boundary, spatial, sizing, typography, geometry, composition, page-layout)',
  ],
  [
    'prompt <id> [--no-source] [--registry dir]',
    'one prompt that installs and fits a component with its source',
  ],
  [
    'plan "<requirement>"',
    'match Grammar Archetypes + category-grouped components and install commands',
  ],
  [
    'mcp',
    'run the local MCP server on stdio (discover_components, list_archetypes, compose_archetypes, list_components, find_components, component_info, docs, prompt, tokens, grammar, check, plan, info)',
  ],
  [
    'fonts [cdn|local|next|system] [--dir path] [--force]',
    'configure Geist and SUIT Variable fonts (auto-detects Electron, Next.js, or web)',
  ],
  ['info', 'installed versions, catalog digest, tokens and skill'],
  ['docs <guide>', 'the bundled guide as plain text (the same text the Caustic block points to)'],
  ['check <files…> [--rules a,b] [--github] [--advisory] [--list-rules]'],
  [
    'init [--dir path] [--force] [--no-skill] [--no-client] [--target dir] [--alias a] [--css file] [--registry url] [--fonts cdn|local|next|system]',
    'install the caustic skill (default .claude/skills/caustic), write caustic.json, and update any detected agent client config (CLAUDE.md, AGENTS.md, .cursor, .vscode)',
  ],
  [
    'init --client claude|agents|cursor|vscode [--dry-run]',
    'write (or refresh) the Caustic block in CLAUDE.md, AGENTS.md or .cursor/rules/caustic.mdc; only the text between the caustic markers is ever replaced; --dry-run prints the diff. claude, cursor and vscode also set caustic in .mcp.json, .cursor/mcp.json or .vscode/mcp.json; other servers stay',
  ],
  [
    'add <id…> [--force] [--install] [--registry location]',
    'copy components (and what they use) from the registry into the app',
  ],
  ['diff [id…]', "show how the app's copies differ from the registry"],
  [
    'update [id…] [--force] [--dry-run] [--install]',
    'bring copies up to date; files you edited are not overwritten without --force',
  ],
];

const HELP = [
  'caustic: the Caustic component catalog for agents',
  '',
  'usage',
  ...USAGE.flatMap(([cmd, what]) => {
    const usage = `  ${run(cmd).trimEnd()}`;
    return what ? [usage, `      ${what}`] : [usage];
  }),
  '',
  'Every command takes --json.',
  'exit: 0 ok, 1 bad usage or unknown id, 2 catalog or input unreadable',
].join('\n');

// ---- catalog ----

/** The two fields every command reads first. The rest of catalog.json is the generated file, taken as written. */
function isCatalog(v: unknown): v is Catalog {
  return typeof v === 'object' && v !== null && 'components' in v && Boolean(v.components);
}

function loadCatalog(): Catalog {
  const path = catalogFile();
  try {
    if (!path) throw new Error('Cannot resolve @caustic-ui/catalog/catalog.json');
    const catalog: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (!isCatalog(catalog)) throw new Error('not a Caustic catalog');
    return catalog;
  } catch (e) {
    throw new CatalogError(
      `catalog unreadable${path ? ` (${path})` : ''}: ${e instanceof Error ? e.message : String(e)}. In the Caustic repo run \`pnpm catalog\`; otherwise reinstall @caustic-ui/cli.`,
    );
  }
}

// ---- helpers ----

const out = (lines: string[]) => process.stdout.write(`${lines.join('\n')}\n`);
const json = (v: unknown) => process.stdout.write(`${JSON.stringify(v, null, 2)}\n`);
const pad = (s: string, n: number) => s.padEnd(n);
const width = (xs: string[]) => Math.max(0, ...xs.map((x) => x.length));
const valueList = (values: string[], dflt?: unknown) =>
  values.map((v) => (v === dflt ? `${v}*` : v)).join(' | ');
const fmtDefault = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));
/** Orders `Object.entries` pairs by key in code-unit order, the order `Array#sort()` gives strings. */
const byKey = ([a]: [string, unknown], [b]: [string, unknown]): number =>
  a < b ? -1 : a > b ? 1 : 0;

function oneOf(kind: string, value: string, allowed: string[]): string {
  if (allowed.includes(value)) return value;
  throw new UsageError(`unknown ${kind} "${value}"`, closest(value, allowed));
}

// ---- commands ----

function parseScope(value: string): ScopeFilter {
  const hit = SCOPES.find((s) => s === value);
  if (!hit) throw new UsageError(`unknown scope "${value}"`, [...SCOPES]);
  return hit;
}

function status(catalog: Catalog, asJson: boolean) {
  const comps = Object.values(catalog.components);
  const coreCount = comps.filter((c) => c.scope === 'core').length;
  const data = {
    version: catalog.version,
    generatedFrom: catalog.generatedFrom,
    components: comps.length,
    coreComponents: coreCount,
    studioComponents: comps.length - coreCount,
    categories: [...new Set(comps.map((c) => c.category))].toSorted(),
    archetypes: catalog.archetypes?.length ?? 0,
    tokens: Object.fromEntries(
      Object.entries(catalog.tokens).map(([g, names]) => [g, names.length]),
    ),
    next: NEXT.map(([command, what]) => ({ command, what })),
  };
  if (asJson) return json(data);
  const w = width(NEXT.map((n) => n[0]));
  return out([
    `Caustic catalog ${data.version}, ${data.components} components (${data.coreComponents} core, ${data.studioComponents} studio), ${data.archetypes} archetypes`,
    `import { … } from '@caustic-ui/react'   (${data.generatedFrom})`,
    '',
    'next:',
    ...NEXT.map(([cmd, what]) => `  ${pad(cmd, w)}  ${what}`),
  ]);
}

function discoverCmd(catalog: Catalog, p: Parsed, asJson: boolean) {
  const scopeArg = str(p.flags.scope);
  const scope: ScopeFilter = scopeArg ? parseScope(scopeArg) : 'core';
  const categories = [
    ...new Set(Object.values(catalog.components).map((c) => c.category)),
  ].toSorted();
  const categoryArg = str(p.flags.category);
  const category = categoryArg && oneOf('category', categoryArg, categories);
  const res = discover(catalog, { scope, ...(category ? { category } : {}) });
  if (asJson) return json(res);
  return out(discoverLines(res));
}

function list(catalog: Catalog, p: Parsed, asJson: boolean) {
  let comps = Object.values(catalog.components);
  const scopeArg = str(p.flags.scope);
  const scope = scopeArg ? parseScope(scopeArg) : undefined;
  const categories = [...new Set(comps.map((c) => c.category))].toSorted();
  const categoryArg = str(p.flags.category);
  const category = categoryArg && oneOf('category', categoryArg, categories);
  if (scope && scope !== 'all') comps = comps.filter((c) => c.scope === scope);
  if (category) comps = comps.filter((c) => c.category === category);
  const filters = [scope && `scope ${scope}`, category && `category ${category}`]
    .filter(Boolean)
    .join(', ');

  if (p.flags.tree) {
    const tree: Record<string, string[]> = {};
    for (const c of comps) (tree[c.category] ??= []).push(c.id);
    for (const ids of Object.values(tree)) ids.sort();
    if (asJson) return json({ filters: filters || null, count: comps.length, tree });
    const lines = [`${comps.length} components${filters ? ` (${filters})` : ''}, by category`];
    for (const [cat, ids] of Object.entries(tree).toSorted(byKey)) {
      lines.push('', `${cat} (${ids.length})`);
      for (const id of ids) {
        const c = catalog.components[id];
        if (!c) throw new Error(`the tree lists "${id}", which is not in the catalog`);
        lines.push(`  - ${c.id} (${c.name}): ${c.intent}`);
      }
    }
    lines.push('', `next: ${run('show <id> --depth api')}; ${run('find "<need>"')}`);
    return out(lines);
  }

  comps.sort((a, b) => a.id.localeCompare(b.id));
  if (asJson)
    return json({
      filters: filters || null,
      count: comps.length,
      components: comps.map((c) => ({
        id: c.id,
        name: c.name,
        scope: c.scope,
        category: c.category,
        intent: c.intent,
      })),
    });
  const wId = width(comps.map((c) => c.id));
  const wName = width(comps.map((c) => c.name));
  const wCategory = width(comps.map((c) => c.category));
  return out([
    `${comps.length} components${filters ? ` (${filters})` : ''}`,
    ...comps.map(
      (c) => `${pad(c.id, wId)}  ${pad(c.name, wName)}  ${pad(c.category, wCategory)}  ${c.intent}`,
    ),
    `next: ${run('show <id> --depth api')}; ${run('list --tree')}`,
  ]);
}

function findCmd(catalog: Catalog, p: Parsed, asJson: boolean) {
  const query = p.positionals.join(' ').trim();
  if (!query)
    throw new UsageError(`find needs a need in words: ${run('find "pick one of a few modes"')}`);
  const categories = [
    ...new Set(Object.values(catalog.components).map((c) => c.category)),
  ].toSorted();
  const categoryArg = str(p.flags.category);
  const category = categoryArg && oneOf('category', categoryArg, categories);
  const scopeArg = str(p.flags.scope);
  const scope = scopeArg ? parseScope(scopeArg) : undefined;
  const limitArg = str(p.flags.limit);
  const limit = limitArg ? Number(limitArg) : 8;
  if (!Number.isInteger(limit) || limit < 1)
    throw new UsageError(`--limit must be a positive integer, got "${limitArg}"`);
  const r = find(catalog, query, {
    ...(category ? { category } : {}),
    ...(scope ? { scope } : {}),
    limit,
  });
  if (asJson) return json(r);
  const lines = [`find "${query}"${category ? ` (category: ${category})` : ''}`];
  if (!r.results.length) {
    lines.push(`no match. Try other words, \`${run('discover')}\`, or \`${run('list --tree')}\`.`);
    return out(lines);
  }
  const wId = width(r.results.map((x) => x.id));
  r.results.forEach((x, i) =>
    lines.push(
      `${String(i + 1).padStart(2)}. ${pad(x.id, wId)}  ${x.name} (${x.category})`,
      `      ${x.intent}`,
    ),
  );
  if (r.alsoConsider.length) {
    lines.push('also consider:');
    for (const a of r.alsoConsider) lines.push(`  - ${a.id}: ${a.when} (from ${a.from})`);
  }
  lines.push(
    `next: ${run(
      `show ${r.results
        .slice(0, 2)
        .map((x) => x.id)
        .join(' ')} --depth api`,
    )}`,
  );
  return out(lines);
}

/** The bundled docs in @caustic-ui/catalog. Keys are the names `caustic docs` takes. */
const DOC_FILES: Record<string, string> = {
  guide: 'guide.md',
};

function docs(p: Parsed, asJson: boolean) {
  const names = Object.keys(DOC_FILES);
  const name = p.positionals[0];
  if (!name) throw new UsageError(`docs needs a name: ${run(`docs <${names.join('|')}>`)}`, names);
  const file = DOC_FILES[name];
  if (!file)
    throw new UsageError(
      `unknown doc "${name}"; use one of ${names.join(', ')}`,
      closest(name, names),
    );
  const path = contextFile(file);
  if (!path)
    throw new CatalogError(
      `${file} is missing from the installed @caustic-ui/catalog; reinstall @caustic-ui/cli`,
    );
  const text = readFileSync(path, 'utf8');
  if (asJson) json({ name, file, text });
  else process.stdout.write(text);
}

function compactGrammarForJson(grammar: ReturnType<typeof readGrammarJson>) {
  const comp = grammar.domains.composition;
  const archetypes = Array.isArray(comp?.archetypes) ? comp.archetypes : [];
  if (archetypes.length <= 20) return grammar;
  const byFamily: Record<string, number> = {};
  for (const a of archetypes) {
    if (typeof a === 'object' && a !== null && 'family' in a && typeof a.family === 'string') {
      byFamily[a.family] = (byFamily[a.family] ?? 0) + 1;
    }
  }
  return {
    ...grammar,
    domains: {
      ...grammar.domains,
      composition: {
        ...comp,
        archetypeCount: archetypes.length,
        archetypeFamilyCounts: byFamily,
        archetypeLookup: run('archetypes --family <f>'),
        archetypes: undefined,
      },
    },
  };
}

function grammarCmd(p: Parsed, asJson: boolean): void {
  let grammar;
  try {
    grammar = readGrammarJson();
  } catch (e) {
    throw new CatalogError(e instanceof Error ? e.message : String(e));
  }
  const compact = compactGrammarForJson(grammar);
  const arg = p.positionals[0];
  if (!arg) {
    if (asJson) {
      json(compact);
      return;
    }
    let md: string;
    try {
      md = readGrammarMarkdown();
    } catch (e) {
      throw new CatalogError(e instanceof Error ? e.message : String(e));
    }
    process.stdout.write(md);
    return;
  }
  const domain = oneOf('grammar domain', arg, grammarDomainNames(grammar));
  const resolved = resolveGrammarDomain(compact, domain);
  if (!resolved) throw new CatalogError(`grammar domain "${domain}" is missing`);
  if (asJson) {
    json(resolved.section);
    return;
  }
  let md: string;
  try {
    md = readGrammarMarkdown();
  } catch (e) {
    throw new CatalogError(e instanceof Error ? e.message : String(e));
  }
  const title = typeof resolved.section.title === 'string' ? resolved.section.title : domain;
  try {
    process.stdout.write(grammarDomainMarkdown(md, title));
  } catch (e) {
    throw new CatalogError(e instanceof Error ? e.message : String(e));
  }
}

function formatPropEntry(k: string, v: CatalogProp, full: boolean): string[] {
  const type = v.values
    ? valueList(v.values, typeof v.default === 'string' ? v.default : undefined)
    : v.type;
  const dflt = v.default !== undefined && !v.values ? ` = ${fmtDefault(v.default)}` : '';
  const deprecated = v.deprecated || /^deprecated/i.test(v.description) ? '  (deprecated)' : '';
  const lines = [`  ${k}${v.required ? '' : '?'}: ${type}${dflt}${deprecated}`];
  if (full && v.description && !deprecated) lines.push(`      ${v.description}`);
  return lines;
}

function showText(c: CatalogComponent, depth: Depth): string[] {
  const lines = [`${c.name} (${c.id}), ${c.category}, scope: ${c.scope}`, c.intent, c.import];
  const parts = c.parts.filter((p) => p.slot);
  const extra = c.parts.filter((p) => !p.slot);
  if (parts.length)
    lines.push(
      `parts: ${parts.map((p) => `${p.name}${p.parent ? ` (in ${p.parent})` : ''}`).join(', ')}`,
    );
  if (extra.length) lines.push(`also exported: ${extra.map((p) => p.name).join(', ')}`);
  if (depth === 'brief') return lines;

  const full = depth === 'full';
  const rootProps = Object.entries(c.exportProps?.[c.name] ?? {});
  if (rootProps.length) {
    lines.push(`props of ${c.name}:`);
    for (const [k, v] of rootProps) lines.push(...formatPropEntry(k, v, full));
  }
  const partMap = new Map(c.parts.map((p) => [p.name, p]));
  for (const [exp, map] of Object.entries(c.exportProps ?? {})) {
    if (exp === c.name) continue;
    const entries = Object.entries(map);
    if (!entries.length) continue;
    const meta = partMap.get(exp);
    lines.push(`part props of ${exp}${meta?.parent ? ` (in ${meta.parent})` : ''}:`);
    for (const [k, v] of entries) lines.push(...formatPropEntry(k, v, full));
  }
  if (c.labelRequired)
    lines.push('a11y: needs an accessible name (aria-label, aria-labelledby or label)');
  const flags = [
    c.flags.floating && 'floating (may take a shadow)',
    c.flags.agent && 'agent (may use orb, shimmer, spectrum-*)',
    c.flags.field && 'field (owns its focus)',
  ].filter(Boolean);
  if (flags.length) lines.push(`flags: ${flags.join(', ')}`);
  if (c.pairs.length) lines.push(`pairs with: ${c.pairs.join(', ')}`);
  if (c.consider.length)
    lines.push('also consider:', ...c.consider.map((k) => `  - ${k.id}: ${k.when}`));
  if (c.guidance.length) lines.push('guidance:', ...c.guidance.map((g) => `  - ${g}`));
  if (!full) return lines;

  if (parts.length)
    lines.push(
      'anatomy:',
      ...parts.map(
        (p) => `  ${p.name} [${p.slot}${p.required ? '' : ', optional'}]: ${p.description}`,
      ),
    );
  return lines;
}

function show(catalog: Catalog, p: Parsed, asJson: boolean) {
  if (!p.positionals.length)
    throw new UsageError(`show needs at least one id: ${run('show button tabs --depth api')}`);
  const depthArg = str(p.flags.depth) ?? 'brief';
  const depth = DEPTHS.find((d): d is Depth => d === depthArg);
  if (!depth)
    throw new UsageError(
      `--depth must be brief, api or full, got "${depthArg}"`,
      closest(depthArg, DEPTHS),
    );
  const comps = p.positionals.map((id) => component(catalog, id));
  const [first] = comps;
  if (asJson)
    return json(
      comps.length === 1 && first ? showData(first, depth) : comps.map((c) => showData(c, depth)),
    );
  const blocks = comps.map((c) => showText(c, depth).join('\n'));
  const next =
    depth === 'brief'
      ? `next: ${run(`show ${comps.map((c) => c.id).join(' ')} --depth api`)}`
      : depth === 'api'
        ? `next: --depth full for prop descriptions and part anatomy`
        : `next: ${run('check <file>')} after writing the code`;
  return out([blocks.join('\n\n---\n\n'), next]);
}

function tokensCmd(catalog: Catalog, p: Parsed, asJson: boolean) {
  const theme = assertTheme(str(p.flags.theme));
  if (theme)
    throw new UsageError(`--theme requires --values (e.g. ${run('tokens --values --theme dark')})`);
  const arg = p.positionals[0];
  if (!arg) {
    if (asJson)
      return json(
        Object.fromEntries(
          Object.entries(catalog.tokens).map(([g, names]) => [
            g,
            { use: TOKEN_USE[g] ?? '', count: names.length, names },
          ]),
        ),
      );
    const w = width(Object.keys(catalog.tokens));
    return out([
      'token groups (the theme resets every Tailwind namespace: only these names compile)',
      ...Object.entries(catalog.tokens).map(
        ([g, names]) =>
          `${pad(g, w)}  ${String(names.length).padStart(3)}  ${TOKEN_USE[g] ?? ''}\n${' '.repeat(w + 7)}e.g. ${names.slice(0, 6).join(' ')}`,
      ),
      'no literal colours or lengths (hairlines 0.5px–2px and var(--cs-*) are fine), no dark: variant, no /alpha modifiers',
      `next: ${run('tokens <group>')}`,
    ]);
  }
  const group = oneOf('token group', arg, Object.keys(catalog.tokens));
  const names = catalog.tokens[group];
  if (!names) throw new Error(`token group "${group}" is listed in the catalog but has no names`);
  if (asJson) return json({ group, use: TOKEN_USE[group] ?? '', names });
  const lines = [`${group} (${names.length}): ${TOKEN_USE[group] ?? ''}`, names.join('  ')];
  if (group === 'font')
    lines.push(
      `next: ${run('fonts')}   (configure Geist and SUIT Variable for web, Next.js, Electron/offline, or system)`,
    );
  return out(lines);
}

async function checkCmd(catalog: Catalog, p: Parsed, asJson: boolean): Promise<number> {
  const rules = str(p.flags.rules)
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!p.positionals.length && !p.flags['list-rules'])
    throw new UsageError(`check needs files: ${run('check src/App.tsx')}`);
  const { check } = await import('./check/index.ts');
  return check(
    p.positionals,
    {
      ...(rules ? { rules } : {}),
      json: asJson,
      github: Boolean(p.flags.github),
      advisory: Boolean(p.flags.advisory),
      listRules: Boolean(p.flags['list-rules']),
      cwd: process.cwd(),
    },
    catalog,
  );
}

// ---- dispatch ----

// ---- init: copy the skill into the consumer project ----

/** The skill ships inside the package (skills/, copied at prepack); in the repo it is packages/catalog/skills/caustic. */
function skillSource(): string {
  const found = bundledSkill();
  if (!found) throw new CatalogError('the caustic skill is missing from this install');
  return found;
}

/** One status line per file a client write touched: the instruction file and, for claude and cursor, the MCP config. */
function clientFileLines(r: ClientResult): string[] {
  return [r, ...(r.mcp ? [r.mcp] : [])].map(
    (f) => `${f.changed ? (f.created ? 'created' : 'updated') : 'already up to date:'} ${f.file}`,
  );
}

async function init(p: Parsed, asJson: boolean) {
  const clientArg = str(p.flags.client);
  const client = clientArg ? parseClient(clientArg) : undefined;
  const fontsArg = str(p.flags.fonts);
  const fontMode = fontsArg ? parseFontMode(fontsArg) : undefined;
  if (p.flags['dry-run'] && !client)
    throw new UsageError(`--dry-run needs --client: ${run('init --client claude --dry-run')}`);
  const cwd = resolve(str(p.flags.cwd) ?? '.');
  if (client && p.flags['dry-run']) {
    const r = writeClient(cwd, client, { dryRun: true });
    if (asJson) return json({ dryRun: true, ...r });
    const files = [r, ...(r.mcp ? [r.mcp] : [])];
    return out(
      files.flatMap((f) => {
        const head = f.changed
          ? `would ${f.created ? 'create' : 'update'} ${f.file}:`
          : `${f.file} is already up to date`;
        return f.diff ? [head, f.diff] : [head];
      }),
    );
  }
  // Check the client files before anything is written. A damaged file (bad JSON, broken markers) then leaves the project
  // untouched: no skill, no caustic.json, no instruction file.
  if (client) writeClient(cwd, client, { dryRun: true });
  const targets = client ? [client] : p.flags['no-client'] ? [] : detectClients(cwd);
  const skillClient = client ?? targets[0];
  // With --client, an existing caustic.json is kept so the command can be run again to refresh the block and skill.
  const defaultSkillDir =
    skillClient === 'cursor'
      ? '.cursor/skills/caustic'
      : skillClient === 'agents'
        ? '.agents/skills/caustic'
        : '.claude/skills/caustic';
  const target = resolve(cwd, str(p.flags.dir) ?? defaultSkillDir);
  const targetRel = relative(cwd, target) || '.';
  const skill = !p.flags['no-skill'];
  if (client && existsSync(join(cwd, 'caustic.json')) && !p.flags.force) {
    const sourceDir = skill ? skillSource() : undefined;
    const hadSkill = existsSync(target);
    let syncedSkill = false;
    if (skill && sourceDir) {
      cpSync(sourceDir, target, { recursive: true, force: true });
      syncedSkill = true;
    }
    const r = writeClient(cwd, client);
    const fontResult = fontMode
      ? await runFonts({ mode: fontMode, cwd, force: Boolean(p.flags.force) })
      : undefined;
    if (asJson)
      return json({
        kept: ['caustic.json'],
        ...(syncedSkill ? { installed: target } : {}),
        ...r,
        ...(fontResult ? { fonts: fontResult } : {}),
      });
    return out([
      ...clientFileLines(r),
      ...(syncedSkill
        ? [`${hadSkill ? 'updated' : 'installed'} the caustic skill in ${targetRel}`]
        : []),
      'caustic.json already exists and was kept (pass --force to rewrite it)',
      ...(fontResult ? formatFontsLines(fontResult) : []),
    ]);
  }
  if (existsSync(join(cwd, 'caustic.json')) && !p.flags.force) {
    throw new UsageError(
      'caustic.json already exists; pass --force to replace it (the record of installed items is kept)',
    );
  }
  const sourceDir = skill ? skillSource() : undefined;
  if (skill && existsSync(target) && !p.flags.force)
    throw new UsageError(
      `${targetRel} already exists; pass --force to replace it (or --no-skill to write only caustic.json)`,
    );
  for (const c of targets) writeClient(cwd, c, { dryRun: true });
  const project = await initProject(p, cwd);
  if (skill && sourceDir) cpSync(sourceDir, target, { recursive: true, force: true });
  const { dir, alias, css, registry } = project.config;
  const writtenList = targets.map((c) => writeClient(cwd, c));
  const written = writtenList[0];
  const fontResult = fontMode
    ? await runFonts({ mode: fontMode, cwd, force: Boolean(p.flags.force) })
    : undefined;
  const recommended = fontMode ? undefined : detectFontMode(cwd);
  if (asJson)
    return json({
      installed: skill ? target : undefined,
      file: project.path,
      config: project.config,
      ...(writtenList.length === 1 && written ? { client: written } : {}),
      ...(writtenList.length > 1 ? { clients: writtenList } : {}),
      ...(fontResult
        ? { fonts: fontResult }
        : recommended
          ? {
              recommendedFonts: {
                mode: recommended.mode,
                reason: recommended.reason,
                command: run(`fonts ${recommended.mode}`),
              },
            }
          : {}),
    });
  return out([
    ...writtenList.flatMap(clientFileLines),
    ...(skill ? [`installed the caustic skill in ${targetRel}`] : []),
    `wrote caustic.json (folder ${dir}, ${alias ? `alias ${alias}` : 'relative imports'}, css ${css}, registry ${registry})`,
    ...(!targets.length
      ? [
          `hint: run \`${run('init --client claude|agents|cursor|vscode')}\` to wire agent instructions and MCP`,
        ]
      : []),
    ...(fontResult
      ? formatFontsLines(fontResult)
      : recommended
        ? [
            `fonts: ${recommended.mode} recommended (${recommended.reason}) — run \`${run(`fonts ${recommended.mode}`)}\``,
          ]
        : []),
    `next: ${run('add <id…>')}   (copy components into the app)   or   ${run('').trimEnd()}   (status and the commands to run)`,
  ]);
}

type StartMcp = (catalog: Catalog, cwd: string) => Promise<void>;

/** `caustic mcp` serves on stdio. The MCP SDK is an optional peer of @caustic-ui/cli, so when it is missing the command says
 *  how to run it and exits 2; any other failure to load the server is rethrown. */
async function mcpCommand(catalog: Catalog): Promise<number> {
  let startMcp: StartMcp;
  try {
    ({ startMcp } = await import('./mcp.ts'));
  } catch (e) {
    if (!(e instanceof Error && e.message.includes('@modelcontextprotocol/sdk'))) throw e;
    console.error(
      `${run('mcp')} needs @modelcontextprotocol/sdk, which is not installed. Run it with: ${MCP_RUN}`,
    );
    return 2;
  }
  await startMcp(catalog, process.cwd());
  return 0;
}

const COMMANDS: Record<string, { bools: string[]; values: string[] }> = {
  discover: { bools: [], values: ['scope', 'category'] },
  archetypes: {
    bools: [],
    values: [
      'tier',
      'family',
      'topology',
      'surface',
      'density',
      'scroll',
      'after',
      'before',
      'inside',
      'slot',
      'q',
      'limit',
    ],
  },
  compose: { bools: [], values: ['root', 'slot'] },
  list: { bools: ['tree'], values: ['scope', 'category'] },
  find: { bools: [], values: ['scope', 'category', 'limit'] },
  show: { bools: [], values: ['depth'] },
  tokens: { bools: ['values'], values: ['theme'] },
  grammar: { bools: [], values: [] },
  prompt: { bools: ['no-source'], values: ['registry'] },
  plan: { bools: [], values: [] },
  mcp: { bools: [], values: [] },
  fonts: { bools: ['force'], values: ['dir', 'cwd'] },
  docs: { bools: [], values: [] },
  info: { bools: [], values: [] },
  check: { bools: ['github', 'advisory', 'list-rules'], values: ['rules'] },
  init: {
    bools: ['force', 'dry-run', 'no-client', ...INIT_FLAGS.bools],
    values: ['dir', 'client', 'fonts', ...INIT_FLAGS.values],
  },
  add: { bools: [...REGISTRY_COMMANDS.add.bools], values: [...REGISTRY_COMMANDS.add.values] },
  diff: { bools: [...REGISTRY_COMMANDS.diff.bools], values: [...REGISTRY_COMMANDS.diff.values] },
  update: {
    bools: [...REGISTRY_COMMANDS.update.bools],
    values: [...REGISTRY_COMMANDS.update.values],
  },
  help: { bools: [], values: [] },
};

export async function main(argv: string[]): Promise<number> {
  const first = argv[0];
  const isCommand = first !== undefined && !first.startsWith('-');
  const name = isCommand ? first : '';
  const spec = name ? COMMANDS[name] : { bools: [], values: [] };
  let asJson = argv.includes('--json');
  try {
    if (!spec)
      throw new UsageError(`unknown command "${name}"`, closest(name, Object.keys(COMMANDS)));
    const p = parseArgs(
      isCommand ? argv.slice(1) : argv,
      ['json', 'help', ...spec.bools],
      spec.values,
    );
    asJson = Boolean(p.flags.json);
    if (p.flags.help || name === 'help') {
      out([HELP]);
      return 0;
    }
    if (name === 'init') {
      await init(p, asJson);
      return 0;
    }
    if (name === 'fonts') {
      if (p.positionals.length > 1)
        throw new UsageError(`unexpected "${p.positionals[1]}"`, [
          'cdn',
          'local',
          'next',
          'system',
        ]);
      const modeArg = p.positionals[0];
      const mode = modeArg ? parseFontMode(modeArg) : undefined;
      const result = await runFonts({
        mode,
        cwd: resolve(str(p.flags.cwd) ?? '.'),
        dir: str(p.flags.dir),
        force: Boolean(p.flags.force),
      });
      if (asJson) json(result);
      else out(formatFontsLines(result));
      return 0;
    }
    if (name === 'add' || name === 'diff' || name === 'update')
      return await registryCommand(name, p);
    if (name === 'docs') {
      docs(p, asJson);
      return 0;
    }
    if (name === 'grammar') {
      grammarCmd(p, asJson);
      return 0;
    }
    const catalog = loadCatalog();
    switch (name) {
      case '':
        if (p.positionals.length) throw new UsageError(`unexpected "${p.positionals[0]}"`);
        status(catalog, asJson);
        return 0;
      case 'discover':
        discoverCmd(catalog, p, asJson);
        return 0;
      case 'archetypes': {
        const graph = loadGraphForCli(catalog);
        const res = runArchetypesQuery(graph, queryOptionsFromParsed(p));
        if (asJson) json(res);
        else out(archetypesLines(res, graph));
        return 0;
      }
      case 'compose': {
        const graph = loadGraphForCli(catalog);
        const slotFlags = p.multiFlags?.slot ?? [];
        const slots = slotFlags.length ? parseSlotFlags(slotFlags) : undefined;
        const rootArg = str(p.flags.root);
        const result = runCompose(catalog, graph, {
          ...(rootArg ? { root: rootArg } : {}),
          ...(p.positionals.length ? { ids: p.positionals } : {}),
          ...(slots && Object.keys(slots).length > 0 ? { slots } : {}),
        });
        if (asJson) json(result);
        else out(composeLines(result));
        return result.ok ? 0 : 1;
      }
      case 'list':
        list(catalog, p, asJson);
        return 0;
      case 'find':
        findCmd(catalog, p, asJson);
        return 0;
      case 'show':
        show(catalog, p, asJson);
        return 0;
      case 'tokens':
        if (p.flags.values) valuesCommand(catalog, p, asJson);
        else tokensCmd(catalog, p, asJson);
        return 0;
      case 'prompt':
        promptCommand(catalog, p, asJson);
        return 0;
      case 'mcp':
        return await mcpCommand(catalog);
      case 'plan': {
        const plan = planFor(catalog, p.positionals.join(' '));
        if (asJson) json(plan);
        else out(planLines(plan));
        return 0;
      }
      case 'info': {
        const info = collectInfo(catalog, catalogFile(), process.cwd());
        if (asJson) json(info);
        else out(infoLines(info));
        return 0;
      }
      case 'check':
        return await checkCmd(catalog, p, asJson);
    }
    return 0;
  } catch (e) {
    if (e instanceof UsageError) {
      if (asJson) json({ error: e.message, suggestions: e.suggestions });
      else
        console.error(
          `caustic: ${e.message}${e.suggestions.length ? `\n  closest: ${e.suggestions.join(', ')}` : ''}\n  see: ${run('help')}`,
        );
      return 1;
    }
    if (e instanceof CatalogError || e instanceof FontError) {
      if (asJson) json({ error: e.message });
      else console.error(`caustic: ${e.message}`);
      return 2;
    }
    throw e;
  }
}

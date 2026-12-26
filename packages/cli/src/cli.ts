// `caustic`: query the Caustic component catalog and check code against it. Every command takes --json.
// Exit codes: 0 ok, 1 bad usage or unknown id (closest ids printed), 2 the catalog (or check input) could not be read.
import { cpSync, existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import {
  GRAMMAR_DOMAIN_IDS,
  HAIRLINE_LENGTHS_LIST,
  getMacroMap,
  loadCatalog as loadCatalogFromFile,
  type Catalog,
} from '@caustic-ui/catalog';
import { grammarChanges, grammarForApp } from './app-theme/grammar.ts';
import { loadAppTheme } from './app-theme/index.ts';
import { closest, parseArgs, str, UsageError, type Parsed } from './args.ts';
import {
  ArchetypeOverlayError,
  GONE_FILTERS,
  archetypeData,
  archetypeLines,
  archetypesData,
  archetypesLines,
  composeLines,
  loadArchetypesForCli,
  parseSlotFlags,
  queryOptionsFromParsed,
  runArchetypesQuery,
  runCompose,
} from './archetypes.ts';
import type { ArchetypeSet } from './blueprint.ts';
import { discover, discoverLines, SCOPES, type ScopeFilter } from './discover.ts';
import { find } from './find.ts';
import {
  TOKEN_USE,
  bundledSkill,
  catalogFile,
  collectInfo,
  compactGrammar,
  contextFile,
  grammarDomainMarkdown,
  grammarDomainNames,
  infoLines,
  readGrammarJson,
  readGrammarMarkdown,
  resolveGrammarDomain,
} from './info.ts';
import { archetypeSources, sourcesText } from './origin.ts';
import { promptCommand } from './prompt.ts';
import { choiceLines, choicesOf, opensChoices } from './choose.ts';
import { planFor, planLines } from './plan.ts';
import { run } from './run.ts';
import { componentOrArchetype, DEPTHS, showData, showText, type Depth } from './show.ts';
import { MCP_RUN, detectClients, parseClient, writeClient, type ClientResult } from './client.ts';
import {
  FONT_MODES,
  FontError,
  detectFontMode,
  formatFontsLines,
  parseFontMode,
  runFonts,
} from './fonts.ts';
import {
  IconsError,
  formatIconsLines,
  parseIconsLimit,
  queryIconsFromBundle,
  tryReadIconsBundle,
} from './icons.ts';
import { assertTheme, valuesCommand } from './values.ts';
import {
  INIT_FLAGS,
  REGISTRY_COMMANDS,
  initProject,
  registryCommand,
} from './registry/commands.ts';

class CatalogError extends Error {}

const NEXT: readonly (readonly [string, string])[] = [
  [
    run('plan "<requirement>"'),
    'the frame, the sections and what to put in every slot of them, for a requirement',
  ],
  [run('discover'), 'every frame, section, module and core component in one line each'],
  [run('show <id…>'), 'an archetype in full with its method, or a component'],
  [
    run('compose <id…> --slot <slot>=<id>'),
    'your own choice of archetypes and components, and what does not fit',
  ],
  [run('find "<need>"'), 'route a need to fitting components'],
  [run('icons [query]'), 'search 331 MIT icons in @caustic-ui/react/icons (never hand-code <svg>)'],
  [run('show <id…> --depth api'), 'full Root + Compound Sub-part props, variants, and guidance'],
  [run('tokens | grammar'), `the tokens and ${GRAMMAR_DOMAIN_IDS.length}-domain design grammar`],
  [run('prompt <id>'), 'a ready prompt that installs and fits a component'],
  [run('info'), 'installed versions, catalog digest, tokens and skill'],
  [run('check <files…>'), 'check code against the tokens and the component API'],
  [run('audit <url>'), 'measure the running app in a browser: alignment, focus, outlines'],
];

/** Usage lines of the help text: the command to run (after the package prefix) and, when it needs one, a description. */
const USAGE: readonly (readonly [string, string?])[] = [
  ['', 'status and next commands'],
  [
    'discover [--scope core|studio|all] [--category c]',
    'every frame, section, module and component in one line each',
  ],
  [
    'archetypes [--unit frame|section|module] [--place page|pane|overlay] [--family f] [--surface m] [--density d] [--scroll s] [--after id] [--before id] [--inside id] [--slot s] [--q text] [--limit n]',
    'every archetype by what it is best for, or the ones that match: by what they are, by what goes before or after them, or by the slot they can stand in',
  ],
  [
    'compose [--root id] <id…> [--slot name=id1,id2 | --slot host.name=id] (repeatable or `;`-separated)',
    'put archetypes and components together: the layout, what parts neighbours, and what does not fit (a slot takes a section, a module or a component: --slot data-grid=table)',
  ],
  ['list [--tree] [--scope core|studio|all] [--category c]'],
  ['find "<need>" [--scope core|studio|all] [--category c] [--limit n]'],
  [
    'icons [query] [--category c] [--domain d] [--solid] [--limit n]',
    'search 331 MIT icons in @caustic-ui/react/icons (omit query for category/domain summary)',
  ],
  [
    'show <id…> [--depth brief|api|full]',
    'a component (Root and Compound Sub-part props, guidance, and consider), or an archetype (layout, picks for its slots, why it has this shape, what to keep and vary)',
  ],
  [
    'tokens [group] [--values [--theme light|dark]]',
    '--values: semantic colors, elevation (shadow), motion, and IR numeric scales (scales)',
  ],
  [
    'grammar [domain]',
    `the design grammar (markdown, or --json for the typed schema; domain: ${GRAMMAR_DOMAIN_IDS.join(', ')})`,
  ],
  [
    'prompt <id> [--no-source] [--registry dir]',
    'one prompt that installs and fits a component with its source',
  ],
  [
    'plan "<requirement>" [--use id1,id2]',
    'a frame when the request needs one, the sections, and for every slot what to put there, why, and what else fits; when its words pick nothing, the list to choose from by meaning. --use plans the archetypes you chose',
  ],
  [
    'mcp',
    'run the local MCP server on stdio (discover_components, list_archetypes, compose_archetypes, list_components, find_components, find_icons, component_info, docs, prompt, tokens, fonts, grammar, check, audit, plan, info)',
  ],
  [
    'fonts [cdn|local|next|system] [--dir path] [--force]',
    'configure Geist and SUIT Variable fonts (auto-detects Electron, Next.js, or web)',
  ],
  ['info', 'installed versions, catalog digest, tokens and skill'],
  ['docs <guide>', 'the bundled guide as plain text (the same text the Caustic block points to)'],
  ['check <files…> [--rules a,b] [--github] [--advisory] [--list-rules]'],
  [
    'audit <url> [--viewport WxH]… [--theme light|dark|both] [--route path]… [--rules a,b] [--advisory]',
    'open a running app and measure row alignment, resize handles, focus rings, nested outlines, hidden navigation and colour area, at 1440x900 or at each --viewport; needs playwright; only reads and presses Tab',
  ],
  [
    'audit [url] --cdp <address> [--viewport WxH]… [--rules a,b] [--advisory]',
    'measure the page a running browser has open (the tab with that url, or the only one), for example --cdp http://127.0.0.1:9222; it is not reloaded, themed or closed; needs playwright 1.60',
  ],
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

function loadCatalog(): Catalog {
  const path = catalogFile();
  try {
    if (!path) throw new Error('Cannot resolve @caustic-ui/catalog/catalog.json');
    return loadCatalogFromFile(path);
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

function status({ catalog, origin, graph }: ArchetypeSet, asJson: boolean) {
  const sources = archetypeSources(origin);
  const comps = Object.values(catalog.components);
  const coreCount = comps.filter((c) => c.scope === 'core').length;
  const iconsBundle = tryReadIconsBundle();
  const icons = iconsBundle
    ? {
        count: iconsBundle.count,
        solidCount: iconsBundle.icons.filter((i) => i.hasSolid).length,
        importPath: iconsBundle.importPath,
        categories: iconsBundle.categories.length,
        domains: iconsBundle.domains.length,
        command: run('icons <query>'),
      }
    : null;
  const data = {
    version: catalog.version,
    generatedFrom: catalog.generatedFrom,
    components: comps.length,
    coreComponents: coreCount,
    studioComponents: comps.length - coreCount,
    categories: [...new Set(comps.map((c) => c.category))].toSorted(),
    archetypes: graph.totalArchetypes,
    archetypeUnits: getMacroMap(graph).unitCounts,
    ...(icons ? { icons } : {}),
    tokens: Object.fromEntries(
      Object.entries(catalog.tokens).map(([g, names]) => [g, names.length]),
    ),
    next: NEXT.map(([command, what]) => ({ command, what })),
  };
  if (asJson) return json(data);
  const w = width(NEXT.map((n) => n[0]));
  return out([
    `Caustic catalog ${data.version}, ${data.components} components (${data.coreComponents} core, ${data.studioComponents} studio), ${data.archetypes} archetypes${sources.length > 1 ? ` (${sourcesText(sources)})` : ''}${icons ? `, ${icons.count} MIT icons` : ''}`,
    `import { … } from '@caustic-ui/react'   (${data.generatedFrom})`,
    ...(icons
      ? [
          `import { … } from '${icons.importPath}'   (${icons.count} MIT icons — search with \`${icons.command}\`; never hand-code inline <svg>)`,
        ]
      : []),
    '',
    'next:',
    ...NEXT.map(([cmd, what]) => `  ${pad(cmd, w)}  ${what}`),
  ]);
}

function discoverCmd(set: ArchetypeSet, p: Parsed, asJson: boolean) {
  const { catalog } = set;
  const scopeArg = str(p.flags.scope);
  const scope: ScopeFilter = scopeArg ? parseScope(scopeArg) : 'core';
  const categories = [
    ...new Set(Object.values(catalog.components).map((c) => c.category)),
  ].toSorted();
  const categoryArg = str(p.flags.category);
  const category = categoryArg && oneOf('category', categoryArg, categories);
  const res = discover(set, { scope, ...(category ? { category } : {}) });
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

function iconsCmd(p: Parsed, asJson: boolean): void {
  const query = p.positionals.join(' ').trim() || undefined;
  const category = str(p.flags.category);
  const domain = str(p.flags.domain);
  const solid = Boolean(p.flags.solid);
  const limit = parseIconsLimit(str(p.flags.limit));
  const res = queryIconsFromBundle({
    ...(query ? { query } : {}),
    ...(category ? { category } : {}),
    ...(domain ? { domain } : {}),
    ...(solid ? { solid } : {}),
    ...(limit !== undefined ? { limit } : {}),
  });
  if (asJson) json(res);
  else out(formatIconsLines(res));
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

function grammarCmd(p: Parsed, asJson: boolean): void {
  let grammar;
  try {
    grammar = readGrammarJson();
  } catch (e) {
    throw new CatalogError(e instanceof Error ? e.message : String(e));
  }
  const compact = compactGrammar(grammar, 'cli');
  const { theme: app, note } = loadAppTheme(process.cwd());
  if (note !== undefined) console.error(`caustic: ${note}`);
  const changes = app ? grammarChanges(app) : [];
  const appData = app && changes.length ? { appTheme: { files: app.files, values: changes } } : {};
  const print = (md: string) => process.stdout.write(app ? grammarForApp(md, app) : md);
  const arg = p.positionals[0];
  if (!arg) {
    if (asJson) {
      json({ ...compact, ...appData });
      return;
    }
    let md: string;
    try {
      md = readGrammarMarkdown();
    } catch (e) {
      throw new CatalogError(e instanceof Error ? e.message : String(e));
    }
    print(md);
    return;
  }
  const domain = oneOf('grammar domain', arg, grammarDomainNames(compact));
  const resolved = resolveGrammarDomain(compact, domain);
  if (!resolved) throw new CatalogError(`grammar domain "${domain}" is missing`);
  if (asJson) {
    json({ ...resolved.section, ...appData });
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
    print(grammarDomainMarkdown(md, title));
  } catch (e) {
    throw new CatalogError(e instanceof Error ? e.message : String(e));
  }
}

function show(set: ArchetypeSet, p: Parsed, asJson: boolean) {
  if (!p.positionals.length)
    throw new UsageError(`show needs at least one id: ${run('show button tabs --depth api')}`);
  const depthArg = str(p.flags.depth) ?? 'brief';
  const depth = DEPTHS.find((d): d is Depth => d === depthArg);
  if (!depth)
    throw new UsageError(
      `--depth must be brief, api or full, got "${depthArg}"`,
      closest(depthArg, DEPTHS),
    );
  const found = p.positionals.map((id) => componentOrArchetype(set.catalog, id));
  if (asJson) {
    const data = found.map((f) =>
      'archetype' in f ? archetypeData(set, f.archetype) : showData(f.component, depth),
    );
    return json(data.length === 1 ? data[0] : data);
  }
  const blocks = found.map((f) =>
    ('archetype' in f ? archetypeLines(set, f.archetype) : showText(f.component, depth)).join('\n'),
  );
  const comps = found.flatMap((f) => ('component' in f ? [f.component.id] : []));
  const [archetype] = found.flatMap((f) => ('archetype' in f ? [f.archetype.id] : []));
  const next = !comps.length
    ? `next: ${run(`compose ${archetype ?? ''}`)}; ${run('show <component> --depth api')} for each pick`
    : depth === 'brief'
      ? `next: ${run(`show ${comps.join(' ')} --depth api`)}`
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
      `no literal colours or lengths (hairlines ${HAIRLINE_LENGTHS_LIST[0] ?? '0.5px'}–${HAIRLINE_LENGTHS_LIST[HAIRLINE_LENGTHS_LIST.length - 1] ?? '2px'} and var(--cs-*) are fine), no dark: variant, no /alpha modifiers`,
      `next: ${run('tokens <group>')}; ${run('tokens --values')}; ${run('tokens --values scales')}`,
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

async function auditCmd(p: Parsed, asJson: boolean): Promise<number> {
  const [url, extra] = p.positionals;
  const { audit, AUDIT_THEMES, NO_ADDRESS } = await import('./audit/index.ts');
  const cdp = str(p.flags.cdp);
  if (url === undefined && cdp === undefined) throw new UsageError(NO_ADDRESS);
  if (extra !== undefined)
    throw new UsageError(`unexpected "${extra}"; name more pages with --route`);
  const themeArg = str(p.flags.theme);
  const theme = AUDIT_THEMES.find((t) => t === themeArg);
  if (themeArg !== undefined && !theme)
    throw new UsageError(
      `--theme must be light, dark or both, got "${themeArg}"`,
      closest(themeArg, AUDIT_THEMES),
    );
  return audit(url, {
    cwd: process.cwd(),
    ...(theme ? { theme } : {}),
    routes: p.multiFlags?.route ?? [],
    rules: p.multiFlags?.rules ?? [],
    viewports: p.multiFlags?.viewport ?? [],
    ...(cdp === undefined ? {} : { cdp }),
    advisory: Boolean(p.flags.advisory),
    json: asJson,
  });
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
      : skillClient === 'agents' || skillClient === 'vscode'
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

const COMMANDS: Record<
  string,
  { bools: string[]; values: string[]; gone?: Readonly<Record<string, string>> }
> = {
  discover: { bools: [], values: ['scope', 'category'] },
  archetypes: {
    bools: [],
    values: [
      'unit',
      'place',
      'family',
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
    gone: GONE_FILTERS,
  },
  compose: { bools: [], values: ['root', 'slot'] },
  list: { bools: ['tree'], values: ['scope', 'category'] },
  find: { bools: [], values: ['scope', 'category', 'limit'] },
  icons: { bools: ['solid'], values: ['category', 'domain', 'limit'] },
  show: { bools: [], values: ['depth'] },
  tokens: { bools: ['values'], values: ['theme'] },
  grammar: { bools: [], values: [] },
  prompt: { bools: ['no-source'], values: ['registry'] },
  plan: { bools: [], values: ['use'] },
  mcp: { bools: [], values: [] },
  fonts: { bools: ['force'], values: ['dir', 'cwd'] },
  docs: { bools: [], values: [] },
  info: { bools: [], values: [] },
  check: { bools: ['github', 'advisory', 'list-rules'], values: ['rules'] },
  audit: { bools: ['advisory'], values: ['theme', 'route', 'rules', 'viewport', 'cdp'] },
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
      spec.gone,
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
        throw new UsageError(`unexpected "${p.positionals[1]}"`, [...FONT_MODES]);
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
    if (name === 'audit') return await auditCmd(p, asJson);
    if (name === 'icons') {
      iconsCmd(p, asJson);
      return 0;
    }
    const catalog = loadCatalog();
    switch (name) {
      case '':
        if (p.positionals.length) throw new UsageError(`unexpected "${p.positionals[0]}"`);
        status(loadArchetypesForCli(catalog), asJson);
        return 0;
      case 'discover':
        discoverCmd(loadArchetypesForCli(catalog), p, asJson);
        return 0;
      case 'archetypes': {
        const set = loadArchetypesForCli(catalog);
        const opts = queryOptionsFromParsed(p);
        const res = runArchetypesQuery(set, opts);
        if (asJson) json(archetypesData(res, set.origin));
        else if (res.total > 0 && opensChoices(opts))
          out([
            ...choiceLines(choicesOf(set, opts)),
            `next: ${run('plan "<requirement>" --use <id,...>')}; ${run('show <id>')}`,
          ]);
        else out(archetypesLines(res, set));
        return 0;
      }
      case 'compose': {
        const slotFlags = p.multiFlags?.slot ?? [];
        const slots = slotFlags.length ? parseSlotFlags(slotFlags) : undefined;
        const rootArg = str(p.flags.root);
        const result = runCompose(loadArchetypesForCli(catalog), {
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
        show(loadArchetypesForCli(catalog), p, asJson);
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
        const plan = planFor(loadArchetypesForCli(catalog), p.positionals.join(' '), {
          use: p.multiFlags?.use?.flatMap((ids) => ids.split(',')),
        });
        if (asJson) json(plan);
        else out(planLines(plan));
        return plan.diagnostics.some((d) => d.severity === 'error') ? 1 : 0;
      }
      case 'info': {
        const set = loadArchetypesForCli(catalog);
        const info = collectInfo(set.catalog, catalogFile(), process.cwd(), set.origin);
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
    if (
      e instanceof CatalogError ||
      e instanceof FontError ||
      e instanceof IconsError ||
      e instanceof ArchetypeOverlayError
    ) {
      if (asJson) json({ error: e.message });
      else console.error(`caustic: ${e.message}`);
      return 2;
    }
    throw e;
  }
}

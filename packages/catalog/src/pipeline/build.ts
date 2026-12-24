// Generates generated/bundles/{agent-index,catalog,docs-catalog,grammar}.json,
// generated/contexts/{grammar,guide}.md,
// skills/caustic/reference/check.md, and src/rules/token-scales.generated.ts.
//   pnpm catalog          write generated outputs (missing entries are listed, not fatal)
//   pnpm catalog:check    write nothing; exit 1 when generated outputs are stale, an entry is invalid,
//                         a component folder has no entry, an entry has no folder, or a note names a prop/event/variant not in code
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { z } from 'zod';
import { AUDIT_RULES } from '../generated/rules/audit-rules.ts';
import { CHECK_RULES } from '../generated/rules/check-rules.ts';
import {
  componentNameProblems,
  wordingProblems,
  wordingSelfCheck,
} from '../generated/rules/wording-linter.ts';
import {
  CatalogEntry,
  type AgentIndex,
  type AgentIndexComponent,
  type Catalog,
  type CatalogComponent,
  type DocsCatalog,
  type DocsCatalogComponent,
} from '../schema/catalog.schema.ts';
import {
  CompositionArchetype,
  type CompositionArchetypeGrammar,
} from '../generated/grammar/archetypes/_schema.ts';
import { isExcludedFromCatalog } from '../specs/catalog-scope.ts';
import { CORE_DESIGN_CONSTITUTION } from '../generated/grammar/constitution.ts';
import { DesignGrammar, designGrammar } from '../generated/grammar/grammar.ts';
import {
  clauseCheckProblems,
  clauseCoverageLine,
  resolvedClauseChecks,
} from '../generated/grammar/clause-checks.ts';
import { grammarNumberProblems } from '../generated/grammar/grammar-values.ts';
import { catalogGuide } from '../specs/guide.ts';
import { markdownFiles } from './emitters/catalog-to-context.emitter.ts';
import { buildArchetypeGraph } from '../generated/rules/archetype-graph-builder.ts';
import {
  validateArchetypeRungs,
  validateArchetypeSpaceRoles,
  validateSl2Rhythm,
} from '../generated/rules/archetype-routing.ts';
import { renderGrammarMarkdown } from './emitters/grammar-to-md.emitter.ts';
import { renderCheckMarkdown } from './emitters/rules-to-check-md.emitter.ts';
import {
  createComponentsProgram,
  deriveComponent,
  hasIndex,
  PrinciplesFile,
  readExportProps,
  sourceFilesOf,
  type ExportApi,
} from './extractors/react-ast.extractor.ts';
import {
  deriveSemantic,
  deriveTokens,
  loadTokensSource,
} from './extractors/token-scales.extractor.ts';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, '..');
const pkgDir = join(srcDir, '..');
const root = join(pkgDir, '..', '..');
const componentsDir = join(root, 'packages/react/src/components');
const tokensDist = join(root, 'packages/tokens/dist');
const iconsMetaFile = join(root, 'packages/icons/src/meta.ts');
const principlesFile = join(root, 'packages/ir/src/foundation/principles.json');
const entriesDir = join(srcDir, 'specs/entries');
const archetypesDir = join(root, 'packages/ir/src/grammar/archetypes');
const checkMdFile = join(pkgDir, 'skills/caustic/reference/check.md');
const bundlesDir = join(pkgDir, 'generated/bundles');
const contextsDir = join(pkgDir, 'generated/contexts');
const distDir = join(pkgDir, 'dist');

const checkMode = process.argv.includes('--check');
const problems: Record<'invalid' | 'missing' | 'orphan', string[]> = {
  invalid: [],
  missing: [],
  orphan: [],
};
const rel = (f: string) => relative(root, f);
const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));
const readJsonFile = (f: string): unknown => JSON.parse(readFileSync(f, 'utf8'));
const Version = z.object({ version: z.string() });
const IconMetaSchema = z.object({
  name: z.string(),
  kebab: z.string(),
  category: z.string(),
  domain: z.string(),
  tags: z.array(z.string()),
  hasSolid: z.boolean(),
});
const IconsMetaModule = z.object({
  iconCount: z.number().int().nonnegative(),
  ICON_CATEGORIES: z.array(z.string()),
  ICON_DOMAINS: z.array(z.string()),
  iconMeta: z.array(IconMetaSchema),
});

const folders = readdirSync(componentsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !isExcludedFromCatalog(d.name))
  .map((d) => d.name)
  .toSorted();

// Unused helper check kept only at module boundary if needed.

const tsFiles = (dir: string, ignoreSpecial: boolean = false) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter(
          (f) => f.endsWith('.ts') && (!ignoreSpecial || (!f.startsWith('_') && f !== 'index.ts')),
        )
        .toSorted()
    : [];

async function loadNamed(file: string, name: string): Promise<unknown> {
  const mod: unknown = await import(pathToFileURL(file).href);
  return typeof mod === 'object' && mod !== null && name in mod
    ? Reflect.get(mod, name)
    : undefined;
}

async function loadAuthored<T extends { id: string }>(
  dir: string,
  schema: z.ZodType<T>,
  kind: string,
  ignoreSpecial: boolean = false,
): Promise<Map<string, T>> {
  const out = new Map<string, T>();
  const files = tsFiles(dir, ignoreSpecial);
  const loaded = await Promise.all(
    files.map(async (file) => {
      try {
        return { value: await loadNamed(join(dir, file), kind) };
      } catch (e) {
        return { error: e };
      }
    }),
  );
  for (const [i, file] of files.entries()) {
    const path = join(dir, file);
    const fileId = file.slice(0, -3);
    const result = loaded[i];
    try {
      if (result === undefined) continue;
      if ('error' in result) throw result.error;
      const parsed = schema.safeParse(result.value);
      if (!parsed.success) {
        problems.invalid.push(
          `${kind} ${rel(path)}: ${parsed.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`).join('; ')}`,
        );
        continue;
      }
      problems.invalid.push(...wordingProblems(`${kind} ${parsed.data.id}`, parsed.data));
      if (parsed.data.id !== fileId) {
        problems.invalid.push(
          `${kind} ${rel(path)}: id "${parsed.data.id}" does not match the file name`,
        );
        continue;
      }
      out.set(parsed.data.id, parsed.data);
    } catch (e) {
      problems.invalid.push(`${kind} ${rel(path)}: ${errorMessage(e)}`);
    }
  }
  return out;
}

function toAgentCatalogComponent(c: DocsCatalogComponent): CatalogComponent {
  return {
    id: c.id,
    name: c.name,
    scope: c.scope,
    category: c.category,
    import: c.import,
    exports: c.exports,
    el: c.el,
    jobs: c.jobs,
    intent: c.intent,
    keywords: c.keywords,
    pairs: c.pairs,
    consider: c.consider,
    guidance: c.guidance,
    labelRequired: c.labelRequired,
    flags: c.flags,
    parts: c.parts,
    exportProps: c.exportProps,
    ...(c.functions?.length ? { functions: c.functions } : {}),
  };
}

function toAgentIndexComponent(c: DocsCatalogComponent): AgentIndexComponent {
  return {
    id: c.id,
    name: c.name,
    scope: c.scope,
    category: c.category,
    jobs: c.jobs,
    intent: c.intent,
    keywords: c.keywords,
    pairs: c.pairs,
    consider: c.consider,
  };
}

async function build() {
  problems.invalid.push(...wordingSelfCheck());
  const entries = await loadAuthored<CatalogEntry>(entriesDir, CatalogEntry, 'entry');
  const known = new Set(folders.filter((id) => hasIndex(componentsDir, id) || entries.has(id)));

  for (const id of folders) {
    if (hasIndex(componentsDir, id) && !entries.has(id)) problems.missing.push(id);
  }
  for (const id of entries.keys()) {
    if (!folders.includes(id)) problems.orphan.push(id);
    else if (!hasIndex(componentsDir, id))
      problems.invalid.push(`entry ${id}: component folder has no index.ts`);
  }
  for (const [id, e] of entries) {
    const bad = [...e.pairs, ...e.consider.map((c) => c.id)].filter((ref) => !known.has(ref));
    if (bad.length) problems.invalid.push(`entry ${id}: unknown component ids ${bad.join(', ')}`);
    if (e.consider.some((c) => c.id === id) || e.pairs.includes(id))
      problems.invalid.push(`entry ${id}: refers to itself`);
  }

  const authoredArchetypes = await loadAuthored<CompositionArchetypeGrammar>(
    archetypesDir,
    CompositionArchetype,
    'archetype',
    true,
  );
  const parsedGrammar = DesignGrammar.safeParse(designGrammar);
  if (!parsedGrammar.success) {
    problems.invalid.push(
      `grammar: ${parsedGrammar.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`).join('; ')}`,
    );
  }
  const grammar = parsedGrammar.success ? parsedGrammar.data : designGrammar;
  // G-1: every grammar clause names the check that enforces it, or why it is reviewed by eye.
  for (const problem of clauseCheckProblems(grammar))
    problems.invalid.push(`clause checks: ${problem}`);
  // G-2: the grammar names theme tokens, space roles and invariants, never a pixel value a theme could change.
  for (const problem of grammarNumberProblems(grammar))
    problems.invalid.push(`grammar value: ${problem}`);
  process.stderr.write(`grammar ${clauseCoverageLine(grammar)}\n`);
  const grammarArchetypeIds = new Set(grammar.domains.composition.archetypes.map((a) => a.id));
  for (const id of authoredArchetypes.keys()) {
    if (!grammarArchetypeIds.has(id)) {
      problems.invalid.push(
        `archetype ${id}: file exists in packages/ir/src/grammar/archetypes/${id}.ts but is missing from index.ts`,
      );
    }
  }
  for (const id of grammarArchetypeIds) {
    if (!authoredArchetypes.has(id)) {
      problems.invalid.push(
        `archetype ${id}: registered in index.ts but packages/ir/src/grammar/archetypes/${id}.ts is missing`,
      );
    }
  }
  const pairingCodes = new Set(grammar.domains.typography.TL3.pairings.map((p) => p.code));
  const pageWidthTokens = new Set<string>([
    ...grammar.pagePolicies.pageWidths.map((w) => w.token),
    'full',
  ]);
  const measureKeys = new Set(Object.keys(grammar.domains.typography.TL4.measureTokens));
  for (const a of grammar.domains.composition.archetypes) {
    const badPairings = a.typographyPairings.filter((code) => !pairingCodes.has(code));
    if (badPairings.length)
      problems.invalid.push(
        `archetype ${a.id}: unknown typographyPairings ${badPairings.join(', ')}`,
      );
    if (!pageWidthTokens.has(a.pageWidth))
      problems.invalid.push(`archetype ${a.id}: unknown pageWidth "${a.pageWidth}"`);
    if (a.measure !== 'none' && !measureKeys.has(a.measure.replace(/^measure-/, '')))
      problems.invalid.push(`archetype ${a.id}: unknown measure "${a.measure}"`);
    for (const zone of a.zones) {
      if (zone.typography && !pairingCodes.has(zone.typography))
        problems.invalid.push(
          `archetype ${a.id}: zone "${zone.slot}" uses unknown typography "${zone.typography}"`,
        );
      if (
        zone.measure &&
        zone.measure !== 'none' &&
        !measureKeys.has(zone.measure.replace(/^measure-/, ''))
      )
        problems.invalid.push(
          `archetype ${a.id}: zone "${zone.slot}" uses unknown measure "${zone.measure}"`,
        );
    }
    for (const slErr of validateSl2Rhythm(a)) {
      problems.invalid.push(slErr);
    }
    // G-6: every spacing field takes the role of its relationship (SL3).
    problems.invalid.push(...validateArchetypeSpaceRoles(a));
    problems.invalid.push(...validateArchetypeRungs(a, { required: true }));
  }

  const principles = PrinciplesFile.parse(readJsonFile(principlesFile));
  const tokensSource = await loadTokensSource(tokensDist);
  const guide = catalogGuide;

  const ids = [...entries.keys()]
    .filter((id) => folders.includes(id) && hasIndex(componentsDir, id))
    .toSorted();
  const program = createComponentsProgram(componentsDir, ids);
  const apis = readExportProps(program, componentsDir, ids);
  const docsComponents: Record<string, DocsCatalogComponent> = {};
  for (const id of ids) {
    const entry = entries.get(id);
    if (!entry) continue;
    const derived = deriveComponent(
      componentsDir,
      id,
      entry,
      apis.get(id) ?? new Map<string, ExportApi>(),
      known,
      principles,
      program,
    );
    problems.invalid.push(...derived.errors);
    docsComponents[id] = derived.component;
  }

  for (const c of Object.values(docsComponents)) {
    problems.invalid.push(
      ...wordingProblems(`component ${c.id}`, {
        props: c.props,
        exportProps: c.exportProps,
        events: c.events,
        parts: c.parts,
        slots: c.slots,
        variants: c.variants,
        ...(c.functions ? { functions: c.functions } : {}),
      }),
    );
  }
  // G-12: archetype text describes regions of a layout, never a component.
  const componentNames = [...apis.values()].flatMap((exported) => Array.from(exported.keys()));
  for (const a of grammar.domains.composition.archetypes)
    problems.invalid.push(...componentNameProblems(`archetype ${a.id}`, a, componentNames));
  for (const c of Object.values(docsComponents))
    for (const dep of c.uses) docsComponents[dep]?.usedBy.push(c.id);
  for (const c of Object.values(docsComponents)) c.usedBy = c.usedBy.toSorted();

  const components: Record<string, CatalogComponent> = Object.fromEntries(
    Object.entries(docsComponents).map(([id, c]) => [id, toAgentCatalogComponent(c)]),
  );
  const indexComponents: Record<string, AgentIndexComponent> = Object.fromEntries(
    Object.entries(docsComponents).map(([id, c]) => [id, toAgentIndexComponent(c)]),
  );

  const pkg = Version.parse(readJsonFile(join(pkgDir, 'package.json')));
  const reactPkg = Version.parse(readJsonFile(join(root, 'packages/react/package.json')));
  const tokensPkg = Version.parse(readJsonFile(join(root, 'packages/tokens/package.json')));
  const generatedFrom = `@caustic-ui/react ${reactPkg.version}, @caustic-ui/tokens ${tokensPkg.version}`;
  const tokens = deriveTokens(tokensDist);
  const { semantic, errors: semanticErrors } = deriveSemantic(tokensSource);
  problems.invalid.push(...semanticErrors);
  const archetypes = grammar.domains.composition.archetypes;
  const iconsMeta = IconsMetaModule.parse(await import(pathToFileURL(iconsMetaFile).href));
  if (iconsMeta.iconCount !== iconsMeta.iconMeta.length) {
    problems.invalid.push(
      `icons: iconCount (${iconsMeta.iconCount}) does not match iconMeta length (${iconsMeta.iconMeta.length})`,
    );
  }
  const iconsBundle = {
    count: iconsMeta.iconCount,
    importPath: '@caustic-ui/react/icons',
    categories: iconsMeta.ICON_CATEGORIES,
    domains: iconsMeta.ICON_DOMAINS,
    icons: iconsMeta.iconMeta,
  };

  const catalog: Catalog = {
    version: pkg.version,
    generatedFrom,
    archetypes,
    components,
    tokens,
    semantic,
    guide,
  };
  const agentIndex: AgentIndex = {
    version: pkg.version,
    generatedFrom,
    archetypes,
    components: indexComponents,
  };
  const docsCatalog: DocsCatalog = {
    version: pkg.version,
    generatedFrom,
    archetypes,
    components: docsComponents,
    tokens,
    semantic,
    guide,
  };

  problems.invalid.push(
    ...wordingProblems('guide', guide),
    ...wordingProblems(
      'semantic',
      Object.fromEntries(Object.entries(catalog.semantic.tokens).map(([k, v]) => [k, v.use])),
    ),
  );

  const contextFiles = markdownFiles(catalog);
  contextFiles.set('grammar.md', renderGrammarMarkdown(grammar));
  const checkMdText = renderCheckMarkdown(CHECK_RULES, AUDIT_RULES);

  problems.invalid.push(
    ...wordingProblems('grammar', grammar),
    ...wordingProblems('audit rules', AUDIT_RULES),
    ...wordingProblems('constitution', CORE_DESIGN_CONSTITUTION),
    ...wordingProblems('markdown', Object.fromEntries(contextFiles)),
  );

  const archetypeGraph = buildArchetypeGraph(archetypes, pkg.version, generatedFrom);
  if (archetypeGraph.duplicateSignatures.length > 0) {
    for (const dup of archetypeGraph.duplicateSignatures) {
      problems.invalid.push(
        `archetype duplicate structural signature (${dup.signature}): ${dup.ids.join(', ')}`,
      );
    }
  }
  {
    const state = new Map<string, 1 | 2>();
    const stack: string[] = [];
    const seenCycles = new Set<string>();
    const dfs = (nodeId: string): void => {
      state.set(nodeId, 1);
      stack.push(nodeId);
      for (const edge of archetypeGraph.adj.out[nodeId] ?? []) {
        if (edge.kind !== 'contains') continue;
        const next = edge.target;
        const nextState = state.get(next);
        if (nextState === 1) {
          const cycleNodes = stack.slice(stack.indexOf(next));
          const minIdx = cycleNodes.reduce(
            (best, id, idx) => (id < (cycleNodes[best] ?? '') ? idx : best),
            0,
          );
          const canonical = [...cycleNodes.slice(minIdx), ...cycleNodes.slice(0, minIdx)];
          const key = canonical.join('->');
          if (!seenCycles.has(key)) {
            seenCycles.add(key);
            problems.invalid.push(
              `archetype cyclic contains relation: ${[...canonical, canonical[0]].join(' -> ')}`,
            );
          }
        } else if (nextState === undefined) {
          dfs(next);
        }
      }
      stack.pop();
      state.set(nodeId, 2);
    };
    for (const nodeId of Object.keys(archetypeGraph.adj.out)) {
      if (state.get(nodeId) === undefined) dfs(nodeId);
    }
  }

  const bundleFiles = new Map<string, string>([
    ['agent-index.json', `${JSON.stringify(agentIndex, null, 2)}\n`],
    ['archetype-graph.json', `${JSON.stringify(archetypeGraph, null, 2)}\n`],
    ['catalog.json', `${JSON.stringify(catalog, null, 2)}\n`],
    ['docs-catalog.json', `${JSON.stringify(docsCatalog, null, 2)}\n`],
    [
      'grammar.json',
      `${JSON.stringify({ ...grammar, clauseChecks: resolvedClauseChecks() }, null, 2)}\n`,
    ],
    ['icons.json', `${JSON.stringify(iconsBundle, null, 2)}\n`],
  ]);

  return { catalog, bundleFiles, contextFiles, checkMdText };
}

// Unused helper kept out of bundle: verify sourceFilesOf stays used only if needed.
void sourceFilesOf;

const { catalog, bundleFiles, contextFiles, checkMdText } = await build();

const staleIn = (dir: string, outputs: Map<string, string>): string[] =>
  [...outputs]
    .filter(([f, text]) => !existsSync(join(dir, f)) || readFileSync(join(dir, f), 'utf8') !== text)
    .map(([f]) => f);

const staleBundles = staleIn(bundlesDir, bundleFiles);
const staleContexts = staleIn(contextsDir, contextFiles);

const leftoverContexts: string[] = [
  'DESIGN.md',
  'constitution.md',
  'roles',
  'tokens.md',
  'llms-full.txt',
  'llms.txt',
  'components',
].filter((f) => existsSync(join(contextsDir, f)));
const leftoverDist: string[] = existsSync(distDir)
  ? readdirSync(distDir).filter((f) => f !== 'lib')
  : [];

const checkMdStale = !existsSync(checkMdFile) || readFileSync(checkMdFile, 'utf8') !== checkMdText;

const staleLabel = [
  ...staleBundles.map((f) => rel(join(bundlesDir, f))),
  ...staleContexts.map((f) => rel(join(contextsDir, f))),
  ...(checkMdStale ? [rel(checkMdFile)] : []),
  ...leftoverContexts.map((f) => `${rel(join(contextsDir, f))} (no longer generated)`),
  ...leftoverDist.map((f) => `${rel(join(distDir, f))} (must not exist in dist/)`),
];

const report = (label: string, items: string[]) => {
  if (items.length)
    process.stderr.write(
      `${label} (${items.length}):\n${items
        .slice(0, 40)
        .map((i) => `  - ${i}`)
        .join('\n')}${items.length > 40 ? `\n  ... and ${items.length - 40} more` : ''}\n`,
    );
};

report('invalid', problems.invalid);
report(
  'component folders without an entry (add packages/catalog/src/specs/entries/<id>.ts)',
  problems.missing,
);
report('entries without a component folder', problems.orphan);

const count = Object.keys(catalog.components).length;
const totalFiles = bundleFiles.size + contextFiles.size;

if (checkMode) {
  report('stale (run pnpm catalog)', staleLabel);
  const failed =
    problems.invalid.length + problems.missing.length + problems.orphan.length + staleLabel.length >
    0;
  process.stderr.write(
    `${
      failed
        ? 'catalog:check failed'
        : `catalog:check ok (${count} components, ${totalFiles} generated files)`
    }\n`,
  );
  process.exit(failed ? 1 : 0);
}

for (const f of leftoverContexts) rmSync(join(contextsDir, f), { recursive: true, force: true });
for (const f of leftoverDist) rmSync(join(distDir, f), { recursive: true, force: true });
if (checkMdStale) {
  mkdirSync(dirname(checkMdFile), { recursive: true });
  writeFileSync(checkMdFile, checkMdText);
}
for (const f of staleBundles) {
  mkdirSync(dirname(join(bundlesDir, f)), { recursive: true });
  writeFileSync(join(bundlesDir, f), bundleFiles.get(f) ?? '');
}
for (const f of staleContexts) {
  mkdirSync(dirname(join(contextsDir, f)), { recursive: true });
  writeFileSync(join(contextsDir, f), contextFiles.get(f) ?? '');
}

const wroteCount = staleBundles.length + staleContexts.length + (checkMdStale ? 1 : 0);
const removedCount = leftoverContexts.length + leftoverDist.length;
process.stderr.write(
  `catalog: ${count} components, ${catalog.archetypes.length} archetypes, ${totalFiles} files${wroteCount ? `; wrote ${wroteCount}` : '; up to date'}${removedCount ? `; removed ${removedCount}` : ''}\n`,
);
process.exit(problems.invalid.length + problems.orphan.length ? 1 : 0);

// Drift prevention CI test: verifies Token SSOT <-> generated scales <-> rules-core <-> grammar parity,
// Progressive Disclosure bundle isolation, Compound Sub-part exportProps completeness, and zero doc poisons.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  AGENT_HEADER,
  CHECK_RULES,
  CORE_DESIGN_CONSTITUTION,
  GRAMMAR_DOMAIN_IDS,
  POLAR_CANONICAL_STEPS_PX,
  designGrammar,
  SEMANTIC_GAP_PX,
  loadArchetypeGraph,
  type AgentIndex,
  type DocsCatalog,
} from '@caustic-ui/catalog';
import { causticBlock } from '../src/client.ts';
import { TOKEN_USE } from '../src/info.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const catalog = testCatalog();

/** The `kind` of a space role entry in the built tokens.mjs. */
const kindOf = (spec: unknown): string =>
  typeof spec === 'object' && spec !== null && 'kind' in spec && typeof spec.kind === 'string'
    ? spec.kind
    : '';

void describe('docs and CLI drift guard', () => {
  void it('contains zero legacy spacing, font-semibold, or accent/agent poisons', () => {
    const skillFiles = [
      'packages/catalog/skills/caustic/SKILL.md',
      'packages/catalog/skills/caustic/reference/routing.md',
      'packages/catalog/skills/caustic/reference/composition.md',
      'packages/catalog/skills/caustic/reference/tokens.md',
      'packages/catalog/skills/caustic/reference/critique.md',
      'packages/catalog/skills/caustic/reference/check.md',
    ].map((f) => ({ name: f, text: readFileSync(join(repo, f), 'utf8') }));

    const themeText = readFileSync(join(repo, 'packages/cli/src/check/theme.ts'), 'utf8');
    const allowlist: { fontWeights: string[] } = JSON.parse(
      readFileSync(join(repo, 'packages/tokens/dist/allowlist.json'), 'utf8'),
    );

    assert.equal(existsSync(join(repo, 'DESIGN.md')), false, 'repo-root DESIGN.md removed');
    assert.equal(
      existsSync(join(repo, 'packages/catalog/generated/contexts/DESIGN.md')),
      false,
      'generated/contexts/DESIGN.md removed',
    );
    assert.doesNotMatch(TOKEN_USE.spacing ?? '', /1 step = 4px|\bspace-[xy]-/);
    assert.doesNotMatch(TOKEN_USE.font ?? '', /\|\s*semibold\b/);
    assert.ok(!allowlist.fontWeights.includes('semibold'), 'allowlist.json must exclude semibold');

    for (const f of [
      ...skillFiles,
      {
        name: 'packages/catalog/generated/contexts/grammar.md',
        text: readFileSync(join(repo, 'packages/catalog/generated/contexts/grammar.md'), 'utf8'),
      },
    ]) {
      assert.doesNotMatch(f.text, /1 step = 4px/, f.name);
    }

    assert.ok(catalog.tokens.size?.includes('page-lg'));
    assert.ok(catalog.tokens.size?.includes('measure-prose'));
    assert.doesNotMatch(
      catalog.components['app-shell']?.exportProps.AppShellSidebarTrigger?.variant?.description ??
        '',
      /flat.*inset.*connected/,
    );
    assert.equal(catalog.components.message?.exportProps.MessageCode?.children, undefined);
    assert.ok(catalog.components.tabs?.exportProps.TabsTrigger?.disabled);
    assert.doesNotMatch(
      catalog.components.button?.exportProps.Button?.size?.description ?? '',
      /24, 28, 32, 40\./,
    );

    const graph = loadArchetypeGraph(
      join(repo, 'packages/catalog/generated/bundles/archetype-graph.json'),
    );
    assert.deepEqual(graph.duplicateSignatures, []);

    const tokensSkillFile = skillFiles.find((f) => f.name.endsWith('tokens.md'));
    assert.ok(tokensSkillFile, 'tokens.md skill reference must exist');
    assert.doesNotMatch(tokensSkillFile.text, /`font-semibold` \|/, 'tokens.md Family row');
    assert.doesNotMatch(themeText, /:\s*'(?:accent|agent)'/, 'theme.ts legacy TONE_OF_HUE');
  });

  void it('names grammar domains from the schema, never from a hand-written count or list', () => {
    assert.deepEqual(
      [...GRAMMAR_DOMAIN_IDS],
      [...Object.keys(designGrammar.domains), 'page-layout'],
    );
    const files = [
      'packages/cli/src/cli.ts',
      'packages/cli/src/client.ts',
      'packages/cli/src/mcp.ts',
      'packages/catalog/skills/caustic/SKILL.md',
      'apps/docs/src/pages/agents.tsx',
      'packages/ir/src/grammar/grammar.ts',
    ];
    const handWritten =
      /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ]domains?\b|boundary, spatial, sizing/i;
    const hits = files.filter((f) => handWritten.test(readFileSync(join(repo, f), 'utf8')));
    assert.deepEqual(hits, [], `hand-written domain count or list in: ${hits.join(', ')}`);
  });

  void it('uses bg-fill-selected for active navigation rows instead of bg-surface', () => {
    const navListVariantsText = readFileSync(
      join(repo, 'packages/react/src/components/nav-list/nav-list.variants.ts'),
      'utf8',
    );
    const docsShellText = readFileSync(join(repo, 'apps/docs/src/shell.tsx'), 'utf8');

    assert.match(
      navListVariantsText,
      /bg-fill-selected/,
      'nav-list.variants.ts must use bg-fill-selected for active navigation rows',
    );
    assert.doesNotMatch(
      navListVariantsText,
      /aria-\[current=page\]:bg-surface/,
      'nav-list.variants.ts must not use aria-[current=page]:bg-surface',
    );
    assert.match(
      docsShellText,
      /bg-fill-selected/,
      'apps/docs/src/shell.tsx must use bg-fill-selected for active sidebar rows',
    );
    assert.doesNotMatch(
      docsShellText,
      /aria-\[current=page\]:bg-surface/,
      'apps/docs/src/shell.tsx must not use aria-[current=page]:bg-surface',
    );
    assert.doesNotMatch(
      docsShellText,
      /current\s*\?\s*['"`][^'"`]*\bbg-surface\b/,
      'apps/docs/src/shell.tsx must not use bg-surface for active sidebar rows',
    );
  });

  void it('keeps Light preview stages on bg-surface and enforces canonical component defaults', () => {
    const componentPageText = readFileSync(join(repo, 'apps/docs/src/pages/component.tsx'), 'utf8');
    const docsUiText = readFileSync(join(repo, 'apps/docs/src/ui.tsx'), 'utf8');

    assert.match(
      componentPageText,
      /stageTheme === 'light' \? 'bg-surface' : 'bg-bg'/,
      'Playground stages must render on bg-surface in light theme and bg-bg in dark theme',
    );
    assert.match(
      docsUiText,
      /effectiveTheme === 'light' \? 'bg-surface' : 'bg-bg'/,
      'Specimen inline stage must render on bg-surface in light theme and bg-bg in dark theme',
    );
    assert.match(
      docsUiText,
      /fsTheme === 'light' \? 'bg-surface' : 'bg-bg'/,
      'Specimen fullscreen stage must render on bg-surface in light theme and bg-bg in dark theme',
    );

    assert.equal(catalog.components.button?.exportProps.Button?.radius?.default, 'md');
    assert.equal(catalog.components['icon-button']?.exportProps.IconButton?.radius?.default, 'md');
    assert.equal(catalog.components.pagination?.exportProps.Pagination?.radius?.default, 'md');
    assert.equal(
      catalog.components['toggle-group']?.exportProps.ToggleGroup?.variant?.default,
      'soft',
    );
    assert.equal(catalog.components.calendar?.exportProps.Calendar?.shadow?.default, 'none');
  });

  void it('keeps Token SSOT, rules-core, and grammar SL4 scales aligned', async () => {
    const tokensMod = (await import(join(repo, 'packages/tokens/dist/tokens.mjs'))).default;
    const grammarJson: {
      domains: { spatial: { SL4: { steps: string[]; insetRoles: string[]; gapRoles: string[] } } };
    } = JSON.parse(
      readFileSync(join(repo, 'packages/catalog/generated/bundles/grammar.json'), 'utf8'),
    );
    const { SL4 } = grammarJson.domains.spatial;
    assert.deepEqual([...POLAR_CANONICAL_STEPS_PX], tokensMod.spaceCanonical);
    // The grammar names the size steps and every space role the token build emits, and nothing else.
    assert.deepEqual(
      SL4.steps,
      Object.keys(tokensMod.spaceSemantic).filter((k) => k.startsWith('gap-')),
    );
    const roleKinds = Object.entries<unknown>(tokensMod.spaceRoles).map(
      ([role, spec]): [string, string] => [role, kindOf(spec)],
    );
    // A `both` role (divider) is listed with the insets and with the gaps.
    assert.deepEqual(
      SL4.insetRoles,
      roleKinds.filter(([, kind]) => kind === 'inset' || kind === 'both').map(([role]) => role),
    );
    assert.deepEqual(
      SL4.gapRoles,
      roleKinds.filter(([, kind]) => kind === 'gap' || kind === 'both').map(([role]) => role),
    );
    for (const [k, v] of Object.entries(SEMANTIC_GAP_PX)) {
      assert.equal(tokensMod.spaceSemantic[k], v);
    }
  });

  void it('enforces Progressive Disclosure separation across agent-index, catalog, and docs-catalog', () => {
    const agentIndex: AgentIndex = JSON.parse(
      readFileSync(join(repo, 'packages/catalog/generated/bundles/agent-index.json'), 'utf8'),
    );
    const docsCatalog: DocsCatalog = JSON.parse(
      readFileSync(join(repo, 'packages/catalog/generated/bundles/docs-catalog.json'), 'utf8'),
    );

    assert.equal('recipes' in catalog, false);
    assert.equal('placements' in catalog, false);
    assert.equal('roles' in catalog, false);
    assert.equal('roles' in agentIndex, false);
    assert.ok(catalog.archetypes.length >= 12);
    assert.equal(agentIndex.archetypes.length, catalog.archetypes.length);
    for (const arch of [...catalog.archetypes, ...agentIndex.archetypes]) {
      assert.ok(arch.tier, `${arch.id} missing tier`);
      assert.ok(arch.family, `${arch.id} missing family`);
      assert.ok(arch.topology.kind, `${arch.id} missing topology.kind`);
      assert.ok(arch.pageWidth, `${arch.id} missing pageWidth`);
      assert.ok(arch.density, `${arch.id} missing density`);
      assert.ok(arch.measure, `${arch.id} missing measure`);
      assert.ok(arch.rhythm.sectionGap, `${arch.id} missing rhythm.sectionGap`);
      assert.ok(arch.rhythm.blockGap, `${arch.id} missing rhythm.blockGap`);
      assert.ok(arch.rhythm.lockupGap, `${arch.id} missing rhythm.lockupGap`);
      assert.ok(arch.rhythm.containerPad, `${arch.id} missing rhythm.containerPad`);
      assert.ok(arch.rhythm.dividerRule, `${arch.id} missing rhythm.dividerRule`);
      assert.ok(arch.scrollModel, `${arch.id} missing scrollModel`);
      assert.ok(arch.topology.tracks, `${arch.id} missing topology.tracks`);
      assert.ok(arch.zones.length >= 1, `${arch.id} missing zones`);
      assert.ok(Array.isArray(arch.mixes), `${arch.id} missing mixes`);
      assert.equal(
        Object.hasOwn(arch, 'layoutPrimitives'),
        false,
        `${arch.id} must be vendorless (no layoutPrimitives)`,
      );
      assert.ok(arch.typographyPairings.length > 0, `${arch.id} missing typographyPairings`);
    }

    for (const comp of Object.values(catalog.components)) {
      for (const forbidden of [
        'props',
        'variants',
        'sizes',
        'events',
        'examples',
        'slots',
        'keyboard',
        'pointer',
        'a11y',
        'uses',
        'usedBy',
        'placement',
        'roles',
        'alsoFits',
      ]) {
        assert.equal(
          Object.hasOwn(comp, forbidden),
          false,
          `${comp.id} unexpectedly has ${forbidden}`,
        );
      }
    }

    // Compound Sub-part props are complete in both agent catalog and docs catalog.
    assert.ok(catalog.components.dialog?.exportProps.DialogHeader);
    assert.ok(catalog.components.dialog?.exportProps.DialogTitle);
    assert.ok(catalog.components.tabs?.exportProps.TabsContent);
    assert.ok(catalog.components.button?.exportProps.Button?.disabled);
    assert.ok(Array.isArray(docsCatalog.components.button?.examples));
    assert.ok(Array.isArray(docsCatalog.components.dialog?.slots));
  });

  void it('names spacing by role and sizes by token in the constitution, init block and skill', () => {
    // The only lengths these texts may print are the invariants the grammar fixes, stated next to what they bound.
    const { boundary, sizing, typography } = designGrammar.domains;
    const invariants = [
      { value: boundary.BL1.hairline, context: /hairline|edge|border|stroke/i },
      { value: sizing.SZ2.hitTargetFloor, context: /target/i },
      { value: typography.TL1.minFloor, context: /floor/i },
    ].map(({ value, context }) => ({ length: `${value.value}${value.unit}`, context }));
    const rawStep = /(?<![\w-])(?:gap(?:-[xy])?|p[xytrblse]?)-\d+(?:\.\d+)?(?!\w|\.\d)/g;
    const length = /(?<![\w.])\d+(?:\.\d+)?px\b/g;
    const ladder = /\b0, 4, 8\b/;

    // One narrow allowance: reference/check.md documents token-literal, the rule whose subject is a literal length. Its
    // section may show px lengths inside a code span (`w-[312px]`, the allowed hairline widths), because those are the
    // literals the checker reports or lets pass. Prose there, and every other rule, still names spacing by role.
    const literalRule = 'token-literal';
    const codeSpan = /`[^`]*`/g;
    const reference = 'packages/catalog/skills/caustic/reference';
    const skillFiles = [
      'packages/catalog/skills/caustic/SKILL.md',
      ...readdirSync(join(repo, reference))
        .filter((f) => f.endsWith('.md'))
        .map((f) => `${reference}/${f}`),
    ];
    const texts: { name: string; text: string }[] = [
      { name: 'CORE_DESIGN_CONSTITUTION', text: CORE_DESIGN_CONSTITUTION.join('\n') },
      { name: 'AGENT_HEADER', text: AGENT_HEADER.join('\n') },
      { name: 'init --client block (files)', text: causticBlock('files') },
      { name: 'init --client block (commands, MCP)', text: causticBlock('commands', true) },
      ...skillFiles.map((f) => ({ name: f, text: readFileSync(join(repo, f), 'utf8') })),
    ];

    const hits: string[] = [];
    for (const { name, text } of texts) {
      let rule = '';
      for (const [i, line] of text.split('\n').entries()) {
        const at = `${name}:${i + 1}`;
        rule = /^<!-- rule:([\w-]+) -->$/.exec(line)?.[1] ?? rule;
        const literals = rule === literalRule ? line.replace(codeSpan, '') : line;
        for (const m of line.matchAll(rawStep)) hits.push(`${at}: raw spacing step ${m[0]}`);
        for (const m of literals.matchAll(length)) {
          const ok = invariants.some((inv) => inv.length === m[0] && inv.context.test(line));
          if (!ok) hits.push(`${at}: pixel length ${m[0]}`);
        }
        if (ladder.test(line)) hits.push(`${at}: numeric spacing ladder`);
      }
    }
    assert.deepEqual(
      hits,
      [],
      'name spacing by role (gap-blocks, p-card) and sizes by theme token',
    );
  });

  void it('renders check-rules without double periods and uses v2.0 version mismatch copy', async () => {
    const emitterMod: unknown = await import(
      pathToFileURL(
        join(repo, 'packages/catalog/src/pipeline/emitters/rules-to-check-md.emitter.ts'),
      ).href
    );
    const rulesList: unknown = CHECK_RULES;
    const renderFn =
      typeof emitterMod === 'object' && emitterMod !== null
        ? Reflect.get(emitterMod, 'renderCheckMarkdown')
        : undefined;
    assert.ok(Array.isArray(rulesList));
    assert.equal(typeof renderFn, 'function');
    const mismatch: unknown = rulesList.find(
      (r: unknown) =>
        typeof r === 'object' && r !== null && Reflect.get(r, 'id') === 'cli-version-mismatch',
    );
    assert.ok(typeof mismatch === 'object' && mismatch !== null);
    const why = Reflect.get(mismatch, 'why');
    assert.equal(typeof why, 'string');
    assert.match(String(why), /v2\.0/);
    assert.match(String(why), /mismatched CLI/);
    const md: unknown = typeof renderFn === 'function' ? renderFn(rulesList) : '';
    assert.equal(typeof md, 'string');
    assert.doesNotMatch(String(md), /^Severity: .*\.\.$/m);
  });
});

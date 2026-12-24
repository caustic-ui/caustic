// Top-Down Faceted Archetype Knowledge Graph: build IR integrity, 3-Hop engine, and CLI commands.
//   pnpm -s test:catalog
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  CHECK_RULE_IDS,
  CHECK_RULE_SCOPES,
  UNIT_ARCHETYPES,
  checkRuleIdsByScopes,
  componentNameProblems,
  composeArchetypes,
  getMacroMap,
  loadArchetypeGraph,
  queryArchetypes,
  slotCandidates,
  slotsOf,
  unitProblems,
  wordingProblems,
  type JobsByComponent,
} from '@caustic-ui/catalog';
import {
  ArchetypeOverlayError,
  overlayArchetypePacks,
  runCompose,
  type ArchetypePack,
} from '../src/archetypes.ts';
import { discover, discoverLines } from '../src/discover.ts';
import { graphForCatalog } from '../src/info.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(here, '../src/bin.ts');
const graphPath = join(repo, 'packages/catalog/generated/bundles/archetype-graph.json');
const catalog = testCatalog();
const graph = loadArchetypeGraph(graphPath);

const runCli = (...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: repo,
  });

void describe('compiled archetype-graph.json integrity', () => {
  void it('indexes every catalog archetype with zero duplicate signatures', () => {
    assert.equal(graph.totalArchetypes, catalog.archetypes.length);
    assert.equal(Object.keys(graph.nodes).length, catalog.archetypes.length);
    assert.deepEqual(graph.duplicateSignatures, []);
    for (const a of catalog.archetypes) {
      const node = graph.nodes[a.id];
      assert.ok(node, `missing graph node for ${a.id}`);
      assert.equal(node.tier, a.tier);
      assert.equal(node.family, a.family);
      assert.equal(node.topologyKind, a.topology.kind);
    }
  });

  void it('normalizes contains vs nest-inside directionality without mutual cyclic contains edges', () => {
    const shellOut = graph.adj.out['contextual-product-shell'] ?? [];
    assert.ok(
      shellOut.some(
        (e) =>
          e.target === 'recessed-metric-well' && e.kind === 'contains' && e.slot === 'work-stage',
      ),
      'app-frame contains section in work-stage',
    );
    const metricIn = graph.adj.in['recessed-metric-well'] ?? [];
    assert.ok(
      metricIn.some((e) => e.target === 'contextual-product-shell' && e.kind === 'nested-in'),
      'section sees host app-frame in adj.in as nested-in',
    );
    for (const [hostId, edges] of Object.entries(graph.adj.out)) {
      for (const e of edges) {
        if (e.kind !== 'contains') continue;
        const rev = (graph.adj.out[e.target] ?? []).some(
          (re) => re.kind === 'contains' && re.target === hostId,
        );
        assert.equal(rev, false, `unexpected cyclic contains between ${hostId} and ${e.target}`);
      }
    }
  });
});

void describe('3-Hop Knowledge Graph Engine', () => {
  void it('Hop 0: getMacroMap summarizes all archetypes by tier and Super-Graph family', () => {
    const map = getMacroMap(graph);
    assert.equal(map.totalArchetypes, catalog.archetypes.length);
    assert.ok(map.tierCounts['app-frame'] >= 2);
    assert.ok(map.tierCounts.section >= 8);
    assert.ok(map.families.some((f) => f.family === 'narrative' && f.count >= 1));
    assert.ok(map.families.some((f) => f.family === 'navigation-frame' && f.contains.length > 0));
  });

  void it('Hop 1: queryArchetypes intersects facets and walks graph edges cleanly', () => {
    const byFam = queryArchetypes(graph, { family: 'narrative' });
    assert.ok(byFam.matches.some((m) => m.node.id === 'asymmetric-narrative-chapter'));

    const byTopology = queryArchetypes(graph, { topology: 'bento-grid', surface: 'M3' });
    assert.deepEqual(
      byTopology.matches.map((m) => m.node.id),
      ['concentric-bento-tray'],
    );

    const afterHero = queryArchetypes(graph, { after: 'asymmetric-narrative-chapter' });
    assert.ok(afterHero.matches.some((m) => m.node.id === 'concentric-bento-tray'));

    const insideInspector = queryArchetypes(graph, {
      inside: 'contextual-product-shell',
      slot: 'inspector-pane',
    });
    assert.ok(insideInspector.matches.some((m) => m.node.id === 'chronological-activity-spine'));
    assert.ok(
      !insideInspector.matches.some((m) => m.node.id === 'recessed-metric-well'),
      'inside+slot must not leak incompatible stage edges',
    );

    const byKeywordAndStem = queryArchetypes(graph, { q: 'pricing invoice' });
    assert.ok(
      queryArchetypes(graph, { q: 'pricing' }).matches.some(
        (m) => m.node.id === 'pinned-footer-comparison-grid',
      ),
      'q searches keywords',
    );
    assert.equal(byKeywordAndStem.total, 0);
    const multiTerm = queryArchetypes(graph, { q: 'dashboard telemetry' });
    assert.ok(multiTerm.matches.some((m) => m.node.id === 'recessed-metric-well'));
  });

  void it('Hop 2: composeArchetypes assembles 4-band landing page with derived layoutPrimitives', () => {
    const res = composeArchetypes(catalog, graph, {
      ids: [
        'asymmetric-narrative-chapter',
        'concentric-bento-tray',
        'pinned-footer-comparison-grid',
        'borderless-ruled-flow',
      ],
    });
    assert.equal(res.sequence.length, 4);
    assert.equal(res.transitions.length, 3);
    assert.equal(res.diagnostics.filter((d) => d.severity === 'error').length, 0);
    for (const expectedPrimitive of [
      'page-container',
      'split-layout',
      'bento-grid',
      'auto-grid',
      'separator',
    ]) {
      assert.ok(res.layoutPrimitives.includes(expectedPrimitive), expectedPrimitive);
    }
  });

  void it('Hop 2: validates app-frame slot compatibility and emits rhythm fatigue warnings', () => {
    const nested = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: {
        'work-stage': ['recessed-metric-well', 'filterable-collection-index'],
        'inspector-pane': ['chronological-activity-spine'],
      },
    });
    assert.equal(nested.root?.id, 'contextual-product-shell');
    assert.equal(nested.slots.length, 2);
    assert.equal(nested.diagnostics.filter((d) => d.severity === 'error').length, 0);
    assert.ok(nested.layoutPrimitives.includes('app-shell'));

    const badSlot = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: { 'inspector-pane': ['asymmetric-narrative-chapter'] },
    });
    assert.ok(
      badSlot.diagnostics.some(
        (d) => d.severity === 'error' && d.code === 'compose-slot-incompatible',
      ),
    );

    const fatigued = composeArchetypes(catalog, graph, {
      ids: [
        'pinned-footer-comparison-grid',
        'pinned-footer-comparison-grid',
        'pinned-footer-comparison-grid',
      ],
    });
    assert.ok(fatigued.diagnostics.some((d) => d.code === 'compose-surface-fatigue'));
    assert.ok(fatigued.diagnostics.some((d) => d.code === 'compose-topology-fatigue'));
  });

  void it('supports multi-slot repeatable CLI flags, 2-level dotted slots, section slots without yanking transitions, and exit 1 on errors', () => {
    const multiFlagRes = runCli(
      'compose',
      '--root',
      'contextual-product-shell',
      '--slot',
      'work-stage=recessed-metric-well,filterable-collection-index',
      '--slot',
      'inspector-pane=chronological-activity-spine',
      '--json',
    );
    assert.equal(multiFlagRes.status, 0, multiFlagRes.stderr);
    const multiData: {
      ok: boolean;
      root?: { id: string };
      slots: { slot: string }[];
    } = JSON.parse(multiFlagRes.stdout);
    assert.equal(multiData.ok, true);
    assert.equal(multiData.root?.id, 'contextual-product-shell');
    assert.equal(multiData.slots.length, 2);

    const dottedRes = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: {
        'work-stage': ['recessed-metric-well'],
        'recessed-metric-well.data-grid': ['filterable-collection-index'],
      },
    });
    assert.equal(dottedRes.slots.length, 2);
    assert.equal(dottedRes.slots[1]?.host, 'recessed-metric-well');

    const sectionSlotRes = composeArchetypes(catalog, graph, {
      ids: ['concentric-bento-tray', 'pinned-footer-comparison-grid'],
      slots: { 'focal-tile': ['recessed-metric-well'] },
    });
    assert.equal(sectionSlotRes.sequence.length, 2);
    assert.equal(sectionSlotRes.transitions.length, 1);

    const badSlotCli = runCli(
      'compose',
      '--root',
      'contextual-product-shell',
      '--slot',
      'nope-slot=recessed-metric-well',
    );
    assert.equal(badSlotCli.status, 1);

    const colorValCli = runCli('tokens', 'color', '--values', '--theme', 'light', '--json');
    assert.equal(colorValCli.status, 0, colorValCli.stderr);
    const colorValData: { tokens: Record<string, unknown> } = JSON.parse(colorValCli.stdout);
    assert.ok(colorValData.tokens.surface);

    const firstArch = catalog.archetypes[0];
    assert.ok(firstArch);
    const bigCatalog = {
      ...catalog,
      archetypes: Array.from({ length: 25 }, (_, i) => ({
        ...firstArch,
        id: `synth-${i}`,
      })),
    };
    const bigDisc = discover(bigCatalog);
    assert.equal(bigDisc.totalArchetypes, 25);
    assert.equal(bigDisc.archetypes, undefined);
    assert.equal(bigDisc.archetypeMap?.totalArchetypes, 25);

    const selfNest = composeArchetypes(catalog, graph, {
      ids: ['concentric-bento-tray'],
      slots: { 'focal-tile': ['concentric-bento-tray'] },
    });
    assert.equal(selfNest.ok, false);
    assert.ok(selfNest.diagnostics.some((d) => d.code === 'compose-slot-cycle'));

    const twoLevelCycle = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: {
        'work-stage': ['sticky-rail-workspace'],
        'sticky-rail-workspace.primary-flow': ['master-detail-split'],
        'master-detail-split.detail-canvas': ['sticky-rail-workspace'],
      },
    });
    assert.equal(twoLevelCycle.ok, false);
    assert.ok(twoLevelCycle.diagnostics.some((d) => d.code === 'compose-slot-cycle'));

    const callerSlots: Record<string, string[]> = {};
    composeArchetypes(catalog, graph, {
      ids: ['contextual-product-shell', 'recessed-metric-well'],
      slots: callerSlots,
    });
    assert.deepEqual(callerSlots, {}, 'composeArchetypes must not mutate input.slots');

    const hyphenQ = queryArchetypes(graph, { q: 'bento-grids' });
    assert.ok(hyphenQ.matches.some((m) => m.node.id === 'concentric-bento-tray'));
    assert.equal(queryArchetypes(graph, { q: '-' }).total, 0);

    const frameInSeq = composeArchetypes(catalog, graph, {
      ids: ['recessed-metric-well', 'contextual-product-shell'],
    });
    assert.ok(frameInSeq.diagnostics.some((d) => d.code === 'compose-app-frame-in-sequence'));

    const emptySlotCli = runCli('compose', 'contextual-product-shell', '--slot', ';');
    assert.equal(emptySlotCli.status, 1);
  });

  void it('discover includes Hop 0 archetypeMap and CLI archetypes/compose commands work', () => {
    const disc = discover(catalog, {}, graph);
    assert.ok(disc.archetypeMap);
    const lines = discoverLines(disc).join('\n');
    assert.match(lines, /Archetype Knowledge Graph/);

    const qRes = runCli('archetypes', '--family', 'showcase', '--json');
    assert.equal(qRes.status, 0, qRes.stderr);
    const qData: { matches: { node: { id: string } }[] } = JSON.parse(qRes.stdout);
    assert.ok(qData.matches.some((m) => m.node.id === 'concentric-bento-tray'));

    const cRes = runCli(
      'compose',
      'contextual-product-shell',
      '--slot',
      'work-stage=recessed-metric-well;inspector-pane=chronological-activity-spine',
      '--json',
    );
    assert.equal(cRes.status, 0, cRes.stderr);
    const cData: { root?: { id: string }; slots: { slot: string }[] } = JSON.parse(cRes.stdout);
    assert.equal(cData.root?.id, 'contextual-product-shell');
    assert.equal(cData.slots.length, 2);

    assert.throws(
      () => runCompose(catalog, graph, { ids: ['nope-archetype'] }),
      /unknown archetype/,
    );
  });

  void it('deduplicates dotted/un-dotted slots, defers level-2 slots, flags ids+sequence conflict, emits 1 fatigue warning per streak, warns on [X,X], supports dotted-host-only slots, and checks graph freshness', () => {
    const dedup = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: {
        'work-stage': ['recessed-metric-well'],
        'contextual-product-shell.work-stage': ['filterable-collection-index'],
      },
    });
    assert.equal(dedup.ok, true);
    assert.equal(dedup.slots.length, 1);
    assert.equal(dedup.slots[0]?.archetypes.length, 2);
    assert.equal(dedup.slots[0]?.transitions.length, 1);

    const deferred = composeArchetypes(catalog, graph, {
      root: 'contextual-product-shell',
      slots: {
        'data-grid': ['filterable-collection-index'],
        'work-stage': ['recessed-metric-well'],
      },
    });
    assert.equal(deferred.ok, true);
    assert.equal(deferred.slots.length, 2);
    assert.equal(deferred.slots[1]?.host, 'recessed-metric-well');

    const conflict = composeArchetypes(catalog, graph, {
      ids: ['asymmetric-narrative-chapter'],
      sequence: ['concentric-bento-tray'],
    });
    assert.ok(conflict.diagnostics.some((d) => d.code === 'compose-ids-sequence-conflict'));

    const streak4 = composeArchetypes(catalog, graph, {
      ids: [
        'pinned-footer-comparison-grid',
        'pinned-footer-comparison-grid',
        'pinned-footer-comparison-grid',
        'pinned-footer-comparison-grid',
      ],
    });
    assert.equal(streak4.diagnostics.filter((d) => d.code === 'compose-surface-fatigue').length, 1);
    assert.equal(
      streak4.diagnostics.filter((d) => d.code === 'compose-topology-fatigue').length,
      1,
    );
    assert.equal(
      streak4.diagnostics.filter((d) => d.code === 'compose-duplicate-archetype').length,
      1,
    );

    const dottedOnly = composeArchetypes(catalog, graph, {
      slots: { 'contextual-product-shell.work-stage': ['recessed-metric-well'] },
    });
    assert.equal(dottedOnly.ok, true);
    assert.equal(dottedOnly.root?.id, 'contextual-product-shell');
    assert.equal(dottedOnly.slots.length, 1);

    // graphForCatalog memoizes and detects stale properties even when IDs match
    assert.equal(graphForCatalog(catalog), graphForCatalog(catalog));
    const mutatedArchs = [...catalog.archetypes];
    const targetIdx = mutatedArchs.findIndex((a) => a.id === 'recessed-metric-well');
    const targetArch = mutatedArchs[targetIdx];
    assert.ok(targetArch);
    mutatedArchs[targetIdx] = { ...targetArch, surfaceMode: 'M1' as const };
    const mutated = { ...catalog, archetypes: mutatedArchs };
    const rebuilt = graphForCatalog(mutated);
    assert.equal(rebuilt.nodes['recessed-metric-well']?.surfaceMode, 'M1');

    // Every CheckRule belongs to a scope and every shipped archetype carries sampleQueries
    const scopedRuleUnion = checkRuleIdsByScopes(CHECK_RULE_SCOPES);
    assert.equal(scopedRuleUnion.length, CHECK_RULE_IDS.length);
    for (const arch of catalog.archetypes) {
      assert.ok(
        arch.sampleQueries && arch.sampleQueries.length > 0,
        `Archetype "${arch.id}" must declare at least one sampleQueries entry`,
      );
    }
  });
});

void describe('archetype pack overlay', () => {
  const metricWell = catalog.archetypes.find((a) => a.id === 'recessed-metric-well');
  assert.ok(metricWell, 'fixture archetype recessed-metric-well exists');
  const packArchetype = {
    ...metricWell,
    id: 'pack-metric-well',
    name: 'Pack metric well',
    density: 'compact' as const,
    mixes: [
      {
        with: 'recessed-metric-well',
        relation: 'stack-band' as const,
        boundary: 'space-only' as const,
        note: 'Follows the core metric well.',
      },
    ],
  };
  const pack: ArchetypePack = { name: 'test-pack', archetypes: [packArchetype] };

  void it('returns the core graph unchanged when no pack is given', () => {
    const overlay = overlayArchetypePacks(catalog, []);
    assert.equal(overlay.catalog, catalog);
    assert.equal(overlay.graph, graphForCatalog(catalog));
    assert.ok(Object.values(overlay.origin).every((o) => o === 'core'));
  });

  void it('merges pack archetypes into one graph built by buildArchetypeGraph', () => {
    const overlay = overlayArchetypePacks(catalog, [pack]);
    assert.equal(overlay.graph.totalArchetypes, catalog.archetypes.length + 1);
    assert.equal(overlay.origin['pack-metric-well'], 'test-pack');
    assert.equal(overlay.origin['recessed-metric-well'], 'core');
    assert.ok(overlay.graph.nodes['pack-metric-well']);
    assert.ok(
      (overlay.graph.adj.out['pack-metric-well'] ?? []).some(
        (e) => e.target === 'recessed-metric-well' && e.kind === 'follows',
      ),
      'pack archetype may mix with a core archetype',
    );
    assert.equal(overlay.graph.generatedFrom, `${catalog.generatedFrom}+test-pack`);
    const composed = runCompose(overlay.catalog, overlay.graph, {
      ids: ['recessed-metric-well', 'pack-metric-well'],
    });
    assert.deepEqual(
      composed.sequence.map((a) => a.id),
      ['recessed-metric-well', 'pack-metric-well'],
    );
    assert.equal(catalog.archetypes.length, graph.totalArchetypes, 'core catalog is not mutated');
  });

  void it('rejects an id that core or another pack already defines', () => {
    assert.throws(
      () =>
        overlayArchetypePacks(catalog, [
          { name: 'dup', archetypes: [{ ...metricWell }] },
          pack,
          { name: 'dup-2', archetypes: [packArchetype] },
        ]),
      (err: unknown) =>
        err instanceof ArchetypeOverlayError &&
        err.problems.length === 2 &&
        err.problems.some((p) => p.includes('"recessed-metric-well"') && p.includes('core')) &&
        err.problems.some((p) => p.includes('"pack-metric-well"') && p.includes('"test-pack"')),
    );
  });

  void it('rejects a core archetype that names a pack archetype in mixes[].with', () => {
    const coreWithPackMix = {
      ...catalog,
      archetypes: catalog.archetypes.map((a) =>
        a.id === 'recessed-metric-well'
          ? {
              ...a,
              mixes: [
                ...a.mixes,
                {
                  with: 'pack-metric-well',
                  relation: 'stack-band' as const,
                  boundary: 'space-only' as const,
                  note: 'Core must not depend on a pack id.',
                },
              ],
            }
          : a,
      ),
    };
    assert.throws(
      () => overlayArchetypePacks(coreWithPackMix, [pack]),
      (err: unknown) =>
        err instanceof ArchetypeOverlayError &&
        err.problems.length === 1 &&
        (err.problems[0] ?? '').includes(
          'core archetype "recessed-metric-well" mixes with "pack-metric-well"',
        ),
    );
  });

  void it('rejects the reserved pack name', () => {
    assert.throws(
      () => overlayArchetypePacks(catalog, [{ name: 'core', archetypes: [packArchetype] }]),
      ArchetypeOverlayError,
    );
  });

  void it('rejects a role that exists but does not fit the relationship', () => {
    const wrongRole = {
      ...packArchetype,
      // fields and cards are both 16px: the size matches, the relationship does not.
      topology: { ...metricWell.topology, gap: 'fields' as const },
    };
    assert.throws(
      () => overlayArchetypePacks(catalog, [{ name: 'test-pack', archetypes: [wrongRole] }]),
      (err: unknown) =>
        err instanceof ArchetypeOverlayError &&
        err.problems.length === 1 &&
        ['"test-pack"', 'pack-metric-well', 'topology.gap is fields', 'sections or divider'].every(
          (part) => (err.problems[0] ?? '').includes(part),
        ),
    );
  });

  void describe('loaded by the CLI from CAUSTIC_ARCHETYPE_PACKS', () => {
    let dir = '';
    before(() => {
      dir = mkdtempSync(join(tmpdir(), 'caustic-pack-'));
    });
    after(() => rmSync(dir, { recursive: true, force: true }));

    const runWithPack = (archetypes: unknown[], ...args: string[]) => {
      const file = join(dir, 'pack.json');
      writeFileSync(file, JSON.stringify({ name: 'test-pack', archetypes }));
      return spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
        encoding: 'utf8',
        cwd: repo,
        env: { ...process.env, CAUSTIC_ARCHETYPE_PACKS: file },
      });
    };

    void it('answers archetypes and compose with the pack merged in', () => {
      const listed = runWithPack([packArchetype], 'archetypes', '--family', 'analytics');
      assert.equal(listed.status, 0, listed.stderr);
      assert.match(listed.stdout, /pack-metric-well/);
      const composed = runWithPack([packArchetype], 'compose', 'pack-metric-well');
      assert.equal(composed.status, 0, composed.stderr);
      assert.match(composed.stdout, /pack-metric-well \(Pack metric well/);
    });

    void it('says what to write when a pack still uses raw steps', () => {
      const raw = {
        ...packArchetype,
        rhythm: {
          sectionGap: 'gap-32',
          blockGap: 'gap-24',
          lockupGap: 'lockup',
          containerPad: 'p-card',
          dividerRule: 'gap-24 + border-t border-border-subtle pt-24',
        },
        topology: { ...metricWell.topology, gap: 'gap-24', collapseBelow: '1024px' },
        mixes: packArchetype.mixes.map((mix) => ({ ...mix, gap: 'gap-48' })),
      };
      const res = runWithPack([raw], 'compose', 'pack-metric-well');
      assert.equal(res.status, 2);
      for (const line of [
        'archetype "pack-metric-well": rhythm.sectionGap is "gap-32"; write sections, divider or turns',
        'rhythm.blockGap is "gap-24"; write blocks',
        'rhythm.lockupGap is "lockup"; write none, title-desc, display-desc, display-desc-sm or turn-items',
        'rhythm.containerPad is "p-card"; write card',
        'topology.gap is "gap-24"; write sections, divider, cards or turns',
        'mixes[0].gap is "gap-48"; write page-sections',
        'rhythm.dividerRule is "gap-24 + border-t border-border-subtle pt-24"; write "gap-divider',
        'topology.collapseBelow is "1024px"; write { value: 1024',
      ]) {
        assert.ok(res.stderr.includes(line), `${line}\n---\n${res.stderr}`);
      }
      assert.doesNotMatch(res.stderr, /Invalid option|ZodError|\n {4}at /);
    });

    void it('names the archetype and the field for any other schema problem', () => {
      const res = runWithPack([{ ...packArchetype, keywords: ['one'] }], 'archetypes');
      assert.equal(res.status, 2);
      assert.match(res.stderr, /archetype "pack-metric-well": keywords: /);
    });
  });
});

// What each component does, first job first. The catalog takes this over as a field of its entries; until then the table
// stands here, so the archetypes can be checked against components that exist.
const jobs: JobsByComponent = {
  button: ['main-action', 'quiet-action'],
  'icon-button': ['quiet-action'],
  'text-link': ['quiet-action', 'go-to-place'],
  'button-group': ['quiet-action'],
  menu: ['more-actions'],
  'segmented-control': ['pick-view', 'pick-one'],
  tabs: ['pick-view'],
  'toggle-group': ['pick-many', 'pick-view'],
  'choice-group': ['pick-one', 'pick-many'],
  'choice-tiles': ['pick-one'],
  'radio-group': ['pick-one'],
  select: ['pick-one', 'filter'],
  combobox: ['pick-one', 'search'],
  checkbox: ['pick-many'],
  'tag-input': ['pick-many'],
  switch: ['switch-on-off'],
  field: ['enter-text'],
  input: ['enter-text', 'search'],
  textarea: ['enter-long-text'],
  'otp-input': ['enter-code'],
  'date-picker': ['pick-date', 'filter'],
  'file-upload': ['add-file'],
  'command-palette': ['search'],
  chip: ['filter'],
  composer: ['write-prompt'],
  'nav-list': ['go-to-place'],
  tree: ['go-to-place'],
  pagination: ['go-to-page'],
  breadcrumb: ['show-path'],
  stepper: ['show-steps'],
  badge: ['show-status'],
  avatar: ['show-person'],
  progress: ['show-progress'],
  alert: ['show-notice'],
  'empty-state': ['show-nothing-yet'],
  list: ['list-records', 'list-facts'],
  table: ['compare-records', 'list-records'],
  'list-description': ['list-facts'],
  'settings-list': ['list-facts'],
  timeline: ['list-events'],
  message: ['show-message'],
  'tool-call': ['show-tool-run'],
  'activity-tree': ['show-tool-run', 'list-events'],
  'agent-request': ['ask-approval'],
  'code-diff': ['show-diff'],
  terminal: ['show-code-output'],
  'aspect-frame': ['show-picture'],
};

void describe('frames, sections and modules', () => {
  const lib = { archetypes: UNIT_ARCHETYPES, jobs };
  const byId = new Map(UNIT_ARCHETYPES.map((a) => [a.id, a]));

  void it('breaks no rule, against components that exist', () => {
    assert.deepEqual(
      Object.keys(jobs).filter((id) => !catalog.components[id]),
      [],
    );
    assert.deepEqual(unitProblems(lib), []);
  });

  void it('keeps every id of the zone blueprints, three of them as frames', () => {
    const missing = catalog.archetypes.filter((a) => !byId.has(a.id)).map((a) => a.id);
    assert.deepEqual(missing, []);
    assert.deepEqual(
      UNIT_ARCHETYPES.filter((a) => a.unit === 'frame').map((a) => a.id),
      ['contextual-product-shell', 'master-detail-split', 'centered-focus-stage'],
    );
    const oldIds = new Set(catalog.archetypes.map((a) => a.id));
    for (const a of UNIT_ARCHETYPES) assert.equal(a.unit === 'module', !oldIds.has(a.id), a.id);
  });

  void it('names every module in a slot, so none is written for nothing', () => {
    const named = new Set(
      UNIT_ARCHETYPES.flatMap((a) =>
        slotsOf(a.layout).flatMap(({ slot }) =>
          slot.takes.flatMap((f) => (f.take === 'module' && f.id !== undefined ? [f.id] : [])),
        ),
      ),
    );
    assert.deepEqual(
      UNIT_ARCHETYPES.filter((a) => a.unit === 'module' && !named.has(a.id)).map((a) => a.id),
      [],
    );
  });

  void it('mixes only with archetypes that exist, in slots that take them', () => {
    for (const a of UNIT_ARCHETYPES)
      for (const mix of a.mixes) {
        const other = byId.get(mix.with ?? '');
        assert.ok(other, `${a.id} mixes with ${mix.with ?? 'a family'}`);
        if (mix.relation !== 'contains' && mix.relation !== 'nest-inside') continue;
        const [host, child] = mix.relation === 'contains' ? [a, other] : [other, a];
        const seen = slotsOf(host.layout).find(({ slot }) => slot.id === mix.slot);
        assert.ok(seen, `${host.id} has a slot ${mix.slot ?? ''}`);
        assert.ok(
          seen.slot.takes.some((fill) => slotCandidates(lib, fill).includes(child.id)),
          `${host.id}.${seen.slot.id} takes ${child.id}`,
        );
      }
  });

  void it('describes regions in plain words, without component names or internal codes', () => {
    const names = Object.values(catalog.components).flatMap((c) => c.exports);
    assert.deepEqual(
      UNIT_ARCHETYPES.flatMap((a) => [
        ...componentNameProblems(a.id, a, names),
        ...wordingProblems(a.id, a),
      ]),
      [],
    );
  });

  void it('waits for a missing component in one slot only, which has a second choice', () => {
    const done = new Set(Object.values(jobs).flat());
    const waiting = UNIT_ARCHETYPES.flatMap((a) =>
      slotsOf(a.layout).flatMap(({ slot }) =>
        slot.takes.some((f) => f.take === 'component' && !done.has(f.job))
          ? [`${a.id}.${slot.id}`]
          : [],
      ),
    );
    assert.deepEqual(waiting, ['chart-panel.chart']);
  });
});

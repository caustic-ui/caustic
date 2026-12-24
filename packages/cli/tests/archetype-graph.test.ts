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
  METHOD_CASES,
  UnitArchetypeSchema,
  UNIT_ARCHETYPES,
  checkRuleIdsByScopes,
  componentNameProblems,
  composeArchetypes,
  getMacroMap,
  jobsByComponent,
  loadArchetypeGraph,
  placementProblems,
  placesFor,
  queryArchetypes,
  slotCandidates,
  slotFits,
  slotPicks,
  unitProblems,
  slotsOf,
  wordingProblems,
  type AnyFill,
  type FrameArchetype,
  type ModuleArchetype,
  type SectionArchetype,
  type UnitArchetype,
  type UnitLibrary,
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

    void it('names the pack in discover, plan, archetypes, compose, info and the status page', () => {
      const listed = JSON.parse(
        runWithPack([packArchetype], 'archetypes', '--family', 'analytics', '--json').stdout,
      );
      const origins = new Map(
        listed.matches.map((m: { node: { id: string }; origin: string }) => [m.node.id, m.origin]),
      );
      assert.equal(origins.get('pack-metric-well'), 'test-pack');
      assert.equal(origins.get('recessed-metric-well'), 'core');
      const composed = JSON.parse(
        runWithPack([packArchetype], 'compose', 'pack-metric-well', '--json').stdout,
      );
      assert.deepEqual(composed.origin, { 'pack-metric-well': 'test-pack' });
      const planned = JSON.parse(
        runWithPack([packArchetype], 'plan', 'pack metric well dashboard', '--json').stdout,
      );
      assert.equal(planned.archetypes[0].id, 'pack-metric-well');
      assert.equal(planned.archetypes[0].origin, 'test-pack');
      for (const args of [['discover'], ['plan', 'pack metric well dashboard']])
        assert.match(
          runWithPack([packArchetype], ...args).stdout,
          /pack-metric-well +.*from test-pack[\])]/,
          args.join(' '),
        );
      const sources = new RegExp(
        `${catalog.archetypes.length + 1} archetypes \\(${catalog.archetypes.length} core \\+ 1 test-pack\\)`,
      );
      assert.match(runWithPack([packArchetype], 'info').stdout, sources);
      assert.match(runWithPack([packArchetype]).stdout, sources);
    });

    void it('reports a pack file that is missing or is not JSON without a stack trace', () => {
      for (const file of [join(dir, 'missing.json'), bin]) {
        const res = spawnSync(process.execPath, ['--import', 'tsx', bin, 'archetypes'], {
          encoding: 'utf8',
          cwd: repo,
          env: { ...process.env, CAUSTIC_ARCHETYPE_PACKS: file },
        });
        assert.equal(res.status, 2, res.stderr);
        assert.ok(res.stderr.startsWith(`caustic: archetype pack ${file} `), res.stderr);
        assert.doesNotMatch(res.stderr, /\n {4}at /);
      }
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

void describe('frames, sections and modules', () => {
  type ModuleLayout = ModuleArchetype['layout'];
  type ModuleSlot = Extract<ModuleLayout, { kind: 'slot' }>;
  type FrameSlot = Extract<FrameArchetype['layout'], { kind: 'slot' }>;

  const head = {
    name: 'Plan Card',
    family: 'comparison',
    summary: 'A price and one action.',
    bestFor: 'One plan in a comparison.',
    avoid: ['Two actions of the same weight'],
    keywords: ['plan', 'tier', 'price'],
    sampleQueries: ['one pricing plan card'],
    density: 'default',
    surfaceMode: 'M2',
    typographyPairings: ['TL3-3'],
    mixes: [],
    method: {
      why: 'People look for the price first.',
      keep: ['The price is the largest text'],
      vary: [{ what: 'action', options: ['solid', 'soft'], when: 'Another plan leads' }],
      cases: {
        few: 'The card keeps its height.',
        many: 'Show the facts that differ.',
        'long-text': 'Facts wrap.',
        empty: 'Say how to ask for a price.',
        narrow: 'Full width, same order.',
      },
    },
  } as const;
  const jobs = {
    button: ['main-action', 'quiet-action'],
    'app-shell': [],
    card: [],
    tabs: ['pick-view'],
    'segmented-control': ['pick-view', 'pick-one'],
  } as const;

  const price: ModuleSlot = {
    kind: 'slot',
    id: 'price',
    role: 'The price.',
    emphasis: 'focal',
    takes: [{ take: 'text', job: 'figure' }],
  };
  const action: ModuleSlot = {
    kind: 'slot',
    id: 'choose',
    role: 'Chooses the plan.',
    emphasis: 'primary',
    takes: [{ take: 'component', job: 'main-action' }],
  };
  const mod = (id: string, layout: ModuleLayout, more: Partial<ModuleArchetype> = {}) =>
    ({ ...head, unit: 'module', id, layout, ...more }) satisfies ModuleArchetype;
  const sec = (id: string, layout: ModuleLayout, more: Partial<SectionArchetype> = {}) =>
    ({
      ...head,
      unit: 'section',
      id,
      places: ['page'],
      pageWidth: 'page-lg',
      layout,
      ...more,
    }) satisfies SectionArchetype;
  const frame = (id: string, slot: Partial<FrameSlot> = {}) =>
    ({
      ...head,
      unit: 'frame',
      id,
      scrollModel: 'independent-panes',
      layout: {
        kind: 'slot',
        id: 'stage',
        role: 'The work.',
        emphasis: 'focal',
        takes: [{ take: 'section', place: 'page' }],
        ...slot,
      },
    }) satisfies FrameArchetype;
  const holding = (id: string): ModuleSlot => ({ ...price, takes: [{ take: 'module', id }] });
  const lib = (...archetypes: UnitArchetype[]): UnitLibrary => ({ archetypes, jobs });

  const sheet = { surface: 'bg-surface', rung: 'soft', pad: 'card' } as const;
  const recess = { surface: 'bg-bg-sunken', rung: 'soft' } as const;
  const stack = (over: Partial<Extract<ModuleLayout, { kind: 'stack' }>> = {}): ModuleLayout => ({
    kind: 'stack',
    gap: 'blocks',
    children: [price, action],
    ...over,
  });
  const one = (layout: ModuleLayout, more?: Partial<ModuleArchetype>): UnitLibrary =>
    lib(mod('plan-card', layout, more));
  const mixing = (mix: UnitArchetype['mixes'][number], other: UnitArchetype): UnitLibrary =>
    lib(sec('plans', stack(), { mixes: [mix] }), other);
  const deep = (levels: number): ModuleLayout =>
    levels === 0 ? price : { kind: 'stack', gap: 'blocks', children: [deep(levels - 1)] };
  const method = (
    cases: Partial<ModuleArchetype['method']['cases']>,
  ): Partial<ModuleArchetype> => ({
    method: { ...head.method, cases: { ...head.method.cases, ...cases } },
  });

  const beside = {
    with: 'b',
    relation: 'companion-pane',
    boundary: 'space-only',
    note: 'Near.',
  } as const;

  // [rule, a set that passes, a set with exactly one problem, what that problem says]
  const cases: [string, UnitLibrary, UnitLibrary, RegExp][] = [
    [
      'ids are unique',
      lib(mod('a', price), mod('b', price)),
      lib(mod('a', price), mod('a', price)),
      /^a: two archetypes share this id; rename one/,
    ],
    [
      'slot ids are unique',
      one(stack()),
      one(stack({ children: [price, { ...action, id: 'price' }] })),
      /plan-card\.price: two slots share this id/,
    ],
    [
      'exactly one slot leads',
      one(stack()),
      one(stack({ children: [price, { ...action, emphasis: 'focal' }] })),
      /2 focal slots \(price, choose\); exactly one leads, so make one focal/,
    ],
    ['depth stays at 4', one(deep(4)), one(deep(5)), /deeper than 4; move the inner part/],
    [
      'counts are in order',
      one({ ...price, count: { min: 1, typical: 2, max: 3 } }),
      one({ ...price, count: { min: 3, typical: 2, max: 3 } }),
      /order them min <= typical <= max/,
    ],
    [
      'a job has a component',
      one({ ...price, takes: [{ take: 'component', job: 'pick-view' }] }),
      one({ ...price, takes: [{ take: 'component', job: 'move-cards' }] }),
      /nothing can stand here \(move-cards\); add a fill/,
    ],
    [
      'a named archetype exists',
      lib(mod('item', price), sec('plans', holding('item'))),
      lib(mod('item', price), sec('plans', holding('gone'))),
      /plans\.price: no archetype "gone"; name one that exists/,
    ],
    [
      'a named archetype is of the unit asked for',
      lib(mod('item', price), sec('plans', holding('item'))),
      lib(sec('item', price), sec('plans', holding('item'))),
      /"item" is a section, not a module; name a module/,
    ],
    [
      'nothing holds itself',
      lib(mod('item', price), mod('plan-card', holding('item'))),
      one(holding('plan-card')),
      /cannot hold itself/,
    ],
    [
      'a module inside a module holds no third one',
      lib(mod('a', price), mod('b', holding('a'))),
      lib(mod('a', price), mod('b', holding('a')), mod('c', holding('b'))),
      /c\.price: "b" holds a module itself/,
    ],
    [
      'a frame inside a frame holds no third one',
      lib(frame('a'), frame('b', { takes: [{ take: 'frame', id: 'a' }] }), sec('s', price)),
      lib(
        frame('a'),
        frame('b', { takes: [{ take: 'frame', id: 'a' }] }),
        frame('c', { takes: [{ take: 'frame', id: 'b' }] }),
        sec('s', price),
      ),
      /c\.stage: "b" holds a frame itself/,
    ],
    // Space (SL2, SL3).
    [
      'an inset names the box',
      one({ ...price, pad: 'bar', border: 'divider-top' }),
      one({ ...price, pad: 'bar' }),
      /pad is bar, but a box without a border takes none, card, card-sm/,
    ],
    [
      'a tray takes the tray inset',
      one({ ...price, ...recess, pad: 'tray', border: 'concentric-tray' }),
      one({ ...price, ...recess, pad: 'card', border: 'concentric-tray' }),
      /pad is card, but a box with border concentric-tray takes tray/,
    ],
    [
      'a stack gap names a relationship from top to bottom',
      one(stack({ gap: 'title-desc' })),
      one(stack({ gap: 'icon-text' })),
      /gap is icon-text, but a stack here takes .*blocks/,
    ],
    [
      'a row gap names a relationship on one line',
      one({ kind: 'row', gap: 'header-items', children: [price, action] }),
      one({ kind: 'row', gap: 'sections', children: [price, action] }),
      /gap is sections, but a row here takes .*header-items/,
    ],
    [
      'a split takes columns or none',
      one({ kind: 'split', tracks: '2fr 1fr', gap: 'columns', children: [price, action] }),
      one({ kind: 'split', tracks: '2fr 1fr', gap: 'cards', children: [price, action] }),
      /gap is cards, but a split here takes columns or none/,
    ],
    [
      'a grid of fields is not a grid of cards, even at the same size',
      one({ kind: 'grid', flow: 'even', columns: { count: 2 }, gap: 'cards', children: [price] }),
      one({ kind: 'grid', flow: 'even', columns: { count: 2 }, gap: 'fields', children: [price] }),
      /gap is fields, but a grid here takes cards, tiles or columns/,
    ],
    [
      'tiles in a tray stand at bento-tiles',
      one(stack({ ...recess, border: 'concentric-tray', pad: 'tray', gap: 'bento-tiles' })),
      one(stack({ ...recess, border: 'concentric-tray', pad: 'tray', gap: 'cards' })),
      /gap is cards, but a stack here takes bento-tiles/,
    ],
    [
      'an inner gap is not wider than the outer one',
      one(stack({ children: [stack({ gap: 'title-desc', children: [price] }), action] })),
      one(stack({ children: [stack({ gap: 'sections', children: [price] }), action] })),
      /gap sections is wider than the gap blocks around it \(compact, default, spacious density\)/,
    ],
    [
      'the order of gaps holds in every density',
      one(stack({ gap: 'fieldsets', children: [stack({ gap: 'cards' })] })),
      // Both sit at 16px in default density; cards grows to 32px in spacious and blocks does not.
      one(stack({ gap: 'blocks', children: [stack({ gap: 'cards' })] })),
      /gap cards is wider than the gap blocks around it \(spacious density\)/,
    ],
    [
      'a surface starts its own order of gaps',
      one(stack({ children: [stack({ ...sheet, gap: 'header-body' })] })),
      one(stack({ children: [stack({ gap: 'header-body' })] })),
      /gap header-body is wider than the gap blocks around it/,
    ],
    // Emphasis (EL1).
    [
      'a soft box has a fill',
      one({ ...price, rung: 'ghost' }),
      one({ ...price, surface: 'bg-bg', rung: 'soft' }),
      /rung is soft on bg-bg, which has no fill of its own; write rung ghost/,
    ],
    [
      'a fill draws no hairline',
      one({ ...price, border: 'hairline' }),
      one({ ...price, ...sheet, border: 'hairline' }),
      /has a fill and a hairline; drop the border/,
    ],
    // Boxes in one archetype.
    [
      'a filled box holds no filled box',
      one(stack({ ...sheet, children: [{ ...price, surface: 'bg-surface', rung: 'ghost' }] })),
      one(stack({ ...sheet, children: [{ ...price, ...sheet }] })),
      /plan-card\.price is a filled box inside the filled box plan-card\.stack; drop surface/,
    ],
    [
      'a recessed box holds no recessed box',
      one(stack({ ...recess, children: [{ ...price, ...sheet }] })),
      one(stack({ ...recess, children: [{ ...price, ...recess }] })),
      /plan-card\.price is recessed inside the recessed box plan-card\.stack/,
    ],
    [
      'a scrolling box holds no scrolling box',
      one(stack({ ownScroll: true, children: [price, { ...action, sticky: true }] })),
      one(stack({ ownScroll: true, children: [{ ...price, ownScroll: true }] })),
      /plan-card\.price is a scrolling box inside the scrolling box plan-card\.stack; drop ownScroll/,
    ],
    // Boxes across archetypes. The slot is bare: the box around it is what counts.
    [
      'no filled module in a filled part of a section',
      lib(
        mod('item', { ...price, ...sheet }),
        sec('plans', stack({ children: [holding('item')] })),
      ),
      lib(
        mod('item', { ...price, ...sheet }),
        sec('plans', stack({ ...sheet, children: [holding('item')] })),
      ),
      /plans\.price: item\.price is a filled box inside the filled box plans\.stack/,
    ],
    [
      'no recessed module in a recessed part of a section',
      lib(
        mod('item', { ...price, ...sheet }),
        sec('plans', stack({ ...recess, children: [holding('item')] })),
      ),
      lib(
        mod('item', { ...price, ...recess }),
        sec('plans', stack({ ...recess, children: [holding('item')] })),
      ),
      /item\.price is recessed inside the recessed box plans\.stack/,
    ],
    [
      'no scrolling module in a scrolling part of a section',
      lib(
        mod('item', price),
        sec('plans', stack({ ownScroll: true, children: [holding('item')] })),
      ),
      lib(
        mod('item', { ...price, ownScroll: true }),
        sec('plans', stack({ ownScroll: true, children: [holding('item')] })),
      ),
      /item\.price is a scrolling box inside the scrolling box plans\.stack/,
    ],
    [
      'a frame sees the module inside its section',
      lib(
        mod('item', { ...price, ...sheet }),
        sec('plans', holding('item')),
        frame('shell', { takes: [{ take: 'section', place: 'page', id: 'plans' }] }),
      ),
      lib(
        mod('item', { ...price, ...sheet }),
        sec('plans', holding('item')),
        frame('shell', { ...sheet, takes: [{ take: 'section', place: 'page', id: 'plans' }] }),
      ),
      /^shell\.stage: item\.price is a filled box inside the filled box shell\.stage/,
    ],
    // Text.
    [
      'text keeps to the wording rules',
      one(price, method({ few: 'The card keeps its height.' })),
      one(price, method({ few: 'As the spec says.' })),
      /plan-card\.method\.cases\.few: the word "spec".*rewrite it/,
    ],
    [
      'text names no component',
      one(price, method({ many: 'A card beside two cards.' })),
      one(price, method({ many: 'Put it in the AppShell.' })),
      /method\.cases\.many: names the component "AppShell"; describe the region instead/,
    ],
    [
      'a title is plain words unless it is a component name',
      one(price, { name: 'Plan Card' }),
      one(price, { name: 'AppShell Card' }),
      /plan-card\.name: names the component "AppShell"/,
    ],
    [
      'text holds no pixel size',
      one({ ...price, count: { min: 1, typical: 3, max: 9 } }, method({ narrow: 'One column.' })),
      one(price, method({ narrow: 'Below 900px, one column.' })),
      /plan-card\.method\.cases\.narrow: "900px" -> use a theme token/,
    ],
    [
      'text holds no raw spacing step',
      one(price, method({ narrow: 'The gap narrows.' })),
      one(price, method({ narrow: 'The space is gap-24.' })),
      /"gap-24" -> use the space role/,
    ],
    // Lists and mixes.
    [
      'families do not repeat',
      one(price, { secondaryFamilies: ['conversion'] }),
      one(price, { secondaryFamilies: ['comparison'] }),
      /secondaryFamilies: "comparison" is listed twice or is the main family/,
    ],
    [
      'keywords do not repeat',
      one(price, { keywords: ['plan', 'tier', 'price'] }),
      one(price, { keywords: ['plan', 'tier', 'Plan'] }),
      /keywords: "plan" is listed twice/,
    ],
    [
      'a mix names an archetype that exists',
      mixing(
        { with: 'b', relation: 'stack-band', boundary: 'space-only', note: 'Next.' },
        sec('b', price),
      ),
      mixing(
        { with: 'gone', relation: 'stack-band', boundary: 'space-only', note: 'Next.' },
        sec('b', price),
      ),
      /plans\.mixes\[0\]: no archetype "gone"/,
    ],
    [
      'a mix names a slot that exists',
      mixing(
        { with: 'b', slot: 'price', relation: 'contains', boundary: 'space-only', note: 'In.' },
        mod('b', price),
      ),
      mixing(
        { with: 'b', slot: 'gone', relation: 'contains', boundary: 'space-only', note: 'In.' },
        mod('b', price),
      ),
      /"plans" has no slot "gone" to contain it; use price or choose/,
    ],
    [
      'a mix gap follows the relation',
      mixing(
        {
          with: 'b',
          relation: 'stack-band',
          boundary: 'space-only',
          gap: 'page-sections',
          note: 'Next.',
        },
        sec('b', price),
      ),
      mixing(
        {
          with: 'b',
          relation: 'stack-band',
          boundary: 'space-only',
          gap: 'columns',
          note: 'Next.',
        },
        sec('b', price),
      ),
      /gap is columns, but stack-band with space-only takes page-sections/,
    ],
    [
      'a bento grid takes bento-tiles',
      one({
        kind: 'grid',
        flow: 'bento',
        columns: { count: 2 },
        gap: 'bento-tiles',
        children: [price],
      }),
      one({ kind: 'grid', flow: 'bento', columns: { count: 2 }, gap: 'cards', children: [price] }),
      /gap is cards, but a grid here takes bento-tiles/,
    ],
    [
      'a mix names another archetype',
      mixing(
        { with: 'b', relation: 'companion-pane', boundary: 'space-only', note: 'Near.' },
        sec('b', price),
      ),
      mixing(
        { with: 'plans', relation: 'companion-pane', boundary: 'space-only', note: 'Near.' },
        sec('b', price),
      ),
      /cannot mix with itself; name another one/,
    ],
    [
      'a host named by id has the slot',
      mixing(
        {
          with: 'b',
          slot: 'stage',
          relation: 'nest-inside',
          boundary: 'space-only',
          note: 'Near.',
        },
        frame('b'),
      ),
      mixing(
        { with: 'b', slot: 'gone', relation: 'nest-inside', boundary: 'space-only', note: 'Near.' },
        frame('b'),
      ),
      /"b" has no slot "gone" to stand in; use stage/,
    ],
    [
      'a host named by family has the slot',
      mixing(
        {
          withFamily: 'comparison',
          slot: 'stage',
          relation: 'nest-inside',
          boundary: 'space-only',
          note: 'Near.',
        },
        frame('b'),
      ),
      mixing(
        {
          withFamily: 'comparison',
          slot: 'gone',
          relation: 'nest-inside',
          boundary: 'space-only',
          note: 'Near.',
        },
        frame('b'),
      ),
      /no comparison archetype has a slot "gone"/,
    ],
    [
      'a neighbour names a slot of either side',
      mixing(
        {
          with: 'b',
          slot: 'stage',
          relation: 'companion-pane',
          boundary: 'space-only',
          note: 'Near.',
        },
        frame('b'),
      ),
      mixing(
        {
          with: 'b',
          slot: 'gone',
          relation: 'companion-pane',
          boundary: 'space-only',
          note: 'Near.',
        },
        frame('b'),
      ),
      /neither side has a slot "gone"/,
    ],
    [
      'mixes do not repeat',
      lib(sec('plans', price, { mixes: [beside] }), sec('b', price)),
      lib(sec('plans', price, { mixes: [beside, beside] }), sec('b', price)),
      /plans\.mixes: b \(companion-pane\) is listed twice/,
    ],
    [
      'a frame stacks with nothing',
      mixing(
        { with: 'b', relation: 'companion-pane', boundary: 'pane-hairline', note: 'Beside.' },
        frame('b'),
      ),
      mixing(
        { with: 'b', relation: 'stack-band', boundary: 'space-only', note: 'Next.' },
        frame('b'),
      ),
      /"b" is a frame, which fills the window and stacks with nothing/,
    ],
  ];
  for (const [rule, good, bad, message] of cases)
    void it(rule, () => {
      assert.deepEqual(unitProblems(good), []);
      const problems = unitProblems(bad);
      assert.equal(problems.length, 1, problems.join('\n'));
      assert.match(problems[0] ?? '', message);
    });

  void it('parses every unit, and says what is missing from data the types never saw', () => {
    const card = mod('plan-card', stack({ ...sheet }));
    for (const a of [card, sec('plans', holding('plan-card')), frame('shell')])
      assert.deepEqual(UnitArchetypeSchema.parse(a), a);

    const issue = (change: object): string => {
      const { error } = UnitArchetypeSchema.safeParse({ ...card, ...change });
      return (error?.issues ?? []).map((i) => `${i.path.join('.')}: ${i.message}`).join('\n');
    };
    assert.match(issue({ layout: { ...price, takes: [] } }), /^layout\.takes\.0: takes is empty/);
    assert.match(
      issue({ layout: { ...price, count: { min: 2, typical: 1, max: 3 } } }),
      /^layout\.count: count is min 2, typical 1, max 3; order them/,
    );
    // The recursion reaches the innermost group.
    assert.match(
      issue({ layout: stack({ children: [stack()] }), extra: 1 }),
      /Unrecognized key: "extra"/,
    );
    assert.match(
      issue({
        layout: { ...stack(), children: [{ kind: 'row', gap: 'chips', children: [] }] },
      }),
      /^layout\.children\.0\.children\.0: children is empty/,
    );
    assert.match(issue({ layout: { ...price, pad: 'p-24' } }), /^layout\.pad: /);
    assert.match(
      issue({ layout: { ...price, takes: [{ take: 'section', place: 'page' }] } }),
      /^layout\.takes\.0/,
    );
    for (const name of METHOD_CASES) {
      const left = Object.fromEntries(
        Object.entries(head.method.cases).filter(([key]) => key !== name),
      );
      assert.match(
        issue({ method: { ...head.method, cases: left } }),
        new RegExp(`^method\\.cases\\.${name}: say what`),
      );
    }
  });

  void it('says what fits a slot and, the other way round, where a thing is used', () => {
    const nested = mod('nested', holding('plan-card'));
    const plans = sec('plans', {
      kind: 'stack',
      gap: 'blocks',
      children: [
        {
          ...price,
          id: 'cards',
          takes: [
            { take: 'module', id: 'plan-card' },
            { take: 'module', families: ['comparison'] },
          ],
        },
        { ...action, id: 'period', takes: [{ take: 'component', job: 'pick-view' }] },
      ],
    });
    const set = lib(
      mod('plan-card', { ...price, ...sheet }),
      nested,
      mod('elsewhere', price, { family: 'state' }),
      plans,
      frame('shell', { ...sheet }),
    );
    assert.deepEqual(unitProblems(set), []);

    assert.deepEqual(
      slotFits(set, plans).map((f) => [f.slot, f.id, f.rank, f.named]),
      [
        ['cards', 'plan-card', 1, true],
        ['cards', 'nested', 2, false],
        ['period', 'tabs', 1, false],
        ['period', 'segmented-control', 2, false],
      ],
    );
    assert.deepEqual(
      placesFor(set, 'plan-card').map((f) => `${f.host}.${f.slot}`),
      ['nested.price', 'plans.cards'],
    );
    assert.deepEqual(
      placesFor(set, 'segmented-control').map((f) => `${f.host}.${f.slot}`),
      ['plans.period'],
    );
    assert.deepEqual(
      placesFor(set, 'plans').map((f) => `${f.host}.${f.slot}`),
      ['shell.stage'],
    );
    assert.deepEqual(placesFor(set, 'shell'), []);
  });

  void it('shows a clash for what a slot takes by family, without failing the set', () => {
    const shell = frame('shell', { ...sheet, ownScroll: true });
    const card = mod('plan-card', { ...price, ...sheet });
    const inbox = sec('inbox', { ...price, ...sheet, ownScroll: true });
    const plans = sec('plans', holding('plan-card'));
    const set = lib(shell, card, inbox, plans);
    assert.deepEqual(unitProblems(set), []);
    const codes = (id: string) => placesFor(set, id).flatMap((f) => f.clashes.map((c) => c.code));
    assert.deepEqual(codes('inbox'), ['compose-m2-in-m2', 'compose-nested-scroll-panes']);
    assert.deepEqual(codes('plans'), []);

    const steps = [
      { host: shell, slot: 'stage' },
      { host: plans, slot: 'price' },
    ];
    assert.deepEqual(
      placementProblems(steps, card).map((c) => [c.code, c.archetypes]),
      [['compose-m2-in-m2', ['shell', 'plan-card']]],
    );
    assert.throws(() => placementProblems([{ host: shell, slot: 'gone' }], card), /no slot "gone"/);
  });

  void it('lets the panes of an inner frame take over the scroll of the pane it fills', () => {
    const at = (layout: FrameArchetype['layout'], ...inner: UnitArchetype[]) => {
      const shell = { ...frame('shell'), layout };
      const [child] = inner;
      assert.ok(child);
      return placementProblems([{ host: shell, slot: 'stage' }], child).map((c) => c.code);
    };
    const stage: FrameSlot = {
      kind: 'slot',
      id: 'stage',
      role: 'The work.',
      emphasis: 'focal',
      takes: [{ take: 'frame' }, { take: 'section', place: 'page' }],
    };
    const tools: FrameSlot = {
      ...stage,
      id: 'tools',
      emphasis: 'chrome',
      takes: [{ take: 'component', job: 'pick-view' }],
    };
    const panes = frame('panes', { ownScroll: true });
    const scrolling = sec('scrolling', { ...price, ownScroll: true });
    const pane = { kind: 'stack', gap: 'none', ownScroll: true } as const;
    assert.deepEqual(at({ ...stage, ownScroll: true }, panes), []);
    assert.deepEqual(at({ ...pane, children: [stage] }, panes), []);
    // Something else scrolls in that pane, so it cannot give up its scroll.
    assert.deepEqual(at({ ...pane, children: [tools, stage] }, panes), [
      'compose-nested-scroll-panes',
    ]);
    assert.deepEqual(at({ ...pane, children: [stage] }, scrolling), [
      'compose-nested-scroll-panes',
    ]);
    // A frame without panes of its own scrolls with the pane, so what scrolls inside it still clashes.
    const plain = frame('plain');
    const shell = { ...frame('shell'), layout: { ...stage, ownScroll: true } };
    const path = [
      { host: shell, slot: 'stage' },
      { host: plain, slot: 'stage' },
    ];
    assert.deepEqual(
      placementProblems(path, scrolling).map((c) => c.code),
      ['compose-nested-scroll-panes'],
    );
  });

  void it('leaves out of a slot what the archetype may not hold', () => {
    const anyModule: AnyFill = { take: 'module', families: ['comparison'] };
    const leaf = mod('leaf', price);
    const outer = mod('outer', { ...price, takes: [{ take: 'module', families: ['comparison'] }] });
    const set = lib(outer, leaf);
    assert.deepEqual(slotCandidates(set, anyModule), ['outer', 'leaf']);
    assert.deepEqual(slotCandidates(set, anyModule, outer), ['leaf']);
    // Without the host this would pick `outer` inside itself for ever.
    assert.equal(slotPicks(set, outer)[0]?.first, 'leaf');
  });
});

void describe('the shipped frames, sections and modules', () => {
  const jobs = jobsByComponent(catalog);
  const lib = { archetypes: UNIT_ARCHETYPES, jobs };
  const byId = new Map(UNIT_ARCHETYPES.map((a) => [a.id, a]));

  const idsIn = (host: UnitArchetype, slot: string) =>
    slotFits(lib, host)
      .filter((f) => f.slot === slot)
      .map((f) => f.id);

  void it('breaks no rule, against components that exist', () => {
    assert.deepEqual(unitProblems(lib), []);
  });

  void it('keeps every id of the zone blueprints, four of them as frames, and adds one frame', () => {
    const missing = catalog.archetypes.filter((a) => !byId.has(a.id)).map((a) => a.id);
    assert.deepEqual(missing, []);
    assert.deepEqual(
      UNIT_ARCHETYPES.filter((a) => a.unit === 'frame').map((a) => a.id),
      [
        'contextual-product-shell',
        'master-detail-split',
        'sticky-rail-workspace',
        'centered-focus-stage',
        'stacked-section-page',
      ],
    );
    const oldIds = new Set(catalog.archetypes.map((a) => a.id));
    assert.deepEqual(
      UNIT_ARCHETYPES.filter((a) => a.unit !== 'module' && !oldIds.has(a.id)).map((a) => a.id),
      ['stacked-section-page'],
    );
    for (const a of UNIT_ARCHETYPES)
      if (a.unit === 'module') assert.ok(!oldIds.has(a.id), `${a.id} was a zone blueprint`);
  });

  void it('stacks sections in a public page that scrolls as a document, and work in a product shell', () => {
    const page = byId.get('stacked-section-page');
    const shell = byId.get('contextual-product-shell');
    assert.ok(page?.unit === 'frame' && shell?.unit === 'frame');
    assert.equal(page.scrollModel, 'document');
    assert.equal(idsIn(page, 'opening')[0], 'asymmetric-narrative-chapter');
    assert.deepEqual(idsIn(page, 'closing'), ['closing-invitation', 'credential-entry-surface']);
    const body = idsIn(page, 'body-sections');
    // Settings and figures also stack on the stage of the shell; a collection to manage and a chat stand only there.
    for (const id of ['filterable-collection-index', 'threaded-prompt-stream']) {
      assert.ok(!body.includes(id), `${id} is work, not a part of a public page`);
      assert.ok(idsIn(shell, 'work-stage').includes(id));
    }
    // Sections that name each other as neighbours can both stand on the page, so the order in their notes can be used.
    const onPage = new Set([...idsIn(page, 'opening'), ...body]);
    for (const id of [
      'asymmetric-narrative-chapter',
      'concentric-bento-tray',
      'pinned-footer-comparison-grid',
    ])
      for (const mix of byId.get(id)?.mixes ?? [])
        if (mix.relation === 'stack-band')
          assert.ok(onPage.has(mix.with ?? ''), `${id}: ${mix.with ?? ''}`);
  });

  void it('has no slot that takes an archetype whose boxes clash with the ones around it', () => {
    assert.deepEqual(
      UNIT_ARCHETYPES.flatMap((a) => slotFits(lib, a))
        .filter((f) => f.clashes.length > 0)
        .map((f) => `${f.host}.${f.slot} <- ${f.id}`),
      [],
    );
  });

  void it('states type pairings in fields it declares, and not in the sentences to keep', () => {
    type Layout = UnitArchetype['layout'];
    const pairings = (node: Layout): string[] => [
      ...(node.typography === undefined ? [] : [node.typography]),
      ...(node.kind === 'slot' ? [] : node.children.flatMap(pairings)),
    ];
    for (const a of UNIT_ARCHETYPES) {
      for (const code of pairings(a.layout))
        assert.ok(a.typographyPairings.includes(code), `${a.id} uses ${code}`);
      assert.doesNotMatch(a.method.keep.join(' '), /TL3-/, a.id);
    }
  });

  void it('has three different sample requests for every archetype', () => {
    for (const a of UNIT_ARCHETYPES) assert.equal(new Set(a.sampleQueries).size, 3, a.id);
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

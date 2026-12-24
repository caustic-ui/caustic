// Frames, sections and modules: the compiled graph, the queries, composing, showing, packs, and the rules of a set.
//   pnpm -s test:catalog
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  buildArchetypeGraph,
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
  coreArchetypes,
  overlayArchetypePacks,
  runCompose,
  type ArchetypePack,
} from '../src/archetypes.ts';
import { discover, discoverLines } from '../src/discover.ts';
import { testCatalog } from './check/cli.ts';
import { PACK_ARCHETYPES } from './support/pack.ts';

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

const setOf = (archetypes: readonly UnitArchetype[], jobs: UnitLibrary['jobs']) => {
  const lib: UnitLibrary = { archetypes, jobs };
  return { lib, graph: buildArchetypeGraph(lib, '0', 'test') };
};
const core = coreArchetypes(catalog);
const ids = (opts: Parameters<typeof queryArchetypes>[1]) =>
  queryArchetypes(graph, { limit: 100, ...opts }).matches.map((m) => m.node.id);
/** The archetypes of a bundle, or the whole of it when it is about nothing else. */
const inBundle = (name: string): unknown[] => {
  const bundle: unknown = JSON.parse(readFileSync(join(dirname(graphPath), name), 'utf8'));
  return typeof bundle === 'object' && bundle !== null
    ? [Reflect.get(bundle, 'archetypes') ?? bundle]
    : [];
};
/** The problems that keep packs from being merged. */
const rejected = (packs: ArchetypePack[], from = catalog): string[] => {
  try {
    overlayArchetypePacks(from, packs);
  } catch (e) {
    if (e instanceof ArchetypeOverlayError) return [...e.problems];
    throw e;
  }
  return [];
};
const inside = (id: string) =>
  ({
    with: id,
    slot: 'price',
    relation: 'contains',
    boundary: 'space-only',
    note: 'In.',
  }) as const;

void describe('compiled archetype-graph.json', () => {
  void it('has one node per archetype and no two with one family and one layout', () => {
    assert.equal(graph.totalArchetypes, catalog.archetypes.length);
    assert.deepEqual(graph.duplicateSignatures, []);
    for (const a of catalog.archetypes) {
      const node = graph.nodes[a.id];
      assert.ok(node, `missing graph node for ${a.id}`);
      assert.equal(node.unit, a.unit);
      assert.equal(node.family, a.family);
      assert.deepEqual(node.places, a.unit === 'section' ? a.places : []);
      assert.deepEqual(
        node.slots,
        slotsOf(a.layout).map(({ slot }) => slot.id),
      );
    }
    assert.deepEqual(graph, core.graph, 'the CLI builds the same graph from catalog.json');
  });

  void it('says what stands where from what the slots take, in both directions', () => {
    const lib = { archetypes: catalog.archetypes, jobs: jobsByComponent(catalog) };
    for (const host of catalog.archetypes) {
      const fits = slotFits(lib, host).filter((f) => f.take !== 'text');
      const listed = Object.entries(graph.slots[host.id] ?? {}).flatMap(([slot, entry]) =>
        entry.fits.map((f) => ({ slot, id: f.id, clashes: f.clashes ?? [] })),
      );
      assert.deepEqual(
        listed,
        fits.map((f) => ({ slot: f.slot, id: f.id, clashes: f.clashes.map((c) => c.message) })),
        host.id,
      );
      for (const { slot, id } of listed)
        assert.ok(
          graph.standsIn[id]?.includes(`${host.id}.${slot}`),
          `${id} in ${host.id}.${slot}`,
        );
    }
  });

  void it('sees a contains pair from both sides, never as a circle', () => {
    const contains = Object.entries(graph.adj.out).flatMap(([host, edges]) =>
      edges
        .filter((e) => e.kind === 'contains')
        .map(({ target, slot }) => ({ host, target, slot })),
    );
    assert.ok(contains.length > 0);
    for (const { host, target, slot } of contains) {
      assert.ok(graph.adj.in[target]?.some((e) => e.target === host && e.kind === 'nested-in'));
      assert.ok(
        !graph.adj.out[target]?.some((e) => e.kind === 'contains' && e.target === host),
        `${host} and ${target} contain each other`,
      );
      if (slot) assert.ok(graph.slots[host]?.[slot]?.fits.some((f) => f.id === target));
    }
  });

  void it('leaves nothing of the old form in any bundle', () => {
    const keys = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.flatMap(keys)
        : typeof v === 'object' && v !== null
          ? Object.keys(v).concat(Object.values(v).flatMap(keys))
          : [];
    for (const name of [
      'catalog.json',
      'docs-catalog.json',
      'agent-index.json',
      'archetype-graph.json',
      'archetype.schema.json',
    ]) {
      const found = new Set(keys(inBundle(name)));
      for (const old of ['tier', 'alsoFitsTiers', 'zones', 'zoneSlots', 'topology', 'topologyKind'])
        assert.ok(!found.has(old), `${name} has ${old}`);
    }
  });
});

void describe('archetypes: filters and graph walks', () => {
  void it('counts the archetypes by unit', () => {
    const { unitCounts, families } = getMacroMap(graph);
    for (const unit of ['frame', 'section', 'module'] as const) {
      const own = catalog.archetypes.filter((a) => a.unit === unit).map((a) => a.id);
      assert.equal(unitCounts[unit], own.length);
      assert.deepEqual(ids({ unit }).toSorted(), own.toSorted());
      assert.equal(families.flatMap((f) => f.units[unit]).length, own.length);
    }
  });

  void it('filters by place and family, and matches every word of a query', () => {
    const pane = ids({ place: 'pane' });
    assert.ok(pane.length > 0);
    for (const id of pane) assert.ok(graph.nodes[id]?.places.includes('pane'), id);
    assert.ok(ids({ family: 'comparison' }).includes('pinned-footer-comparison-grid'));
    assert.ok(ids({ q: 'pricing' }).includes('pinned-footer-comparison-grid'));
    assert.deepEqual(ids({ q: 'pricing zebra' }), []);
    assert.deepEqual(ids({ q: '-' }), []);
  });

  void it('walks to what follows and into the slots of a host', () => {
    const [from, edge] =
      Object.entries(graph.adj.out).flatMap(([id, edges]) => {
        const follows = edges.find((e) => e.kind === 'follows');
        return follows ? [[id, follows] as const] : [];
      })[0] ?? [];
    assert.ok(from && edge);
    assert.ok(ids({ after: from }).includes(edge.target));
    assert.ok(ids({ before: edge.target }).includes(from));

    for (const [slot, { fits }] of Object.entries(graph.slots['contextual-product-shell'] ?? {})) {
      const within = { inside: 'contextual-product-shell', slot };
      const archetypes = fits.filter((f) => f.take !== 'component');
      assert.deepEqual(ids(within).toSorted(), archetypes.map((f) => f.id).toSorted(), slot);
      const { matches } = queryArchetypes(graph, within);
      const clash = matches.map((m) => m.clash !== undefined);
      assert.deepEqual(
        clash,
        clash.toSorted((a, b) => Number(a) - Number(b)),
        'clashes come last',
      );
    }
  });

  void it('says what replaced a filter that is gone, and lists the values of a wrong one', () => {
    const tier = runCli('archetypes', '--tier', 'section');
    assert.equal(tier.status, 1);
    assert.match(tier.stderr, /--tier is gone: use unit frame, section or module/);
    assert.match(runCli('archetypes', '--topology', 'x').stderr, /--topology is gone/);
    assert.match(
      runCli('archetypes', '--unit', 'panel').stderr,
      /unknown unit "panel"; use one of frame, section, module/,
    );
  });
});

void describe('compose and show on the command line', () => {
  void it('puts a component in a slot, and a section in a frame', () => {
    const table = runCli('compose', 'recessed-metric-well', '--slot', 'data-grid=table', '--json');
    assert.equal(table.status, 0, table.stderr);
    const data = JSON.parse(table.stdout);
    assert.deepEqual(data.sequence, ['recessed-metric-well']);
    assert.deepEqual(data.slots[0].items, [{ id: 'table', unit: 'component' }]);
    assert.deepEqual(data.diagnostics, []);

    const nested = runCli(
      'compose',
      'contextual-product-shell',
      'recessed-metric-well',
      '--slot',
      'inspector-pane=chronological-activity-spine;data-grid=list',
      '--json',
    );
    assert.equal(nested.status, 0, nested.stdout);
    const placed: { host: string; slot: string; items: { id: string }[] }[] = JSON.parse(
      nested.stdout,
    ).slots;
    assert.deepEqual(
      placed.map((p) => `${p.host}.${p.slot}=${p.items.map((i) => i.id).join()}`).toSorted(),
      [
        'contextual-product-shell.inspector-pane=chronological-activity-spine',
        'contextual-product-shell.work-stage=recessed-metric-well',
        'recessed-metric-well.data-grid=list',
      ],
    );
  });

  void it('exits 1 for an id, a slot or a fill that does not work, and says which one does', () => {
    const wrong = runCli('compose', 'recessed-metric-well', '--slot', 'data-grid=button');
    assert.equal(wrong.status, 1);
    assert.match(
      wrong.stdout,
      /"recessed-metric-well\.data-grid" does not take "button"; it takes component:.*such as "table"/,
    );
    assert.match(
      runCli('compose', 'table').stderr,
      /"table" is a component; put it in a slot of an archetype/,
    );
    assert.match(runCli('compose', 'recessed-metric-wel').stderr, /closest: recessed-metric-well/);
    for (const slot of [';', 'a.b.c=table', 'data-grid=nope-nope'])
      assert.equal(runCli('compose', 'recessed-metric-well', '--slot', slot).status, 1, slot);
  });

  void it('shows an archetype with its layout and its method, next to a component', () => {
    const a = catalog.archetypes.find((x) => x.id === 'choice-offer');
    assert.ok(a);
    const text = runCli('show', a.id).stdout;
    for (const { slot } of slotsOf(a.layout)) assert.ok(text.includes(`- ${slot.id}`), slot.id);
    for (const line of [a.method.why, ...a.method.keep, ...Object.values(a.method.cases)])
      assert.ok(text.includes(line), line);
    const both = JSON.parse(runCli('show', a.id, 'button', '--json').stdout);
    assert.deepEqual(
      both.map((x: { id: string }) => x.id),
      ['choice-offer', 'button'],
    );
    assert.deepEqual(both[0].standsIn, graph.standsIn[a.id]);
  });

  void it('discover starts with the archetypes by unit, and with the map alone in a large library', () => {
    const text = discoverLines(discover(core)).join('\n');
    for (const unit of ['frames', 'sections', 'modules'])
      assert.match(text, new RegExp(`^${unit} \\(\\d+\\):`, 'm'));
    const [first] = catalog.archetypes;
    assert.ok(first);
    const many = coreArchetypes({
      ...catalog,
      archetypes: Array.from({ length: 80 }, (_, i) => ({ ...first, id: `synth-${i}`, mixes: [] })),
    });
    const big = discover(many);
    assert.equal(big.archetypes, undefined);
    assert.equal(big.archetypeMap.totalArchetypes, 80);
    assert.match(discoverLines(big).join('\n'), /archetypes by family:\n.* 80 frames/);
  });

  void it('gives every check rule a scope and every archetype a request that should find it', () => {
    assert.equal(checkRuleIdsByScopes(CHECK_RULE_SCOPES).length, CHECK_RULE_IDS.length);
    for (const a of catalog.archetypes) assert.ok(a.sampleQueries.length > 0, a.id);
  });
});

void describe('archetype packs', () => {
  const pack: ArchetypePack = { name: 'test-pack', archetypes: PACK_ARCHETYPES };
  const [packSection, packModule] = PACK_ARCHETYPES;
  assert.ok(packSection && packModule);

  void it('returns the core set unchanged when no pack is given', () => {
    assert.equal(overlayArchetypePacks(catalog, []), core);
    assert.ok(Object.values(core.origin).every((o) => o === 'core'));
  });

  void it('merges pack archetypes into one graph with the core ones', () => {
    const set = overlayArchetypePacks(catalog, [pack]);
    assert.equal(set.graph.totalArchetypes, catalog.archetypes.length + PACK_ARCHETYPES.length);
    assert.equal(set.origin[packSection.id], 'test-pack');
    assert.equal(set.origin['recessed-metric-well'], 'core');
    assert.ok(
      set.graph.adj.out[packSection.id]?.some(
        (e) => e.target === 'recessed-metric-well' && e.kind === 'follows',
      ),
      'a pack archetype may mix with a core one',
    );
    assert.ok(
      set.graph.standsIn[packSection.id]?.includes('contextual-product-shell.work-stage'),
      'a core slot takes a pack section by family',
    );
    assert.equal(set.graph.generatedFrom, `${catalog.generatedFrom}+test-pack`);
    assert.deepEqual(runCompose(set, { ids: [packSection.id, 'recessed-metric-well'] }).origin, {
      [packSection.id]: 'test-pack',
      'recessed-metric-well': 'core',
    });
  });

  void it('rejects an id that core, another pack or a component has, and the name core', () => {
    const well = catalog.archetypes.find((a) => a.id === 'recessed-metric-well');
    assert.ok(well);
    const problems = rejected([
      { name: 'dup', archetypes: [well, { ...packModule, id: 'button' }] },
      pack,
      { name: 'dup-2', archetypes: [packModule] },
    ]);
    assert.deepEqual(problems, [
      'archetype "recessed-metric-well" from pack "dup" is already defined by the core archetypes; rename it',
      'archetype "button" from pack "dup" is the id of a component; rename it',
      `archetype "${packModule.id}" from pack "dup-2" is already defined by pack "test-pack"; rename it`,
    ]);
    assert.match(rejected([{ ...pack, name: 'core' }])[0] ?? '', /pack name "core" is reserved/);
  });

  void it('rejects a core archetype that names a pack archetype', () => {
    const mix = {
      with: packSection.id,
      relation: 'stack-band',
      boundary: 'space-only',
      note: 'Core stands without a pack.',
    } as const;
    const leaning = {
      ...catalog,
      archetypes: catalog.archetypes.map((a) =>
        a.id === 'recessed-metric-well' ? { ...a, mixes: [...a.mixes, mix] } : a,
      ),
    };
    const problems = rejected([pack], leaning);
    assert.equal(problems.length, 1);
    assert.match(problems[0] ?? '', /core archetype "recessed-metric-well" mixes with "pack-/);
  });

  void it('holds a pack to the rules of the core archetypes', () => {
    // fields and blocks can be equal in size; what the children are to each other is not.
    const problems = rejected([
      {
        name: 'test-pack',
        archetypes: [
          { ...packModule, layout: { ...packModule.layout, pad: 'chip' } },
          { ...packSection, summary: 'Three AppShell panes.' },
        ],
      },
    ]);
    assert.equal(problems.length, 2, problems.join('\n'));
    assert.ok(problems.every((p) => p.startsWith('pack "test-pack": pack-')));
    assert.ok(problems.some((p) => p.includes('pad is chip')));
    assert.ok(problems.some((p) => p.includes('names the component "AppShell"')));
  });

  void describe('from CAUSTIC_ARCHETYPE_PACKS', () => {
    let dir = '';
    before(() => {
      dir = mkdtempSync(join(tmpdir(), 'caustic-pack-'));
    });
    after(() => rmSync(dir, { recursive: true, force: true }));

    const runWithPack = (archetypes: readonly unknown[], ...args: string[]) => {
      const file = join(dir, 'pack.json');
      writeFileSync(file, JSON.stringify({ name: 'test-pack', archetypes }));
      return spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
        encoding: 'utf8',
        cwd: repo,
        env: { ...process.env, CAUSTIC_ARCHETYPE_PACKS: file },
      });
    };

    void it('names the pack in every command that prints an archetype', () => {
      const listed = JSON.parse(
        runWithPack(PACK_ARCHETYPES, 'archetypes', '--q', 'tide', '--json').stdout,
      );
      assert.deepEqual(
        listed.matches
          .map((m: { node: { id: string }; origin: string }) => `${m.node.id} ${m.origin}`)
          .toSorted(),
        PACK_ARCHETYPES.map((a) => `${a.id} test-pack`).toSorted(),
      );
      const planned = JSON.parse(
        runWithPack(PACK_ARCHETYPES, 'plan', 'tide levels of a harbour', '--json').stdout,
      );
      assert.equal(planned.archetypes[0].id, packSection.id);
      assert.equal(planned.archetypes[0].origin, 'test-pack');
      for (const args of [
        ['discover'],
        ['plan', 'tide levels of a harbour'],
        ['compose', packSection.id],
        ['show', packSection.id],
      ])
        assert.match(
          runWithPack(PACK_ARCHETYPES, ...args).stdout,
          new RegExp(`${packSection.id}.*from test-pack`),
          args.join(' '),
        );
      const total = catalog.archetypes.length + PACK_ARCHETYPES.length;
      const sources = `${total} archetypes (${catalog.archetypes.length} core + ${PACK_ARCHETYPES.length} test-pack)`;
      for (const args of [['info'], []])
        assert.ok(runWithPack(PACK_ARCHETYPES, ...args).stdout.includes(sources), args.join(' '));
    });

    void it('refuses a pack in the old form and says in one line what changed', () => {
      const old = { id: 'old-one', tier: 'section', topology: { kind: 'uniform-grid' }, zones: [] };
      const res = runWithPack([old, packModule], 'archetypes');
      assert.equal(res.status, 2);
      const lines = res.stderr.trim().split('\n');
      assert.equal(lines.length, 2, res.stderr);
      assert.match(lines[0] ?? '', /pack\.json was written for an earlier version:$/);
      assert.match(
        lines[1] ?? '',
        /1 of 2 archetypes are in the old form: tier is now unit .*layout.*method is required.*archetype\.schema\.json/,
      );
    });

    void it('names the archetype and the field for any other problem of a file', () => {
      const res = runWithPack([{ ...packModule, keywords: ['one'] }], 'plan', 'settings');
      assert.equal(res.status, 2);
      assert.match(res.stderr, /archetype "pack-tide-level": keywords: write at least three/);
      for (const file of [join(dir, 'missing.json'), bin]) {
        const broken = spawnSync(process.execPath, ['--import', 'tsx', bin, 'archetypes'], {
          encoding: 'utf8',
          cwd: repo,
          env: { ...process.env, CAUSTIC_ARCHETYPE_PACKS: file },
        });
        assert.equal(broken.status, 2, broken.stderr);
        assert.ok(broken.stderr.startsWith(`caustic: archetype pack ${file} `), broken.stderr);
        assert.doesNotMatch(broken.stderr, /\n {4}at /);
      }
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
      lib(sec('plans', holding('b'), { mixes: [inside('b')] }), mod('b', price)),
      mixing(
        { with: 'b', slot: 'gone', relation: 'contains', boundary: 'space-only', note: 'In.' },
        mod('b', price),
      ),
      /"plans" has no slot "gone" to contain it; use price or choose/,
    ],
    [
      'a slot takes what a mix puts in it',
      lib(sec('plans', holding('b'), { mixes: [inside('b')] }), mod('b', price)),
      lib(sec('plans', price, { mixes: [inside('b')] }), mod('b', price)),
      /plans\.mixes\[0\]: "plans\.price" does not take "b"; it takes figure, so add a fill/,
    ],
    [
      'a host takes what a mix nests in it',
      lib(
        sec('plans', price, {
          mixes: [{ ...inside('b'), slot: 'stage', relation: 'nest-inside' }],
        }),
        frame('b'),
      ),
      lib(
        sec('plans', price, {
          places: ['pane'],
          mixes: [{ ...inside('b'), slot: 'stage', relation: 'nest-inside' }],
        }),
        sec('other', price),
        frame('b'),
      ),
      /"b\.stage" does not take "plans"; it takes any section at page/,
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

  void describe('compose', () => {
    const plans = sec('plans', {
      kind: 'grid',
      flow: 'even',
      columns: { count: 2 },
      gap: 'cards',
      children: [
        {
          ...price,
          id: 'cards',
          count: { min: 1, typical: 2, max: 2 },
          takes: [{ take: 'module', families: ['comparison'] }],
        },
        { ...action, id: 'period', takes: [{ take: 'component', job: 'pick-view' }] },
      ],
    });
    const { lib: set, graph: g } = setOf(
      [
        plans,
        mod('plan-card', { ...price, ...sheet }),
        mod('plain-card', price),
        mod('third-card', price),
        sec('unframed', price, { surfaceMode: 'M1', pageWidth: 'page-narrow' }),
        sec('side', price, { places: ['pane'] }),
        frame('shell', { count: { min: 1, typical: 1 } }),
        frame('filled', { ...sheet, count: { min: 1, typical: 1 } }),
      ],
      jobs,
    );
    const compose = (input: Parameters<typeof composeArchetypes>[2]) =>
      composeArchetypes(set, g, input);
    const codes = (input: Parameters<typeof composeArchetypes>[2]) =>
      compose(input).diagnostics.map((d) => d.code);
    const at = (input: Parameters<typeof composeArchetypes>[2]) =>
      compose(input).slots.map((p) => `${p.host}.${p.slot}=${p.items.map((i) => i.id).join()}`);

    void it('places sections, modules and components, in any order of the slots', () => {
      const input = {
        ids: ['shell', 'plans'],
        slots: { period: ['tabs'], 'plans.cards': ['plan-card', 'plain-card'] },
      };
      assert.deepEqual(at(input).toSorted(), [
        'plans.cards=plan-card,plain-card',
        'plans.period=tabs',
        'shell.stage=plans',
      ]);
      assert.deepEqual(codes(input), []);
      // The same slot written with and without its host is one slot, and a host nobody holds is the start.
      assert.deepEqual(at({ slots: { 'shell.stage': ['plans'], stage: ['unframed'] } }), [
        'shell.stage=plans,unframed',
      ]);
      assert.equal(compose({ slots: { 'shell.stage': ['plans'] } }).root, 'shell');
    });

    void it('says what a slot does not take, and what is missing around it', () => {
      const wrong: [string, Parameters<typeof composeArchetypes>[2]][] = [
        ['compose-slot-incompatible', { ids: ['plans'], slots: { period: ['button'] } }],
        ['compose-slot-incompatible', { ids: ['plans'], slots: { period: ['plan-card'] } }],
        [
          'compose-slot-count',
          { ids: ['plans'], slots: { period: ['tabs', 'segmented-control'] } },
        ],
        [
          'compose-slot-count',
          { ids: ['plans'], slots: { cards: ['plan-card', 'plain-card', 'third-card'] } },
        ],
        ['compose-unknown-slot', { ids: ['plans'], slots: { nowhere: ['tabs'] } }],
        ['compose-unknown-slot', { ids: ['plans'], slots: { 'plans.nowhere': ['tabs'] } }],
        ['compose-unknown-slot-host', { ids: ['plans'], slots: { 'shell.stage': ['unframed'] } }],
        ['compose-unplaced', { ids: ['shell', 'side'] }],
        ['compose-frame-in-sequence', { ids: ['plans', 'shell'] }],
        ['compose-module-in-sequence', { ids: ['plans', 'plan-card'] }],
        ['compose-ids-sequence-conflict', { ids: ['plans'], sequence: ['unframed'] }],
        ['compose-duplicate-archetype', { ids: ['plans', 'plans'] }],
        ['compose-width-necking', { ids: ['plans', 'unframed', 'plans'] }],
      ];
      for (const [code, input] of wrong)
        assert.deepEqual(codes(input), [code], JSON.stringify(input));
      assert.deepEqual(codes({ ids: ['plans', 'plans', 'plans'] }), [
        'compose-duplicate-archetype',
        'compose-surface-fatigue',
        'compose-grid-fatigue',
      ]);
      assert.ok(
        codes({ slots: { 'shell.stage': ['plans'], cards: ['plans'] } }).includes(
          'compose-slot-cycle',
        ),
      );
      const waiting = compose({ ids: ['shell'], slots: { period: ['tabs'] } }).diagnostics[0];
      assert.match(
        waiting?.message ?? '',
        /"period" is a slot of "plans".*add --slot shell\.stage=plans/,
      );
    });

    void it('sees a clash through every box around a slot', () => {
      const clash = { ids: ['filled', 'plans'], slots: { cards: ['plan-card'] } };
      assert.deepEqual(codes(clash), ['compose-m2-in-m2']);
      assert.equal(compose(clash).ok, true, 'a clash is a warning');
    });

    void it('parts neighbours by their surfaces when no mix says how', () => {
      const between = (sequence: string[]) =>
        compose({ sequence }).transitions.map((t) => `${t.boundary} ${t.gap ?? ''}`);
      assert.deepEqual(between(['plans', 'unframed']), ['space-only page-sections']);
      assert.deepEqual(between(['unframed', 'unframed']), ['symmetric-hairline divider']);
      const [stage] = compose({ ids: ['shell', 'plans', 'unframed'] }).slots;
      assert.equal(stage?.transitions.length, 1);
    });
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

  void it('is what the catalog ships', () => {
    assert.deepEqual(
      catalog.archetypes.map((a) => a.id),
      UNIT_ARCHETYPES.map((a) => a.id),
    );
    for (const unit of ['frame', 'section', 'module'] as const)
      assert.ok(
        UNIT_ARCHETYPES.some((a) => a.unit === unit),
        unit,
      );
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

  void it('has a second choice wherever it asks for a component that does not exist yet', () => {
    const done = new Set(Object.values(jobs).flat());
    for (const a of UNIT_ARCHETYPES)
      for (const { slot } of slotsOf(a.layout))
        if (slot.takes.some((f) => f.take === 'component' && !done.has(f.job)))
          assert.ok(
            slot.takes.some((f) => slotCandidates(lib, f, a).length > 0),
            `${a.id}.${slot.id}`,
          );
  });
});

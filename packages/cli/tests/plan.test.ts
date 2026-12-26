// `caustic plan`: a frame when the request needs one, the sections, and a pick for every slot; deterministic.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { jobsByComponent, layoutComponents, slotCandidates, slotsOf } from '@caustic-ui/catalog';
import { ARCHETYPE_UNITS, coreArchetypes, runCompose } from '../src/archetypes.ts';
import {
  blueprintOf,
  type Blueprint,
  type BlueprintGroup,
  type BlueprintNode,
  type BlueprintSlot,
} from '../src/blueprint.ts';
import { choiceLines, choicesOf } from '../src/choose.ts';
import { discover } from '../src/discover.ts';
import { find, isStudioQuery } from '../src/find.ts';
import { planFor, planLines } from '../src/plan.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, '../src/bin.ts');
const catalog = testCatalog();
const core = coreArchetypes(catalog);
const plan = (requirement: string) => planFor(core, requirement);
const units = (requirement: string) => plan(requirement).layout.map((b) => b.unit);
const sections = (requirement: string) =>
  plan(requirement)
    .archetypes.filter((a) => a.unit === 'section')
    .map((a) => a.id);
const use = (...ids: string[]) => planFor(core, 'three gym memberships', { use: ids });
/** What is laid out, each with the slot it stands in. */
const places = (requirement: string) =>
  plan(requirement).layout.map((b) => [b.id, b.in?.split('.')[1]]);
const notes = (requirement: string) => plan(requirement).notes.join('\n');
/** The slot for the evidence of a request for approval. */
const evidence = (requirement: string) =>
  slot(planFor(core, requirement, { use: ['approval-request'] }).layout, 'request-evidence');
/** The slot for the options of a comparison. */
const optionsFor = (requirement: string) =>
  slot(planFor(core, requirement, { use: ['pinned-footer-comparison-grid'] }).layout, 'peer-sheet');
const size = (lines: string[]) => lines.join('\n').length;
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: join(here, '../../..'),
  });

/** Every slot of a blueprint, the ones inside modules too. */
function slotsIn(node: BlueprintNode): BlueprintSlot[] {
  if ('layout' in node) return node.children.flatMap(slotsIn);
  return [node, ...(node.inside ? slotsIn(node.inside) : [])];
}
/** The groups a component builds, with what is said about them. */
const groups = (blueprints: readonly Blueprint[], component: string) => {
  const walk = (n: BlueprintNode): BlueprintGroup[] =>
    'layout' in n
      ? [...(n.use === component ? [n] : []), ...n.children.flatMap(walk)]
      : n.inside
        ? walk(n.inside)
        : [];
  return blueprints.flatMap((b) => walk(b.layout));
};
const slot = (blueprints: readonly Blueprint[], id: string): BlueprintSlot => {
  const found = blueprints.flatMap((b) => slotsIn(b.layout)).find((s) => s.slot === id);
  assert.ok(found, `a slot ${id}`);
  return found;
};
/** The group around a slot of text, with what is said about it. */
const around = (blueprints: readonly Blueprint[], title: string): BlueprintGroup => {
  const walk = (n: BlueprintNode): BlueprintGroup[] => {
    if (!('layout' in n)) return n.inside ? walk(n.inside) : [];
    const own = n.children.some((c) => 'slot' in c && c.slot === title);
    return [...(own ? [n] : []), ...n.children.flatMap(walk)];
  };
  const [found] = blueprints.flatMap((b) => walk(b.layout));
  assert.ok(found, `a group around ${title}`);
  return found;
};

void describe('what a request is answered with', () => {
  void it('answers a section with that section, laid out down to the slots of its modules', () => {
    const pricing = plan('pricing section with monthly yearly toggle and three plan cards');
    assert.deepEqual(
      pricing.layout.map((b) => [b.unit, b.id]),
      [['section', 'pinned-footer-comparison-grid']],
    );
    const slots = pricing.layout.flatMap((b) => slotsIn(b.layout));
    const view = slots.find((s) => s.put[0]?.id === 'segmented-control');
    assert.ok(view?.put[0]?.why, 'the switch for monthly and yearly, with a reason');
    assert.ok(view.or.some((p) => p.id === 'tabs'));
    const card = slots.find((s) => s.put[0]?.unit === 'module');
    assert.equal(card?.count?.typical, 3);
    assert.ok(card?.inside && slotsIn(card.inside).some((s) => s.put[0]?.id === 'button'));
    const lines = planLines(pricing);
    assert.ok(lines.length <= 60, `one section took ${lines.length} lines`);
  });

  void it('puts sections in the frame a request names, and adds no frame to one that names none', () => {
    const app = plan(
      'app shell with sidebar, analytics dashboard with KPIs and a transactions table',
    );
    assert.deepEqual(app.layout.map((b) => b.unit)[0], 'frame');
    const well = app.archetypes.find((a) => a.id === 'recessed-metric-well');
    assert.match(well?.in ?? '', /^contextual-product-shell\./);
    assert.equal(slot(app.layout, (well?.in ?? '').split('.')[1] ?? '').put[0]?.id, well?.id);
    for (const requirement of [
      'a dashboard with analytics, charts and filters',
      'compare plans side by side',
      'a section with the features of the product in tiles',
      'filterable orders directory with search, pagination and empty state',
    ])
      assert.ok(!units(requirement).includes('frame'), requirement);
  });

  void it('answers one item with a module alone', () => {
    for (const [requirement, id] of [
      ['one pricing plan card', 'choice-offer'],
      ['member row with a role', 'record-row'],
      ['order summary with a total and a pay button', 'summary-ledger'],
    ] as const) {
      assert.deepEqual(units(requirement), ['module'], requirement);
      assert.equal(plan(requirement).layout[0]?.id, id);
    }
  });

  void it('routes different requests to different archetypes', () => {
    for (const [requirement, id] of [
      ['chat session with an agent transcript and tool calls', 'centered-reading-rail'],
      ['multi-pane code review studio with inspector and sidebar', 'contextual-product-shell'],
      ['workspace account settings and preferences', 'borderless-ruled-flow'],
      ['three-step onboarding wizard with OTP verification', 'centered-focus-stage'],
      ['support ticket inbox and master-detail triage queue', 'master-detail-split'],
      ['deployment timeline and audit activity history feed', 'chronological-activity-spine'],
      ['checkout flow with sticky order summary rail', 'sticky-rail-workspace'],
    ] as const)
      assert.equal(plan(requirement).archetypes[0]?.id, id, requirement);
  });

  void it('puts sections that follow each other in the order of the graph, and says how they part', () => {
    const mixed = plan(
      'analytics dashboard with charts, metrics, and deployment timeline activity history',
    );
    assert.ok(mixed.layout.length >= 2);
    assert.equal(mixed.transitions.length, mixed.layout.length - 1);
    for (const [i, t] of mixed.transitions.entries()) {
      assert.deepEqual([t.from, t.to], [mixed.layout[i]?.id, mixed.layout[i + 1]?.id]);
      const back = core.graph.adj.out[t.to]?.some(
        (e) => e.target === t.from && e.kind === 'follows',
      );
      const there = core.graph.adj.out[t.from]?.some(
        (e) => e.target === t.to && e.kind === 'follows',
      );
      assert.ok(there || !back, `${t.from} before ${t.to}`);
    }
  });

  void it('gives the list to choose from when the words of a requirement pick nothing', () => {
    for (const requirement of [
      'kanban board for issues',
      'map with store locations',
      'rich text document editor',
      'candlestick trading chart',
      'drag and drop calendar',
      '칸반 보드',
    ]) {
      const none = plan(requirement);
      assert.deepEqual(none.archetypes, [], requirement);
      assert.deepEqual(none.layout, [], requirement);
      assert.equal(none.choices?.total, catalog.archetypes.length, requirement);
      assert.ok((none.parts?.length ?? 0) <= 4, requirement);
      assert.ok(!none.next.some((n) => n.includes('compose')), requirement);
      assert.ok(
        none.next.some((n) => n.includes('find ')),
        requirement,
      );
      const printed = planLines(none).join('\n');
      assert.match(printed, /Choose by meaning/);
      assert.ok(printed.includes(`plan "${requirement}" --use <id,...>`), requirement);
      assert.match(printed, /say in one line why nothing fits/);
      for (const a of catalog.archetypes)
        assert.ok(printed.includes(`\n  ${a.id}: ${a.bestFor}\n`), a.id);
    }
  });

  void it('says what each pick is best for, and how to choose another', () => {
    const picked = plan('login screen');
    const printed = planLines(picked).join('\n');
    for (const a of picked.archetypes) assert.ok(printed.includes(`best for: ${a.bestFor}`), a.id);
    assert.match(printed, /choose from the list \(npx @caustic-ui\/cli archetypes\)/);
    assert.equal(picked.choices, undefined);
    assert.equal(picked.parts, undefined);
  });

  void it('lays out the sections a page is asked to have, in the order of the request', () => {
    const page = 'stacked-section-page';
    const landing = [
      [page, undefined],
      ['asymmetric-narrative-chapter', 'opening'],
      ['concentric-bento-tray', 'body-sections'],
      ['pinned-footer-comparison-grid', 'body-sections'],
    ];
    assert.deepEqual(
      places('landing page for a host with a hero, features and three pricing plans'),
      landing,
    );
    assert.deepEqual(places('landing page for a bakery: hero, features and pricing'), landing);
    // The plans open the page that is named after them.
    for (const requirement of ['pricing page', 'pricing page with an overview'])
      assert.deepEqual(
        places(requirement).find(([, slotId]) => slotId === 'opening'),
        ['pinned-footer-comparison-grid', 'opening'],
        requirement,
      );
  });

  void it('adds no section for what a page is for, for a clause, or for the facts of one thing', () => {
    for (const [requirement, id] of [
      ['landing page for a pricing tool with a hero', 'pinned-footer-comparison-grid'],
      ['landing page with a hero and a button to sign up', 'credential-entry-surface'],
      ['the name of our company with the year and links to the terms', 'borderless-ruled-flow'],
      ['landing page', 'concentric-bento-tray'],
    ] as const)
      assert.ok(!sections(requirement).includes(id), `${requirement}: no ${id}`);
  });

  void it('says which part of a page has no section, and which ones are more than it lays out', () => {
    const none = notes('landing page with a hero, pricing, testimonials and FAQ');
    assert.match(none, /no section here is for "testimonials", "FAQ"\./);
    assert.match(none, /build it from modules and components/);
    assert.match(notes('landing page with a hero and customer reviews'), /"customer reviews"/);
    assert.equal(notes('landing page with a hero, features and a button'), '');
    const long = notes('homepage with a hero, a changelog, features and pricing');
    assert.match(long, /more than is laid out here: pinned-footer-comparison-grid\./);
    assert.match(long, /--use stacked-section-page,pinned-footer-comparison-grid/);
  });

  void it('reads what follows a colon or stands in brackets as facts of the thing before it, not as parts of the page', () => {
    for (const requirement of [
      'The public landing page of a hosting service. Show what it does (previews, rollbacks, alerts), what customers say about it, and the price: Free ($0), Team ($24 per member a month) and Business ($64 per member a month), paid by month or by year. End with an invitation to start for free.',
      'landing page with features and pricing: free, team and business',
    ]) {
      assert.ok(sections(requirement).includes('pinned-footer-comparison-grid'), requirement);
      assert.equal(notes(requirement), '', requirement);
    }
    // After the page itself, or a word for its parts, a colon starts the list of its parts.
    assert.match(notes('landing page: a hero, pricing, testimonials'), /"testimonials"\./);
    assert.match(
      notes('The landing page has these sections: testimonials, pricing'),
      /"testimonials"\./,
    );
  });

  void it('names another archetype for the same work, which may be made for the special case', () => {
    const base = catalog.archetypes.find((a) => a.id === 'approval-request');
    assert.ok(base);
    const special = {
      ...base,
      id: 'final-step-checkpoint',
      name: 'Final Step Checkpoint',
      bestFor: 'A step with no way back.',
      keywords: ['approval', 'irreversible'],
    };
    const set = coreArchetypes({ ...catalog, archetypes: [...catalog.archetypes, special] });
    const risky = planFor(set, 'approval request before the agent runs a risky command');
    assert.equal(risky.archetypes[0]?.id, base.id);
    assert.deepEqual(
      risky.others?.map((o) => [o.id, o.insteadOf]),
      [[special.id, base.id]],
    );
    assert.match(
      planLines(risky).join('\n'),
      /or, in its place, final-step-checkpoint: A step with no way back\./,
    );
    const irreversible = planFor(set, 'approval of an irreversible command');
    assert.equal(irreversible.archetypes[0]?.id, special.id);
    assert.equal(planFor(set, 'x', { use: [base.id] }).others, undefined);
  });

  void it('adds a second section only for a part of the request the first leaves open', () => {
    const asked = 'before the agent deletes these files, show me which ones and let me say no';
    assert.ok(!sections(asked).includes('credential-entry-surface'));
    assert.deepEqual(sections('bento grid'), ['concentric-bento-tray']);
    assert.deepEqual(sections('dashboard with metrics and an activity log').toSorted(), [
      'chronological-activity-spine',
      'recessed-metric-well',
    ]);
    assert.deepEqual(sections('dashboard with KPIs and an orders table').toSorted(), [
      'filterable-collection-index',
      'recessed-metric-well',
    ]);
  });

  void it('keeps the list near 4,000 characters in a library of 250, and opens it by family', () => {
    const [core0, ...rest] = catalog.archetypes;
    assert.ok(core0);
    const many = Array.from({ length: 250 }, (_, i) => {
      const a = [core0, ...rest][i % catalog.archetypes.length] ?? core0;
      return i < catalog.archetypes.length ? a : { ...a, id: `${a.id}-${i}`, mixes: [] };
    });
    const large = coreArchetypes({ ...catalog, archetypes: many });
    const none = planFor(large, 'kanban board for issues');
    assert.equal(none.choices?.total, 250);
    assert.ok(none.choices.folded?.module, 'modules are counted by family');
    assert.ok(size(planLines(none)) < 4_600, `${size(planLines(none))} characters`);
    assert.ok(size(planLines(plan('kanban board for issues'))) < 4_600);
    for (const unit of ARCHETYPE_UNITS)
      for (const family of new Set(many.map((a) => a.family))) {
        const opened = choicesOf(large, { unit, family });
        assert.equal(opened.folded, undefined);
        const listed = Object.keys(opened.list[unit] ?? {}).length;
        assert.equal(listed + (opened.more ?? 0), opened.total);
        assert.ok(size(choiceLines(opened)) < 4_000, `${unit} ${family}`);
      }
  });

  void it('lays out the archetypes chosen with use, whatever the words of the request say', () => {
    const alone = use('approval-request');
    assert.deepEqual(
      alone.layout.map((b) => b.id),
      ['approval-request'],
    );
    assert.deepEqual(alone.diagnostics, []);
    assert.equal(alone.choose, undefined);

    const screen = use(
      'contextual-product-shell',
      'recessed-metric-well',
      'filterable-collection-index',
    );
    assert.deepEqual(screen.diagnostics, []);
    assert.deepEqual(
      screen.layout.map((b) => b.id),
      ['contextual-product-shell', 'recessed-metric-well', 'filterable-collection-index'],
    );
    assert.ok(
      screen.archetypes.slice(1).every((a) => a.in?.startsWith('contextual-product-shell.')),
    );

    const inSection = use('pinned-footer-comparison-grid', 'choice-offer');
    assert.equal(inSection.layout.length, 1);
    assert.match(inSection.archetypes[1]?.in ?? '', /^pinned-footer-comparison-grid\./);

    assert.throws(() => use('nope-nope'), /unknown archetype "nope-nope"/);
    assert.throws(() => use('button'), /is a component/);
    assert.throws(() => use(' '), /at least one/);
  });

  void it('says what does not fit in a choice, in the words of compose', () => {
    const ids = ['master-detail-split', 'pinned-footer-comparison-grid'];
    const misfit = planFor(core, 'three gym memberships', { use: ids });
    assert.ok(misfit.diagnostics.length > 0);
    assert.deepEqual(misfit.diagnostics, runCompose(core, { ids }).diagnostics);
    assert.match(planLines(misfit).join('\n'), /\[ERROR\] compose-unplaced/);
    const twoFrames = planFor(core, 'x', { use: ['master-detail-split', 'stacked-section-page'] });
    assert.ok(twoFrames.diagnostics.some((d) => d.code === 'compose-frame-in-sequence'));
  });

  void it('keeps short requirements answered, and finds every archetype by its name', () => {
    for (const [requirement, id] of [
      ['login screen', 'credential-entry-surface'],
      ['login', 'credential-entry-surface'],
      ['billing history table', 'filterable-collection-index'],
      ['settings', 'borderless-ruled-flow'],
    ] as const)
      assert.ok(
        plan(requirement)
          .archetypes.slice(0, 3)
          .some((a) => a.id === id),
        `${requirement}: ${plan(requirement)
          .archetypes.map((a) => a.id)
          .join(', ')}`,
      );
    for (const a of catalog.archetypes)
      assert.ok(
        plan(a.name)
          .archetypes.slice(0, 3)
          .some((x) => x.id === a.id),
        `${a.name}: ${plan(a.name)
          .archetypes.map((x) => x.id)
          .join(', ')}`,
      );
  });

  void it('is deterministic, prints only ids that exist, and rejects an empty requirement', () => {
    const settings = plan('workspace account settings and preferences');
    assert.deepEqual(settings, plan('workspace account settings and preferences'));
    assert.ok(settings.components.length > 0);
    for (const id of settings.components) assert.ok(catalog.components[id], id);
    assert.match(settings.install.add, /^npx @caustic-ui\/cli add /);
    assert.throws(() => plan('  '), /needs a requirement/);
  });

  void it('prints a compose command that gives the same screen without a diagnostic', () => {
    for (const requirement of [
      'app shell with sidebar, analytics dashboard with KPIs and a transactions table',
      'pricing section with monthly yearly toggle and three plan cards',
    ]) {
      const planned = plan(requirement);
      const args = /cli (compose .*)$/.exec(planned.next[0] ?? '')?.[1]?.split(' ') ?? [];
      const composed = run(...args, '--json');
      assert.equal(composed.status, 0, composed.stderr);
      const data = JSON.parse(composed.stdout);
      assert.deepEqual(data.diagnostics, []);
      assert.deepEqual(
        data.layout.map((b: Blueprint) => b.id),
        planned.layout.map((b) => b.id),
      );
    }
  });
});

void describe('the picks for a slot', () => {
  const lib = { archetypes: catalog.archetypes, jobs: jobsByComponent(catalog) };

  void it('gives every slot of every archetype something that fits, with a reason and no clash first', () => {
    for (const a of catalog.archetypes) {
      const shown = slotsIn(blueprintOf(core, a).layout);
      assert.deepEqual(
        shown.map((s) => s.slot),
        slotsOf(a.layout).map(({ slot: s }) => s.id),
        a.id,
      );
      for (const [i, { slot: s }] of slotsOf(a.layout).entries()) {
        const at = `${a.id}.${s.id}`;
        const [first] = shown[i]?.put ?? [];
        assert.ok(first, at);
        if (first.unit === 'text') continue;
        assert.ok(first.why, `${at}: ${first.id} has a reason`);
        assert.ok(
          s.takes.some((f) => slotCandidates(lib, f, a).includes(first.id)),
          `${at} takes ${first.id}`,
        );
        if (first.clash)
          assert.ok(
            shown[i]?.or.every((p) => p.clash),
            `${at}: a clash comes last`,
          );
      }
    }
  });

  void it('says that a job has no component yet, and what to do', () => {
    const waiting = catalog.archetypes.flatMap((a) =>
      slotsIn(blueprintOf(core, a).layout).filter((s) => s.missing),
    );
    for (const s of waiting) assert.ok(s.missing?.instead);
    const chart = plan('line chart with a period switch');
    const missing = chart.layout.flatMap((b) => slotsIn(b.layout)).find((s) => s.missing);
    assert.equal(missing?.missing?.job, 'show-chart');
    assert.match(
      planLines(chart).join('\n'),
      /no component for show-chart yet: draw the chart yourself/,
    );
  });

  void it('lets the request name a component of the job', () => {
    const named = plan('pricing plans with monthly and yearly tabs');
    const view = named.layout
      .flatMap((b) => slotsIn(b.layout))
      .find((s) => [...s.put, ...s.or].some((p) => p.id === 'tabs'));
    assert.deepEqual(view?.put[0], { id: 'tabs', unit: 'component', why: 'the request names it' });
  });

  void it('shows the content the request speaks of first, and keeps the order of the slot without one', () => {
    for (const [requirement, id] of [
      ['approval before the agent runs a risky command', 'copy-line'],
      ['approve the migration script', 'copy-line'],
      ['approve the code changes before they are merged', 'code-diff'],
      ['let me say no before these files are deleted', 'list'],
      ['approve a payment to a vendor', 'list-description'],
      ['a refund that is sent with a command', 'list-description'],
      ['a nurse confirms the dose', 'list-description'],
      ['approve a change of the opening hours', 'list-description'],
      ['approve or deny', 'list-description'],
    ] as const)
      assert.equal(evidence(requirement).put[0]?.id, id, requirement);
    assert.equal(
      evidence('approval before a risky command').put[0]?.why,
      'the request says "command"',
    );
    // A picture or a table that comes first in its slot stays there.
    const words = 'the commands, the code changes and the files';
    const first = (id: string, at: string) =>
      slot(planFor(core, words, { use: [id] }).layout, at).put[0]?.id;
    assert.equal(first('asymmetric-narrative-chapter', 'visual-stage'), 'aspect-frame');
    assert.equal(first('filterable-collection-index', 'collection-grid'), 'table');
  });

  void it('counts what the request counts, and says what to do with more than a slot holds', () => {
    const cases = catalog.archetypes.find((a) => a.id === 'pinned-footer-comparison-grid')?.method
      .cases;
    assert.ok(cases);
    for (const [requirement, typical] of [
      ['four pricing plans', 4],
      ['2 plans', 2],
      ['three-tier pricing', 3],
      ['pricing plans with a 30 day trial', 3],
      ['plans from 4,000 a year', 3],
    ] as const) {
      assert.equal(optionsFor(requirement).count?.typical, typical, requirement);
      assert.equal(optionsFor(requirement).asked, undefined, requirement);
    }
    assert.deepEqual(optionsFor('five plans with one for companies').asked, {
      n: 5,
      instead: cases.many,
    });
    const five = planLines(plan('compare five plans')).join('\n');
    assert.ok(five.includes(`The request asks for 5: ${cases.many}`));
    assert.match(planLines(plan('compare four plans')).join('\n'), /the second one leads/);
    assert.ok(!planLines(plan('compare plans')).join('\n').includes(cases.many));
  });

  void it('leaves out a control that a slot around it already is for the whole', () => {
    const well = catalog.archetypes.find((a) => a.id === 'recessed-metric-well');
    const chart = catalog.archetypes.find((a) => a.id === 'chart-panel');
    assert.ok(well?.unit === 'section' && well.layout.kind === 'stack' && chart);
    const range = (role: string | undefined) => {
      const [first, ...rest] = well.layout.kind === 'stack' ? well.layout.children : [well.layout];
      const period = {
        kind: 'slot',
        id: 'well-period',
        role: role ?? '',
        emphasis: 'supporting',
        takes: [{ take: 'component', job: 'pick-view' }],
      } as const;
      const host: typeof well = role
        ? {
            ...well,
            layout: { kind: 'stack', gap: 'sections', children: [period, first, ...rest] },
          }
        : well;
      return slot(
        [blueprintOf(core, chart, [{ host, slot: 'chart-sheet' }], { expand: true })],
        'chart-range',
      );
    };
    assert.equal(
      range('Changes the period of the figures and the charts together.').doneBy,
      'recessed-metric-well.well-period',
    );
    // Without one outside, or with one for something else, the chart keeps its own.
    assert.equal(range(undefined).doneBy, undefined);
    assert.equal(range('Shows the figures of one team or of all.').doneBy, undefined);
  });

  void it('names the component that builds a group, and none where the shell does it', () => {
    const uses = (id: string) => {
      const a = catalog.archetypes.find((x) => x.id === id);
      assert.ok(a);
      const found: string[] = [];
      const walk = (n: BlueprintNode): void => {
        if (n.use) found.push(n.use);
        if ('layout' in n) n.children.forEach(walk);
      };
      const b = blueprintOf(core, a);
      walk(b.layout);
      return [...(b.use ? [b.use] : []), ...found];
    };
    assert.deepEqual(uses('contextual-product-shell'), ['app-shell']);
    assert.ok(uses('master-detail-split').includes('split-layout'));
    assert.ok(uses('concentric-bento-tray').includes('bento-grid'));
    assert.ok(uses('recessed-metric-well').includes('auto-grid'));
    assert.ok(uses('pinned-footer-comparison-grid').includes('page-container'));
    for (const a of catalog.archetypes)
      assert.deepEqual(
        [...new Set(uses(a.id))],
        layoutComponents(a),
        `${a.id}: the docs name the same`,
      );
    const inFrame = runCompose(core, {
      ids: ['contextual-product-shell', 'recessed-metric-well'],
    }).layout.find((b) => b.id === 'recessed-metric-well');
    assert.equal(inFrame?.use, undefined, 'the frame gives the width');
  });
});

void describe('options that are compared part by part', () => {
  const id = 'pinned-footer-comparison-grid';

  void it('stand in a Switcher that lines up their parts, in plan, show and compose', () => {
    const a = catalog.archetypes.find((x) => x.id === id);
    assert.ok(a);
    const answers = [
      plan('compare plans side by side').layout,
      runCompose(core, { ids: [id] }).layout,
      [blueprintOf(core, a)],
    ];
    for (const layout of answers) {
      const [group, ...others] = groups(layout, 'switcher');
      assert.ok(group);
      assert.equal(others.length, 0);
      assert.match(group.notes.join('; '), /alignParts and threshold="lg"/);
      assert.doesNotMatch(group.notes.join('; '), /columns at least/);
      assert.equal(groups(layout, 'auto-grid').length, 0);
    }
    assert.ok(plan('compare plans side by side').components.includes('switcher'));
  });

  void it('have name, figure, facts and action as direct children, which is what alignParts lines up', () => {
    const peers = slot(plan('compare plans side by side').layout, 'peer-sheet');
    const { inside } = peers;
    assert.ok(inside && 'layout' in inside && inside.layout === 'stack');
    const holds = inside.children.map((c) => slotsIn(c).map((s) => s.slot));
    assert.deepEqual(holds, [
      ['offer-name', 'offer-mark', 'offer-audience'],
      ['offer-figure'],
      ['offer-facts'],
      ['pinned-footer'],
    ]);
    // The gap of the option is narrower than the space around its hairline, so plan says both sides of it.
    assert.match(inside.classes, /gap-blocks/);
    const action = slot(plan('compare plans side by side').layout, 'pinned-footer');
    assert.match(action.classes, /border-t border-border-subtle pt-divider/);
    assert.match(action.notes.join('; '), /the same divider space above its hairline/);
  });

  void it('are the only grids that change: figures, tiles and links keep theirs', () => {
    const changed = catalog.archetypes.filter((a) => layoutComponents(a).includes('switcher'));
    assert.deepEqual(
      changed.map((a) => a.id),
      [id],
    );
    // One more thing in the grid, or a fifth option, and it is a grid again.
    const a = catalog.archetypes.find((x) => x.id === id);
    assert.ok(a?.unit === 'section' && a.layout.kind === 'stack');
    const grid = a.layout.children.find((c) => c.kind === 'grid');
    assert.ok(grid?.kind === 'grid');
    const [peers] = grid.children;
    assert.ok(peers.kind === 'slot' && peers.count);
    const builtWith = (children: typeof grid.children) =>
      layoutComponents({ ...a, layout: { ...grid, children } }).at(-1);
    assert.equal(builtWith([peers]), 'switcher');
    assert.equal(builtWith([{ ...peers, count: { ...peers.count, max: 5 } }]), 'auto-grid');
    assert.equal(builtWith([peers, { ...peers, id: 'one-more', span: 3 }]), 'auto-grid');
  });
});

void describe('what may vary', () => {
  const id = 'pinned-footer-comparison-grid';

  void it('is in the plan of every archetype laid out, so a plan alone is enough to choose a shape', () => {
    const page = plan('landing page with a hero and three pricing plans');
    const text = planLines(page).join('\n');
    assert.ok(page.layout.length >= 2);
    for (const b of page.layout) {
      const vary = catalog.archetypes.find((a) => a.id === b.id)?.method.vary;
      assert.deepEqual(b.vary, vary);
      for (const v of vary ?? []) assert.ok(text.includes(v.when), `${b.id}: ${v.what}`);
    }
  });

  void it('says beside the page width what else it may be, once', () => {
    const rail = catalog.archetypes.find((a) => a.id === 'sticky-rail-workspace');
    const width = rail?.method.vary.find((v) => v.what === 'page width');
    assert.ok(width);
    const text = planLines(use('sticky-rail-workspace')).join('\n');
    assert.ok(text.includes(`width page-md, or page-xl (${width.when})`));
    assert.equal(text.split(width.when).length, 2);
  });

  void it('gives the options one tray with the leading one raised, down to the actions on it', () => {
    const text = planLines(use(id)).join('\n');
    for (const token of ['bg-bg-sunken', 'border-tray-edge', 'rounded-lg', 'p-tray', 'p-card'])
      assert.match(text, new RegExp(`surface of the options: .*${token}`), token);
    assert.match(text, /weight of the other actions: soft \| outline\. Outline on the tray/);
    assert.match(
      text,
      /edge above the actions: a hairline \| space alone\. Space alone on the tray/,
    );
    // Without a choice it stays a surface for each: the layout itself does not change.
    assert.equal(slot(use(id).layout, 'peer-sheet').put[0]?.id, 'choice-offer');
    assert.match(text, /stack peer-sheet: .*bg-surface p-card rounded-md/);
  });
});

void describe('the space at the sides of a page', () => {
  const page = 'stacked-section-page';
  const section = 'pinned-footer-comparison-grid';

  void it('comes from one page container per band of a public page, and never from an inset of one size', () => {
    const layout = use(page, section).layout;
    const bands = groups(layout, 'page-container');
    assert.deepEqual(
      bands.map((g) => g.id),
      ['page-header', 'page-body', 'page-footer'],
    );
    for (const band of bands) {
      assert.doesNotMatch(band.classes, /(^| )p-/, `${band.id ?? ''}: ${band.classes}`);
      assert.match(band.notes.join('; '), /width="full" .*adds no side space/);
    }
    // The header keeps the height of a bar, and the line of a band is not cut off at the content.
    assert.match(bands[0]?.classes ?? '', /(^| )py-bar( |$)/);
    assert.match(bands[0]?.notes.join('; ') ?? '', /hairline runs to both edges/);
    assert.doesNotMatch(planLines(use(page, section)).join('\n'), /[ {]p-page/);
    assert.equal(layout.find((b) => b.id === section)?.use, undefined, 'the frame has the space');
  });

  void it('is there for a frame with a page width on its own, and once inside a shell', () => {
    const id = 'sticky-rail-workspace';
    assert.equal(use(id).layout[0]?.use, 'page-container');
    const inShell = use('contextual-product-shell', id).layout;
    assert.equal(inShell.find((b) => b.id === id)?.use, undefined);
    assert.match(around(inShell, 'work-stage').classes, /p-card-sm/);
  });

  void it('is left out of a stage that holds panes, which run to its edges', () => {
    const shell = 'contextual-product-shell';
    const compose = runCompose(core, {
      root: shell,
      slots: { [`${shell}.work-stage`]: ['master-detail-split'] },
    });
    for (const layout of [use(shell, 'master-detail-split').layout, compose.layout]) {
      const stage = around(layout, 'work-stage');
      assert.doesNotMatch(stage.classes, /(^| )p-/);
      assert.match(stage.notes.join('; '), /no inset and no scroll/);
      assert.doesNotMatch(stage.notes.join('; '), /(^|; )scrolls by itself/);
    }
    assert.match(around(use(shell).layout, 'work-stage').notes.join('; '), /scrolls by itself/);
  });
});

void describe('the title of a section', () => {
  const id = 'pinned-footer-comparison-grid';
  void it('is text-display on a public page, for the plans as for the closing', () => {
    const page = use('stacked-section-page', 'asymmetric-narrative-chapter', id).layout;
    for (const title of ['comparison-title', 'invitation-claim']) {
      const heading = around(page, title);
      assert.match(heading.notes.join('; '), /the title is text-display/, title);
      assert.match(heading.classes, /gap-display-desc-sm/, title);
      assert.equal(heading.use, undefined, 'the header component stops at text-title-lg');
    }
    // The name of an option is no title of a section.
    assert.doesNotMatch(around(page, 'offer-name').notes.join('; '), /text-display/);
  });

  void it('is text-display-lg for the first title of a public page alone, whichever section opens it', () => {
    const frame = 'stacked-section-page';
    const openings = {
      'asymmetric-narrative-chapter': 'headline',
      'pinned-footer-comparison-grid': 'comparison-title',
      'centered-reading-rail': 'reading-title',
    };
    for (const [section, title] of Object.entries(openings)) {
      const compose = runCompose(core, {
        root: frame,
        slots: {
          [`${frame}.opening`]: [section],
          [`${frame}.body-sections`]: [
            section === id ? 'asymmetric-narrative-chapter' : id,
            'concentric-bento-tray',
          ],
        },
      });
      const heading = around(compose.layout, title);
      assert.match(heading.notes.join('; '), /first title of the page.*text-display-lg/, section);
      assert.match(heading.classes, /gap-display-desc( |$)/, section);
      const large = compose.layout.flatMap((b) =>
        JSON.stringify(b.layout).includes('text-display-lg') ? [b.id] : [],
      );
      assert.deepEqual(large, [section], 'no other title has this size');
    }
    // Further down the page a chapter says itself how large its headline is.
    const later = runCompose(core, {
      root: frame,
      slots: {
        [`${frame}.opening`]: [id],
        [`${frame}.body-sections`]: ['asymmetric-narrative-chapter'],
      },
    });
    assert.doesNotMatch(around(later.layout, 'headline').notes.join('; '), /text-display/);
    assert.match(around(later.layout, 'headline').classes, /gap-0/);
  });

  void it('keeps the size of a product inside a product and on its own', () => {
    for (const ids of [['contextual-product-shell', id], [id]]) {
      const heading = around(use(...ids).layout, 'comparison-title');
      assert.equal(heading.use, 'section-header');
      assert.match(heading.classes, /gap-title-desc/);
      assert.doesNotMatch(heading.notes.join('; '), /text-display/);
    }
    const chapter = around(use('asymmetric-narrative-chapter').layout, 'headline');
    assert.doesNotMatch(chapter.notes.join('; '), /text-display/);
    assert.match(chapter.classes, /gap-0/);
    assert.match(planLines(use(id)).join('\n'), /text-title-lg inside a product/);
  });
});

void describe('find and discover', () => {
  void it('find avoids role-boost noise and scopes studio queries without hardcoded synonym dictionaries', () => {
    const queue = find(catalog, 'review approval stage queue', { limit: 8 });
    assert.ok(!queue.results.slice(0, 5).some((r) => r.id === 'cover'));
    // An info button is a Popover or a Tooltip; "what is this" has filler words only and is found as a whole keyword.
    for (const need of ['info icon', 'what is this', 'What is this?']) {
      const help = find(catalog, need, { limit: 2 }).results.map((r) => r.id);
      assert.deepEqual(help, ['popover', 'tooltip'], need);
    }
    assert.equal(isStudioQuery('color picker with hex swatch and gradient palette', catalog), true);
    assert.equal(
      isStudioQuery('multi-pane code review studio with inspector and sidebar', catalog),
      true,
    );
    assert.equal(isStudioQuery('settings with a save bar', catalog), false);
    assert.equal(isStudioQuery('auth token', catalog), false);
    assert.equal(isStudioQuery('jwt token refresh', catalog), false);
    assert.equal(isStudioQuery('command palette', catalog), false);
    assert.equal(isStudioQuery('command palette for quick actions', catalog), false);
    assert.equal(isStudioQuery('design token table', catalog), true);
    assert.equal(isStudioQuery('token diff', catalog), true);
  });

  void it('discover defaults to core scope and hides studio components unless requested', () => {
    const own = discover(core);
    assert.equal(own.scope, 'core');
    assert.ok(own.total >= 70 && own.total < 100);
    assert.ok(own.hiddenStudio > 20);
    assert.equal(own.totalArchetypes, catalog.archetypes.length);
    assert.equal(own.archetypes?.length, catalog.archetypes.length);
    const all = discover(core, { scope: 'all' });
    assert.equal(all.total, Object.keys(catalog.components).length);
    assert.equal(all.hiddenStudio, 0);
  });

  void it('plans without components when the catalog has none', () => {
    const bare = planFor(
      coreArchetypes({ ...catalog, components: {} }),
      'compare plans side by side',
    );
    assert.ok(bare.layout.length > 0);
    assert.deepEqual(bare.components, []);
    assert.doesNotMatch(planLines(bare).join('\n'), /--depth api/);
  });
});

void describe('caustic plan (CLI)', () => {
  void it('prints text by default and JSON with --json', () => {
    const text = run('plan', 'an analytics dashboard with filters');
    assert.equal(text.status, 0, text.stderr);
    assert.match(text.stdout, /^section recessed-metric-well: /m);
    assert.doesNotMatch(text.stdout, /components by category|topology|zones/);
    const json = run('plan', 'an analytics dashboard with filters', '--json');
    assert.equal(JSON.parse(json.stdout).archetypes[0].id, 'recessed-metric-well');
  });

  void it('takes a choice with --use, and exits 1 when it does not fit together', () => {
    const chosen = run('plan', 'gym', '--use', 'pinned-footer-comparison-grid,choice-offer');
    assert.equal(chosen.status, 0, chosen.stderr);
    assert.match(chosen.stdout, /^section pinned-footer-comparison-grid: /m);
    const misfit = run('plan', 'gym', '--use', 'master-detail-split,pinned-footer-comparison-grid');
    assert.equal(misfit.status, 1);
    assert.match(misfit.stdout, /\[ERROR\] compose-unplaced/);
    assert.match(run('archetypes').stdout, /^ {2}choice-offer: /m);
    assert.match(run('archetypes', '--family', 'comparison').stdout, /^ {2}choice-offer: /m);
  });

  void it('exits 1 without a requirement', () => {
    assert.equal(run('plan').status, 1);
  });
});

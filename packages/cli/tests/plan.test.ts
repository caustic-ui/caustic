// `caustic plan`: recipe-free compositional planner (Grammar Archetypes + category-grouped components); deterministic.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { composeArchetypes, type CatalogArchetype } from '@caustic-ui/catalog';
import { planFor, planLines } from '../src/plan.ts';
import { find, isStudioQuery } from '../src/find.ts';
import { discover } from '../src/discover.ts';
import { graphForCatalog } from '../src/info.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, '../src/bin.ts');
const catalog = testCatalog();
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: join(here, '../../..'),
  });

void describe('planFor', () => {
  void it('matches Grammar Archetypes and category-grouped components without recipes', () => {
    const plan = planFor(catalog, 'a dashboard with analytics, charts and filters');
    assert.ok(plan.archetypes.length >= 1);
    const primary = plan.archetypes[0];
    assert.equal(primary?.id, 'recessed-metric-well');
    assert.ok(primary?.pageWidth);
    assert.ok(primary?.density);
    assert.ok(primary?.measure);
    assert.ok(primary?.rhythm.sectionGap);
    assert.ok(primary?.rhythm.blockGap);
    assert.ok(primary?.rhythm.lockupGap);
    assert.ok(primary?.rhythm.containerPad);
    assert.ok(primary?.scrollModel);
    assert.ok(primary?.topology.tracks);
    assert.ok(primary?.zones.length);
    assert.ok(primary?.typographyPairings.length);
    const printed = planLines(plan).join('\n');
    assert.match(printed, /pageWidth:/);
    assert.match(printed, /density:/);
    assert.match(printed, /measure:/);
    assert.match(printed, /scroll:/);
    assert.match(printed, /rhythm:/);
    assert.match(printed, /topology:/);
    assert.match(printed, /zones:/);
    assert.match(printed, /typography:/);
    assert.ok(plan.byCategory.length > 0);
    for (const g of plan.byCategory)
      for (const c of g.components) {
        assert.ok(catalog.components[c.id], c.id);
        assert.ok(c.category.length > 0);
      }
    assert.match(plan.install.add, /^npx @caustic-ui\/cli add /);
    assert.ok(plan.prompts.every((p) => /^npx @caustic-ui\/cli prompt [a-z0-9-]+$/.test(p)));
    assert.ok(plan.next.some((n) => n.includes('show ')));
  });

  void it('routes distinct requirements to appropriate Composition Archetypes', () => {
    assert.equal(
      planFor(catalog, 'chat session with an agent transcript and tool calls').archetypes[0]?.id,
      'centered-reading-rail',
    );
    assert.equal(
      planFor(catalog, 'multi-pane code review studio with inspector and sidebar').archetypes[0]
        ?.id,
      'contextual-product-shell',
    );
    assert.equal(
      planFor(catalog, 'workspace account settings and preferences').archetypes[0]?.id,
      'borderless-ruled-flow',
    );
    assert.equal(
      planFor(catalog, 'three-step onboarding wizard with OTP verification').archetypes[0]?.id,
      'centered-focus-stage',
    );
    assert.equal(
      planFor(catalog, 'support ticket inbox and master-detail triage queue').archetypes[0]?.id,
      'master-detail-split',
    );
    assert.equal(
      planFor(catalog, 'filterable orders directory with search, pagination and empty state')
        .archetypes[0]?.id,
      'filterable-collection-index',
    );
    assert.equal(
      planFor(catalog, 'deployment timeline and audit activity history feed').archetypes[0]?.id,
      'chronological-activity-spine',
    );
    assert.equal(
      planFor(catalog, 'checkout flow with sticky order summary rail and invoice details')
        .archetypes[0]?.id,
      'sticky-rail-workspace',
    );
    const mixed = planFor(catalog, 'analytics dashboard with filterable orders directory');
    assert.equal(mixed.archetypes.length, 2);
    assert.equal(mixed.transitions.length, 1);
    assert.equal(mixed.transitions[0]?.relation, 'stack-band');
  });

  void it('says that no archetype covers a requirement and lists similar ones apart', () => {
    for (const requirement of [
      'kanban board for issues',
      'map with store locations',
      'rich text document editor',
      'candlestick trading chart',
      'drag and drop calendar',
      '칸반 보드',
    ]) {
      const plan = planFor(catalog, requirement);
      assert.deepEqual(plan.archetypes, [], requirement);
      assert.deepEqual(plan.transitions, [], requirement);
      assert.ok(plan.near.length <= 3, requirement);
      assert.ok(
        plan.near.every((a) => a.mentions.length > 0),
        requirement,
      );
      assert.ok(!plan.next.some((n) => n.includes('compose')), requirement);
      const printed = planLines(plan).join('\n');
      assert.match(printed, /archetypes: none covers this requirement/);
      assert.equal(
        printed.includes('similar, but does not cover this requirement:'),
        plan.near.length > 0,
        requirement,
      );
    }
    const kanban = planFor(catalog, 'kanban board for issues');
    const shell = kanban.near.find((a) => a.id === 'contextual-product-shell');
    assert.deepEqual(shell?.mentions, ['kanban', 'board']);
    assert.deepEqual(shell?.lacks, ['issues']);
  });

  void it('keeps short requirements and the sample queries of every archetype answered', () => {
    for (const [requirement, id] of [
      ['login screen', 'credential-entry-surface'],
      ['login', 'credential-entry-surface'],
      ['billing history table', 'filterable-collection-index'],
      ['settings', 'borderless-ruled-flow'],
    ] as const) {
      const plan = planFor(catalog, requirement);
      assert.ok(
        plan.archetypes.slice(0, 3).some((a) => a.id === id),
        `${requirement}: ${plan.archetypes.map((a) => a.id).join(', ') || 'none'}`,
      );
      assert.deepEqual(plan.near, [], requirement);
    }
    for (const a of catalog.archetypes)
      for (const query of a.sampleQueries ?? [])
        assert.ok(
          planFor(catalog, query)
            .archetypes.slice(0, 3)
            .some((p) => p.id === a.id),
          `${a.id}: ${query}`,
        );
  });

  void it('find avoids role-boost noise and scopes studio queries without hardcoded synonym dictionaries', () => {
    const queue = find(catalog, 'review approval stage queue', { limit: 8 });
    assert.ok(!queue.results.slice(0, 5).some((r) => r.id === 'cover'));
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
    const core = discover(catalog);
    assert.equal(core.scope, 'core');
    assert.ok(core.total >= 70 && core.total < 100);
    assert.ok(core.hiddenStudio > 20);
    assert.equal(core.totalArchetypes, catalog.archetypes.length);
    assert.equal(core.archetypes?.length, catalog.archetypes.length);
    assert.ok((core.archetypes?.length ?? 0) >= 12);
    assert.equal(
      isStudioQuery('enterprise expense policy and receipt audit ledger', catalog),
      false,
    );
    const all = discover(catalog, { scope: 'all' });
    assert.equal(all.total, Object.keys(catalog.components).length);
    assert.equal(all.hiddenStudio, 0);
  });

  void it('handles empty components cleanly without emitting an empty show command', () => {
    const bare = { ...catalog, components: {} };
    const plan = planFor(bare, 'an analytics dashboard with filters');
    assert.ok(plan.archetypes.length >= 1);
    assert.equal(plan.byCategory.length, 0);
    const text = planLines(plan).join('\n');
    assert.doesNotMatch(text, /@caustic-ui\/cli show/);
    assert.doesNotMatch(text, /--depth api/);
  });

  void it('is deterministic and rejects an empty requirement', () => {
    assert.deepEqual(
      planFor(catalog, 'settings with a save bar'),
      planFor(catalog, 'settings with a save bar'),
    );
    assert.throws(() => planFor(catalog, '  '), /needs a requirement/);
  });

  void it('assigns frame slots by accepts.families and curated edges, and validates composeArchetypes', () => {
    const plan = planFor(
      catalog,
      'multi-pane code review studio with agent transcript chat and analytics telemetry dashboard',
    );
    const frame = plan.archetypes.find((a) => a.tier === 'app-frame');
    assert.ok(frame, 'expected an app-frame archetype');
    assert.ok(plan.archetypes.length >= 2, 'expected at least 2 archetypes');
    const nextCompose = plan.next.find((n) => n.includes('compose'));
    assert.ok(nextCompose, 'expected compose hint in plan.next');
    for (const t of plan.transitions) {
      assert.ok(t.from && t.to);
    }
    const slotMatches = [...nextCompose.matchAll(/--slot\s+([a-z0-9-]+)=([a-z0-9,-]+)/g)];
    assert.ok(slotMatches.length >= 1, 'expected at least one --slot assignment');
    const slots: Record<string, string[]> = {};
    for (const m of slotMatches) {
      const slotName = m[1];
      assert.ok(slotName);
      const ids = (m[2] ?? '').split(',').filter(Boolean);
      slots[slotName] = ids;
      const zone: CatalogArchetype['zones'][number] | undefined = frame.zones.find(
        (z) => z.slot === slotName,
      );
      assert.ok(zone, `zone ${slotName} exists on ${frame.id}`);
      for (const id of ids) {
        const child = plan.archetypes.find((a) => a.id === id);
        assert.ok(child);
        if (zone.accepts?.tiers?.length) {
          const tiers = new Set([child.tier, ...(child.alsoFitsTiers ?? [])]);
          assert.ok(
            zone.accepts.tiers.some((t) => tiers.has(t)),
            `${id} tier fits ${slotName}`,
          );
        }
        if (zone.accepts?.families?.length) {
          const fams = new Set([child.family, ...(child.secondaryFamilies ?? [])]);
          assert.ok(
            zone.accepts.families.some((f) => fams.has(f)),
            `${id} family fits ${slotName}`,
          );
        }
      }
    }
    assert.ok(
      slots['inspector-pane']?.includes('centered-reading-rail'),
      `expected centered-reading-rail in inspector-pane, got ${JSON.stringify(slots)}`,
    );
    assert.ok(
      !slots['work-stage']?.includes('centered-reading-rail'),
      'centered-reading-rail must not fall into unconstrained work-stage',
    );
    const composed = composeArchetypes(catalog, graphForCatalog(catalog), {
      root: frame.id,
      slots,
    });
    assert.equal(composed.ok, true, JSON.stringify(composed.diagnostics));
  });

  void it('orders non-frame sequences by directed follows edges rather than raw descending score', () => {
    const plan = planFor(
      catalog,
      'analytics dashboard with charts, metrics, and deployment timeline activity history',
    );
    const ids = plan.archetypes.map((a) => a.id);
    const spineIdx = ids.indexOf('chronological-activity-spine');
    const wellIdx = ids.indexOf('recessed-metric-well');
    assert.ok(spineIdx >= 0 && wellIdx >= 0, `expected both archetypes in ${ids.join(', ')}`);
    assert.ok(
      spineIdx < wellIdx,
      `expected chronological-activity-spine before recessed-metric-well via follows edge, got ${ids.join(' -> ')}`,
    );
    assert.equal(plan.transitions[0]?.from, 'chronological-activity-spine');
    assert.equal(plan.transitions[0]?.to, 'recessed-metric-well');
  });
});

void describe('caustic plan & discover (CLI)', () => {
  void it('prints text by default and JSON with --json', () => {
    const text = run('plan', 'an analytics dashboard with filters');
    assert.equal(text.status, 0, text.stderr);
    assert.match(text.stdout, /archetypes \(compose and mix per region\):/);
    assert.match(text.stdout, /components by category:/);
    assert.match(text.stdout, /prompts to run:/);
    const json = run('plan', 'an analytics dashboard with filters', '--json');
    assert.equal(JSON.parse(json.stdout).archetypes[0].id, 'recessed-metric-well');

    const disc = run('discover', '--json');
    assert.equal(disc.status, 0, disc.stderr);
    assert.equal(JSON.parse(disc.stdout).scope, 'core');
  });

  void it('exits 1 without a requirement', () => {
    assert.equal(run('plan').status, 1);
  });
});

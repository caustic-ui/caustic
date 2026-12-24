// Owner of every variant axis and event in the generated catalog: 'root' or the part export that declares it.
// Also the jobs of every component: which jobs nothing can do yet, and why a component has none.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  COMPONENT_JOBS,
  componentsFor,
  jobsByComponent,
  loadAgentIndex,
  type DocsCatalog,
} from '@caustic-ui/catalog';
import { showText } from '../src/show.ts';

const catalog: DocsCatalog = JSON.parse(
  readFileSync(
    new URL('../../catalog/generated/bundles/docs-catalog.json', import.meta.url),
    'utf8',
  ),
);
const component = (id: string) => {
  const c = catalog.components[id];
  assert.ok(c, `catalog has ${id}`);
  return c;
};

void describe('catalog owner', () => {
  void it('assigns a part event to the part export', () => {
    assert.equal(component('accordion').events.onOpenChange?.owner, 'Disclosure');
    assert.equal(component('composer').events.onRemove?.owner, 'ComposerImage');
    assert.equal(component('gradient-editor').events.onStopsChange?.owner, 'GradientEditorStrip');
  });

  void it('assigns a root event and a root axis to root', () => {
    assert.equal(component('accordion').events.onValueChange?.owner, 'root');
    assert.equal(component('accordion').variants.variant?.owner, 'root');
    assert.equal(component('button').events.onClick?.owner, 'root');
  });

  void it('assigns a cva axis only a part applies to that part', () => {
    assert.equal(component('card').variants.headerAlign?.owner, 'CardHeader');
    assert.equal(component('code-diff').variants.syntax?.owner, 'CodeDiffToken');
  });

  void it('names an existing part export for every non-root owner', () => {
    for (const c of Object.values(catalog.components)) {
      for (const item of [...Object.values(c.events), ...Object.values(c.variants)]) {
        assert.ok(
          item.owner === 'root' || c.exports.includes(item.owner),
          `${c.id}: owner ${item.owner}`,
        );
      }
    }
  });
});

/** Jobs an archetype may name that no component can do yet: the parts still to build. */
const JOBS_WITHOUT_COMPONENT = ['show-chart', 'move-cards', 'edit-document', 'show-map'];

/** Every component without a job, by the reason it has none. */
const WITHOUT_JOBS: readonly { why: string; ids: readonly string[] }[] = [
  {
    why: 'a surface: what stands on it does the job',
    ids: ['card', 'well-card'],
  },
  {
    why: 'arranges, sizes, scrolls, folds or divides what others show',
    ids: [
      'accordion',
      'app-shell',
      'auto-grid',
      'bento-grid',
      'cover',
      'masonry-grid',
      'overflow-cluster',
      'page-container',
      'resizable-split',
      'resize-handle',
      'scroll-area',
      'scroll-rail',
      'separator',
      'side-panel',
      'split-layout',
      'switcher',
    ],
  },
  {
    why: 'a place that opens over the page: what stands in it does the job',
    ids: ['dialog', 'floating-panel', 'popover', 'sheet'],
  },
  {
    why: 'text: a slot takes it as text, by its text job',
    ids: ['caption', 'section-header'],
  },
  {
    why: 'wraps or serves another component, which does the job',
    ids: [
      'field',
      'info-tip',
      'kbd',
      'picker-trigger',
      'settings-list',
      'skeleton',
      'suggestion-list',
      'tooltip',
    ],
  },
  {
    why: 'edits or shows one property of a design file; no general screen has a place for it',
    ids: [
      'alias-chain',
      'alignment-pad',
      'angle-dial',
      'auto-layout',
      'channel-slider',
      'color-picker',
      'color-tile',
      'color-well',
      'constraints-control',
      'corner-radius',
      'easing-curve',
      'font-options',
      'gradient-editor',
      'grid-tracks',
      'inspector-bindings',
      'paint-well',
      'policy-findings',
      'position-size',
      'property-stack',
      'reading-order',
      'stack-row',
      'stroke-editor',
      'text-properties',
      'theme-gallery',
    ],
  },
  {
    why: 'sets a number, and COMPONENT_JOBS has no job for that',
    ids: ['number-field', 'number-stepper', 'slider'],
  },
  {
    why: 'shows the reasoning of an agent, and COMPONENT_JOBS has no job for that',
    ids: ['thinking'],
  },
];

void describe('component jobs', () => {
  const jobs = jobsByComponent(catalog);

  void it('has a component for every job except the ones still to build', () => {
    assert.deepEqual(
      COMPONENT_JOBS.filter((job) => componentsFor(jobs, job).length === 0),
      JOBS_WITHOUT_COMPONENT,
    );
  });

  void it('leaves jobs empty only for a component with a written reason', () => {
    const empty = Object.values(catalog.components)
      .filter((c) => c.jobs.length === 0)
      .map((c) => c.id);
    assert.deepEqual(empty.toSorted(), WITHOUT_JOBS.flatMap((g) => g.ids).toSorted());
  });

  void it('offers a core component before a studio one for the same job', () => {
    assert.deepEqual(componentsFor(jobs, 'show-diff'), [
      'code-diff',
      'change-detail',
      'token-diff',
    ]);
  });

  void it('reaches agent-index.json and `show`', () => {
    assert.deepEqual(jobsByComponent(loadAgentIndex()), jobs);
    assert.ok(showText(component('button'), 'brief').includes('jobs: main-action, quiet-action'));
    assert.ok(!showText(component('card'), 'full').some((line) => line.startsWith('jobs:')));
  });
});

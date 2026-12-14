// PortalContainerContext moves every floating layer's portal from document.body into the given element. Without it the
// layers stay in body. The source scan makes sure a new portal cannot skip the context.
//   pnpm exec tsx --test packages/react/tests/portal-container.test.ts
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';
import { componentsDir } from './support/paths.ts';

void test('every Radix portal in a component takes the portal container', () => {
  const components = componentsDir;
  const missing: string[] = [];
  let portals = 0;
  for (const dir of readdirSync(components)) {
    for (const file of readdirSync(join(components, dir))) {
      if (!file.endsWith('.tsx')) continue;
      const text = readFileSync(join(components, dir, file), 'utf8');
      for (const m of text.matchAll(/<[A-Za-z]+\.Portal\b[^>]*>/g)) {
        portals += 1;
        const usesContext =
          m[0].includes('container={portalContainer}') ||
          (m[0].includes('container={mountContainer}') &&
            /const\s+mountContainer\s*=\s*[^;\n]*portalContainer/.test(text));
        if (!usesContext) missing.push(`${dir}/${file}: ${m[0]}`);
      }
    }
  }
  assert.ok(portals >= 10, `found only ${portals} portals`);
  assert.deepEqual(missing, []);
});

type Case = {
  id: string;
  props: Record<string, unknown>;
  /** The floating layer, found anywhere in the document. */
  layer: string;
  /** Opens the layer when the props cannot. */
  open?: (page: Page) => Promise<void>;
};

const cases: Case[] = [
  {
    id: 'dialog',
    props: { inline: false, defaultOpen: true, title: 'Delete theme' },
    layer: '[data-slot="dialog"]',
  },
  { id: 'tooltip', props: { inline: false, defaultOpen: true }, layer: '[data-slot="tooltip"]' },
  {
    id: 'date-picker',
    props: { inline: false, defaultOpen: true },
    layer: '[data-radix-popper-content-wrapper] [data-slot="calendar"]',
  },
  {
    id: 'select',
    props: { open: true },
    layer: '[data-radix-popper-content-wrapper] [data-slot="select"]',
  },
];

void describe('portal container', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;
  const errors: string[] = [];

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage({ theme: 'light' });
    page.on('pageerror', (error) => errors.push(error.message));
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  for (const c of cases) {
    for (const withContainer of [true, false]) {
      void test(`${c.id} mounts its layer in ${withContainer ? 'the provided container' : 'document.body'}`, async () => {
        if (!page) throw new Error('page is not open');
        errors.length = 0;
        await renderFixture(page, c.id, { props: c.props, portalContainer: withContainer });
        await c.open?.(page);
        const found = await page.evaluate((selector) => {
          const layer = document.querySelector(selector);
          if (!layer) return null;
          return {
            inContainer: layer.closest('[data-portal-container]') !== null,
            inRenderHost: layer.closest('#root > div:first-child') !== null,
          };
        }, c.layer);
        assert.deepEqual(errors, []);
        assert.deepEqual(found, { inContainer: withContainer, inRenderHost: false });
      });
    }
  }
});

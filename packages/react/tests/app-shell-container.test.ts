// AppShell breakpoints are container queries on the shell's own width: a narrow host (or a scaled root)
// collapses the sidebar even when the viewport is wide.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

const sidebarVisible = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector('[data-slot="app-shell-sidebar"]');
    return el ? getComputedStyle(el).display !== 'none' : false;
  });

void describe('AppShell container breakpoints', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('a wide host docks the sidebar', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage({ width: 1200 });
    await renderFixture(page, 'app-shell', {});
    assert.equal(await sidebarVisible(page), true);
    await page.close();
  });

  void test('a narrow host hides the sidebar even in a wide viewport', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage({ width: 1200 });
    await renderFixture(page, 'app-shell', {});
    await page.evaluate(() => {
      const frame = document.querySelector('[data-slot="app-shell-frame"]');
      if (frame instanceof HTMLElement) frame.style.width = '600px';
    });
    assert.equal(await sidebarVisible(page), false);
    await page.close();
  });
});

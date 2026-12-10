// Table fit="content" lets a five-column table fit a 320px container without sideways scrolling; the default grid keeps 560px.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('table fit', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage({ theme: 'light' });
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  void test('fit content fits a 320px container', async () => {
    if (!page) throw new Error('page is not open');
    await renderFixture(page, 'table', { ex: 'fit-content' });
    const m = await page.evaluate(() => {
      const grid = document.querySelector<HTMLElement>('[data-slot="table-grid"]');
      const scroller = grid?.parentElement;
      return { client: scroller?.clientWidth ?? 0, scroll: scroller?.scrollWidth ?? 0 };
    });
    assert.equal(m.client, 320);
    assert.equal(m.scroll, m.client);
  });
});

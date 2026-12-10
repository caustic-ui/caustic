// A ghost Table has no face, so its header cells are transparent and show the surface the table sits on. Only a capped
// scroll area (maxHeight), where rows scroll under the sticky header, gives them an opaque fill. outline always fills.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

async function headingFills(page: Page, props: Record<string, unknown>): Promise<string[]> {
  await renderFixture(page, 'table', { props });
  return page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll('[data-slot="table-heading"]')].map(
        (cell) => getComputedStyle(cell).backgroundColor,
      ),
    ),
  ]);
}

void describe('table ghost header', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage({ theme: 'dark' });
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  void test('a ghost table that grows with its rows has a transparent header', async () => {
    if (!page) throw new Error('page is not open');
    assert.deepEqual(await headingFills(page, { variant: 'ghost' }), [TRANSPARENT]);
  });

  void test('a ghost table with maxHeight fills its sticky header', async () => {
    if (!page) throw new Error('page is not open');
    const fills = await headingFills(page, { variant: 'ghost', maxHeight: 120 });
    assert.equal(fills.length, 1);
    assert.notEqual(fills[0], TRANSPARENT);
  });

  void test('an outline table fills its header with or without maxHeight', async () => {
    if (!page) throw new Error('page is not open');
    const grown = await headingFills(page, { variant: 'outline' });
    const capped = await headingFills(page, { variant: 'outline', maxHeight: 120 });
    assert.equal(grown.length, 1);
    assert.notEqual(grown[0], TRANSPARENT);
    assert.deepEqual(capped, grown);
  });
});

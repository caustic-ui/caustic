// EmptyState media: a Caustic icon takes the icon step, an inline illustration keeps its own size.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('EmptyState media', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('an inline svg illustration is not squashed to icon size', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'empty-state', { ex: 'illustration' });
    const box = await page.locator('[data-testid="illustration"]').boundingBox();
    assert.equal(Math.round(box?.width ?? 0), 240);
    assert.equal(Math.round(box?.height ?? 0), 60);
    await page.close();
  });
});

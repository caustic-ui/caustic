// Card asChild: the child element is the card, so a card in a ul needs no extra li wrapper.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('Card asChild', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('the li is the card and a direct child of the ul', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'card', { ex: 'as-child' });
    const m = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('[data-slot="card"]')];
      return cards.map((c) => [c.tagName, c.parentElement?.tagName, c.getAttribute('data-size')]);
    });
    assert.deepEqual(m, [
      ['LI', 'UL', 'md'],
      ['LI', 'UL', 'md'],
    ]);
    await page.close();
  });
});

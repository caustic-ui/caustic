// Progress tone="category": the fill takes the category hue, bar and ring, and keeps the neutral track.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('Progress category', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('bar and ring fill with the category hue', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'progress', { ex: 'category' });
    const m = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--cs-color-category-green)';
      document.body.append(probe);
      const hue = getComputedStyle(probe).color;
      probe.remove();
      const [bar, ring] = [...document.querySelectorAll('[data-slot="progress"]')];
      return {
        hue,
        tone: bar?.getAttribute('data-tone'),
        category: bar?.getAttribute('data-category'),
        barFill: getComputedStyle(
          bar?.querySelector('[data-slot="progress-indicator"]') ?? document.body,
        ).backgroundColor,
        ringFill: getComputedStyle(
          ring?.querySelector('[data-slot="progress-indicator"]') ?? document.body,
        ).borderTopColor,
      };
    });
    assert.equal(m.tone, 'category');
    assert.equal(m.category, 'green');
    assert.equal(m.barFill, m.hue);
    assert.equal(m.ringFill, m.hue);
    await page.close();
  });
});

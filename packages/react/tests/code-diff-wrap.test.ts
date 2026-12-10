// CodeDiff wrap: a long line folds inside a narrow column and the number cell sits at the first line.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('CodeDiff wrap', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('a long line wraps instead of scrolling, and the number stays on the first line', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'code-diff', { ex: 'wrap' });
    const m = await page.evaluate(() => {
      const lines = [...document.querySelectorAll('[data-slot="code-diff-line"]')];
      const long = lines[1];
      const body = document.querySelector('[data-slot="code-diff-body"]');
      const num = long?.querySelector('[data-slot="code-diff-number"]');
      const content = long?.querySelector('[data-slot="code-diff-content"]');
      return {
        scrolls: body ? body.scrollWidth > body.clientWidth : true,
        lineH: long?.getBoundingClientRect().height ?? 0,
        shortH: lines[0]?.getBoundingClientRect().height ?? 0,
        numTop: num?.getBoundingClientRect().top ?? -1,
        contentTop: content?.getBoundingClientRect().top ?? -2,
      };
    });
    assert.equal(m.scrolls, false);
    assert.ok(m.lineH > m.shortH * 1.5, `wrapped line is ${m.lineH}px, a short one ${m.shortH}px`);
    assert.equal(Math.round(m.numTop), Math.round(m.contentTop));
    await page.close();
  });
});

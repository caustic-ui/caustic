// ListDescription valueWrap: a long value wraps and the term aligns to its first line; termWidth="xs" is 64px.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('ListDescription valueWrap', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('a long value wraps, the term sits on its first line and the term column is 64px', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'list-description', { ex: 'value-wrap' });
    const m = await page.evaluate(() => {
      const row = document.querySelector('[data-slot="list-description-row"]');
      const term = row?.querySelector('[data-slot="list-description-term"]');
      const text = row?.querySelector('[data-slot="list-description-value-text"]');
      return {
        termTop: term?.getBoundingClientRect().top ?? -1,
        textTop: text?.getBoundingClientRect().top ?? -2,
        termW: term?.getBoundingClientRect().width ?? 0,
        textH: text?.getBoundingClientRect().height ?? 0,
        tag: text?.tagName,
      };
    });
    assert.equal(m.tag, 'DIV');
    assert.equal(Math.round(m.termTop), Math.round(m.textTop));
    assert.equal(Math.round(m.termW), 64);
    assert.ok(m.textH > 40, `the value is ${m.textH}px high: it should wrap`);
    await page.close();
  });
});

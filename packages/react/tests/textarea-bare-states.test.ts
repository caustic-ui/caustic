// Textarea variant="bare" draws no box of its own in any state: no disabled fill or edge, no invalid edge, and no
// forced-colours border or focus outline. The faced variants keep all of them.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

async function box(
  page: Page,
  props: Record<string, unknown>,
  focus = false,
): Promise<{
  background: string;
  shadow: string;
  border: string;
  outline: string;
  pointerEvents: string;
}> {
  await renderFixture(page, 'textarea', { props });
  if (focus) await page.focus('[data-slot="textarea-control"]');
  return page.evaluate(() => {
    const root = document.querySelector('[data-slot="textarea"]');
    if (!root) throw new Error('no textarea');
    const style = getComputedStyle(root);
    return {
      background: style.backgroundColor,
      shadow: style.boxShadow,
      border: style.borderTopWidth,
      outline: style.outlineStyle,
      pointerEvents: style.pointerEvents,
    };
  });
}

void describe('Textarea bare states', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage();
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  void test('disabled bare draws no fill and no edge', async () => {
    if (!page) throw new Error('page is not open');
    const bare = await box(page, { variant: 'bare', disabled: true });
    assert.equal(bare.background, TRANSPARENT);
    assert.equal(bare.shadow, 'none');
    assert.equal(bare.pointerEvents, 'none');
    const outline = await box(page, { variant: 'outline', disabled: true });
    assert.notEqual(outline.background, TRANSPARENT);
    assert.notEqual(outline.shadow, 'none');
  });

  void test('invalid bare draws no danger edge', async () => {
    if (!page) throw new Error('page is not open');
    const bare = await box(page, { variant: 'bare', invalid: true });
    assert.equal(bare.shadow, 'none');
    const outline = await box(page, { variant: 'ghost', invalid: true });
    assert.notEqual(outline.shadow, 'none');
  });

  void test('forced colours: bare draws no border and no focus outline', async () => {
    if (!page) throw new Error('page is not open');
    await page.emulateMedia({ forcedColors: 'active' });
    try {
      const bare = await box(page, { variant: 'bare' }, true);
      assert.equal(bare.border, '0px');
      assert.equal(bare.outline, 'none');
      const outline = await box(page, { variant: 'outline' }, true);
      assert.equal(outline.border, '1px');
      assert.equal(outline.outline, 'solid');
    } finally {
      await page.emulateMedia({ forcedColors: 'none' });
    }
  });
});

// SuggestionList chooses on plain Enter and plain Tab only: the Enter that commits an IME composition (keyCode 229),
// Shift+Enter, Meta/Ctrl+Enter and Shift+Tab stay with the field.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

type KeyInit = {
  key: string;
  keyCode?: number;
  shiftKey?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
};

/** Sends one keydown to the field and reports whether the list swallowed it and what onSelect received. */
async function keydown(
  page: Page,
  init: KeyInit,
): Promise<{ prevented: boolean; selects: unknown[][] }> {
  await renderFixture(page, 'suggestion-list');
  await page.waitForSelector('[data-slot="suggestion-list-option"]');
  return page.evaluate((keyInit) => {
    const field = document.querySelector('textarea');
    if (!field) throw new Error('no field');
    const event = new KeyboardEvent('keydown', { ...keyInit, bubbles: true, cancelable: true });
    field.dispatchEvent(event);
    return {
      prevented: event.defaultPrevented,
      selects: window.harnessEvents.filter((e) => e.name === 'onSelect').map((e) => e.args),
    };
  }, init);
}

void describe('SuggestionList keys', () => {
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

  const passThrough: [string, KeyInit][] = [
    ['the IME-commit Enter (keyCode 229)', { key: 'Enter', keyCode: 229 }],
    ['Shift+Enter', { key: 'Enter', keyCode: 13, shiftKey: true }],
    ['Meta+Enter', { key: 'Enter', keyCode: 13, metaKey: true }],
    ['Ctrl+Enter', { key: 'Enter', keyCode: 13, ctrlKey: true }],
    ['Shift+Tab', { key: 'Tab', keyCode: 9, shiftKey: true }],
  ];
  for (const [name, init] of passThrough) {
    void test(`${name} is left to the field`, async () => {
      if (!page) throw new Error('page is not open');
      const result = await keydown(page, init);
      assert.deepEqual(result, { prevented: false, selects: [] });
    });
  }

  const chooses: [string, KeyInit, string][] = [
    ['Enter', { key: 'Enter', keyCode: 13 }, 'enter'],
    ['Tab', { key: 'Tab', keyCode: 9 }, 'tab'],
  ];
  for (const [name, init, trigger] of chooses) {
    void test(`plain ${name} chooses the active option and reports the trigger`, async () => {
      if (!page) throw new Error('page is not open');
      const result = await keydown(page, init);
      assert.equal(result.prevented, true);
      assert.equal(result.selects.length, 1);
      assert.equal(result.selects[0]?.[1], trigger);
    });
  }

  void test('a press reports the press trigger', async () => {
    if (!page) throw new Error('page is not open');
    await renderFixture(page, 'suggestion-list');
    await page.click('[data-slot="suggestion-list-option"]');
    const selects = await page.evaluate(() =>
      window.harnessEvents.filter((e) => e.name === 'onSelect').map((e) => e.args),
    );
    assert.equal(selects.length, 1);
    assert.equal(selects[0]?.[1], 'press');
  });
});

// Radio and checkbox MenuItems draw a trailing check when chosen and keep an empty box when not.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('MenuItem selection mark', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('a chosen checkable item shows a check, an unchosen one an empty box', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'menu', { ex: 'checkable' });
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="menu-item"]')].map((el) => {
        const box = el.querySelector('[data-slot="menu-check"]');
        return {
          checked: el.getAttribute('aria-checked'),
          hasBox: box !== null,
          hasCheck: (box?.querySelector('svg') ?? null) !== null,
          boxW: Math.round(box?.getBoundingClientRect().width ?? 0),
        };
      }),
    );
    assert.deepEqual(
      rows.map((r) => [r.checked, r.hasBox, r.hasCheck]),
      [
        ['true', true, true],
        ['false', true, false],
        ['true', true, true],
      ],
    );
    assert.ok(rows.every((r) => r.boxW === rows[0]?.boxW && r.boxW > 0));
    await page.close();
  });
});

// SuggestionList rows draw the option badge after the label and the meta, like the Combobox option row.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('SuggestionList option badge', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  void test('an option badge is rendered at the end of its row only', async () => {
    if (!harness) throw new Error('harness is not open');
    const page = await harness.newPage();
    await renderFixture(page, 'suggestion-list', {
      props: {
        options: [
          { value: 'deploy', label: '/deploy', meta: 'Admin', badge: 'New' },
          { value: 'topic', label: '/topic' },
        ],
      },
    });
    await page.waitForSelector('[data-slot="suggestion-list-option"]');
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="suggestion-list-option"]')].map((row) => {
        const badge = row.querySelector<HTMLElement>('[data-slot="suggestion-list-badge"]');
        return {
          badge: badge?.textContent ?? null,
          visible: (badge?.getBoundingClientRect().width ?? 0) > 0,
          last: badge !== null && row.lastElementChild === badge,
        };
      }),
    );
    assert.deepEqual(rows, [
      { badge: 'New', visible: true, last: true },
      { badge: null, visible: false, last: false },
    ]);
    await page.close();
  });
});

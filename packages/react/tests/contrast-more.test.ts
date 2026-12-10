// The increased-contrast token branch: prefers-contrast: more (or data-contrast="more") raises the hairlines and the quiet
// text in both themes, and leaves every other token alone.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

const read = (page: Page, names: string[]) =>
  page.evaluate((list) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(list.map((n) => [n, style.getPropertyValue(n).trim()]));
  }, names);

const raised = ['--cs-color-border-subtle', '--cs-color-border', '--cs-color-border-strong'];
const untouched = '--cs-color-surface';

void describe('increased contrast tokens', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  for (const theme of ['light', 'dark'] as const) {
    void test(`${theme}: prefers-contrast more changes the hairlines only`, async () => {
      if (!harness) throw new Error('harness is not open');
      const page = await harness.newPage({ theme });
      await renderFixture(page, 'separator', {});
      const base = await read(page, [...raised, untouched]);
      await page.emulateMedia({ contrast: 'more' });
      const more = await read(page, [...raised, untouched]);
      for (const name of raised) assert.notEqual(more[name], base[name], `${theme} ${name}`);
      assert.equal(more[untouched], base[untouched]);
      await page.close();
    });

    void test(`${theme}: data-contrast more is a manual override`, async () => {
      if (!harness) throw new Error('harness is not open');
      const page = await harness.newPage({ theme });
      await renderFixture(page, 'separator', {});
      const base = await read(page, raised);
      await page.evaluate(() => document.documentElement.setAttribute('data-contrast', 'more'));
      const more = await read(page, raised);
      for (const name of raised) assert.notEqual(more[name], base[name], `${theme} ${name}`);
      await page.close();
    });
  }
});

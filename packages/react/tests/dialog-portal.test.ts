// A portal-mode Dialog renders its title, description and close control as role alertdialog and as role dialog, with no
// error on the way (for example "DialogTitle must be used within Dialog"). Portal content sits outside the case, so the
// checks read the whole document.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';

void describe('dialog portal', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;
  const errors: string[] = [];

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage({ theme: 'light' });
    page.on('pageerror', (error) => errors.push(error.message));
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  for (const kind of ['alertdialog', 'dialog'] as const) {
    void test(`dialog (${kind}) renders title, description and close label without errors`, async () => {
      if (!page) throw new Error('page is not open');
      errors.length = 0;
      await renderFixture(page, 'dialog', {
        props: {
          ...(kind === 'alertdialog' ? { role: 'alertdialog' } : {}),
          inline: false,
          defaultOpen: true,
          showClose: true,
          closeLabel: 'Close',
          title: 'Delete theme',
          description: 'This removes 14 tokens.',
        },
      });
      const found = await page.evaluate(() => ({
        title: document.querySelector('[data-slot="dialog-title"]')?.textContent ?? null,
        description:
          document.querySelector('[data-slot="dialog-description"]')?.textContent ?? null,
        close:
          document.querySelector('[data-slot="dialog-close"]')?.getAttribute('aria-label') ?? null,
        role: document.querySelector('[data-slot="dialog"]')?.getAttribute('role') ?? null,
      }));
      assert.deepEqual(errors, []);
      assert.deepEqual(found, {
        title: 'Delete theme',
        description: 'This removes 14 tokens.',
        close: 'Close',
        role: kind,
      });
    });
  }

  for (const kind of ['alertdialog', 'dialog'] as const) {
    void test(`dialog (${kind}) outside press and initial focus`, async () => {
      if (!page) throw new Error('page is not open');
      await renderFixture(page, 'dialog', {
        props: {
          ...(kind === 'alertdialog' ? { role: 'alertdialog' } : {}),
          inline: false,
          defaultOpen: true,
          title: 'Delete theme',
          description: 'This removes 14 tokens.',
        },
      });
      const focused = await page.evaluate(
        () => document.activeElement?.textContent?.trim() ?? null,
      );
      if (kind === 'alertdialog') assert.equal(focused, 'Cancel');
      await page.mouse.click(2, 2);
      await page.waitForTimeout(300);
      const open = await page.evaluate(
        () => document.querySelector('[data-slot="dialog"]') !== null,
      );
      assert.equal(open, kind === 'alertdialog');
      if (kind === 'alertdialog') {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        assert.equal(
          await page.evaluate(() => document.querySelector('[data-slot="dialog"]') !== null),
          false,
        );
      }
    });
  }

  void test('alertdialog first focus skips a disabled footer button', async () => {
    if (!page) throw new Error('page is not open');
    await renderFixture(page, 'dialog', { ex: 'alert-first-disabled' });
    const focus = await page.evaluate(() => ({
      text: document.activeElement?.textContent?.trim() ?? null,
      inside:
        document.querySelector('[data-slot="dialog"]')?.contains(document.activeElement) ?? false,
    }));
    assert.deepEqual(focus, { text: 'Stop sync', inside: true });
  });
});

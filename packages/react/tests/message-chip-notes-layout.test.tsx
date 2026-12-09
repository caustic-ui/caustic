import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';
import { startRuntimePage, type RuntimeUrls } from './support/runtime.ts';

// Layout regressions measured in a real browser.
void describe('Message, Chip and SettingsRow layout', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;
  let urls: RuntimeUrls = { react: '', client: '', dom: '' };

  before(async () => {
    ({ harness, page, urls } = await startRuntimePage());
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  void test('Message keeps a long URL and a wide pre block inside a narrow column (#57)', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
        const react = await import(runtime.react);
        const client = await import(runtime.client);
        const dom = await import(runtime.dom);
        const h = (react.default ?? react).createElement;
        const { flushSync } = dom.default ?? dom;
        const mod = await import(
          `/@fs/${rootPath}/packages/react/src/components/message/message.tsx`
        );
        const host = document.createElement('div');
        host.style.width = '320px';
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        flushSync(() =>
          root.render(
            h(
              mod.Message,
              null,
              h('p', null, `https://example.com/${'a'.repeat(200)}`),
              h(
                'pre',
                { style: { whiteSpace: 'pre', overflow: 'auto' } },
                `const x = ${'1 + '.repeat(80)}`,
              ),
            ),
          ),
        );
        const message = host.querySelector<HTMLElement>('[data-slot="message"]');
        const body = host.querySelector<HTMLElement>('[data-slot="message-body"]');
        const out = {
          message: message?.getBoundingClientRect().width ?? -1,
          body: body?.getBoundingClientRect().width ?? -1,
          scroll: host.scrollWidth,
        };
        root.unmount();
        host.remove();
        return out;
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.ok(result.message > 0 && result.message <= 320, `message is ${result.message}px wide`);
    assert.ok(result.body > 0 && result.body <= 320, `body is ${result.body}px wide`);
    assert.ok(result.scroll <= 320, `host scrolls to ${result.scroll}px`);
  });

  void test('Chip shrinks and truncates a long label (#58)', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
        const react = await import(runtime.react);
        const client = await import(runtime.client);
        const dom = await import(runtime.dom);
        const h = (react.default ?? react).createElement;
        const { flushSync } = dom.default ?? dom;
        const mod = await import(`/@fs/${rootPath}/packages/react/src/components/chip/chip.tsx`);
        const host = document.createElement('div');
        host.style.cssText = 'display:flex;width:160px';
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        flushSync(() =>
          root.render(
            h(
              mod.Chip,
              { variant: 'outline', className: 'min-w-0 max-w-full shrink' },
              'quarterly-report-final-version-2-reviewed.pdf',
            ),
          ),
        );
        const chip = host.querySelector<HTMLElement>('[data-slot="chip"]');
        const label = host.querySelector<HTMLElement>('[data-slot="chip-label"]');
        const out = {
          chip: chip?.getBoundingClientRect().width ?? -1,
          overflows: label ? label.scrollWidth > label.clientWidth : false,
          ellipsis: label ? getComputedStyle(label).textOverflow : '',
        };
        root.unmount();
        host.remove();
        return out;
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.ok(result.chip > 0 && result.chip <= 160, `chip is ${result.chip}px wide`);
    assert.equal(result.overflows, true);
    assert.equal(result.ellipsis, 'ellipsis');
  });

  void test('SettingsRow with empty notes renders like a row without notes (#50)', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
        const react = await import(runtime.react);
        const client = await import(runtime.client);
        const dom = await import(runtime.dom);
        const h = (react.default ?? react).createElement;
        const { flushSync } = dom.default ?? dom;
        const mod = await import(
          `/@fs/${rootPath}/packages/react/src/components/settings-list/settings-list.tsx`
        );
        const sw = await import(`/@fs/${rootPath}/packages/react/src/components/switch/switch.tsx`);
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        const control = () => h(sw.Switch, { 'aria-label': 'x' });
        flushSync(() =>
          root.render(
            h(
              mod.SettingsList,
              { title: 'Demo' },
              h(
                mod.SettingsRow,
                { label: 'Fragment', notes: h((react.default ?? react).Fragment, null, false) },
                control(),
              ),
              h(mod.SettingsRow, { label: 'Array', notes: [] }, control()),
              h(mod.SettingsRow, { label: 'None' }, control()),
            ),
          ),
        );
        const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="settings-list-row"]')];
        const heights = rows.map((r) => r.getBoundingClientRect().height);
        const notes = [
          ...host.querySelectorAll<HTMLElement>('[data-slot="settings-list-row-notes"]'),
        ].map((n) => getComputedStyle(n).display);
        root.unmount();
        host.remove();
        return { heights, notes };
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.equal(result.heights.length, 3);
    // The rows differ by at most the 1px divider; the empty notes block used to add 8px.
    assert.ok(
      Math.max(...result.heights) - Math.min(...result.heights) <= 1,
      `row heights: ${result.heights.join(',')}`,
    );
    assert.ok(
      result.notes.every((d) => d === 'none'),
      `notes display: ${result.notes.join(',')}`,
    );
  });
});

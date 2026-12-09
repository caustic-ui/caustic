import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';
import { startRuntimePage, type RuntimeUrls } from './support/runtime.ts';

// The inline SettingsRow field step-down.
void describe('inline SettingsRow density', () => {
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

  void test('an inline SettingsRow steps its field control down one notch, a stacked row does not (#35)', async () => {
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
        const input = await import(
          `/@fs/${rootPath}/packages/react/src/components/input/input.tsx`
        );
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        flushSync(() =>
          root.render(
            h(
              mod.SettingsList,
              { title: 'Demo' },
              h(
                mod.SettingsRow,
                { label: 'Inline', layout: 'inline' },
                h(input.Input, { 'aria-label': 'a' }),
              ),
              h(
                mod.SettingsRow,
                { label: 'Stacked', layout: 'stacked' },
                h(input.Input, { 'aria-label': 'b' }),
              ),
            ),
          ),
        );
        const heights = [
          ...host.querySelectorAll<HTMLElement>(
            '[data-slot="settings-list-row"] [data-slot="input"]',
          ),
        ].map((n) => n.getBoundingClientRect().height);
        root.unmount();
        host.remove();
        return heights;
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.deepEqual(result, [32, 36]);
  });
});

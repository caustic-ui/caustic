import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';
import { startRuntimePage, type RuntimeUrls } from './support/runtime.ts';

// SegmentedControl and Tabs in a DOM that reports no layout (jsdom, linkedom).
void describe('use-indicator without layout', () => {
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

  void test('SegmentedControl and Tabs settle when the DOM reports no layout (#40)', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
        const react = await import(runtime.react);
        const client = await import(runtime.client);
        const dom = await import(runtime.dom);
        const h = (react.default ?? react).createElement;
        const { flushSync } = dom.default ?? dom;
        const seg = await import(
          `/@fs/${rootPath}/packages/react/src/components/segmented-control/segmented-control.tsx`
        );
        const tabs = await import(`/@fs/${rootPath}/packages/react/src/components/tabs/tabs.tsx`);
        // The state of a DOM without layout: every offset is undefined.
        const restore: (() => void)[] = [];
        for (const [proto, key] of [
          [HTMLElement.prototype, 'offsetLeft'],
          [HTMLElement.prototype, 'offsetTop'],
          [HTMLElement.prototype, 'offsetWidth'],
          [HTMLElement.prototype, 'offsetHeight'],
          [Element.prototype, 'clientLeft'],
          [Element.prototype, 'clientTop'],
        ] as const) {
          const original = Object.getOwnPropertyDescriptor(proto, key);
          if (!original) continue;
          Object.defineProperty(proto, key, { configurable: true, get: () => undefined });
          restore.push(() => Object.defineProperty(proto, key, original));
        }
        const errors: string[] = [];
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        try {
          flushSync(() =>
            root.render(
              h(
                'div',
                null,
                h(
                  seg.SegmentedControl,
                  { 'aria-label': 'View', defaultValue: 'a' },
                  h(seg.SegmentedControlItem, { value: 'a' }, 'A'),
                  h(seg.SegmentedControlItem, { value: 'b' }, 'B'),
                ),
                h(
                  tabs.Tabs,
                  { defaultValue: 'a' },
                  h(
                    tabs.TabsList,
                    { 'aria-label': 'Tabs' },
                    h(tabs.TabsTrigger, { value: 'a' }, 'A'),
                    h(tabs.TabsTrigger, { value: 'b' }, 'B'),
                  ),
                ),
              ),
            ),
          );
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error));
        } finally {
          restore.forEach((fn) => fn());
        }
        const thumbs = host.querySelectorAll('[style*="--thumb-x"]').length;
        root.unmount();
        host.remove();
        return { errors, thumbs };
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.deepEqual(result.errors, []);
    assert.equal(result.thumbs, 0);
  });
});

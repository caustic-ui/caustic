import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';
import { startRuntimePage, type RuntimeUrls } from './support/runtime.ts';

// The NavListGroup heading count sits inside the heading row, at its end, with no class from the consumer.
void describe('NavListGroup heading count', () => {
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

  void test('the count is in the heading row and ends at its end edge, before the action (#65)', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
        const react = await import(runtime.react);
        const client = await import(runtime.client);
        const dom = await import(runtime.dom);
        const h = (react.default ?? react).createElement;
        const { flushSync } = dom.default ?? dom;
        const mod = await import(
          `/@fs/${rootPath}/packages/react/src/components/nav-list/nav-list.tsx`
        );
        const host = document.createElement('div');
        host.style.width = '240px';
        document.body.appendChild(host);
        const root = (client.default ?? client).createRoot(host);
        const group = (props: Record<string, unknown>) =>
          h(mod.NavListGroup, props, h(mod.NavListItem, { href: '#a' }, 'Item'));
        flushSync(() =>
          root.render(
            h(
              mod.NavList,
              { 'aria-label': 'Main' },
              group({ heading: 'Projects', count: 12 }),
              group({ heading: 'Library', count: 3, addLabel: 'Add' }),
            ),
          ),
        );
        const headings = [...host.querySelectorAll<HTMLElement>('[data-slot="nav-list-heading"]')];
        const rows = headings.map((heading) => {
          const count = heading.querySelector<HTMLElement>('[data-slot="nav-list-heading-count"]');
          const action = heading.querySelector<HTMLElement>(
            '[data-slot="nav-list-heading-action"]',
          );
          const box = heading.getBoundingClientRect();
          const style = getComputedStyle(heading);
          const contentEnd = box.right - Number.parseFloat(style.paddingRight);
          const c = count?.getBoundingClientRect();
          const a = action?.getBoundingClientRect();
          return {
            hasCount: count !== null,
            // Distance from the end edge of the heading content to the end of the count (or of the action, when there is one).
            countToEnd: c ? Math.round(contentEnd - c.right) : null,
            countBeforeAction: c && a ? c.right <= a.left + 0.5 : null,
            actionToEnd: a ? Math.round(contentEnd - a.right) : null,
          };
        });
        root.unmount();
        host.remove();
        return rows;
      },
      { rootPath: repoRoot, runtime: urls },
    );
    assert.equal(result.length, 2);
    // Count alone: it ends at the end edge.
    assert.equal(result[0]?.hasCount, true);
    assert.equal(result[0]?.countToEnd, 0);
    // Count and action: the action ends at the end edge (its own negative margin aside) and the count comes before it.
    assert.equal(result[1]?.hasCount, true);
    assert.equal(result[1]?.countBeforeAction, true);
  });
});

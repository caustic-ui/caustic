import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { startHarness, type Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';
import { startRuntimeOn, type RuntimeUrls } from './support/runtime.ts';

type Rgb = [number, number, number];

const channel = (v: number): number => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const luminance = ([r, g, b]: Rgb): number => {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (a: Rgb, b: Rgb): number => {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
};

// Category Badge and Chip with no face of their own (outline, ghost) must read on the surface in both themes.
void describe('category tag contrast', () => {
  let harness: Harness | undefined;
  const pages: Partial<Record<'light' | 'dark', { page: Page; urls: RuntimeUrls }>> = {};

  before(async () => {
    const started = await startHarness();
    harness = started;
    const urls = await startRuntimeOn(started);
    const [light, dark] = await Promise.all(
      (['light', 'dark'] as const).map((theme) => started.newPage({ theme, freeze: true })),
    );
    if (!light || !dark) throw new Error('pages are not open');
    pages.light = { page: light, urls };
    pages.dark = { page: dark, urls };
  });

  after(async () => {
    await Promise.all(Object.values(pages).map((p) => p.page.close()));
    await harness?.close();
  });

  for (const theme of ['light', 'dark'] as const) {
    void test(`outline and ghost category labels reach 4.5:1 on the surface in ${theme} (#97)`, async () => {
      const entry = pages[theme];
      if (!entry) throw new Error('page is not open');
      const rows = await entry.page.evaluate(
        async ({ rootPath, runtime }: { rootPath: string; runtime: RuntimeUrls }) => {
          const react = await import(runtime.react);
          const client = await import(runtime.client);
          const dom = await import(runtime.dom);
          const h = (react.default ?? react).createElement;
          const { flushSync } = dom.default ?? dom;
          const badge = await import(
            `/@fs/${rootPath}/packages/react/src/components/badge/badge.tsx`
          );
          const chip = await import(`/@fs/${rootPath}/packages/react/src/components/chip/chip.tsx`);
          const host = document.createElement('div');
          host.className = 'bg-surface p-16';
          document.body.appendChild(host);
          const root = (client.default ?? client).createRoot(host);
          const items: unknown[] = [];
          for (const [name, Component] of [
            ['badge', badge.Badge],
            ['chip', chip.Chip],
          ] as const)
            for (const variant of ['outline', 'ghost'])
              for (let category = 1; category <= 9; category += 1)
                items.push(
                  h(
                    Component,
                    {
                      key: `${name}-${variant}-${category}`,
                      tone: 'category',
                      category,
                      variant,
                      'data-probe': `${name} ${variant} ${category}`,
                    },
                    'Plugin',
                  ),
                );
          flushSync(() => root.render(h('div', null, ...items)));
          // Colours come back as oklch(): the canvas turns any CSS colour into sRGB pixels.
          const ctx = document
            .createElement('canvas')
            .getContext('2d', { willReadFrequently: true });
          if (!ctx) throw new Error('no canvas');
          const rgb = (css: string): [number, number, number] => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = '#000';
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            const d = ctx.getImageData(0, 0, 1, 1).data;
            return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
          };
          const bg = rgb(getComputedStyle(host).backgroundColor);
          const out = [...host.querySelectorAll<HTMLElement>('[data-probe]')].map((el) => {
            const label = el.querySelector<HTMLElement>('[data-slot$="-label"]') ?? el;
            const fg = rgb(getComputedStyle(label).color);
            return { probe: el.dataset.probe ?? '', fg, bg };
          });
          root.unmount();
          host.remove();
          return out;
        },
        { rootPath: repoRoot, runtime: entry.urls },
      );
      assert.equal(rows.length, 36);
      const low = rows
        .map((r) => ({ probe: r.probe, ratio: contrast(r.fg, r.bg) }))
        .filter((r) => r.ratio < 4.5)
        .map((r) => `${r.probe}: ${r.ratio.toFixed(2)}`);
      assert.deepEqual(low, []);
    });
  }
});

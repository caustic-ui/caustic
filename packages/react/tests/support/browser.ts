// The harness for the React tests: one Vite dev server over tests/harness and one Chrome. Each test file starts its own
// pair, because node:test runs every file in its own process; the startup cost is accepted for isolation.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createServer } from 'vite';
import type { RenderOptions } from '../harness/protocol.ts';
import { harnessDir, repoRoot } from './paths.ts';
import { errorLine } from './values.ts';

export interface PageOptions {
  /** Value of data-theme on <html>. Default light. */
  theme?: 'light' | 'dark';
  /** Turns the freeze class (no animations or transitions) on or off. Default on. */
  freeze?: boolean;
  /** Emulates prefers-reduced-motion: reduce. Default off. */
  reducedMotion?: boolean;
  /** Props merged over the catalog defaults on every render of this page. */
  props?: Record<string, unknown>;
  /** Viewport width in CSS pixels. Default 1440. */
  width?: number;
}

export interface Harness {
  readonly url: string;
  readonly browser: Browser;
  /** A new page on the harness, booted and ready to render. Close it when done. */
  newPage(options?: PageOptions): Promise<Page>;
  close(): Promise<void>;
}

// Dependencies the harness loads up front, so the first render does not trigger a dependency re-optimise.
const OPTIMIZE_INCLUDE = [
  'react',
  'react-dom/client',
  'class-variance-authority',
  'tailwind-merge',
  '@caustic-ui/icons',
  '@radix-ui/react-slot',
  '@radix-ui/react-dialog',
  '@radix-ui/react-accordion',
  '@radix-ui/react-dropdown-menu',
  '@radix-ui/react-popover',
  '@radix-ui/react-radio-group',
  '@radix-ui/react-select',
  '@radix-ui/react-slider',
  '@radix-ui/react-tabs',
  '@radix-ui/react-toggle-group',
  '@radix-ui/react-tooltip',
];

/** How long the warm-up page may take to boot on a cold server (dependency pre-bundling and the first Tailwind compile). */
const BOOT_TIMEOUT_MS = 300_000;
/** How long any later page may take to boot. */
const PAGE_TIMEOUT_MS = 60_000;

async function launchBrowser(): Promise<Browser> {
  try {
    return await chromium.launch({ channel: 'chrome' });
  } catch (error) {
    // No installed Chrome: use Playwright's bundled Chromium. The reason goes to stderr so the run says what it used.
    process.stderr.write(
      `[harness] Chrome unavailable (${errorLine(error)}), using the bundled Chromium\n`,
    );
    return chromium.launch();
  }
}

/** A browser with a profile of its own that takes debugging connections, as a person's does. `cdp` is its address. */
export async function launchDebuggable(
  width: number,
  height: number,
): Promise<{ context: BrowserContext; cdp: string; close(): Promise<void> }> {
  const profile = mkdtempSync(join(tmpdir(), 'caustic-debuggable-'));
  const options = {
    // A free port on the loopback address. No viewport, so the size of a page is that of its window.
    args: ['--remote-debugging-port=0', `--window-size=${width},${height}`],
    viewport: null,
  };
  const context = await chromium
    .launchPersistentContext(profile, options)
    .catch(() => chromium.launchPersistentContext(profile, { ...options, channel: 'chrome' }));
  const [port = ''] = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n');
  return {
    context,
    cdp: `http://127.0.0.1:${port}`,
    close: async () => {
      await context.close();
      rmSync(profile, { recursive: true, force: true });
    },
  };
}

export async function startHarness(): Promise<Harness> {
  // Per process: parallel test files must not share one optimiser cache.
  const cacheDir = mkdtempSync(join(tmpdir(), 'caustic-react-vite-'));
  const server = await createServer({
    configFile: false,
    root: harnessDir,
    logLevel: 'error',
    cacheDir,
    plugins: [react(), tailwindcss()],
    // No HMR and no watching: a run must see one stable snapshot of the sources while other authors edit them.
    server: { port: 0, strictPort: false, hmr: false, watch: null, fs: { allow: [repoRoot] } },
    optimizeDeps: { include: OPTIMIZE_INCLUDE },
  });
  const closeServer = async () => {
    await server.close();
    rmSync(cacheDir, { recursive: true, force: true });
  };

  try {
    await server.listen();
    const local = server.resolvedUrls?.local[0];
    if (!local) throw new Error('Vite reported no local URL');
    const url = local.replace(/\/$/, '');
    const browser = await launchBrowser();

    async function openPage(options: PageOptions, readyTimeout: number): Promise<Page> {
      const page = await browser.newPage({
        viewport: { width: options.width ?? 1440, height: 1000 },
        reducedMotion: options.reducedMotion ? 'reduce' : 'no-preference',
      });
      try {
        // tsx wraps functions with __name(); the functions passed to page.evaluate run in the page, so the helper must exist there.
        await page.addInitScript({ content: 'globalThis.__name = (f) => f;' });
        if (options.props) {
          const props = options.props;
          await page.addInitScript((value) => {
            window.harnessProps = value;
          }, props);
        }
        const params = new URLSearchParams({
          theme: options.theme ?? 'light',
          freeze: options.freeze === false ? '0' : '1',
        });
        // Tests must not depend on the internet: answer every request to a foreign origin (the web font sheets, which axe also
        // fetches itself) with an empty stylesheet, so no network error reaches the console and the console-error rule stays as strict as before.
        const origin = new URL(url).origin;
        await page.route(
          (target) => target.protocol.startsWith('http') && target.origin !== origin,
          (route) =>
            route.fulfill({
              status: 200,
              contentType: 'text/css',
              headers: {
                'access-control-allow-origin': origin,
                'access-control-allow-credentials': 'true',
              },
              body: '/* offline stand-in */',
            }),
        );
        // 'commit': the external font sheets can hold up 'load'; the harness says when it is ready.
        await page.goto(`${url}/?${params}`, { waitUntil: 'commit', timeout: readyTimeout });
        await page.waitForFunction(
          () => window.harnessReady === true || window.harnessError !== undefined,
          undefined,
          { timeout: readyTimeout },
        );
        const error = await page.evaluate(() => window.harnessError);
        if (error !== undefined) throw new Error(`Harness failed to boot: ${error}`);
        return page;
      } catch (error) {
        await page.close();
        throw error;
      }
    }

    // The first page of a cold server waits for Vite to pre-bundle the dependencies and for Tailwind to compile the sheet;
    // on a loaded machine that alone can pass a minute. A warm-up page takes that cost here, under its own limit, so the
    // per-page limit measures a page and not the server's first start.
    try {
      const warmUp = await openPage({}, BOOT_TIMEOUT_MS);
      await warmUp.close();
    } catch (error) {
      await browser.close();
      throw error;
    }

    return {
      url,
      browser,
      newPage: (options: PageOptions = {}): Promise<Page> => openPage(options, PAGE_TIMEOUT_MS),
      async close() {
        await browser.close();
        await closeServer();
      },
    };
  } catch (error) {
    await closeServer();
    throw error;
  }
}

/** Renders a fixture in the page (its default case, or one example) and waits until it is painted. */
export async function renderFixture(
  page: Page,
  id: string,
  options: RenderOptions = {},
): Promise<void> {
  await page.evaluate(
    async ([fixtureId, renderOptions]) => {
      await window.harnessRenderFixture(fixtureId, renderOptions);
    },
    [id, options] as const,
  );
}

/** The example keys of a fixture. */
export function exampleKeys(page: Page, id: string): Promise<string[]> {
  return page.evaluate((fixtureId) => window.harnessExamples(fixtureId), id);
}

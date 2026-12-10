import type { Page } from 'playwright';
import { startHarness, type Harness } from './browser.ts';
import { repoRoot } from './paths.ts';

export interface RuntimeUrls {
  react: string;
  client: string;
  dom: string;
}

function matchImport(code: string, needle: string): string {
  const m = new RegExp(`from\\s+["']([^"']*${needle}[^"']*)["']`).exec(code);
  if (!m?.[1]) throw new Error(`Could not resolve Vite module URL for ${needle}`);
  return m[1];
}

/**
 * A harness page plus the module URLs a test passes into page.evaluate, so it can import the components from source and
 * mount its own tree (the fixtures only render the catalog's default props).
 */
export async function startRuntimePage(): Promise<{
  harness: Harness;
  page: Page;
  urls: RuntimeUrls;
}> {
  const harness = await startHarness();
  const page = await harness.newPage({ theme: 'light', freeze: false });
  return { harness, page, urls: await startRuntimeOn(harness) };
}

/** The module URLs for a page of a harness the test already started (a test that needs a page per theme). */
export async function startRuntimeOn(harness: Harness): Promise<RuntimeUrls> {
  const [mainCode, mergeCode] = await Promise.all([
    fetch(`${harness.url}/main.tsx`).then((r) => r.text()),
    fetch(`${harness.url}/@fs/${repoRoot}/packages/react/src/lib/merge-refs.ts`).then((r) =>
      r.text(),
    ),
  ]);
  return {
    react: matchImport(mergeCode, 'react\\.js'),
    client: matchImport(mainCode, 'react-dom_client'),
    dom: matchImport(mainCode, 'react-dom\\.js'),
  };
}

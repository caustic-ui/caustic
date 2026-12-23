// Runs a function in the page and returns its result.
import type { Page } from 'playwright';

/** A module-level function an in-page function calls, by the name it is called with. */
export type PageHelpers = Readonly<Record<string, (...args: never[]) => unknown>>;

/**
 * The function is sent as text, so it reaches only the page and the helpers sent with it. `__name` is the helper a
 * TypeScript runner may wrap inner functions with; like the others it is a local, so nothing is added to the page.
 */
export function inPage<T>(page: Page, fn: () => T, helpers: PageHelpers = {}): Promise<T> {
  const locals = Object.entries(helpers)
    .map(([name, helper]) => `const ${name} = ${helper.toString()};`)
    .join('\n');
  return page.evaluate<T>(`((__name) => { ${locals}\nreturn (${fn.toString()})(); })((f) => f)`);
}

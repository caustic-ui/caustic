// Runs a self-contained function in the page and returns its result.
import type { Page } from 'playwright';

/**
 * The function is sent as text. `__name` is the helper a TypeScript runner may wrap inner functions with; it is given to
 * the function as a local, so nothing is added to the page.
 */
export const inPage = <T>(page: Page, fn: () => T): Promise<T> =>
  page.evaluate<T>(`((__name) => (${fn.toString()})())((f) => f)`);

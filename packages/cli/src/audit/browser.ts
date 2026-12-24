// Playwright is an optional install. It is looked up in the app first, then beside this CLI, so `npx @caustic-ui/cli audit`
// works with the copy the app already has.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Browser, BrowserType } from 'playwright';
import { run } from '../run.ts';
import { AuditError } from './types.ts';

const INSTALL = 'npm i -D playwright && npx playwright install chromium';
const NAMES = ['playwright', '@playwright/test', 'playwright-core'];

const firstLine = (e: unknown): string =>
  (e instanceof Error ? e.message : String(e)).split('\n').find((l) => l.trim()) ?? '';

const hasLaunch = (v: unknown): v is BrowserType =>
  typeof v === 'object' && v !== null && 'launch' in v && typeof v.launch === 'function';

/** The `chromium` export of a module, whether it is ESM or CommonJS. */
function chromiumOf(mod: unknown): BrowserType | undefined {
  if (typeof mod !== 'object' || mod === null) return undefined;
  const direct: unknown = Reflect.get(mod, 'chromium');
  if (hasLaunch(direct)) return direct;
  const fallback: unknown = Reflect.get(mod, 'default');
  return typeof fallback === 'object' && fallback !== null
    ? chromiumOf({ chromium: Reflect.get(fallback, 'chromium') })
    : undefined;
}

function resolvePlaywright(cwd: string): string | undefined {
  for (const from of [join(cwd, 'package.json'), import.meta.url]) {
    const req = createRequire(from);
    for (const name of NAMES) {
      try {
        return req.resolve(name);
      } catch {
        /* try the next name, then the next place */
      }
    }
  }
  return undefined;
}

/** A Chromium to measure with: the installed Chrome, or the one Playwright downloads. */
export async function launchBrowser(cwd: string): Promise<Browser> {
  const path = resolvePlaywright(cwd);
  const mod: unknown = path === undefined ? undefined : await import(pathToFileURL(path).href);
  const chromium = chromiumOf(mod);
  if (!chromium)
    throw new AuditError(
      `${run('audit')} needs playwright, which is not installed. Install it with: ${INSTALL}`,
    );
  try {
    return await chromium.launch();
  } catch {
    try {
      return await chromium.launch({ channel: 'chrome' });
    } catch (e) {
      throw new AuditError(
        `playwright is installed but no browser could be started (${firstLine(e)}). Install one with: npx playwright install chromium`,
      );
    }
  }
}

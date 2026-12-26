// Playwright is an optional install. It is looked up in the app first, then beside this CLI, so `npx @caustic-ui/cli audit`
// works with the copy the app already has.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Browser, BrowserType } from 'playwright';
import { run } from '../run.ts';
import { AuditError, firstLine } from './types.ts';

const INSTALL = 'npm i -D playwright && npx playwright install chromium';
const NAMES = ['playwright', '@playwright/test', 'playwright-core'];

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

/** The first Playwright that connects to a browser without changing its focus, media or download settings. */
const ATTACH_VERSION = [1, 60] as const;
const CONNECT_MS = 15_000;

type Installed = { path: string; version: string };

function versionOf(req: NodeJS.Require, name: string): string {
  try {
    const manifest: unknown = req(`${name}/package.json`);
    const version: unknown =
      typeof manifest === 'object' && manifest !== null
        ? Reflect.get(manifest, 'version')
        : undefined;
    return typeof version === 'string' ? version : '';
  } catch {
    // A version that cannot be read is an unknown one, which connectBrowser refuses.
    return '';
  }
}

function resolvePlaywright(cwd: string): Installed | undefined {
  for (const from of [join(cwd, 'package.json'), import.meta.url]) {
    const req = createRequire(from);
    for (const name of NAMES) {
      try {
        return { path: req.resolve(name), version: versionOf(req, name) };
      } catch {
        /* try the next name, then the next place */
      }
    }
  }
  return undefined;
}

async function loadChromium(cwd: string): Promise<{ chromium: BrowserType; version: string }> {
  const found = resolvePlaywright(cwd);
  const mod: unknown = found ? await import(pathToFileURL(found.path).href) : undefined;
  const chromium = chromiumOf(mod);
  if (!found || !chromium)
    throw new AuditError(
      `${run('audit')} needs playwright, which is not installed. Install it with: ${INSTALL}`,
    );
  return { chromium, version: found.version };
}

/** Whether this Playwright knows `noDefaults`. An older one ignores the option without a word. */
function attachesQuietly(version: string): boolean {
  const [major = 0, minor = 0] = version.split('.').map((n) => Number.parseInt(n, 10) || 0);
  return major > ATTACH_VERSION[0] || (major === ATTACH_VERSION[0] && minor >= ATTACH_VERSION[1]);
}

/**
 * Connects to a browser a person uses. Closing the returned browser only ends the connection. The address is not repeated
 * in full, because one of a remote browser can carry a token.
 */
export async function connectBrowser(cwd: string, endpoint: URL): Promise<Browser> {
  const { chromium, version } = await loadChromium(cwd);
  if (!attachesQuietly(version))
    throw new AuditError(
      `measuring an open page (cdp) needs playwright ${ATTACH_VERSION.join('.')} or newer, and ${version || 'an unknown version'} is installed: an older one changes the focus and media settings of the browser it connects to. Update it with: npm i -D playwright@latest`,
    );
  try {
    return await chromium.connectOverCDP(endpoint.href, { noDefaults: true, timeout: CONNECT_MS });
  } catch (e) {
    const text = e instanceof Error ? e.message : '';
    const at = `${endpoint.protocol}//${endpoint.host}`;
    if (/timeout/i.test(text))
      throw new AuditError(
        `the browser at ${at} does not let itself be measured now. A tab that shows a dialog or is paused in the debugger holds it up: close the dialog or resume the tab, and run it again.`,
      );
    const code = /\bE[A-Z]{4,}\b/.exec(text)?.[0];
    throw new AuditError(
      `cannot connect to a browser at ${at}${code === undefined ? '' : ` (${code})`}. Start it with --remote-debugging-port=${endpoint.port || '9222'} and give that address. Chrome also needs --user-data-dir with a folder of its own.`,
    );
  }
}

/** A Chromium to measure with: the installed Chrome, or the one Playwright downloads. */
export async function launchBrowser(cwd: string): Promise<Browser> {
  const { chromium } = await loadChromium(cwd);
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

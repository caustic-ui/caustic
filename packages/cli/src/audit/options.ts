// Reads the options of `caustic audit`. The command line and the MCP tool share it, so a wrong option gets the same answer
// in both; the messages name an option without dashes for that reason.
import { AUDIT_RULE_IDS, isAuditRuleId, type AuditRuleId } from '@caustic-ui/catalog';
import { run } from '../run.ts';
import { AuditError, type AuditTheme } from './types.ts';

export const AUDIT_THEMES = ['light', 'dark', 'both'] as const;
export type AuditThemeOption = (typeof AUDIT_THEMES)[number];

/** What to say when neither a page nor a browser is named. */
export const NO_ADDRESS: string = `audit needs the address of a running app (${run('audit http://localhost:5173')}), or cdp with the address of a browser that has it open.`;

export type AuditOptions = {
  cwd: string;
  theme?: AuditThemeOption;
  routes?: string[];
  rules?: string[];
  /** Window sizes, as `1440x900`. */
  viewports?: string[];
  /** Address of a running browser with remote debugging: measure the page it has open. */
  cdp?: string;
  advisory?: boolean;
  json?: boolean;
};

export type Viewport = { readonly width: number; readonly height: number };
export type Rules = {
  readonly selected: ReadonlySet<AuditRuleId>;
  /** The caller named them, instead of taking all. */
  readonly named: boolean;
};
export type AuditPlan = { readonly rules: Rules; readonly viewports: readonly Viewport[] } & (
  | {
      readonly mode: 'open';
      readonly urls: readonly string[];
      readonly themes: readonly AuditTheme[];
    }
  | { readonly mode: 'attach'; readonly endpoint: URL; readonly url: URL | undefined }
);

const DEFAULT_VIEWPORT: Viewport = { width: 1440, height: 900 };
const MIN_SIDE = 200;
const MAX_SIDE = 10_000;

export const sizeText = (v: Viewport): string => `${v.width}x${v.height}`;

function readRules(list: readonly string[]): Rules {
  const ids = list
    .flatMap((r) => r.split(','))
    .map((r) => r.trim())
    .filter(Boolean);
  if (!ids.length) return { selected: new Set(AUDIT_RULE_IDS), named: false };
  const unknown = ids.filter((r) => !isAuditRuleId(r));
  if (unknown.length)
    throw new AuditError(
      `unknown rule ${unknown.join(', ')}. Rules: ${AUDIT_RULE_IDS.join(', ')}.`,
    );
  return { selected: new Set(ids.filter(isAuditRuleId)), named: true };
}

function readViewports(list: readonly string[]): Viewport[] {
  const sizes = new Map<string, Viewport>();
  for (const text of list) {
    const m = /^\s*(\d+)\s*x\s*(\d+)\s*$/i.exec(text);
    const size = { width: Number(m?.[1]), height: Number(m?.[2]) };
    if (![size.width, size.height].every((n) => n >= MIN_SIDE && n <= MAX_SIDE))
      throw new AuditError(
        `"${text}" is not a viewport. Write width x height in px, from ${MIN_SIDE} to ${MAX_SIDE}, for example 1440x900.`,
      );
    sizes.set(sizeText(size), size);
  }
  return [...sizes.values()];
}

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/** `URL.parse` for Node 20. */
export function parseUrl(text: string): URL | undefined {
  try {
    return new URL(text);
  } catch {
    // Not a URL: the caller says what it expected.
    return undefined;
  }
}

const withScheme = (input: string): URL | undefined =>
  parseUrl(HAS_SCHEME.test(input) ? input : `http://${input}`);

function readUrl(input: string): URL {
  const url = withScheme(input);
  if (!url)
    throw new AuditError(
      `"${input}" is not a URL. Give the address of the running app, for example http://localhost:5173.`,
    );
  return url;
}

/** The pages to open: the URL, or each route on its origin. */
function pageUrls(input: string, routes: readonly string[]): string[] {
  const base = readUrl(input);
  if (base.protocol !== 'http:' && base.protocol !== 'https:')
    throw new AuditError(`only http and https addresses can be audited, got "${input}".`);
  if (!routes.length) return [base.href];
  return [
    ...new Set(
      routes.map((route) => {
        const url = new URL(route, base);
        if (url.origin !== base.origin)
          throw new AuditError(
            `route "${route}" leaves ${base.origin}; audit that address on its own.`,
          );
        return url.href;
      }),
    ),
  ];
}

function readEndpoint(input: string): URL {
  const text = input.trim();
  // `9222` alone would be read as the IP address 0.0.36.6.
  const url = /^\d*$/.test(text) ? undefined : withScheme(text);
  if (!url || !/^(?:http|ws)s?:$/.test(url.protocol))
    throw new AuditError(
      'cdp takes the address of a browser started with --remote-debugging-port, for example http://127.0.0.1:9222.',
    );
  return url;
}

/** Checks the options before a browser starts. */
export function planAudit(url: string | undefined, opts: AuditOptions): AuditPlan {
  const rules = readRules(opts.rules ?? []);
  const viewports = readViewports(opts.viewports ?? []);
  const routes = opts.routes ?? [];
  if (opts.cdp !== undefined) {
    if (opts.theme !== undefined)
      throw new AuditError(
        'theme cannot be used with cdp: an open page is measured in the theme it shows. Switch the theme in the app and run it again.',
      );
    if (routes.length)
      throw new AuditError(
        'route cannot be used with cdp: an open page is not sent to another address. Go to the page in the browser, and give its address when several tabs are open.',
      );
    const endpoint = readEndpoint(opts.cdp);
    return {
      mode: 'attach',
      rules,
      viewports,
      endpoint,
      url: url === undefined ? undefined : readUrl(url),
    };
  }
  if (url === undefined) throw new AuditError(NO_ADDRESS);
  return {
    mode: 'open',
    rules,
    viewports: viewports.length ? viewports : [DEFAULT_VIEWPORT],
    urls: pageUrls(url, routes),
    themes: !opts.theme || opts.theme === 'both' ? ['light', 'dark'] : [opts.theme],
  };
}

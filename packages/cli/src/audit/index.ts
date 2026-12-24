// `caustic audit <url>`: opens a running app in a browser and measures what static checks cannot see. It only reads: the
// page is opened, measured, and tabbed through with the Tab key. Nothing is clicked, typed or submitted.
// Output and exit codes are those of `caustic check`: 0 no errors, 1 errors found, 2 no browser or no page to measure.
import {
  AUDIT_RULE_IDS,
  auditRuleById,
  checkRuleDocsFor,
  isAuditRuleId,
  type AuditRuleId,
} from '@caustic-ui/catalog';
import type { Browser, Page } from 'playwright';
import { axisDrift } from './axis-drift.ts';
import { launchBrowser } from './browser.ts';
import { chromaArea } from './chroma-area.ts';
import { regionFocus } from './focus.ts';
import { handleOffset } from './handle-offset.ts';
import { hiddenNav } from './hidden-nav.ts';
import { PageModel } from './model.ts';
import { nestedOutline } from './nested-outline.ts';
import { inPage } from './page.ts';
import { collectSnapshot, SNAPSHOT_HELPERS } from './snapshot.ts';
import {
  AuditError,
  type AuditFinding,
  type AuditSummary,
  type AuditTheme,
  type RawAuditFinding,
} from './types.ts';

export { AuditError } from './types.ts';

export const AUDIT_THEMES = ['light', 'dark', 'both'] as const;
export type AuditThemeOption = (typeof AUDIT_THEMES)[number];

export type AuditOptions = {
  cwd: string;
  theme?: AuditThemeOption;
  routes?: string[];
  rules?: string[];
  advisory?: boolean;
  json?: boolean;
};

const VIEWPORT = { width: 1440, height: 900 };
const LOAD_MS = 30_000;
const SETTLE_MS = 5_000;

const firstLine = (e: unknown): string =>
  (e instanceof Error ? e.message : String(e)).split('\n').find((l) => l.trim()) ?? '';

function selectRules(list: readonly string[] | undefined): Set<AuditRuleId> {
  const ids = (list ?? [])
    .flatMap((r) => r.split(','))
    .map((r) => r.trim())
    .filter(Boolean);
  if (!ids.length) return new Set(AUDIT_RULE_IDS);
  const unknown = ids.filter((r) => !isAuditRuleId(r));
  if (unknown.length)
    throw new AuditError(
      `unknown rule ${unknown.join(', ')}. Rules: ${AUDIT_RULE_IDS.join(', ')}.`,
    );
  return new Set(ids.filter(isAuditRuleId));
}

/** The pages to open: the URL, or each route on its origin. */
function pageUrls(input: string, routes: readonly string[]): string[] {
  let base: URL;
  try {
    base = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `http://${input}`);
  } catch {
    throw new AuditError(
      `"${input}" is not a URL. Give the address of the running app, for example http://localhost:5173.`,
    );
  }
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

/** Two frames, the fonts and a layout that has stopped moving, or a few seconds at most. */
async function settle(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout: SETTLE_MS }).catch(() => undefined);
  await page.evaluate<void>(`(async () => {
    await document.fonts.ready;
    let last = '';
    for (let i = 0; i < 20; i++) {
      await new Promise((done) => setTimeout(done, 100));
      const now = document.documentElement.scrollHeight + ' ' + document.getElementsByTagName('*').length;
      if (now === last) return;
      last = now;
    }
  })()`);
}

const RELOADED = /context was destroyed|because of a navigation|frame was detached/i;

/** Measures a page, once more when a dev server reloads it in between. */
async function auditPage(
  browser: Browser,
  url: string,
  theme: AuditTheme,
  rules: ReadonlySet<AuditRuleId>,
  retries = 2,
): Promise<AuditFinding[]> {
  try {
    return await measurePage(browser, url, theme, rules);
  } catch (e) {
    if (e instanceof AuditError || !RELOADED.test(firstLine(e))) throw e;
    if (retries > 0) return auditPage(browser, url, theme, rules, retries - 1);
    throw new AuditError(
      `${url} keeps reloading or moving to another page while it is measured. Wait until the dev server is idle, or give the address it ends on.`,
    );
  }
}

async function measurePage(
  browser: Browser,
  url: string,
  theme: AuditTheme,
  rules: ReadonlySet<AuditRuleId>,
): Promise<AuditFinding[]> {
  const page = await browser.newPage({
    viewport: VIEWPORT,
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  try {
    try {
      const response = await page.goto(url, { waitUntil: 'load', timeout: LOAD_MS });
      if (response && response.status() >= 400)
        throw new AuditError(
          `${url} answered ${response.status()}. Give the address of a page that loads.`,
        );
    } catch (e) {
      if (e instanceof AuditError) throw e;
      throw new AuditError(`cannot open ${url}: ${firstLine(e)}. Is the app running?`);
    }
    await settle(page);
    // Caustic follows data-theme on the root element before the system setting.
    await page.evaluate<void>(`document.documentElement.setAttribute('data-theme', '${theme}')`);
    await settle(page);
    const model = new PageModel(await inPage(page, collectSnapshot, SNAPSHOT_HELPERS));
    const raw: RawAuditFinding[] = [
      ...(rules.has('audit-axis-drift') ? axisDrift(model) : []),
      ...(rules.has('audit-handle-offset') ? handleOffset(model) : []),
      ...(rules.has('audit-nested-outline') ? nestedOutline(model) : []),
      ...(rules.has('audit-hidden-nav') ? hiddenNav(model) : []),
      ...(rules.has('audit-chroma-area') ? await chromaArea(page, model) : []),
      // Last, because tabbing scrolls the page.
      ...(rules.has('audit-region-focus') ? await regionFocus(page, model) : []),
    ];
    return raw.flatMap((f): AuditFinding[] => {
      const node = model.at(f.node);
      const rule = auditRuleById.get(f.rule);
      if (!node || !rule) return [];
      return [
        {
          rule: f.rule,
          severity: rule.severity,
          url,
          themes: [theme],
          selector: model.selector(node),
          element: model.describe(node),
          measured: f.measured,
          message: f.message,
          fix: f.fix,
          docs: checkRuleDocsFor(f.rule),
        },
      ];
    });
  } finally {
    await page.close();
  }
}

/** The same finding in both themes is one finding. */
function mergeThemes(findings: readonly AuditFinding[]): AuditFinding[] {
  const out = new Map<string, AuditFinding>();
  for (const f of findings) {
    const key = [f.url, f.rule, f.selector, f.message].join('\n');
    const hit = out.get(key);
    if (hit) hit.themes = [...new Set([...hit.themes, ...f.themes])];
    else out.set(key, f);
  }
  return [...out.values()];
}

export async function runAudit(
  url: string,
  opts: AuditOptions,
): Promise<{ findings: AuditFinding[]; summary: AuditSummary }> {
  const rules = selectRules(opts.rules);
  const urls = pageUrls(url, opts.routes ?? []);
  const themes: AuditTheme[] =
    !opts.theme || opts.theme === 'both' ? ['light', 'dark'] : [opts.theme];
  const browser = await launchBrowser(opts.cwd);
  let all: AuditFinding[];
  try {
    const jobs = urls.flatMap((u) => themes.map((t) => ({ u, t })));
    all = await jobs.reduce<Promise<AuditFinding[]>>(async (before, { u, t }) => {
      const done = await before;
      return [...done, ...(await auditPage(browser, u, t, rules))];
    }, Promise.resolve([]));
  } finally {
    await browser.close();
  }
  const findings = mergeThemes(all);
  const count = (s: AuditFinding['severity']): number =>
    findings.filter((f) => f.severity === s).length;
  return {
    findings: opts.advisory ? findings : findings.filter((f) => f.severity !== 'advisory'),
    summary: {
      pages: urls.length,
      errors: count('error'),
      warnings: count('warning'),
      advisory: count('advisory'),
    },
  };
}

const plural = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;

function report(
  findings: readonly AuditFinding[],
  summary: AuditSummary,
  advisory: boolean,
): string {
  const out: string[] = [];
  let url = '';
  for (const f of findings) {
    if (f.url !== url) {
      if (url) out.push('');
      out.push(f.url);
      url = f.url;
    }
    const tag = f.severity === 'error' ? '' : ` (${f.severity})`;
    out.push(`  ${f.themes.join(', ')}: [${f.rule}]${tag} ${f.element}`);
    out.push(`    at ${f.selector}`);
    out.push(`    ${f.message}`);
    out.push(`    → ${f.fix}`);
  }
  if (findings.length) out.push('');
  const adv = advisory
    ? `, ${summary.advisory} advisory`
    : summary.advisory
      ? `, ${summary.advisory} advisory hidden (--advisory)`
      : '';
  out.push(
    `${plural(summary.errors, 'error')}, ${plural(summary.warnings, 'warning')}${adv} in ${plural(summary.pages, 'page')}`,
  );
  return `${out.join('\n')}\n`;
}

/** The command: report on stderr, or --json on stdout. Returns the exit code. */
export async function audit(url: string, opts: AuditOptions): Promise<number> {
  try {
    const { findings, summary } = await runAudit(url, opts);
    if (opts.json) process.stdout.write(`${JSON.stringify({ findings, summary }, null, 2)}\n`);
    else process.stderr.write(report(findings, summary, opts.advisory === true));
    return summary.errors > 0 ? 1 : 0;
  } catch (e) {
    if (!(e instanceof AuditError)) throw e;
    if (opts.json) process.stdout.write(`${JSON.stringify({ error: e.message }, null, 2)}\n`);
    else process.stderr.write(`caustic audit: ${e.message}\n`);
    return 2;
  }
}

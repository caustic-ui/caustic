// `caustic audit`: measures in a running app what static checks cannot see. It opens the pages itself, or measures one a
// person has open (`--cdp`). It only reads: nothing is clicked, typed or submitted, and Tab is the only key.
// Output and exit codes are those of `caustic check`: 0 no errors, 1 errors found, 2 no browser or nothing to measure.
import type { Browser } from 'playwright';
import { connectBrowser, launchBrowser } from './browser.ts';
import { Dialogs } from './dialogs.ts';
import { measure, NOT_NAMED, settleLayout, type Measured } from './measure.ts';
import { OpenTab, shownUrl } from './open-tab.ts';
import {
  planAudit,
  type AuditOptions,
  type AuditPlan,
  type Rules,
  type Viewport,
} from './options.ts';
import {
  AuditError,
  firstLine,
  type AuditFinding,
  type AuditResult,
  type AuditRuleRun,
  type AuditTheme,
} from './types.ts';

export { AUDIT_THEMES, NO_ADDRESS } from './options.ts';
export { AuditError } from './types.ts';

const LOAD_MS = 30_000;
const SETTLE_MS = 5_000;
/** One size of an open page: the layout settles, the rules run, and Tab goes through the page when it was asked for. */
const MEASURE_MS = 120_000;

const RELOADED = /context was destroyed|because of a navigation|frame was detached/i;

/** Runs the work again when a dev server reloads the page in between. */
async function despiteReloads<T>(url: string, work: () => Promise<T>, retries = 2): Promise<T> {
  try {
    return await work();
  } catch (e) {
    if (e instanceof AuditError || !RELOADED.test(firstLine(e))) throw e;
    if (retries > 0) return despiteReloads(url, work, retries - 1);
    throw new AuditError(
      `${url} keeps reloading or moving to another page while it is measured. Wait until the dev server is idle, or give the address it ends on.`,
    );
  }
}

async function inOrder<T, R>(items: readonly T[], work: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  await items.reduce(async (before, item) => {
    await before;
    out.push(await work(item));
  }, Promise.resolve());
  return out;
}

type Job = { url: string; viewport: Viewport; theme: AuditTheme };

/** Opens a page of its own, measures it and closes it. */
async function auditPage(browser: Browser, job: Job, rules: Rules): Promise<Measured> {
  const { url, theme, viewport } = job;
  const page = await browser.newPage({ viewport, colorScheme: theme, reducedMotion: 'reduce' });
  const settle = async (): Promise<void> => {
    await page.waitForLoadState('networkidle', { timeout: SETTLE_MS }).catch(() => undefined);
    await settleLayout(page);
  };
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
    await settle();
    // Caustic follows data-theme on the root element before the system setting.
    await page.evaluate<void>(`document.documentElement.setAttribute('data-theme', '${theme}')`);
    await settle();
    return await measure(page, { url, theme, rules, inUse: false });
  } finally {
    await page.close();
  }
}

async function auditPages(
  plan: Extract<AuditPlan, { mode: 'open' }>,
  cwd: string,
): Promise<Measured[]> {
  const jobs = plan.urls.flatMap((url) =>
    plan.viewports.flatMap((viewport) => plan.themes.map((theme) => ({ url, viewport, theme }))),
  );
  const browser = await launchBrowser(cwd);
  try {
    return await inOrder(jobs, (job) =>
      despiteReloads(job.url, () => auditPage(browser, job, plan.rules)),
    );
  } finally {
    await browser.close();
  }
}

/** Measures the page as it stands, at its own size or at each one asked for. */
async function auditTab(tab: OpenTab, { rules, viewports }: AuditPlan): Promise<Measured[]> {
  const address = tab.page.url();
  const url = shownUrl(address);
  if (rules.named && rules.selected.has('audit-region-focus')) await tab.holdFocus();
  const measureNow = async (): Promise<Measured> => {
    await settleLayout(tab.page);
    const measured = await measure(tab.page, { url, theme: tab.theme, rules, inUse: true });
    if (shownUrl(tab.page.url()) !== url)
      throw new AuditError(
        `the open page moved from ${url} to ${shownUrl(tab.page.url())} while it was measured. Run it again.`,
      );
    return measured;
  };
  const sizes: (Viewport | undefined)[] = viewports.length ? [...viewports] : [undefined];
  return inOrder(sizes, async (size) => {
    if (size) await tab.resize(size);
    return tab.run(MEASURE_MS, despiteReloads(url, measureNow));
  });
}

async function auditOpenTab(
  plan: Extract<AuditPlan, { mode: 'attach' }>,
  cwd: string,
): Promise<{ measured: Measured[]; notices: string[] }> {
  const browser = await connectBrowser(cwd, plan.endpoint);
  const dialogs = new Dialogs(browser);
  let tab: OpenTab;
  try {
    tab = await OpenTab.attach(browser, dialogs, plan.url);
  } catch (e) {
    await dialogs.answered();
    await browser.close();
    throw e;
  }
  let measured: Measured[];
  try {
    measured = await auditTab(tab, plan);
  } catch (e) {
    const gone = tab.page.isClosed() || !browser.isConnected();
    const notices = await tab.leave();
    const reason =
      e instanceof AuditError
        ? e.message
        : gone
          ? 'the tab or its browser was closed while it was measured.'
          : undefined;
    if (reason === undefined) throw e;
    throw new AuditError([reason, ...notices].join('\n'));
  }
  return { measured, notices: await tab.leave() };
}

/** The same finding in both themes is one finding; at two sizes it stays two. */
function mergeThemes(findings: readonly AuditFinding[]): AuditFinding[] {
  const out = new Map<string, AuditFinding>();
  for (const f of findings) {
    const key = [f.url, f.viewport, f.rule, f.selector, f.message].join('\n');
    const hit = out.get(key);
    if (hit) hit.themes = [...new Set([...hit.themes, ...f.themes])];
    else out.set(key, f);
  }
  return [...out.values()];
}

/** One entry per rule, page and size. A rule that ran in one theme only keeps both entries. */
const mergeRuns = (runs: readonly AuditRuleRun[]): AuditRuleRun[] => [
  ...new Map(runs.map((r) => [JSON.stringify(r), r])).values(),
];

const notRun = (r: Extract<AuditRuleRun, { status: 'skipped' }>): string =>
  `${r.rule} on ${r.url} at ${r.viewport}: ${r.reason}`;

const skipped = (rules: readonly AuditRuleRun[]): string[] =>
  rules.flatMap((r) => (r.status === 'ran' || r.reason === NOT_NAMED ? [] : [notRun(r)]));

export async function runAudit(url: string | undefined, opts: AuditOptions): Promise<AuditResult> {
  const plan = planAudit(url, opts);
  const { measured, notices } =
    plan.mode === 'attach'
      ? await auditOpenTab(plan, opts.cwd)
      : { measured: await auditPages(plan, opts.cwd), notices: [] };
  const rules = mergeRuns(measured.flatMap((m) => m.rules));
  if (!rules.some((r) => r.status === 'ran'))
    throw new AuditError(
      ['no rule ran, so nothing was measured.', ...skipped(rules), ...notices].join('\n'),
    );
  const findings = mergeThemes(measured.flatMap((m) => m.findings));
  const count = (s: AuditFinding['severity']): number =>
    findings.filter((f) => f.severity === s).length;
  return {
    findings: opts.advisory ? findings : findings.filter((f) => f.severity !== 'advisory'),
    summary: {
      pages: plan.mode === 'attach' ? 1 : plan.urls.length,
      errors: count('error'),
      warnings: count('warning'),
      advisory: count('advisory'),
    },
    rules,
    ...(notices.length ? { notices } : {}),
  };
}

const plural = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;

function report({ findings, summary, rules, notices }: AuditResult, advisory: boolean): string {
  const out: string[] = [];
  let page = '';
  for (const f of findings) {
    const at = `${f.url} at ${f.viewport}`;
    if (at !== page) {
      if (page) out.push('');
      out.push(at);
      page = at;
    }
    const tag = f.severity === 'error' ? '' : ` (${f.severity})`;
    out.push(`  ${f.themes.join(', ')}: [${f.rule}]${tag} ${f.element}`);
    out.push(`    at ${f.selector}`);
    out.push(`    ${f.message}`);
    out.push(`    → ${f.fix}`);
  }
  if (findings.length) out.push('');
  const quiet = skipped(rules);
  for (const line of quiet) out.push(`not run: ${line}`);
  for (const line of notices ?? []) out.push(`note: ${line}`);
  if (quiet.length || notices) out.push('');
  const adv = advisory
    ? `, ${summary.advisory} advisory`
    : summary.advisory
      ? `, ${summary.advisory} advisory hidden (--advisory)`
      : '';
  const sizes = new Set(rules.map((r) => r.viewport)).size;
  out.push(
    `${plural(summary.errors, 'error')}, ${plural(summary.warnings, 'warning')}${adv} in ${plural(summary.pages, 'page')}${sizes > 1 ? ` at ${sizes} sizes` : ''}`,
  );
  return `${out.join('\n')}\n`;
}

/** The command: report on stderr, or --json on stdout. Returns the exit code. */
export async function audit(url: string | undefined, opts: AuditOptions): Promise<number> {
  try {
    const result = await runAudit(url, opts);
    if (opts.json) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    else process.stderr.write(report(result, opts.advisory === true));
    return result.summary.errors > 0 ? 1 : 0;
  } catch (e) {
    if (!(e instanceof AuditError)) throw e;
    if (opts.json) process.stdout.write(`${JSON.stringify({ error: e.message }, null, 2)}\n`);
    else process.stderr.write(`caustic audit: ${e.message}\n`);
    return 2;
  }
}

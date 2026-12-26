// Runs the rules on a page that is loaded, whoever opened it. It reads the page and presses Tab; it never navigates,
// resizes, themes or closes it.
import {
  AUDIT_RULE_IDS,
  auditRuleById,
  checkRuleDocsFor,
  type AuditRuleId,
} from '@caustic-ui/catalog';
import type { Page } from 'playwright';
import { axisDrift } from './axis-drift.ts';
import { chromaArea } from './chroma-area.ts';
import { MAX_TABS, regionFocus } from './focus.ts';
import { handleOffset } from './handle-offset.ts';
import { DESKTOP, hiddenNav } from './hidden-nav.ts';
import { PageModel } from './model.ts';
import { nestedOutline } from './nested-outline.ts';
import { sizeText, type Rules } from './options.ts';
import { inPage } from './page.ts';
import { collectSnapshot, SNAPSHOT_HELPERS } from './snapshot.ts';
import type { AuditFinding, AuditRuleRun, AuditTheme, RawAuditFinding } from './types.ts';

/** Why a rule the caller did not name is not run. The report leaves it out, `--json` has it. */
export const NOT_NAMED = 'not one of the rules asked for';

export type Measured = { findings: AuditFinding[]; rules: AuditRuleRun[] };
export type Subject = {
  /** The address as it is printed. */
  url: string;
  theme: AuditTheme;
  rules: Rules;
  /** A person has this page open. */
  inUse: boolean;
};

/** Waits for the fonts and for a layout that has stopped moving, a few seconds at most. */
export async function settleLayout(page: Page): Promise<void> {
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

/** Takes away what the snapshot left on the page. */
export async function forgetSnapshot(page: Page): Promise<void> {
  await page.evaluate<void>(`void Reflect.deleteProperty(window, '__causticAudit')`);
}

function reasonNotToRun(
  rule: AuditRuleId,
  model: PageModel,
  { rules, inUse }: Subject,
): string | undefined {
  if (!rules.selected.has(rule)) return NOT_NAMED;
  if (rule === 'audit-hidden-nav' && model.viewport.w < DESKTOP)
    return `it needs a window at least ${DESKTOP}px wide`;
  if (rule === 'audit-chroma-area' && model.scrolled)
    return 'it measures the first screen, and the page is scrolled';
  if (rule === 'audit-region-focus' && inUse && !rules.named)
    return `it presses Tab up to ${MAX_TABS} times, which moves the focus in your open page; name it in rules to run it`;
  return undefined;
}

export async function measure(page: Page, subject: Subject): Promise<Measured> {
  try {
    const model = new PageModel(await inPage(page, collectSnapshot, SNAPSHOT_HELPERS));
    const viewport = sizeText({ width: model.viewport.w, height: model.viewport.h });
    const at = { url: subject.url, viewport };
    const rules: AuditRuleRun[] = [];
    for (const rule of AUDIT_RULE_IDS) {
      const reason = reasonNotToRun(rule, model, subject);
      rules.push(
        reason === undefined
          ? { rule, ...at, status: 'ran' }
          : { rule, ...at, status: 'skipped', reason },
      );
    }
    const runs = new Set(rules.filter((r) => r.status === 'ran').map((r) => r.rule));
    const raw: RawAuditFinding[] = [
      ...(runs.has('audit-axis-drift') ? axisDrift(model) : []),
      ...(runs.has('audit-handle-offset') ? handleOffset(model) : []),
      ...(runs.has('audit-nested-outline') ? nestedOutline(model) : []),
      ...(runs.has('audit-hidden-nav') ? hiddenNav(model) : []),
      ...(runs.has('audit-chroma-area') ? await chromaArea(page, model) : []),
      // Last, because tabbing scrolls the page.
      ...(runs.has('audit-region-focus') ? await regionFocus(page, model, subject.inUse) : []),
    ];
    const findings = raw.flatMap((f): AuditFinding[] => {
      const node = model.at(f.node);
      const rule = auditRuleById.get(f.rule);
      if (!node || !rule) return [];
      return [
        {
          rule: f.rule,
          severity: rule.severity,
          ...at,
          themes: [subject.theme],
          selector: model.selector(node),
          element: model.describe(node),
          measured: f.measured,
          message: f.message,
          fix: f.fix,
          docs: checkRuleDocsFor(f.rule),
        },
      ];
    });
    return { findings, rules };
  } finally {
    // A page that has gone away took the snapshot with it.
    await forgetSnapshot(page).catch(() => undefined);
  }
}

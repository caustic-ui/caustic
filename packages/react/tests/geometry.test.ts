// Runtime DOM geometry sweep over the public component fixtures (default case, Light theme).
// Checks four invariants inside the rendered fixture container:
//   1. hit-target-floor: visible interactive controls meet the >= 24px pointer target floor.
//   2. typography-floor: visible text-bearing elements meet the >= 12px computed font-size floor.
//   3. concentric-radius: nested rounded children inside padded rounded containers keep childRadius <= parentRadius + 0.5.
//   4. box-sizing-border-box: every rendered element computes box-sizing: border-box.
// Documented non-fixable micro-widget exceptions live in geometry-known.json (with rule + reason).
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';
import { fixtureIds } from './support/ids.ts';
import { geometryKnownPath, repoRoot, testsDir } from './support/paths.ts';
import { errorLine, isRecord, mapInSequence } from './support/values.ts';

type GeometryRule =
  | 'hit-target-floor'
  | 'typography-floor'
  | 'concentric-radius'
  | 'box-sizing-border-box'
  | 'render-error';

type Status = 'blocking' | 'known' | 'error';

interface Finding {
  rule: Exclude<GeometryRule, 'render-error'>;
  target: string;
  detail: string;
}

interface Row {
  id: string;
  rule: GeometryRule;
  status: Status;
  target: string;
  detail: string;
  reason?: string;
}

interface KnownException {
  rule: string;
  reason: string;
  target?: string;
}

/** Public component filter mirroring apps/docs/src/data.ts (85 public SaaS + Agentic components). */
const EXCLUDED_TOKEN_AUDIT_IDS: ReadonlySet<string> = new Set([
  'color-tile',
  'alias-chain',
  'token-diff',
  'change-detail',
  'policy-findings',
  'reading-order',
]);

const KEEP_INSPECTOR_IDS: ReadonlySet<string> = new Set(['number-field', 'number-stepper']);

function publicFixtureIds(): string[] {
  const catalogPath = join(repoRoot, 'packages/catalog/generated/bundles/catalog.json');
  const raw: unknown = JSON.parse(readFileSync(catalogPath, 'utf8'));
  const components = isRecord(raw) && isRecord(raw.components) ? raw.components : {};
  const publicIds = new Set<string>();
  for (const [id, entry] of Object.entries(components)) {
    if (!isRecord(entry) || typeof entry.category !== 'string') continue;
    if (EXCLUDED_TOKEN_AUDIT_IDS.has(id)) continue;
    if (entry.category === 'inspector' && !KEEP_INSPECTOR_IDS.has(id)) continue;
    publicIds.add(id);
  }
  return fixtureIds().filter((id) => publicIds.has(id));
}

const knownRaw: unknown = JSON.parse(readFileSync(geometryKnownPath, 'utf8'));

function knownExceptionsFor(id: string): KnownException[] {
  if (!isRecord(knownRaw)) return [];
  const entry = knownRaw[id];
  if (!Array.isArray(entry)) return [];
  const list: KnownException[] = [];
  for (const item of entry) {
    if (!isRecord(item) || typeof item.rule !== 'string' || typeof item.reason !== 'string') {
      continue;
    }
    if (typeof item.target === 'string') {
      list.push({ rule: item.rule, reason: item.reason, target: item.target });
    } else {
      list.push({ rule: item.rule, reason: item.reason });
    }
  }
  return list;
}

function matchKnown(id: string, finding: Finding): KnownException | undefined {
  return knownExceptionsFor(id).find(
    (entry) =>
      entry.rule === finding.rule &&
      (entry.target === undefined || finding.target.includes(entry.target)),
  );
}

const RENDER_LIMIT_MS = 45_000;

async function withTimeout<T>(ms: number, what: string, work: () => Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${what} took longer than ${ms} ms`)), ms);
  });
  try {
    return await Promise.race([work(), limit]);
  } finally {
    clearTimeout(timer);
  }
}

/** Runs inside Chromium: inspects rendered elements inside the fixture container for all four geometry invariants. */
function measureGeometry(): Finding[] {
  const container =
    document.querySelector('#root [data-case="default"]') ?? document.getElementById('root');
  if (!container) return [];

  const findings: Finding[] = [];
  const elements = [...container.querySelectorAll('*')];
  const INTERACTIVE_SELECTOR =
    'button, a[href], input:not([type="hidden"]), [role="button"], [role="checkbox"], [role="switch"], [role="tab"]';

  for (const el of elements) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const slot = el.getAttribute('data-slot');
    const role = el.getAttribute('role');
    const target = `${tag}${slot ? `[data-slot="${slot}"]` : ''}${role ? `[role="${role}"]` : ''}`;

    // 4. box-sizing: border-box invariant across rendered elements inside the fixture root.
    if (style.display !== 'none' && style.boxSizing !== 'border-box') {
      findings.push({
        rule: 'box-sizing-border-box',
        target,
        detail: `box-sizing: ${style.boxSizing}`,
      });
    }

    if (el.closest('svg') !== null) continue;
    if (tag === 'style' || tag === 'script' || tag === 'noscript') continue;

    const visuallyHidden =
      rect.width <= 1 &&
      rect.height <= 1 &&
      (style.overflow === 'hidden' ||
        style.clip === 'rect(0px, 0px, 0px, 0px)' ||
        style.clipPath === 'inset(50%)');
    const visible =
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.visibility !== 'collapse' &&
      Number.parseFloat(style.opacity) > 0 &&
      rect.width > 0 &&
      rect.height > 0 &&
      !visuallyHidden &&
      el.closest('[aria-hidden="true"]') === null;

    if (!visible) continue;

    // 1. Interactive Hit Target Floor (>= 24px).
    // An inline link in a sentence is exempt (WCAG 2.5.8): its target is the line of text, not a control box.
    if (
      el.matches(INTERACTIVE_SELECTOR) &&
      el.closest('[data-slot="text-link"]') === null &&
      (rect.width < 23.95 || rect.height < 23.95)
    ) {
      findings.push({
        rule: 'hit-target-floor',
        target,
        detail: `${rect.width.toFixed(1)}x${rect.height.toFixed(1)}px (< 24px)`,
      });
    }

    // 2. Computed Typography Floor (>= 12px) for visible text-bearing leaf elements.
    const hasDirectText = [...el.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0,
    );
    if (hasDirectText) {
      const fontSize = Number.parseFloat(style.fontSize);
      if (Number.isFinite(fontSize) && fontSize < 11.95) {
        const sample = (el.textContent ?? '').trim().slice(0, 24);
        findings.push({
          rule: 'typography-floor',
          target,
          detail: `font-size: ${fontSize.toFixed(2)}px ("${sample}")`,
        });
      }
    }

    // 3. Rendered Concentric Radius: child with borderRadius > 0 inside a padded parent with borderRadius > 0.
    const childCorners = [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ];
    let childMax = 0;
    let childIsPill = false;
    for (const rawCorner of childCorners) {
      const first = rawCorner.trim().split(/\s+/)[0] ?? '0';
      if (first.endsWith('%')) {
        if (Number.parseFloat(first) >= 50) childIsPill = true;
      } else {
        const px = Number.parseFloat(first);
        if (Number.isFinite(px) && px >= 900) childIsPill = true;
        else if (Number.isFinite(px) && px > childMax) childMax = px;
      }
    }

    if (!childIsPill && childMax > 0) {
      let ancestor = el.parentElement;
      while (ancestor && ancestor !== container && container.contains(ancestor)) {
        const ancStyle = getComputedStyle(ancestor);
        const ancCorners = [
          ancStyle.borderTopLeftRadius,
          ancStyle.borderTopRightRadius,
          ancStyle.borderBottomRightRadius,
          ancStyle.borderBottomLeftRadius,
        ];
        let ancMax = 0;
        let ancIsPill = false;
        for (const rawCorner of ancCorners) {
          const first = rawCorner.trim().split(/\s+/)[0] ?? '0';
          if (first.endsWith('%')) {
            if (Number.parseFloat(first) >= 50) ancIsPill = true;
          } else {
            const px = Number.parseFloat(first);
            if (Number.isFinite(px) && px >= 900) ancIsPill = true;
            else if (Number.isFinite(px) && px > ancMax) ancMax = px;
          }
        }
        if (ancIsPill) {
          ancestor = ancestor.parentElement;
          continue;
        }
        if (ancMax > 0) {
          const ancRect = ancestor.getBoundingClientRect();
          const isContained =
            rect.left >= ancRect.left - 1 &&
            rect.top >= ancRect.top - 1 &&
            rect.right <= ancRect.right + 1 &&
            rect.bottom <= ancRect.bottom + 1;
          const padTop = Number.parseFloat(ancStyle.paddingTop) || 0;
          const padRight = Number.parseFloat(ancStyle.paddingRight) || 0;
          const padBottom = Number.parseFloat(ancStyle.paddingBottom) || 0;
          const padLeft = Number.parseFloat(ancStyle.paddingLeft) || 0;
          const hasPadding = padTop + padRight + padBottom + padLeft > 0;
          if (isContained && hasPadding && childMax > ancMax + 0.5) {
            const ancTag = ancestor.tagName.toLowerCase();
            const ancSlot = ancestor.getAttribute('data-slot');
            const ancRole = ancestor.getAttribute('role');
            const ancTarget = `${ancTag}${ancSlot ? `[data-slot="${ancSlot}"]` : ''}${ancRole ? `[role="${ancRole}"]` : ''}`;
            findings.push({
              rule: 'concentric-radius',
              target: `${ancTarget} > ${target}`,
              detail: `child ${childMax.toFixed(1)}px > parent ${ancMax.toFixed(1)}px (pad ${padTop}/${padRight}/${padBottom}/${padLeft})`,
            });
          }
          break;
        }
        ancestor = ancestor.parentElement;
      }
    }
  }

  return findings;
}

function errorRow(id: string, error: unknown): Row {
  return {
    id,
    rule: 'render-error',
    status: 'error',
    target: 'render',
    detail: errorLine(error),
  };
}

function printTable(rows: Row[]): void {
  if (rows.length === 0) {
    console.log('geometry: 0 findings across public fixtures');
    return;
  }
  const count = (status: Status) => rows.filter((row) => row.status === status).length;
  const header = ['id', 'rule', 'status', 'target', 'detail'];
  const body = rows.map((row) => [
    row.id,
    row.rule,
    row.status,
    row.target.slice(0, 60),
    row.detail.slice(0, 70),
  ]);
  const widths = header.map((title, column) =>
    Math.max(title.length, ...body.map((line) => (line[column] ?? '').length)),
  );
  const line = (cells: string[]) =>
    cells
      .map((cell, column) => cell.padEnd(widths[column] ?? 0))
      .join('  ')
      .trimEnd();
  console.log(
    `geometry: ${rows.length} rows (blocking ${count('blocking')}, error ${count('error')}, known ${count('known')})`,
  );
  console.log(line(header));
  for (const cells of body) console.log(line(cells));
}

const PUBLIC_IDS = publicFixtureIds();

void describe('geometry', () => {
  let harness: Harness | undefined;
  const collected: Row[] = [];
  let sweepPromise: Promise<Row[]> | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    printTable(collected);
    await harness?.close();
  });

  async function runSweep(): Promise<Row[]> {
    if (!harness) throw new Error('harness is not started');
    let page: Page | undefined;
    try {
      page = await harness.newPage({ theme: 'light', reducedMotion: true });
      const rows = (
        await mapInSequence(PUBLIC_IDS, async (id): Promise<Row[]> => {
          if (!harness) throw new Error('harness is not started');
          if (!page || page.isClosed()) {
            page = await harness.newPage({ theme: 'light', reducedMotion: true });
          }
          const activePage = page;
          try {
            const findings = await withTimeout(
              RENDER_LIMIT_MS,
              `render and geometry check of ${id}`,
              async () => {
                await renderFixture(activePage, id);
                return activePage.evaluate(measureGeometry);
              },
            );
            return findings.map((finding): Row => {
              const known = matchKnown(id, finding);
              if (known) {
                return {
                  id,
                  rule: finding.rule,
                  status: 'known',
                  target: finding.target,
                  detail: finding.detail,
                  reason: known.reason,
                };
              }
              return {
                id,
                rule: finding.rule,
                status: 'blocking',
                target: finding.target,
                detail: finding.detail,
              };
            });
          } catch (error) {
            await activePage.close().catch(() => undefined);
            page = undefined;
            return [errorRow(id, error)];
          }
        })
      ).flat();
      collected.push(...rows);
      return rows;
    } finally {
      await page?.close().catch(() => undefined);
    }
  }

  function sweep(): Promise<Row[]> {
    if (!sweepPromise) sweepPromise = runSweep();
    return sweepPromise;
  }

  for (const id of PUBLIC_IDS) {
    void test(`${id} [light] passes DOM geometry invariants`, async () => {
      const blocking = (await sweep()).filter(
        (row) => row.id === id && (row.status === 'blocking' || row.status === 'error'),
      );
      assert.equal(
        blocking.length,
        0,
        blocking.map((row) => `${row.rule} (${row.target}): ${row.detail}`).join('\n'),
      );
    });
  }
});

/** `caustic audit` on two pages of tests/support/audit: one breaks every rule once, one differs only on purpose. */
void describe('caustic audit', () => {
  let server: Server | undefined;
  let origin = '';

  before(async () => {
    server = createServer((request, response) => {
      const name = /^\/(broken|intended)$/.exec(request.url ?? '')?.[1];
      response.statusCode = name ? 200 : 404;
      response.setHeader('content-type', 'text/html');
      response.end(name ? readFileSync(join(testsDir, `support/audit/${name}.html`)) : '');
    });
    const listening = once(server, 'listening');
    server.listen(0, '127.0.0.1');
    await listening;
    const address = server.address();
    if (typeof address !== 'object' || address === null)
      throw new Error('the test server has no port');
    origin = `http://127.0.0.1:${address.port}`;
  });

  after(() => {
    server?.close();
  });

  /** Runs the CLI as a process of its own, so the server above can answer it. */
  async function audit(...args: string[]): Promise<{ status: number; findings: string[] }> {
    const bin = join(repoRoot, 'packages/cli/src/bin.ts');
    const { status, stdout } = await new Promise<{ status: number; stdout: string }>((resolve) => {
      const child = execFile(
        process.execPath,
        [
          '--no-deprecation',
          '--import',
          'tsx',
          bin,
          'audit',
          origin,
          '--advisory',
          '--json',
          ...args,
        ],
        { cwd: repoRoot },
        (_error, text) => resolve({ status: child.exitCode ?? -1, stdout: text }),
      );
    });
    const out: unknown = JSON.parse(stdout);
    const findings = isRecord(out) && Array.isArray(out.findings) ? out.findings : [out];
    return {
      status,
      findings: findings.map((f: unknown) =>
        isRecord(f) && Array.isArray(f.themes)
          ? `${String(f.rule)} ${String(f.selector)} ${f.themes.join('+')}`
          : JSON.stringify(f),
      ),
    };
  }

  void test('finds each fault on the broken page, once for both themes', async () => {
    assert.deepEqual(await audit('--route', '/broken'), {
      status: 1,
      findings: [
        'audit-axis-drift #drifted light+dark',
        'audit-axis-drift #tall light+dark',
        'audit-handle-offset #handle light+dark',
        'audit-nested-outline #inner light+dark',
        'audit-hidden-nav header > button:nth-child(1) light+dark',
        'audit-chroma-area #hero light+dark',
        'audit-region-focus #region light+dark',
      ],
    });
  });

  void test('stays silent on trees, indents, wrapped rows, centred text, grids, tables, virtual lists and real controls', async () => {
    assert.deepEqual(await audit('--route', '/intended', '--theme', 'light'), {
      status: 0,
      findings: [],
    });
  });
});

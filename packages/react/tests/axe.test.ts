// Axe sweep over every fixture: the default case and each example, in light and dark.
// A blocking violation fails the test of its component and theme. Two escape hatches are tolerated and listed in the
// table printed at the end of the run: colour-contrast nodes inside a slot that the owner waived for the component
// (designOverContrast in color-language.json), and rule ids listed for the component in axe-known.json.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { exampleKeys, renderFixture, startHarness, type Harness } from './support/browser.ts';
import { fixtureIds } from './support/ids.ts';
import { axeKnownPath, colourLanguagePath } from './support/paths.ts';
import {
  errorLine,
  isRecord,
  mapInSequence,
  mapWithConcurrency,
  stringArray,
} from './support/values.ts';

const THEMES = ['light', 'dark'] as const;
type Theme = (typeof THEMES)[number];
type Status = 'blocking' | 'known' | 'waived' | 'error';

interface Row {
  id: string;
  theme: Theme;
  where: string;
  rule: string;
  status: Status;
  target: string;
}

/** One violated rule as the page reports it. `slot` is set for colour-contrast nodes with one selector. */
interface PageViolation {
  rule: string;
  help: string;
  nodes: { target: string; slot: string | null }[];
}

const AXE_PATH = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const known: unknown = JSON.parse(readFileSync(axeKnownPath, 'utf8'));
const colourLanguage: unknown = JSON.parse(readFileSync(colourLanguagePath, 'utf8'));

function knownRules(id: string): string[] {
  return isRecord(known) ? stringArray(known[id]) : [];
}

function waivedSlots(id: string): string[] {
  const contrast = isRecord(colourLanguage) ? colourLanguage.designOverContrast : undefined;
  const entry = isRecord(contrast) ? contrast[id] : undefined;
  return isRecord(entry) ? stringArray(entry.slots) : [];
}

const RENDER_LIMIT_MS = 45_000;

function axeConcurrency(): number {
  const raw = process.env.CAUSTIC_AXE_CONCURRENCY;
  if (raw !== undefined) {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Math.min(8, Math.max(4, availableParallelism() - 2));
}

/** Rejects when the work takes longer than the limit, so a hung page ends as an error row instead of stalling the sweep. */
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

/** Runs in the page: the fractional opacities of the elements under body, joined into one string. */
function fractionalOpacities(): string {
  return [...document.querySelectorAll('body *')]
    .map((el) => getComputedStyle(el).opacity)
    .filter((value) => value !== '1' && value !== '0')
    .join(',');
}

/** One step of settle: waits 40 ms, samples again, and goes on until three samples in a row match or 40 steps have passed. */
async function settleFrom(
  page: Page,
  previous: string,
  steady: number,
  frame: number,
): Promise<void> {
  if (frame >= 40 || steady >= 3) return;
  await new Promise((resolve) => setTimeout(resolve, 40));
  const current = await page.evaluate(fractionalOpacities);
  await settleFrom(page, current, current === previous ? steady + 1 : 0, frame + 1);
}

/** Waits until the fractional opacities on the page stop changing: a surface that is still fading in has a text colour axe would measure half-way. */
async function settle(page: Page): Promise<void> {
  await settleFrom(page, await page.evaluate(fractionalOpacities), 0, 0);
}

/** Runs axe on the render in #root and returns the violated rules with their first selectors and slots. */
async function scan(page: Page): Promise<PageViolation[]> {
  await settle(page);
  return page.evaluate(async () => {
    const axe = window.axe;
    if (!axe) throw new Error('axe-core is not loaded');
    // A case can show several instances side by side, so landmarks repeat by construction: the page-level landmark rules are off.
    const result = await axe.run('#root', {
      resultTypes: ['violations'],
      rules: {
        'landmark-unique': { enabled: false },
        'landmark-no-duplicate-banner': { enabled: false },
        'landmark-no-duplicate-main': { enabled: false },
        'landmark-no-duplicate-contentinfo': { enabled: false },
      },
    });
    return result.violations.map((violation) => ({
      rule: violation.id,
      help: violation.help,
      nodes: violation.nodes.map((node) => {
        const only = node.target.length === 1 ? node.target[0] : undefined;
        const slot =
          violation.id === 'color-contrast' && typeof only === 'string'
            ? (document.querySelector(only)?.closest('[data-slot]')?.getAttribute('data-slot') ??
              null)
            : null;
        return {
          target: node.target
            .map((part) => (Array.isArray(part) ? part.join(' ') : part))
            .join(' '),
          slot,
        };
      }),
    }));
  });
}

function rowFor(
  id: string,
  theme: Theme,
  where: string,
  violation: PageViolation,
  waived: string[],
): Row {
  const nodes = violation.nodes;
  const open = nodes.filter(
    (node) =>
      !(violation.rule === 'color-contrast' && node.slot !== null && waived.includes(node.slot)),
  );
  const status: Status = knownRules(id).includes(violation.rule)
    ? 'known'
    : open.length > 0
      ? 'blocking'
      : 'waived';
  const first = open[0] ?? nodes[0];
  return { id, theme, where, rule: violation.rule, status, target: first?.target ?? '' };
}

/** Renders one case of a fixture on the page and scans it. A case that fails or hangs becomes one error row. */
async function scanCase(
  page: Page,
  id: string,
  theme: Theme,
  where: string,
  waived: string[],
): Promise<Row[]> {
  try {
    const violations = await withTimeout(
      RENDER_LIMIT_MS,
      `render and scan of ${where}`,
      async () => {
        await renderFixture(page, id, { ex: where === 'default' ? undefined : where });
        return scan(page);
      },
    );
    return violations.map((violation) => rowFor(id, theme, where, violation, waived));
  } catch (error) {
    return [errorRow(id, theme, where, error)];
  }
}

function errorRow(id: string, theme: Theme, where: string, error: unknown): Row {
  return { id, theme, where, rule: 'render-error', status: 'error', target: errorLine(error) };
}

/** One line per warning: the boilerplate advice after the first sentence is dropped so the offending prop name stays in view. */
function compactWarning(text: string): string {
  const line = (text.split('\n')[0] ?? '').replace(
    / If you intentionally want it to appear.*$/,
    '',
  );
  const arg = text.split('\n')[1] ?? '';
  return arg === '' ? line : `${line} ${arg}`;
}

function printTable(rows: Row[]): void {
  if (rows.length === 0) {
    console.log('axe: no violations');
    return;
  }
  const count = (status: Status) => rows.filter((row) => row.status === status).length;
  const header = ['id', 'theme', 'where', 'rule', 'status', 'first target'];
  const body = rows.map((row) => [
    row.id,
    row.theme,
    row.where,
    row.rule,
    row.status,
    row.target.slice(0, 90),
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
    `axe: ${rows.length} rows (blocking ${count('blocking')}, error ${count('error')}, known ${count('known')}, waived ${count('waived')})`,
  );
  console.log(line(header));
  for (const cells of body) console.log(line(cells));
}

void describe('axe', () => {
  let harness: Harness | undefined;
  const collected: Row[] = [];
  // One sweep per theme, shared by the tests of that theme: the first test of a theme runs it.
  const sweeps = new Map<Theme, Promise<Row[]>>();

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    printTable(collected);
    await harness?.close();
  });

  async function runSweep(theme: Theme): Promise<Row[]> {
    // One fixture that hangs or crashes its page must cost only its own rows: the sweep of the theme is shared by every test of it.
    const rows = (
      await mapWithConcurrency(fixtureIds(), axeConcurrency(), (id) =>
        sweepFixture(id, theme).catch((error: unknown) => [errorRow(id, theme, 'sweep', error)]),
      )
    ).flat();
    collected.push(...rows);
    return rows;
  }

  /** The default case and every example of one fixture, on a fresh page: state from one component must not reach the next. */
  async function sweepFixture(id: string, theme: Theme): Promise<Row[]> {
    if (!harness) throw new Error('harness is not started');
    // Reduced motion: enter animations (menus, popovers) jump to their end state, so axe never measures a half-faded surface.
    const page = await harness.newPage({ theme, reducedMotion: true });
    const rows: Row[] = [];
    // React reports unknown DOM props and event handlers as console errors: a render that logs one is a failure (rule react-warning).
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning')
        warnings.push(compactWarning(message.text()));
    });
    try {
      await page.addScriptTag({ path: AXE_PATH });
      const waived = waivedSlots(id);
      let examples: string[];
      try {
        examples = await exampleKeys(page, id);
      } catch (error) {
        return [errorRow(id, theme, 'examples', error)];
      }
      const cases = await mapInSequence(['default', ...examples], (where) =>
        scanCase(page, id, theme, where, waived),
      );
      rows.push(...cases.flat());
      for (const text of new Set(warnings))
        rows.push({
          id,
          theme,
          where: 'console',
          rule: 'react-warning',
          status: 'blocking',
          target: text,
        });
    } finally {
      await page.close();
    }
    return rows;
  }

  function sweepOf(theme: Theme): Promise<Row[]> {
    const cached = sweeps.get(theme);
    if (cached) return cached;
    const run = runSweep(theme);
    sweeps.set(theme, run);
    return run;
  }

  for (const id of fixtureIds()) {
    for (const theme of THEMES) {
      void test(`${id} [${theme}] has no blocking axe violation`, async () => {
        const blocking = (await sweepOf(theme)).filter(
          (row) => row.id === id && (row.status === 'blocking' || row.status === 'error'),
        );
        assert.equal(
          blocking.length,
          0,
          blocking.map((row) => `${row.where} ${row.rule} ${row.status}: ${row.target}`).join('\n'),
        );
      });
    }
  }
});

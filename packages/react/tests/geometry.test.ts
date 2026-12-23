// Runtime DOM geometry sweep over the public component fixtures (default case, Light theme).
// Checks four invariants inside the rendered fixture container:
//   1. hit-target-floor: visible interactive controls meet the >= 24px pointer target floor.
//   2. typography-floor: visible text-bearing elements meet the >= 12px computed font-size floor.
//   3. concentric-radius: nested rounded children inside padded rounded containers keep childRadius <= parentRadius + 0.5.
//   4. box-sizing-border-box: every rendered element computes box-sizing: border-box.
// A second block checks the alignment and focus laws (AL1, AL3, IL1): the label or glyph of an inset ghost control sits on the
// parent's edge, rows of a list share a height, side padding and separator column, resize handles are centred on the line
// they move, and a focus ring hugs one control and never a region that holds controls.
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

/** Half a pixel: a 2px handle line over a 1px border cannot share its centre on whole pixels. */
const ALIGN_TOLERANCE_PX = 0.5;
/** The focus ring token: 1px of surface and 2px of ring outside the control. */
const RING_REACH_PX = 3;

function near(actual: number, expected: number, what: string, tolerance = ALIGN_TOLERANCE_PX) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${what}: ${actual.toFixed(2)}, expected ${expected.toFixed(2)} (within ${tolerance}px)`,
  );
}

/** Runs in the page: how far each control reaches outward, and the space between its box and its label or glyph. */
function measureInset(slot: string) {
  return [...document.querySelectorAll<HTMLElement>(`#root [data-slot="${slot}"]`)].map((el) => {
    const box = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el.querySelector('[data-slot="icon-button-icon"]') ?? el);
    const glyph = el.querySelector('[data-slot="icon-button-icon"]');
    const ink = glyph ? glyph.getBoundingClientRect() : range.getBoundingClientRect();
    const style = getComputedStyle(el);
    const parent = el.parentElement;
    const frame = parent?.getBoundingClientRect();
    return {
      inset: el.dataset.inset ?? 'none',
      start: -Number.parseFloat(style.marginInlineStart),
      end: -Number.parseFloat(style.marginInlineEnd),
      padStart: ink.left - box.left,
      padEnd: box.right - ink.right,
      inkLeft:
        ink.left -
        (frame?.left ?? 0) -
        Number.parseFloat(parent ? getComputedStyle(parent).paddingLeft : '0'),
      inkRight:
        (frame?.right ?? 0) -
        ink.right -
        Number.parseFloat(parent ? getComputedStyle(parent).paddingRight : '0'),
    };
  });
}

/** Runs in the page: each list with its rows, heading padding and the column its separators and titles start on. */
function measureLists() {
  return [...document.querySelectorAll<HTMLElement>('#root [data-slot="list"]')].map((list) => {
    const heading = list.querySelector('[data-slot="list-heading"]');
    const headingStyle = heading ? getComputedStyle(heading) : null;
    return {
      heading: headingStyle ? [headingStyle.paddingLeft, headingStyle.paddingRight] : null,
      rows: [...list.querySelectorAll<HTMLElement>('[data-slot="list-row"]')].map((row) => {
        const box = row.getBoundingClientRect();
        const style = getComputedStyle(row);
        const title = row.querySelector('[data-slot="list-title"]')?.getBoundingClientRect();
        return {
          height: box.height,
          pad: [style.paddingLeft, style.paddingRight],
          described: row.querySelector('[data-slot="list-row-description"]') !== null,
          title: (title?.left ?? 0) - box.left,
          separator: Number.parseFloat(getComputedStyle(row, '::before').left),
        };
      }),
    };
  });
}

/**
 * Runs in the page: focuses every tab stop of the render as the keyboard would and reports a ring that reaches further than the
 * ring token, and a ring on a region: a tab stop without a widget role that holds other tab stops. A table row
 * that takes focus is an item to open, so it counts as a control.
 */
function measureFocus(reach: number): string[] {
  const problems: string[] = [];
  const root = document.getElementById('root');
  if (!root) return ['#root is missing'];
  const stops = [
    ...root.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, summary, [tabindex]',
    ),
  ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.checkVisibility());
  const REGION_ROLES = new Set([null, 'region', 'group', 'list', 'document', 'main', 'none']);
  // focusVisible is newer than the DOM types; it shows the ring as a Tab press does.
  const asKeyboard = { preventScroll: true, focusVisible: true };
  for (const el of stops) {
    el.focus(asKeyboard);
    if (document.activeElement !== el) continue;
    const name = `${el.tagName.toLowerCase()}[data-slot="${el.dataset.slot ?? ''}"]`;
    const native = el.matches('a, button, input, select, textarea, summary, tr');
    if (
      !native &&
      REGION_ROLES.has(el.getAttribute('role')) &&
      stops.some((other) => other !== el && el.contains(other))
    )
      problems.push(`${name} is a region with controls inside and takes focus`);
    const style = getComputedStyle(el);
    if (style.outlineStyle !== 'none') {
      const out = Number.parseFloat(style.outlineOffset) + Number.parseFloat(style.outlineWidth);
      if (out > reach) problems.push(`${name}: outline reaches ${out}px out`);
    }
    // Each layer: colour, x, y, blur, spread. Only a hard layer without an offset or a blur draws a ring.
    for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
      if (layer.includes('inset')) continue;
      const [x = 0, y = 0, blur = 0, spread = 0] = [
        ...layer.replace(/\w+\([^)]*\)/g, '').matchAll(/-?[\d.]+(?=px)/g),
      ].map((m) => Number(m[0]));
      if (x === 0 && y === 0 && blur === 0 && spread > reach)
        problems.push(`${name}: ring reaches ${spread}px out`);
    }
  }
  return problems;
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

  /** One page for the alignment and focus checks, in default or compact density. */
  async function onPage<T>(density: 'default' | 'compact', work: (page: Page) => Promise<T>) {
    if (!harness) throw new Error('harness is not started');
    const page = await harness.newPage({ theme: 'light', reducedMotion: true });
    try {
      if (density === 'compact')
        await page.evaluate(() => {
          document.documentElement.dataset.density = 'compact';
        });
      return await work(page);
    } finally {
      await page.close();
    }
  }

  for (const density of ['default', 'compact'] as const) {
    void test(`alignment: an inset ghost control reaches out by its own padding at every size [${density}]`, async () => {
      await onPage(density, async (page) => {
        const cases = ['button', 'icon-button'].flatMap((id) =>
          ['xs', 'sm', 'md', 'lg'].map((size) => ({ id, size })),
        );
        await mapInSequence(cases, async ({ id, size }) => {
          await renderFixture(page, id, { props: { variant: 'ghost', size, inset: 'both' } });
          const [m] = await page.evaluate(measureInset, id);
          assert.ok(m, `${id} ${size} did not render`);
          assert.ok(m.padStart > 0, `${id} ${size} has no side padding to bleed`);
          near(m.start, m.padStart, `${id} ${size} start`);
          near(m.end, m.padEnd, `${id} ${size} end`);
        });
      });
    });

    void test(`alignment: the label or glyph of an inset ghost control sits on the parent's edge [${density}]`, async () => {
      await onPage(density, async (page) => {
        await mapInSequence(['button', 'icon-button'], async (id) => {
          await renderFixture(page, id, { ex: 'inset' });
          const found = await page.evaluate(measureInset, id);
          assert.deepEqual(
            found.map((m) => m.inset),
            ['start', 'end'],
          );
          for (const m of found)
            near(m.inset === 'start' ? m.inkLeft : m.inkRight, 0, `${id} inset ${m.inset}`);
        });
      });
    });

    void test(`alignment: rows of a list share a height, side padding and separator column [${density}]`, async () => {
      await onPage(density, async (page) => {
        const cases = [
          { reorderable: true },
          { reorderable: true, handleSize: 'lg' },
          { reorderable: true, handleSize: 'lg', numbered: false },
          { selectionMode: 'single' },
          { selectionMode: 'multiple' },
        ];
        await mapInSequence(cases, async (props) => {
          await renderFixture(page, 'list', { props });
          const what = JSON.stringify(props);
          const lists = await page.evaluate(measureLists);
          assert.ok(lists.length > 0, `${what}: no list`);
          for (const { heading, rows } of lists) {
            const first = rows[0];
            assert.ok(first && rows.length > 1, `${what}: fewer than two rows`);
            for (const row of rows) {
              // A description is a second line, so rows are compared with the rows of the same content.
              const peer = rows.find((other) => other.described === row.described) ?? row;
              near(row.height, peer.height, `${what} row height`);
              assert.deepEqual(row.pad, first.pad, `${what} row side padding`);
            }
            if (heading) assert.deepEqual(heading, first.pad, `${what} heading side padding`);
            for (const row of rows.slice(1))
              near(row.separator, row.title, `${what} separator start`);
          }
        });
      });
    });
  }

  void test('alignment: a control with a visible face ignores inset', async () => {
    await onPage('default', async (page) => {
      const cases = [
        ...['solid', 'soft', 'outline'].flatMap((variant) => [
          { id: 'button', props: { variant, inset: 'both' } },
          { id: 'icon-button', props: { variant, inset: 'both' } },
        ]),
        { id: 'icon-button', props: { variant: 'ghost', defaultPressed: false, inset: 'both' } },
      ];
      await mapInSequence(cases, async ({ id, props }) => {
        await renderFixture(page, id, { props });
        const [m] = await page.evaluate(measureInset, id);
        const what = `${id} ${JSON.stringify(props)}`;
        assert.ok(m, `${what} did not render`);
        assert.equal(m.inset, 'none', what);
        near(m.start, 0, what);
        near(m.end, 0, what);
      });
    });
  });

  void test('alignment: a resize handle is centred on the line it moves', async () => {
    await onPage('default', async (page) => {
      const centre = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          });
      const edges = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => {
            const { left, right, top, bottom } = el.getBoundingClientRect();
            return { left, right, top, bottom };
          });
      const line = '#root [data-slot="resize-handle-line"]';

      const splits = (['horizontal', 'vertical'] as const).flatMap((direction) =>
        ['none', 'sm', 'md'].map((gap) => ({ direction, gap })),
      );
      await mapInSequence(splits, async ({ direction, gap }) => {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await renderFixture(page, 'resizable-split', { props: { direction, gap } });
        const at = await centre(line);
        const primary = await edges('#root [data-slot="resizable-split-primary"]');
        const secondary = await edges('#root [data-slot="resizable-split-secondary"]');
        const what = `resizable-split ${direction} gap ${gap}`;
        if (direction === 'horizontal') near(at.x, (primary.right + secondary.left) / 2, what);
        else near(at.y, (primary.bottom + secondary.top) / 2, what);
      });

      // An attached panel ends in a 1px border and the handle line is 2px, so their centres are half a pixel apart.
      const panelCases = [false, true].flatMap((attached) =>
        ['start', 'end'].map((placement) => ({ attached, placement })),
      );
      await mapInSequence(panelCases, async (props) => {
        await renderFixture(page, 'side-panel', {
          props: { ...props, resizable: true, resizeLabel: 'Panel width' },
        });
        const panels = await page.evaluate(() =>
          [...document.querySelectorAll('#root [data-slot="side-panel"]')].map((panel) => {
            const box = panel.getBoundingClientRect();
            const mark = panel
              .querySelector('[data-slot="resize-handle-line"]')
              ?.getBoundingClientRect();
            const style = getComputedStyle(panel);
            const at = mark ? mark.left + mark.width / 2 : 0;
            const start = box.left + Number.parseFloat(style.borderLeftWidth) / 2;
            const end = box.right - Number.parseFloat(style.borderRightWidth) / 2;
            return { at, edge: at - box.left < box.width / 2 ? start : end };
          }),
        );
        const what = `side-panel ${JSON.stringify(props)}`;
        assert.ok(panels.length > 0, `${what}: no panel`);
        for (const { at, edge } of panels) near(at, edge, what);
      });
    });
  });

  void test('focus ring: hugs one control and never surrounds a region with controls', async () => {
    await onPage('default', async (page) => {
      const found = await mapInSequence(PUBLIC_IDS, async (id) => {
        await renderFixture(page, id);
        const problems = await page.evaluate(measureFocus, RING_REACH_PX);
        return problems.map((problem) => `${id}: ${problem}`);
      });
      assert.deepEqual(found.flat(), []);
      // The rows of this area gain a control each at run time, while it overflows.
      await renderFixture(page, 'scroll-area', { ex: 'controls' });
      await page.locator('#root [data-slot="scroll-area-demo-edit"]').click();
      await page.locator('#root [data-slot="scroll-area-demo-rename"]').first().waitFor();
      await page.waitForTimeout(50);
      assert.deepEqual(await page.evaluate(measureFocus, RING_REACH_PX), []);
    });
  });

  void test('focus ring: a focused scroll region draws its ring inside its own edge', async () => {
    await onPage('default', async (page) => {
      await renderFixture(page, 'scroll-area', { ex: 'vertical' });
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => {
        const area = document.querySelector('#root [data-slot="scroll-area"]');
        return {
          focused: document.activeElement?.getAttribute('data-slot'),
          own: document.activeElement ? getComputedStyle(document.activeElement).boxShadow : '',
          frame: area ? getComputedStyle(area, '::after').boxShadow : '',
        };
      });
      assert.equal(ring.focused, 'scroll-area-viewport');
      assert.match(ring.frame, /0px 0px 0px 2px inset/);
      assert.doesNotMatch(ring.own, /[1-9]\d*px(?! inset)/);
    });
  });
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
        'audit-nested-outline #tile light+dark',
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

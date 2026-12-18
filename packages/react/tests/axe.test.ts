// Axe sweep over every fixture: the default case and each example, in light and dark.
// A blocking violation fails the test of its component and theme. Two escape hatches are tolerated and listed in the
// table printed at the end of the run: colour-contrast nodes inside a slot that the owner waived for the component
// (designOverContrast in color-language.json), and rule ids listed for the component in axe-known.json.
// A second sweep (hue under the pointer, #152) hovers and presses toned and category controls in light and dark and checks
// that the drawn face keeps its hue: a neutral overlay on a hued face turns it gray.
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
        await renderFixture(page, id, where === 'default' ? {} : { ex: where });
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

/* ── Hue under the pointer (#152) ── A toned or category face keeps its hue on hover and press: the state is the face moved
   toward its own ink, never the neutral fill-hover or fill-pressed. Each case renders one control, reads the drawn pixel
   inside its edge at rest, under the pointer and while pressed, and compares them in OKLCH. */
const HUE_MAX = 6;
/** Below this chroma a drawn pixel reads gray (8-bit rounding alone stays well under it). */
const CHROMA_MIN = 0.01;

interface HueCase {
  id: string;
  /** The control to hover, inside #root. */
  selector: string;
  props: Record<string, unknown>;
  /** The face is clear at rest (ghost, outline off): the states are compared with the hue of the control's text instead. */
  clear?: boolean;
  /** The state is a see-through tint of the text over the page, so its hue drifts with the page under it: only checked to
   *  carry colour (not gray). */
  tint?: boolean;
}

const HUE_CASES: HueCase[] = [
  ...(['solid', 'soft'] as const).flatMap((variant) =>
    (['success', 'warning', 'danger', 'info'] as const).flatMap((tone) =>
      ['button', 'icon-button'].map((id) => ({
        id,
        selector: '#root button',
        props: { tone, variant },
      })),
    ),
  ),
  ...(['success', 'danger'] as const).map((tone) => ({
    id: 'chip',
    selector: '[data-slot="chip"]',
    props: { tone, variant: 'soft', defaultPressed: false },
  })),
  // Every category hue, soft at rest and outline when on (the face under the tint of its text).
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((category) =>
    [
      { variant: 'soft', defaultPressed: false },
      { variant: 'outline', defaultPressed: true },
    ].map((state) => ({
      id: 'chip',
      selector: '[data-slot="chip"]',
      props: { tone: 'category', category, ...state },
    })),
  ),
  ...[1, 4, 9].map((category) => ({
    id: 'chip',
    selector: '[data-slot="chip"]',
    props: { tone: 'category', category, variant: 'outline', defaultPressed: false },
    clear: true,
    tint: true,
  })),
  ...(['soft', 'ghost'] as const).map((variant) => ({
    id: 'list-row-button',
    selector: '[data-slot="list-row-button"]',
    props: { danger: true, variant },
    clear: variant === 'ghost',
  })),
  // A mixed binding selector: its warning wash moves to the warning wash states.
  {
    id: 'inspector-bindings',
    selector: '[data-binding="mixed"] [data-slot="inspector-bindings-selector"]',
    props: { binding: 'mixed' },
  },
];

type Lch = readonly [l: number, c: number, h: number];

/** One 8-bit sRGB channel to linear light. */
function dec(v: number): number {
  const x = v / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

/** 8-bit sRGB to OKLCH. */
function srgbToOklch(r8: number, g8: number, b8: number): Lch {
  const [r, g, b] = [dec(r8), dec(g8), dec(b8)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return [L, Math.hypot(A, B), h < 0 ? h + 360 : h];
}

/** The text colour of an element, as the page's canvas draws it. */
async function inkOf(page: Page, selector: string): Promise<Lch> {
  const [r, g, b] = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} is missing`);
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    ctx.fillStyle = getComputedStyle(el).color;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, selector);
  return srgbToOklch(r ?? 0, g ?? 0, b ?? 0);
}

/** The drawn colour of one CSS pixel: a 1×1 screenshot decoded by the page's own canvas. */
async function pixelAt(page: Page, x: number, y: number): Promise<Lch> {
  const png = await page.screenshot({
    clip: { x, y, width: 1, height: 1 },
    animations: 'disabled',
    caret: 'hide',
  });
  const [r, g, b] = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, png.toString('base64'));
  return srgbToOklch(r ?? 0, g ?? 0, b ?? 0);
}

const hueDelta = (a: Lch, b: Lch) => {
  const d = Math.abs(a[2] - b[2]) % 360;
  return Math.min(d, 360 - d);
};
const fmt = (v: Lch) => `oklch(${v[0].toFixed(3)} ${v[1].toFixed(4)} ${v[2].toFixed(1)})`;

/** Rest, hover and pressed of one case; returns the problems found (empty when the hue holds). */
async function hueProblems(page: Page, c: HueCase): Promise<string[]> {
  await page.mouse.move(0, 0);
  await renderFixture(page, c.id, { props: c.props });
  const box = await page.locator(c.selector).first().boundingBox();
  if (!box) return [`${c.selector} did not render`];
  // Inside the edge (clear of a 1.5px ring) and before the content (every control pads its start by more than 4px).
  const x = Math.round(box.x + 4);
  const y = Math.round(box.y + box.height / 2);
  const rest = c.clear ? await inkOf(page, c.selector) : await pixelAt(page, x, y);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const hover = await pixelAt(page, x, y);
  await page.mouse.down();
  const pressed = await pixelAt(page, x, y);
  await page.mouse.up();
  const problems: string[] = [];
  for (const [state, value] of [
    ['hover', hover],
    ['pressed', pressed],
  ] as const) {
    if (value[1] <= CHROMA_MIN)
      problems.push(`${state} is gray: ${fmt(value)} (rest ${fmt(rest)})`);
    else if (!c.tint && hueDelta(value, rest) > HUE_MAX)
      problems.push(
        `${state} turns the hue by ${hueDelta(value, rest).toFixed(1)}°: ${fmt(value)} (rest ${fmt(rest)})`,
      );
  }
  if (rest[1] <= CHROMA_MIN)
    problems.push(`the rest ${c.clear ? 'text' : 'face'} has no hue: ${fmt(rest)}`);
  return problems;
}

void describe('hue under the pointer', () => {
  let harness: Harness | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  for (const theme of THEMES) {
    void test(`toned and category faces keep their hue on hover and press [${theme}]`, async () => {
      if (!harness) throw new Error('harness is not started');
      const page = await harness.newPage({ theme, reducedMotion: true });
      try {
        const failures = (
          await mapInSequence(HUE_CASES, async (c) =>
            (await hueProblems(page, c)).map((p) => `${c.id} ${JSON.stringify(c.props)}: ${p}`),
          )
        ).flat();
        assert.deepEqual(failures, []);
      } finally {
        await page.close();
      }
    });
  }
});

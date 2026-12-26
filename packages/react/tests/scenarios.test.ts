// Behaviour scenarios from tests/scenarios/<id>.scenarios.ts. Each scenario renders its fixture with the scenario's props,
// performs the steps in the browser and then checks the expectations: event calls and payloads, attributes, focus and visibility.
// One page is reused for the scenarios of one component.
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';
import { scenarioIds } from './support/ids.ts';
import { scenariosDir } from './support/paths.ts';
import { errorLine, isRecord, mapInSequence, mapWithConcurrency } from './support/values.ts';
import type { Expectation, Scenario, Step } from './scenario-types.ts';
import type { RecordedEvent } from './harness/protocol.ts';

function scenarioConcurrency(): number {
  const raw = process.env.CAUSTIC_SCENARIOS_CONCURRENCY;
  if (raw !== undefined) {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Math.min(8, Math.max(4, availableParallelism() - 2));
}

const CASE = '[data-case="default"]';

function slotSelector(id: string, slot: string): string {
  return `[data-slot="${slot === 'root' ? id : `${id}-${slot}`}"]`;
}

/** The slot inside the case. Portal content (dialogs, popovers, menus) renders outside the case, so fall back to the whole body. */
async function locateSlot(page: Page, id: string, slot: string, nth = 0): Promise<Locator> {
  const selector = slotSelector(id, slot);
  const inCase = page.locator(`${CASE} ${selector}`);
  return (await inCase.count()) > 0 ? inCase.nth(nth) : page.locator(selector).nth(nth);
}

type Props = Record<string, unknown>;

/** Props with those of an update merged in; null takes a prop away. */
function updated(props: Props, change: Props): Props {
  return Object.fromEntries(
    Object.entries({ ...props, ...change }).filter(([, value]) => value !== null),
  );
}

const tenth = (n: number): number => Math.round(n * 10) / 10;

/** The place and height of a slot, rounded to a tenth of a pixel. */
async function placeOf(page: Page, id: string, slot: string): Promise<string> {
  const box = await (await locateSlot(page, id, slot)).boundingBox();
  return box ? `x ${tenth(box.x)}, y ${tenth(box.y)}, height ${tenth(box.height)}` : 'not rendered';
}

async function perform(
  page: Page,
  id: string,
  step: Step & { do: Exclude<Step['do'], 'update'> },
): Promise<void> {
  const slot = step.slot ?? 'root';
  const nth = step.nth ?? 0;
  switch (step.do) {
    case 'click':
      await (await locateSlot(page, id, slot, nth)).click({ force: true, timeout: 2000 });
      return;
    case 'dblclick':
      await (await locateSlot(page, id, slot, nth)).dblclick({ force: true, timeout: 2000 });
      return;
    case 'focus':
      await (await locateSlot(page, id, slot, nth)).focus();
      return;
    case 'blur':
      await (await locateSlot(page, id, slot, nth)).blur();
      return;
    case 'hover':
      await (await locateSlot(page, id, slot, nth)).hover({ force: true });
      return;
    case 'press':
      if (!step.key) throw new Error('press step without a key');
      // The specs say Control+A for select-all; macOS needs Meta. Same as Control on Linux.
      await page.keyboard.press(step.key.replace(/^Control\+/, 'ControlOrMeta+'));
      return;
    case 'type':
      await page.keyboard.type(step.text ?? '');
      return;
    case 'drag': {
      const box = await (await locateSlot(page, id, slot, nth)).boundingBox();
      if (!box) throw new Error(`slot ${slot} has no box to drag`);
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + (step.by?.x ?? 0), y + (step.by?.y ?? 0), { steps: 8 });
      await page.mouse.up();
      return;
    }
    default:
      throw new Error(`unknown step "${String(step.do)}"`);
  }
}

/** Checks one expectation and returns the problems it finds (none when it holds). */
async function check(
  page: Page,
  id: string,
  ex: Expectation,
  events: RecordedEvent[],
  places: ReadonlyMap<string, string>,
): Promise<string[]> {
  const problems: string[] = [];
  if (ex.event) {
    const calls = events.filter((event) => event.name === ex.event);
    if (ex.calls !== undefined && calls.length !== ex.calls)
      problems.push(`${ex.event} was called ${calls.length} times, expected ${ex.calls}`);
    if (ex.args) {
      const got = JSON.stringify(calls.at(-1)?.args.slice(0, ex.args.length));
      const want = JSON.stringify(ex.args);
      if (got !== want) problems.push(`${ex.event} payload differs: expected ${want}, got ${got}`);
    }
  }
  const attrProblems = await mapInSequence(Object.entries(ex.attr ?? {}), async ([name, value]) => {
    const got = await (await locateSlot(page, id, ex.slot ?? 'root')).getAttribute(name);
    return got !== value
      ? [`[${name}] on slot ${ex.slot ?? 'root'} is ${got}, expected ${value}`]
      : [];
  });
  problems.push(...attrProblems.flat());
  if (ex.text !== undefined) {
    const got = await (await locateSlot(page, id, ex.slot ?? 'root')).textContent();
    if (got !== ex.text)
      problems.push(`text of slot ${ex.slot ?? 'root'} is "${got}", expected "${ex.text}"`);
  }
  if (ex.named !== undefined && (await page.getByLabel(ex.named, { exact: true }).count()) === 0)
    problems.push(`no element is named "${ex.named}"`);
  if (ex.focused) {
    const focused = await (
      await locateSlot(page, id, ex.focused)
    ).evaluate((el) => el === document.activeElement || el.contains(document.activeElement));
    if (!focused) problems.push(`focus is not on slot ${ex.focused}`);
  }
  if (ex.visible && !(await (await locateSlot(page, id, ex.visible)).isVisible()))
    problems.push(`slot ${ex.visible} is not visible`);
  if (ex.hidden && (await (await locateSlot(page, id, ex.hidden)).isVisible()))
    problems.push(`slot ${ex.hidden} is still visible`);
  if (ex.inView) {
    const cutBy = await (
      await locateSlot(page, id, ex.inView, ex.nth)
    ).evaluate((el) => {
      const box = el.getBoundingClientRect();
      const inside = (r: { top: number; right: number; bottom: number; left: number }) =>
        box.top >= r.top - 0.5 &&
        box.right <= r.right + 0.5 &&
        box.bottom <= r.bottom + 0.5 &&
        box.left >= r.left - 0.5;
      if (!inside({ top: 0, left: 0, right: innerWidth, bottom: innerHeight })) return 'the window';
      for (let up = el.parentElement; up && up !== document.body; up = up.parentElement)
        if (getComputedStyle(up).overflow !== 'visible' && !inside(up.getBoundingClientRect()))
          return up.dataset.slot ?? up.tagName.toLowerCase();
      return null;
    });
    if (cutBy !== null) problems.push(`slot ${ex.inView} is cut by ${cutBy}`);
  }
  if (ex.steady) {
    const now = await placeOf(page, id, ex.steady);
    const was = places.get(ex.steady);
    if (now !== was) problems.push(`slot ${ex.steady} moved: it was at ${was}, now ${now}`);
  }
  return problems;
}

/** Renders, performs the steps and checks the expectations. Returns the problems; an empty list means the scenario holds. */
async function runScenario(page: Page, id: string, scenario: Scenario): Promise<string[]> {
  try {
    await renderFixture(page, id, scenario.props ? { props: scenario.props } : {});
    const steady = scenario.expect.flatMap((ex) => ex.steady ?? []);
    const places = new Map(
      await mapInSequence(steady, async (slot) => [slot, await placeOf(page, id, slot)] as const),
    );
    let props: Props = scenario.props ?? {};
    await mapInSequence(scenario.steps, async (step) => {
      if (step.do !== 'update') {
        await perform(page, id, { ...step, do: step.do });
        return;
      }
      props = updated(props, step.props ?? {});
      await renderFixture(page, id, { props, update: true });
    });
    await page.waitForTimeout(50);
    const events = await page.evaluate(() => window.harnessEvents);
    const problems: string[] = [];
    const expectationProblems = await mapInSequence(scenario.expect, (ex) =>
      check(page, id, ex, events, places),
    );
    problems.push(...expectationProblems.flat());
    return problems;
  } catch (error) {
    return [`scenario could not run: ${errorLine(error)}`];
  }
}

function isScenarioList(value: unknown): value is Scenario[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.name === 'string' &&
        Array.isArray(item.steps) &&
        Array.isArray(item.expect),
    )
  );
}

async function loadScenarios(id: string): Promise<Scenario[]> {
  const mod: unknown = await import(pathToFileURL(join(scenariosDir, `${id}.scenarios.ts`)).href);
  const list = isRecord(mod) ? mod.scenarios : undefined;
  if (!isScenarioList(list))
    throw new Error(`${id}.scenarios.ts must export a Scenario[] named scenarios`);
  return list;
}

// Loaded up front so the test names exist before the browser starts.
const suites = await Promise.all(
  scenarioIds().map(async (id) => ({ id, scenarios: await loadScenarios(id) })),
);
const tasks = suites.flatMap(({ id, scenarios }) =>
  scenarios.map((scenario) => ({ id, scenario })),
);

void describe('behaviour scenarios', () => {
  let harness: Harness | undefined;
  let sweepPromise: Promise<string[][]> | undefined;

  before(async () => {
    harness = await startHarness();
  });

  after(async () => {
    await harness?.close();
  });

  async function runOne(id: string, scenario: Scenario): Promise<string[]> {
    if (!harness) throw new Error('harness is not started');
    // Fresh isolated page per scenario: state left by one scenario (open picker, focus) never reaches another.
    const page = await harness.newPage({ theme: 'light' });
    try {
      return await runScenario(page, id, scenario);
    } finally {
      await page.close();
    }
  }

  function sweep(): Promise<string[][]> {
    if (!sweepPromise) {
      sweepPromise = mapWithConcurrency(tasks, scenarioConcurrency(), ({ id, scenario }) =>
        runOne(id, scenario),
      );
    }
    return sweepPromise;
  }

  for (const [index, task] of tasks.entries()) {
    void test(`${task.id}: ${task.scenario.name}`, async () => {
      const results = await sweep();
      const problems = results[index] ?? ['scenario result missing'];
      assert.equal(problems.length, 0, problems.join('\n'));
    });
  }
});

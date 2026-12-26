// Runtime DOM geometry sweep over the public component fixtures (default case, Light theme).
// Checks four invariants inside the rendered fixture container:
//   1. hit-target-floor: visible interactive controls meet the >= 24px pointer target floor.
//   2. typography-floor: visible text-bearing elements meet the >= 12px computed font-size floor.
//   3. concentric-radius: nested rounded children inside padded rounded containers keep childRadius <= parentRadius + 0.5.
//   4. box-sizing-border-box: every rendered element computes box-sizing: border-box.
// A second block checks the alignment and focus laws (AL1, AL3, IL1): the label or glyph of an inset ghost control sits on the
// parent's edge, rows of a list share a height, side padding and separator column, resize handles are centred on the line
// they move, rows inside another surface start on the line of its title, a focus ring hugs one control and never a region that holds controls, and focus is one line (measureFocusLines).
// A third block renders every fixture and example in forced colours and in increased contrast and asks that no boundary, choice,
// focus, text or icon is lost there (measureContrastMode).
// Documented non-fixable micro-widget exceptions live in geometry-known.json (with rule + reason).
import { execFile, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Dialog, Page } from 'playwright';
import {
  exampleKeys,
  launchDebuggable,
  renderFixture,
  startHarness,
  type Harness,
} from './support/browser.ts';
import { markFaces, measureContrastMode } from './support/contrast-modes.ts';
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
/** The furthest a focus mark reaches: the 3px halo of a field, or the wide band of a selected swatch. A plain band reaches 1. */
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
 * Runs in the page: where the text of the title, of each row and of each hairline starts and ends inside the surface, and
 * how far the box of the rows, which takes the hover and selection fill, reaches past it.
 */
function measureNestedRows(surface: string) {
  const root = document.querySelector(`#root [data-slot="${surface}"]`);
  if (!root) return null;
  const frame = root.getBoundingClientRect();
  const range = document.createRange();
  const ink = (el: Element) => {
    range.selectNodeContents(el);
    return range.getBoundingClientRect().left;
  };
  const all = (slot: string) => [...root.querySelectorAll(`[data-slot="${slot}"]`)];
  const title = all(`${surface}-title`)[0];
  return {
    title: title ? ink(title) - frame.left : null,
    texts: ['list-description-term', 'list-title', 'settings-list-row-label-text'].flatMap((slot) =>
      all(slot).map((el) => ({ slot, start: ink(el) - frame.left })),
    ),
    cells: [...root.querySelectorAll('tr > :first-child')].map((el) => ink(el) - frame.left),
    fills: ['list-description-row', 'list-row', 'settings-list-row', 'table-row'].flatMap((slot) =>
      all(slot).map((el) => {
        const box = el.getBoundingClientRect();
        const flush = el.parentElement?.matches('[class*="px-0"]') ?? false;
        const line = getComputedStyle(el, slot === 'table-row' ? '::after' : '::before');
        const drawn = line.content !== 'none' && line.display !== 'none';
        return {
          slot,
          flush,
          start: box.left - frame.left,
          end: frame.right - box.right,
          line: drawn ? [Number.parseFloat(line.left), Number.parseFloat(line.right)] : null,
        };
      }),
    ),
    sideways: [root, ...root.querySelectorAll('*')]
      .filter(
        (el) =>
          ['auto', 'scroll'].includes(getComputedStyle(el).overflowX) &&
          el.scrollWidth > el.clientWidth,
      )
      .map((el) => el.getAttribute('data-slot')),
  };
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

/**
 * Runs in the page: focuses every tab stop as the keyboard would and reads the lines around it, side by side with the same
 * element at rest. Focus is one line, so a report means one of these:
 *   gap          the mark does not touch the element it belongs to
 *   second line  another line in another colour sits next to the mark. The one pair allowed is the halo of a text field
 *                with the quiet edge the field keeps inside it
 *   two marks    two boxes both draw a mark, other than the halo of a field around the control that has focus inside it
 *   cut          a parent that clips cuts the mark
 *   thin         something laid over the element covers half of the mark
 *   stacked      an outline and a shadow of one element both draw the mark and do not coincide, so it is too thick
 *   no mark      nothing at all changes (only with `needsMark`)
 */
function measureFocusLines(needsMark: boolean): string[] {
  const root = document.getElementById('root');
  if (!root) return ['#root is missing'];
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!context) return ['no canvas to read colours with'];
  const colours = new Map<string, string>();
  /** A colour as its four channels, or '' when it paints nothing. */
  const colour = (css: string): string => {
    const known = colours.get(css);
    if (known !== undefined) return known;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    const channels = [...context.getImageData(0, 0, 1, 1).data];
    const value = (channels[3] ?? 0) < 5 ? '' : channels.join(',');
    colours.set(css, value);
    return value;
  };
  const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;
  type Side = (typeof SIDES)[number];

  /** A hard line along an edge, in pixels outward from that edge (negative is inside). */
  interface Line {
    from: number;
    to: number;
    colour: string;
  }
  interface Drawn {
    el: Element;
    pseudo: string;
    box: { Top: number; Right: number; Bottom: number; Left: number };
    /** Lower lines first: shadows, then the border. */
    lines: Record<Side, Line[]>;
    outline: Line | null;
    /** Paints in a layer of its own, so over the outline of an element that contains it. */
    lifted: boolean;
    filled: boolean;
    /** Every other way a component may show focus. */
    look: string;
  }

  const read = (el: Element, pseudo: string): Drawn | null => {
    const style = getComputedStyle(el, pseudo || null);
    if (pseudo && (style.content === 'none' || style.position !== 'absolute')) return null;
    const rect = el.getBoundingClientRect();
    const inset = pseudo ? { t: style.top, r: style.right, b: style.bottom, l: style.left } : null;
    const box = {
      Top: rect.top + (Number.parseFloat(inset?.t ?? '0') || 0),
      Right: rect.right - (Number.parseFloat(inset?.r ?? '0') || 0),
      Bottom: rect.bottom - (Number.parseFloat(inset?.b ?? '0') || 0),
      Left: rect.left + (Number.parseFloat(inset?.l ?? '0') || 0),
    };
    if (box.Right - box.Left < 2 || box.Bottom - box.Top < 2) return null;
    const shadows = style.boxShadow.split(/,(?![^(]*\))/).toReversed();
    const offset = Number.parseFloat(style.outlineOffset) || 0;
    const outline = {
      from: offset,
      to: offset + (Number.parseFloat(style.outlineWidth) || 0),
      colour: colour(style.outlineColor),
    };
    const linesOf = (side: Side): Line[] => {
      const border =
        Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) || 0;
      const lines = shadows.map((layer): Line => {
        // Only a layer without an offset or a blur draws a line; the rest is elevation.
        const [x = 0, y = 0, blur = 0, spread = 0] = [
          ...layer.replace(/\w+\([^)]*\)/g, '').matchAll(/-?[\d.]+(?=px)/g),
        ].map((m) => Number(m[0]));
        const hard = x === 0 && y === 0 && blur === 0;
        const paint = colour(/\w+\([^)]*\)/.exec(layer)?.[0] ?? 'transparent');
        return layer.includes('inset')
          ? { from: -border - (hard ? spread : 0), to: -border, colour: paint }
          : { from: 0, to: hard ? spread : 0, colour: paint };
      });
      const edge = colour(style.getPropertyValue(`border-${side.toLowerCase()}-color`));
      lines.push({ from: -border, to: 0, colour: edge });
      return lines.filter((line) => line.to > line.from && line.colour !== '');
    };
    return {
      el,
      pseudo,
      box,
      lines: {
        Top: linesOf('Top'),
        Right: linesOf('Right'),
        Bottom: linesOf('Bottom'),
        Left: linesOf('Left'),
      },
      outline: style.outlineStyle === 'none' || outline.colour === '' ? null : outline,
      lifted: style.position !== 'static',
      filled: colour(style.backgroundColor) !== '' || style.backgroundImage !== 'none',
      look: [
        style.background,
        style.opacity,
        style.scale,
        style.stroke,
        style.strokeWidth,
        style.color,
      ].join(),
    };
  };

  const outward = (side: Side, at: Drawn, from: Drawn) =>
    side === 'Top' || side === 'Left'
      ? from.box[side] - at.box[side]
      : at.box[side] - from.box[side];

  const STEP = 0.5;
  const ACROSS = ['Left', 'Right'] as const;
  const DOWN = ['Top', 'Bottom'] as const;
  /** The topmost line at each half pixel from 5 inside to 8 outside one side of `host`, as runs of one colour. */
  const runsAt = (side: Side, host: Drawn, all: Drawn[]): Line[] => {
    const strip = Array.from({ length: 26 }, (_, k) => ({ at: -5 + (k + 0.5) * STEP, colour: '' }));
    const paint = (line: Line, shift: number) => {
      for (const cell of strip)
        if (cell.at > line.from + shift && cell.at < line.to + shift) cell.colour = line.colour;
    };
    const [start, end] = side === 'Top' || side === 'Bottom' ? ACROSS : DOWN;
    // Only a box that shares this edge can put a line beside the mark; the edge of a wider parent is its own.
    const sharing = all.filter((other) => {
      const shared =
        Math.min(other.box[end], host.box[end]) - Math.max(other.box[start], host.box[start]);
      const length = host.box[end] - host.box[start];
      return Math.abs(outward(side, other, host)) <= 0.75 && shared >= length * 0.6;
    });
    const over = sharing.filter(
      (other) => other.lifted && other.el !== host.el && host.el.contains(other.el),
    );
    for (const other of sharing.filter((one) => !over.includes(one)))
      for (const line of other.lines[side]) paint(line, outward(side, other, host));
    if (host.outline) paint(host.outline, 0);
    for (const other of over) {
      const shift = outward(side, other, host);
      if (other.filled) paint({ from: -5, to: 0, colour: '' }, shift);
      for (const line of other.lines[side]) paint(line, shift);
    }
    const runs: Line[] = [];
    for (const cell of strip) {
      const last = runs.at(-1);
      if (last?.colour === cell.colour) last.to = cell.at + STEP / 2;
      else runs.push({ from: cell.at - STEP / 2, to: cell.at + STEP / 2, colour: cell.colour });
    }
    return runs.filter((run) => run.colour !== '');
  };

  const probe = document.createElement('i');
  probe.style.color = 'var(--cs-color-focus-field-halo)';
  root.append(probe);
  const halo = colour(getComputedStyle(probe).color);
  probe.remove();

  const problems = new Set<string>();
  const stops = [
    ...root.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, summary, [tabindex]',
    ),
  ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.checkVisibility());
  const asKeyboard = { preventScroll: true, focusVisible: true };
  for (const el of stops) {
    // A visually hidden stop has no box to draw a mark on.
    if (el.getBoundingClientRect().width < 2) continue;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const around: Element[] = [];
    for (let up = el.parentElement; up && up !== root; up = up.parentElement) around.unshift(up);
    const elements = [...around, el, ...el.querySelectorAll('*:not(svg *)')];
    const readAll = () =>
      elements.flatMap((one) =>
        ['', '::before', '::after'].flatMap((pseudo) => read(one, pseudo) ?? []),
      );
    const rest = readAll();
    el.focus(asKeyboard);
    if (document.activeElement !== el) continue;
    const now = readAll();
    const name = `${el.tagName.toLowerCase()}[data-slot="${el.dataset.slot ?? ''}"]`;
    const atRest = (one: Drawn) => rest.find((r) => r.el === one.el && r.pseudo === one.pseudo);
    // A mark is a line that was not there at rest; an edge that only steps back is not one.
    const linesIn = (one: Drawn | undefined) =>
      one
        ? [...SIDES.flatMap((side) => one.lines[side]), one.outline].flatMap((line) =>
            line ? JSON.stringify(line) : [],
          )
        : [];
    const marked = now.filter((one) => {
      const old = linesIn(atRest(one));
      return linesIn(one).some((line) => !old.includes(line));
    });
    if (needsMark && marked.length === 0 && now.every((one) => atRest(one)?.look === one.look))
      problems.add(`${name}: no mark`);

    const isHalo = (one: Drawn) => one.lines.Left.some((l) => l.colour === halo && l.to > 0);
    const marks = marked.filter((one) => !isHalo(one) || one.el === el || marked.length === 1);
    if (marks.length > 1) problems.add(`${name}: two marks`);

    for (const host of marks)
      for (const side of SIDES) {
        const was = atRest(host);
        const old = was ? runsAt(side, was, rest) : [];
        const runs = runsAt(side, host, now);
        const mark = runs.findLast(
          (run) => !old.some((o) => JSON.stringify(o) === JSON.stringify(run)),
        );
        if (!mark) continue;
        const beside = runs.filter(
          (run) => run !== mark && run.from < mark.to + 2 && run.to > mark.from - 3,
        );
        if (beside.length > (mark.colour === halo ? 1 : 0))
          problems.add(
            `${name}: second line, ${runs.map((run) => `${run.from}..${run.to} ${run.colour}`).join(' | ')}`,
          );
        const outline = host.outline;
        const added = host.lines[side].filter(
          (line) => !was?.lines[side].some((o) => JSON.stringify(o) === JSON.stringify(line)),
        );
        if (outline && added.some((line) => line.from < outline.from || line.to > outline.to))
          problems.add(`${name}: stacked`);
        if (mark.to - mark.from < 2) problems.add(`${name}: thin, ${mark.to - mark.from}px`);
        const joined = beside.some((run) => run.to === mark.from && run.from < 0);
        if (mark.from > 0 && !joined) problems.add(`${name}: gap of ${mark.from}px`);

        for (let up = host.el.parentElement; up && up !== root; up = up.parentElement) {
          const style = getComputedStyle(up);
          const across = side === 'Top' || side === 'Bottom' ? style.overflowY : style.overflowX;
          const margin =
            across === 'clip'
              ? Number.parseFloat(style.getPropertyValue('overflow-clip-margin')) || 0
              : 0;
          const clip = read(up, '');
          if (across === 'visible' || !clip) continue;
          const room =
            outward(side, clip, host) -
            (Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) || 0);
          // Less than no room: the element itself is scrolled out of view.
          if (room > -0.3 && room + margin < mark.to - 0.3)
            problems.add(`${name}: cut by a parent`);
        }
      }
  }
  return [...problems];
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

/** What the contrast sweeps may miss, as they name it, and why. */
const CONTRAST_EXCEPTIONS: Readonly<Record<string, string>> = {
  '[app-shell]': 'the page itself; its areas are divided by lines',
  '[app-shell-main]': 'a narrow shell shows one area at a time',
  '[gradient-editor-handle-': 'a white mark on the paint, with a shadow for a light one',
  '[gradient-editor-strip-stop]': 'the row of the stop marks the choice, in the theme as well',
  '[list-duration]': 'a label on a picture; the browser lays a plate behind its text',
  '[stroke-editor-preview-line]': 'a drawing of the stroke',
  '[theme-gallery-': 'the drawing of a theme inside its framed preview',
  '[token-diff-key]': 'a stripe that only helps the eye along the row',
  '[token-diff-leader]': 'the dots between a name and its value',
  ' in [well-card-panel]': 'the placeholder drawing of the examples',
};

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

    void test(`alignment: rows inside another surface start on the line of its title and only their fill reaches past it [${density}]`, async () => {
      await onPage(density, async (page) => {
        const cases = [
          { id: 'card', ex: 'nested-rows' },
          { id: 'dialog', ex: 'nested-rows' },
          { id: 'dialog', ex: 'nested-rows-compact' },
        ];
        await mapInSequence(cases, async ({ id, ex }) => {
          await renderFixture(page, id, { ex });
          const found = await page.evaluate(measureNestedRows, id);
          const what = `${id} ${ex}`;
          assert.ok(found && found.title !== null, `${what}: no title`);
          assert.ok(found.texts.length > 1, `${what}: no rows`);
          for (const { slot, start } of found.texts) near(start, found.title, `${what} ${slot}`);
          for (const start of found.cells) near(start, found.title, `${what} first column`);
          for (const { slot, flush, start, end, line } of found.fills) {
            const reach = flush ? 0 : 8;
            near(start, found.title - reach, `${what} ${slot} fill start`);
            near(end, found.title - reach, `${what} ${slot} fill end`);
            if (line && !flush) assert.deepEqual(line, [8, 8], `${what} ${slot} hairline`);
          }
          assert.deepEqual(found.sideways, [], `${what}: scrolls sideways`);
        });
      });
    });

    void test(`alignment: rows in a flush surface keep their own padding [${density}]`, async () => {
      await onPage(density, async (page) => {
        await renderFixture(page, 'card', { ex: 'nested-rows-flush' });
        const found = await page.evaluate(measureNestedRows, 'card');
        assert.ok(found && found.texts.length > 1, 'no rows');
        for (const { slot, start } of found.texts) assert.ok(start >= 12, `${slot}: ${start}`);
        // The rows run to the 1px edge of the card.
        for (const { slot, start } of found.fills) near(start, 1, `${slot} fill start`);
      });
    });
  }

  for (const density of ['default', 'compact'] as const)
    void test(`alignment: the actions of a NavListItem add no height, sit on its middle and end where the tail text ends [${density}]`, async () => {
      await onPage(density, async (page) => {
        await renderFixture(page, 'nav-list', { ex: 'row-actions' });
        const measure = () =>
          page.evaluate(() =>
            [...document.querySelectorAll('#root [data-slot="nav-list-item"]')].map((item) => {
              const box = (selector: string) =>
                [...item.querySelectorAll(selector)].at(-1)?.getBoundingClientRect();
              const slot = (name: string) => item.querySelector(`[data-slot="nav-list-${name}"]`);
              const shown = (name: string) => {
                const el = slot(name);
                return el ? getComputedStyle(el).opacity : undefined;
              };
              const row = item.getBoundingClientRect();
              const glyph = box('[data-slot="nav-list-row-actions"] svg');
              return {
                top: row.top,
                height: row.height,
                off: glyph ? (glyph.top + glyph.bottom - row.top - row.bottom) / 2 : 0,
                glyphEnd: glyph?.right,
                tailEnd: box('[data-slot="nav-list-meta"], [data-slot="nav-list-count"]')?.right,
                labelEnd: box('[data-slot="nav-list-label"]')?.right ?? 0,
                actionStart: item
                  .querySelector('[data-slot="nav-list-row-actions"] button')
                  ?.getBoundingClientRect().left,
                actions: shown('row-actions'),
                tail: shown('tail'),
                nested: slot('link')?.querySelector('button, a') !== null,
              };
            }),
          );
        const rest = await measure();
        assert.equal(rest.length, 5);
        const steps = rest.slice(1).map((row, k) => row.top - (rest[k]?.top ?? 0));
        assert.equal(new Set(steps).size, 1, `one step from row to row: ${steps.join(', ')}`);
        assert.equal(new Set(rest.map((row) => row.height)).size, 1);
        for (const row of rest) {
          assert.equal(row.nested, false, 'no control inside the link');
          assert.ok(Math.abs(row.off) <= 0.5, `glyph ${row.off}px off the middle`);
          if (row.glyphEnd !== undefined && row.tailEnd !== undefined)
            assert.ok(Math.abs(row.glyphEnd - row.tailEnd) <= 0.5, 'glyph and tail end together');
          if (row.actionStart !== undefined)
            assert.ok(row.labelEnd <= row.actionStart, 'the label ends before the actions');
        }
        assert.deepEqual([rest[1]?.actions, rest[1]?.tail], ['0', '1'], 'at rest');
        const second = page.locator('#root [data-slot="nav-list-item"]').nth(1);
        const action = second.locator('[data-slot="nav-list-row-actions"] button');
        const says = async (when: string) => {
          const rows = await measure();
          assert.deepEqual([rows[1]?.actions, rows[1]?.tail], ['1', '0'], when);
          assert.deepEqual(
            rows.map((row) => [row.top, row.height, row.labelEnd]),
            rest.map((row) => [row.top, row.height, row.labelEnd]),
            `nothing moves ${when}`,
          );
        };
        await second.locator('[data-slot="nav-list-link"]').hover({ position: { x: 20, y: 10 } });
        await says('under the pointer');
        await page.mouse.move(1, 1);
        await second.locator('[data-slot="nav-list-link"]').focus();
        await page.keyboard.press('Tab');
        await says('with keyboard focus on the action');
        await action.click();
        await page.mouse.move(1, 1);
        await says('while its menu is open');
      });
    });

  void test('alignment: the term of a wrapping ListDescription shares the baseline of its value, and its copy button the first line', async () => {
    await onPage('default', async (page) => {
      await renderFixture(page, 'list-description', { ex: 'value-wrap' });
      const rows = await page.evaluate(() => {
        const measure = {
          baseline(el: Element): number {
            const mark = document.createElement('span');
            mark.style.display = 'inline-block';
            el.prepend(mark);
            const { bottom } = mark.getBoundingClientRect();
            mark.remove();
            return bottom;
          },
        };
        return [...document.querySelectorAll('#root [data-slot="list-description-row"]')].flatMap(
          (row) => {
            const term = row.querySelector('[data-slot="list-description-term"]');
            const value = row.querySelector('[data-slot="list-description-value-text"]');
            if (!term || !value || value.querySelector('ul')) return [];
            const button = row.querySelector('button')?.getBoundingClientRect();
            const line = Number.parseFloat(getComputedStyle(value).lineHeight);
            const middle = value.getBoundingClientRect().top + line / 2;
            return [
              {
                apart: measure.baseline(term) - measure.baseline(value),
                button: button ? (button.top + button.bottom) / 2 - middle : 0,
              },
            ];
          },
        );
      });
      assert.equal(rows.length, 2);
      for (const row of rows) {
        assert.ok(Math.abs(row.apart) <= 0.5, `term ${row.apart}px off the value`);
        assert.ok(Math.abs(row.button) <= 0.5, `copy button ${row.button}px off the first line`);
      }
    });
  });

  void test('type: a text with truncate keeps one line', async () => {
    await onPage('default', async (page) => {
      // text-balance and text-pretty set text-wrap, which takes back the nowrap of truncate.
      const found = await mapInSequence(fixtureIds(), async (id) =>
        mapInSequence([undefined, ...(await exampleKeys(page, id))], async (ex) => {
          await renderFixture(page, id, ex === undefined ? {} : { ex });
          const wrapped = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('#root [class~="truncate"]')]
              .filter((el) => getComputedStyle(el).whiteSpace !== 'nowrap')
              .map((el) => el.dataset.slot ?? el.className),
          );
          return [...new Set(wrapped)].map((name) => `${id} (${ex ?? 'default'}): ${name}`);
        }),
      );
      assert.deepEqual(found.flat(2), []);
    });
  });

  for (const theme of ['light', 'dark'] as const)
    void test(`face: a soft button in a soft Alert is apart from the wash under it [${theme}]`, async () => {
      if (!harness) throw new Error('harness is not started');
      const page = await harness.newPage({ theme, reducedMotion: true });
      try {
        await renderFixture(page, 'alert', { ex: 'alert-soft-button' });
        const same = await page.evaluate(() => {
          const alerts = [...document.querySelectorAll<HTMLElement>('#root [data-slot="alert"]')];
          return alerts
            .filter((alert) => {
              const button = alert.querySelector('[data-slot="button"]');
              return (
                !button ||
                getComputedStyle(button).backgroundColor === getComputedStyle(alert).backgroundColor
              );
            })
            .map((alert) => alert.dataset.tone);
        });
        assert.deepEqual(same, []);
      } finally {
        await page.close();
      }
    });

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

  void test('alignment: alignParts starts each part of the cards on one line, and a narrow container has one column', async () => {
    await onPage('default', async (page) => {
      const cards = () =>
        page.evaluate(() =>
          [...document.querySelectorAll('#root [data-slot="switcher-track"] > *')].map((card) => ({
            left: card.getBoundingClientRect().left,
            about:
              card.querySelector('[data-slot="card-description"]')?.getBoundingClientRect()
                .height ?? 0,
            parts: [...card.children].map((part) => part.getBoundingClientRect().top),
          })),
        );
      const columns = (found: Awaited<ReturnType<typeof cards>>) =>
        new Set(found.map((c) => Math.round(c.left))).size;
      const onOneLine = (found: Awaited<ReturnType<typeof cards>>, what: string) => {
        const [first, ...others] = found;
        assert.ok(first);
        assert.equal(first.parts.length, 4, `${what}: header, price, list and footer`);
        assert.equal(columns(found), found.length, `${what}: all in one row`);
        for (const [i, card] of others.entries()) {
          assert.equal(card.parts.length, first.parts.length, what);
          for (const [part, top] of card.parts.entries())
            near(top, first.parts[part] ?? 0, `${what}: part ${part + 1} of card ${i + 2}`);
        }
      };

      /** The example in a frame of this width; the frame of the harness does not follow the window. */
      const render = async (width: string) => {
        await page.evaluate((w) => {
          document.documentElement.style.setProperty('--frame-w', w);
        }, width);
        await renderFixture(page, 'switcher', { ex: 'alignedParts' });
      };

      await render('1024px');
      const three = await cards();
      assert.equal(three.length, 3);
      assert.ok(
        new Set(three.map((c) => Math.round(c.about))).size > 1,
        'the descriptions wrap to different heights, or this proves nothing',
      );
      onOneLine(three, 'three cards');

      await page.evaluate(() => {
        const track = document.querySelector('#root [data-slot="switcher-track"]');
        const last = track?.lastElementChild;
        if (last) track.append(last.cloneNode(true));
      });
      const four = await cards();
      assert.equal(four.length, 4);
      onOneLine(four, 'four cards');

      await render('390px');
      const narrow = await cards();
      assert.equal(narrow.length, 3);
      assert.equal(columns(narrow), 1, 'one column');
      const tops = narrow.flatMap((c) => c.parts);
      assert.deepEqual(
        tops,
        tops.toSorted((x, y) => x - y),
        'one card under the other, in order',
      );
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

  for (const theme of ['light', 'dark'] as const) {
    void test(`focus ring: focus is one line on every component [${theme}]`, async () => {
      if (!harness) throw new Error('harness is not started');
      const page = await harness.newPage({ theme, reducedMotion: true });
      try {
        const found = await mapInSequence(fixtureIds(), async (id) => {
          // Examples hold the variants and states; the lines are the same tokens in dark, so there the default case is enough.
          const examples = theme === 'light' ? await exampleKeys(page, id) : [];
          return mapInSequence([undefined, ...examples], async (ex) => {
            await renderFixture(page, id, ex === undefined ? {} : { ex });
            const problems = await page.evaluate(measureFocusLines, ex === undefined);
            return problems.map((problem) => `${id} (${ex ?? 'default'}): ${problem}`);
          });
        });
        assert.deepEqual(found.flat(2), []);
      } finally {
        await page.close();
      }
    });
  }

  for (const theme of ['light', 'dark'] as const)
    for (const density of ['default', 'compact'] as const) {
      void test(`focus ring: shadow-focus is one 2px line on a border, an inset edge and no class at all [${theme}, ${density}]`, async () => {
        if (!harness) throw new Error('harness is not started');
        const page = await harness.newPage({ theme, reducedMotion: true });
        try {
          await page.evaluate((value) => {
            document.documentElement.dataset.density = value;
          }, density);
          await renderFixture(page, 'well-card', { ex: 'focus-shadow' });
          assert.deepEqual(await page.evaluate(measureFocusLines, true), []);
          const measure = () =>
            page.evaluate(() => {
              const asKeyboard = { preventScroll: true, focusVisible: true };
              const stops = document.querySelectorAll<HTMLElement>(
                '#root [data-example] > div > *',
              );
              return [...stops].map((el) => {
                el.focus(asKeyboard);
                const style = getComputedStyle(el);
                return [style.outlineStyle, style.outlineWidth, style.outlineOffset].join(' ');
              });
            });
          const band = Array.from({ length: 4 }, () => 'solid 2px -1px');
          assert.deepEqual(await measure(), band);
          await page.emulateMedia({ forcedColors: 'active' });
          assert.deepEqual(await measure(), band, 'forced colours');
        } finally {
          await page.close();
        }
      });
    }

  void test('focus ring: forced colours keep an outline on every tab stop', async () => {
    await onPage('default', async (page) => {
      await page.emulateMedia({ forcedColors: 'active' });
      const found = await mapInSequence(fixtureIds(), async (id) => {
        await renderFixture(page, id);
        const bare = await page.evaluate(() => {
          const root = document.getElementById('root');
          const stops = [
            ...document.querySelectorAll<HTMLElement>(
              '#root :is(a[href], button, input, select, textarea, summary, [tabindex])',
            ),
          ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.checkVisibility());
          const asKeyboard = { preventScroll: true, focusVisible: true };
          return stops
            .filter((el) => {
              el.focus(asKeyboard);
              if (document.activeElement !== el) return false;
              const drawn: Element[] = [el, ...el.querySelectorAll('*')];
              for (let up = el.parentElement; up && up !== root; up = up.parentElement)
                drawn.push(up);
              return drawn.every((one) => getComputedStyle(one).outlineStyle === 'none');
            })
            .map((el) => `${el.tagName.toLowerCase()}[data-slot="${el.dataset.slot ?? ''}"]`);
        });
        return bare.map((name) => `${id}: ${name}`);
      });
      assert.deepEqual(found.flat(), []);
    });
  });

  for (const [mode, theme] of [
    ['forced', 'light'],
    ['forced', 'dark'],
    ['more', 'light'],
    ['more', 'dark'],
  ] as const)
    void test(`contrast: nothing is lost in ${mode === 'forced' ? 'forced colours' : 'increased contrast'} [${theme}]`, async () => {
      if (!harness) throw new Error('harness is not started');
      const page = await harness.newPage({ theme, reducedMotion: true });
      const plain = {
        colorScheme: theme,
        forcedColors: 'none',
        contrast: 'no-preference',
      } as const;
      const active =
        mode === 'forced' ? ({ forcedColors: 'active' } as const) : ({ contrast: 'more' } as const);
      try {
        const found = await mapInSequence(fixtureIds(), async (id) =>
          mapInSequence([undefined, ...(await exampleKeys(page, id))], async (ex) => {
            await page.emulateMedia(plain);
            await renderFixture(page, id, ex === undefined ? {} : { ex });
            await page.evaluate(markFaces);
            await page.emulateMedia({ ...plain, ...active });
            const problems = await page.evaluate(measureContrastMode, mode);
            return problems
              .filter(
                (problem) =>
                  !Object.keys(CONTRAST_EXCEPTIONS).some((name) => problem.includes(name)),
              )
              .map((problem) => `${id} (${ex ?? 'default'}): ${problem}`);
          }),
        );
        assert.deepEqual(found.flat(2), []);
      } finally {
        await page.close();
      }
    });

  void test('focus ring: an app that draws var(--cs-focus) as a shadow keeps an outline in forced colours', async () => {
    await onPage('default', async (page) => {
      await renderFixture(page, 'button');
      await page.addStyleTag({
        content: '.app-row:focus-visible { outline: none; box-shadow: var(--cs-focus); }',
      });
      const measure = () =>
        page.evaluate(() => {
          const row = document.createElement('button');
          row.className = 'app-row';
          document.getElementById('root')?.append(row);
          const asKeyboard = { preventScroll: true, focusVisible: true };
          row.focus(asKeyboard);
          const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(row);
          row.remove();
          return { outline: `${outlineStyle} ${outlineWidth}`, shadow: boxShadow !== 'none' };
        });
      const themed = await measure();
      assert.match(themed.outline, /^none/);
      assert.equal(themed.shadow, true);
      await page.emulateMedia({ forcedColors: 'active' });
      assert.deepEqual(await measure(), { outline: 'solid 2px', shadow: false });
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

/** A page with a strong area, wholly covered by an element with the given background. */
const coveredPage = (cover: string): string =>
  `<!doctype html><title>Cover</title><div id="under" style="height: 300px; background: #1f5fff"><div id="cover" style="height: 100%; background: ${cover}"></div></div>`;

/**
 * A page a person has in use: scrolled, also inside a part, with the focus in an editor that takes Tab as a character. One
 * row is off, and one region draws a focus ring.
 */
const USED_PAGE = `<!doctype html><html data-theme="dark"><title>In use</title><style>
  body { margin: 0; height: 4000px; }
  #log { height: 100px; overflow: auto; scroll-behavior: smooth; }
  #region { height: 400px; }
  #region:focus-visible { outline: 2px solid #06c; }
  li { height: 36px; padding: 0 12px; }
  #off { padding: 0 16px; }
</style><textarea id="editor"></textarea><section id="region" tabindex="0"><button>Open</button></section>
<div id="log"><div style="height: 900px"><button>First entry</button></div></div>
<ul><li>One</li><li>Two</li><li id="off">Three</li><li>Four</li><li>Five</li></ul>
<script>
  const editor = document.getElementById('editor');
  editor.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); editor.value += '\\t'; } });
  scrollTo(0, 300);
  document.getElementById('log').scrollTo({ top: 200, behavior: 'instant' });
  editor.focus({ preventScroll: true });
</script>`;

/** Everything about an open page the audit must leave as it was. A reload would change `loaded`. */
const stateOf = (page: Page): Promise<unknown> =>
  page.evaluate<unknown>(`({
    url: location.href,
    size: innerWidth + 'x' + innerHeight,
    theme: document.documentElement.dataset.theme,
    scroll: [scrollY, document.getElementById('log').scrollTop],
    focus: document.activeElement.id,
    text: document.getElementById('editor').value,
    loaded: performance.timeOrigin,
    left: Object.keys(window).concat(Object.getOwnPropertyNames(window)).filter((k) => /audit/i.test(k)),
  })`);

/** Runs the CLI as a process of its own. `during` acts while it runs. */
async function runAuditCli(
  args: readonly string[],
  during?: (cli: ChildProcess) => Promise<void>,
): Promise<{ status: number | NodeJS.Signals; stdout: string; stderr: string }> {
  const bin = join(repoRoot, 'packages/cli/src/bin.ts');
  let acting: Promise<void> | undefined;
  const result = await new Promise<{
    status: number | NodeJS.Signals;
    stdout: string;
    stderr: string;
  }>((resolve) => {
    const child = execFile(
      process.execPath,
      ['--no-deprecation', '--import', 'tsx', bin, 'audit', ...args],
      { cwd: repoRoot },
      (_error, stdout, stderr) =>
        resolve({ status: child.signalCode ?? child.exitCode ?? -1, stdout, stderr }),
    );
    acting = during?.(child);
  });
  await acting;
  return result;
}

/**
 * `caustic audit` on two pages of tests/support/audit (one breaks every rule once, one differs only on purpose), on
 * coveredPage, served at /cover?<background>, and on USED_PAGE, open at /used in a browser of its own.
 */
void describe('caustic audit', () => {
  let server: Server | undefined;
  let origin = '';

  before(async () => {
    server = createServer((request, response) => {
      const url = request.url ?? '';
      const name = /^\/(broken|intended)$/.exec(url)?.[1];
      const cover = /^\/cover\?(.+)$/.exec(url)?.[1];
      const used = url.startsWith('/used');
      response.statusCode = name || cover || used ? 200 : 404;
      response.setHeader('content-type', 'text/html');
      if (cover) response.end(coveredPage(decodeURIComponent(cover)));
      else if (used) response.end(USED_PAGE);
      else response.end(name ? readFileSync(join(testsDir, `support/audit/${name}.html`)) : '');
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

  async function audit(
    ...args: string[]
  ): Promise<{ status: number | NodeJS.Signals; findings: string[] }> {
    const { status, stdout } = await runAuditCli([origin, '--advisory', '--json', ...args]);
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

  void test('sees through a background only when its alpha is 0, not when its blue channel is', async () => {
    const covers = [
      ['rgb(255, 0, 0)', '#cover'],
      ['rgb(255, 255, 0)', '#cover'],
      ['rgba(0, 0, 0, 0)', '#under'],
      ['rgb(255 0 0 / 0%)', '#under'],
      ['oklch(0.6 0.2 30 / 0)', '#under'],
    ] as const;
    const routes = covers.flatMap(([cover]) => ['--route', `/cover?${encodeURIComponent(cover)}`]);
    assert.deepEqual(await audit(...routes, '--theme', 'light', '--rules', 'audit-chroma-area'), {
      status: 0,
      findings: covers.map(([, owner]) => `audit-chroma-area ${owner} light`),
    });
  });

  void test('measures at each --viewport, keeps the findings of each, and names the rules that did not run', async () => {
    const sizes = ['--viewport', '1440x900', '--viewport', '390x844'];
    const args = [`${origin}/broken`, '--theme', 'light', ...sizes];
    const rules = ['--rules', 'audit-axis-drift,audit-hidden-nav'];
    const { status, stdout } = await runAuditCli([...args, ...rules, '--json']);
    assert.equal(status, 0);
    const out: unknown = JSON.parse(stdout);
    assert.ok(isRecord(out) && Array.isArray(out.findings) && Array.isArray(out.rules));
    assert.deepEqual(
      out.findings.map((f: unknown) => isRecord(f) && `${String(f.viewport)} ${String(f.rule)}`),
      [
        '1440x900 audit-axis-drift',
        '1440x900 audit-axis-drift',
        '1440x900 audit-hidden-nav',
        '390x844 audit-axis-drift',
        '390x844 audit-axis-drift',
      ],
    );
    const entries = out.rules.filter(isRecord);
    assert.equal(entries.length, 12);
    assert.deepEqual(
      entries.filter((r) => r.rule === 'audit-hidden-nav'),
      [
        { rule: 'audit-hidden-nav', url: `${origin}/broken`, viewport: '1440x900', status: 'ran' },
        {
          rule: 'audit-hidden-nav',
          url: `${origin}/broken`,
          viewport: '390x844',
          status: 'skipped',
          reason: 'it needs a window at least 1024px wide',
        },
      ],
    );
    assert.equal(entries.filter((r) => r.reason === 'not one of the rules asked for').length, 8);

    const text = (await runAuditCli([...args, ...rules])).stderr;
    assert.deepEqual(text.match(/^not run: .+$/gm), [
      `not run: audit-hidden-nav on ${origin}/broken at 390x844: it needs a window at least 1024px wide`,
    ]);

    // Nothing measured is not "0 errors".
    const none = await runAuditCli([
      `${origin}/broken`,
      '--viewport',
      '390x844',
      '--rules',
      'audit-hidden-nav',
    ]);
    assert.equal(none.status, 2);
    assert.match(none.stderr, /no rule ran/);
  });

  void test('measures a page a person has open and leaves it, its tab and its dialogs as they were', async () => {
    const own = await launchDebuggable(1440, 900);
    const dialogs: Dialog[] = [];
    own.context.on('dialog', (dialog) => dialogs.push(dialog));
    try {
      const [page = await own.context.newPage()] = own.context.pages();
      await page.goto(`${origin}/used?token=secret#secret`);
      const found = await stateOf(page);
      const unchanged = async (): Promise<void> => {
        assert.deepEqual(await stateOf(page), found);
        assert.equal(own.context.pages().includes(page), true);
      };
      const attach = ['--cdp', own.cdp];
      const resized = async (width: number): Promise<void> => {
        await page.waitForFunction(`innerWidth === ${width}`, undefined, { polling: 20 });
      };

      const plain = await runAuditCli(attach);
      assert.equal(plain.status, 0, plain.stderr);
      assert.match(plain.stderr, new RegExp(`^${origin}/used at 1440x900$`, 'm'));
      assert.match(plain.stderr, /^ {2}dark: \[audit-axis-drift\]/m);
      assert.match(plain.stderr, /^not run: audit-region-focus .+ presses Tab/m);
      assert.match(plain.stderr, /^not run: audit-chroma-area .+ is scrolled$/m);
      assert.doesNotMatch(plain.stderr, /secret/);
      await unchanged();

      // Named, the focus rule goes through the page, past the editor, without typing into it.
      const focus = ['--rules', 'audit-region-focus'];
      const sizes = ['--viewport', '1024x700', '--viewport', '390x844'];
      const tabbed = await runAuditCli([...attach, ...sizes, ...focus, '--json']);
      assert.equal(tabbed.status, 1, tabbed.stdout);
      assert.equal(tabbed.stdout.match(/"selector": "#region"/g)?.length, 2);
      assert.doesNotMatch(tabbed.stdout, /secret|notices/);
      await unchanged();

      const narrow = [...attach, '--viewport', '390x844', ...focus];
      const stopped = await runAuditCli(narrow, async (cli) => {
        await resized(390);
        cli.kill('SIGINT');
      });
      assert.equal(stopped.status, 'SIGINT');
      await unchanged();

      // A dialog that opens meanwhile, in any tab, waits for the person and gets their answer.
      const other = await own.context.newPage();
      await other.goto(`${origin}/used?token=secret`);
      await runAuditCli([`${origin}/used#secret`, ...narrow], async (cli) => {
        await resized(390);
        const ended = once(cli, 'exit').then(() => 'ended');
        const opened = own.context.waitForEvent('dialog');
        await other.evaluate(`void setTimeout(() => { window.answer = confirm('Delete?'); })`);
        const dialog = await opened;
        const wait = new Promise((resolve) => {
          setTimeout(resolve, 6000, 'waits');
        });
        assert.equal(await Promise.race([ended, wait]), 'waits');
        await dialog.accept();
      });
      assert.equal(await other.evaluate('window.answer'), true);
      await unchanged();

      const several = await runAuditCli([`${origin}/used`, ...attach]);
      assert.equal(several.status, 2);
      assert.equal(several.stderr.split(`\n  ${origin}/used`).length, 3);
      assert.doesNotMatch(several.stderr, /secret/);
      const missing = await runAuditCli([`${origin}/nowhere?token=secret`, ...attach]);
      assert.equal(missing.status, 2);
      assert.match(missing.stderr, /no open tab shows/);
      assert.doesNotMatch(missing.stderr, /secret/);
      await unchanged();
      assert.equal(own.context.pages().length, 2);
      assert.equal(dialogs.length, 1);
    } finally {
      await own.close();
    }
  });
});

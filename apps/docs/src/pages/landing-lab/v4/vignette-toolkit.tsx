import { useCallback, useEffect, useRef, type CSSProperties, type JSX } from 'react';
import { clamp01, easeInOut, easeOut, span, useInView, useLoopClock, usePrefersReducedMotion } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { prepare, type Surface } from './line-art.tsx';

/*
 * 01 Agent toolkit, told as one story. A single brief goes in on the left; on
 * the right one screen is built up, and each of the six steps adds exactly what
 * that Caustic command answers: a plan, a layout, its rhythm, real components,
 * token values, and a passing check. The left half of the figure is the
 * knowledge being searched at that step, the right half is the design so far.
 *
 * The figure is one canvas driven by a loop clock, in the same vocabulary of
 * marks as the method strip above it.
 */
interface StoryStep {
  readonly title: string;
  readonly note: string;
  readonly cli: string;
  readonly mcp: string;
}

const STEPS: readonly StoryStep[] = [
  { title: 'Plan', note: 'The brief becomes a plan: which layout, components and tokens fit this screen.', cli: 'caustic plan', mcp: 'plan' },
  { title: 'Archetypes', note: 'It searches the screen archetypes for the layout that fits, instead of guessing one.', cli: 'caustic archetypes', mcp: 'list_archetypes' },
  { title: 'Compose', note: 'Zones, rhythm and the seams between bands are laid down from the archetype.', cli: 'caustic compose', mcp: 'compose_archetypes' },
  { title: 'Components', note: 'It pulls the real components and their props from the catalog. Nothing is invented.', cli: 'caustic show', mcp: 'component_info' },
  { title: 'Tokens', note: 'Spacing, type and colour are filled in from the utilities that exist.', cli: 'caustic tokens', mcp: 'tokens' },
  { title: 'Check', note: 'The finished file is checked against 38 rules and brought back to spec.', cli: 'caustic check', mcp: 'check' },
] as const;

const STEP_MS = 5200;
const DURATION = STEP_MS * STEPS.length;
/** Shown when the clock is not running: the finished screen. */
const REST = STEP_MS * (STEPS.length - 1) + STEP_MS * 0.9;

const W = 736;
const H = 436;
const OFFSET = { x: -16, y: -20 } as const;
const NODE = { x: 388, y: 230 } as const;
const FRAME = { x: 456, y: 36, w: 280, h: 388 } as const;
const PANEL = { x: 468, y: 76, w: 256, h: 150 } as const;
const LIST = { x: 468, y: 276, w: 256, h: 132 } as const;
const MONO = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];

function ink(alpha: number): string {
  return `rgba(237, 238, 240, ${Math.max(0, alpha)})`;
}

function signal(alpha: number): string {
  return `rgba(255, 122, 77, ${Math.max(0, alpha)})`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function fillRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, style: string): void {
  ctx.fillStyle = style;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function strokeRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, style: string): void {
  ctx.strokeStyle = style;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, style: string): void {
  ctx.strokeStyle = style;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function tick(ctx: Ctx, x: number, y: number, length: number, angle: number, style: string): void {
  const dx = (Math.cos(angle) * length) / 2;
  const dy = (Math.sin(angle) * length) / 2;
  line(ctx, x - dx, y - dy, x + dx, y + dy, style);
}

function label(ctx: Ctx, text: string, x: number, y: number, style: string, align: CanvasTextAlign = 'left'): void {
  ctx.font = `9.5px ${MONO}`;
  ctx.textAlign = align;
  ctx.fillStyle = style;
  ctx.fillText(text, x, y);
}

/** Corner brackets around a box: the mark of something being looked at. */
function reticle(ctx: Ctx, x: number, y: number, w: number, h: number, style: string): void {
  const c = 6;
  ctx.strokeStyle = style;
  ctx.beginPath();
  ctx.moveTo(x, y + c);
  ctx.lineTo(x, y);
  ctx.lineTo(x + c, y);
  ctx.moveTo(x + w - c, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + c);
  ctx.moveTo(x + w, y + h - c);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - c, y + h);
  ctx.moveTo(x + c, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.stroke();
}

/** A point of light carrying an answer from the knowledge side, through the CLI/MCP node, into the design. */
function fly(ctx: Ctx, from: Point, to: Point, t: number): void {
  if (t <= 0 || t >= 1) return;
  for (let k = 0; k < 7; k += 1) {
    const u = easeInOut(clamp01(t - k * 0.022));
    const first = u < 0.5;
    const v = first ? u * 2 : (u - 0.5) * 2;
    const a = first ? from : ([NODE.x, NODE.y] as const);
    const b = first ? ([NODE.x, NODE.y] as const) : to;
    ctx.fillStyle = ink((1 - k / 7) * 0.9);
    ctx.beginPath();
    ctx.arc(lerp(a[0], b[0], v), lerp(a[1], b[1], v), 1.7 - k * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A vertical scan with a soft trail, moving left to right. */
function sweep(ctx: Ctx, x: number, top: number, bottom: number): void {
  const gradient = ctx.createLinearGradient(x - 46, 0, x, 0);
  gradient.addColorStop(0, ink(0));
  gradient.addColorStop(1, ink(0.09));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - 46, top, 46, bottom - top);
  line(ctx, x, top, x, bottom, ink(0.85));
}

/* ── The design being built ──────────────────────────────────────────────── */
type Tone = 'ink' | 'mid' | 'faint' | 'track' | 'meter' | 'badge' | 'solid' | 'second';

interface Part {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly r: number;
  readonly tone: Tone;
}

const TONE: Readonly<Record<Tone, number>> = {
  ink: 0.9,
  mid: 0.45,
  faint: 0.2,
  track: 0.1,
  meter: 0.8,
  badge: 0.22,
  solid: 0.9,
  second: 0.9,
};

function row(y: number): readonly Part[] {
  return [
    { x: 484, y: y + 14, w: 70, h: 6, r: 3, tone: 'mid' },
    { x: 484, y: y + 26, w: 40, h: 5, r: 2.5, tone: 'faint' },
    { x: 632, y: y + 17, w: 40, h: 6, r: 3, tone: 'mid' },
    { x: 684, y: y + 14, w: 28, h: 12, r: 6, tone: 'badge' },
  ];
}

const PARTS: readonly Part[] = [
  { x: 472, y: 53, w: 70, h: 6, r: 3, tone: 'mid' },
  { x: 668, y: 53, w: 52, h: 6, r: 3, tone: 'faint' },
  { x: 484, y: 96, w: 110, h: 16, r: 3, tone: 'ink' },
  { x: 600, y: 105, w: 44, h: 6, r: 3, tone: 'faint' },
  { x: 484, y: 136, w: 60, h: 5, r: 2.5, tone: 'mid' },
  { x: 664, y: 136, w: 44, h: 5, r: 2.5, tone: 'mid' },
  { x: 484, y: 152, w: 224, h: 6, r: 3, tone: 'track' },
  { x: 484, y: 152, w: 188, h: 6, r: 3, tone: 'meter' },
  { x: 484, y: 176, w: 56, h: 5, r: 2.5, tone: 'faint' },
  { x: 668, y: 172, w: 40, h: 12, r: 6, tone: 'badge' },
  { x: 472, y: 244, w: 64, h: 6, r: 3, tone: 'faint' },
  { x: 596, y: 235, w: 60, h: 22, r: 7, tone: 'second' },
  { x: 664, y: 235, w: 60, h: 22, r: 7, tone: 'solid' },
  ...row(276),
  ...row(320),
  ...row(364),
];

interface Built {
  readonly plan: number;
  readonly layout: number;
  readonly rhythm: number;
  readonly parts: number;
  readonly tokens: number;
  readonly check: number;
}

function drawDesign(ctx: Ctx, built: Built, step: number, p: number): void {
  // The frame: a dashed outline until the layout has settled, then a hairline.
  ctx.setLineDash(built.rhythm < 0.5 ? [3, 4] : []);
  strokeRect(ctx, FRAME.x, FRAME.y, FRAME.w, FRAME.h, 14, ink(0.3 + 0.3 * built.check));
  ctx.setLineDash([]);
  fillRect(ctx, FRAME.x, FRAME.y, FRAME.w, FRAME.h, 14, 'rgba(7, 7, 8, 0.72)');

  // Plan: the regions this screen needs, not yet shaped.
  const zones = built.plan * (1 - built.layout) * 0.5;
  if (zones > 0.01) {
    ctx.setLineDash([2, 4]);
    strokeRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10, ink(zones));
    strokeRect(ctx, 468, 232, 256, 30, 8, ink(zones));
    strokeRect(ctx, LIST.x, LIST.y, LIST.w, LIST.h, 10, ink(zones));
    ctx.setLineDash([]);
  }

  // Archetype: soft blocks, loose until compose sets the rhythm.
  if (built.layout > 0) {
    const loose = 1 - built.rhythm;
    const blocks = [
      { box: PANEL, dx: -12, dy: 9, turn: -0.03, dark: true },
      { box: LIST, dx: 13, dy: -8, turn: 0.025, dark: false },
    ] as const;
    for (const block of blocks) {
      const { box } = block;
      ctx.save();
      ctx.translate(box.x + box.w / 2 + block.dx * loose, box.y + box.h / 2 + block.dy * loose);
      ctx.rotate(block.turn * loose);
      const fill = block.dark ? `rgba(0, 0, 0, ${0.4 * built.layout})` : ink(0.07 * built.layout);
      fillRect(ctx, -box.w / 2, -box.h / 2, box.w, box.h, 10, fill);
      if (block.dark) strokeRect(ctx, -box.w / 2, -box.h / 2, box.w, box.h, 10, ink(0.12 * built.layout));
      ctx.restore();
    }
  }

  // Compose: the guides and the one measured seam, shown while it happens.
  if (step === 2) {
    const show = span(p, 0.5, 0.8) * (1 - span(p, 0.92, 1));
    const grow = easeOut(span(p, 0.5, 0.82));
    for (const y of [PANEL.y, PANEL.y + PANEL.h, LIST.y, LIST.y + LIST.h]) {
      line(ctx, 440, y, 440 + 312 * grow, y, ink(0.16 * show));
    }
    ctx.strokeStyle = signal(show);
    ctx.beginPath();
    ctx.moveTo(444, 226);
    ctx.lineTo(450, 226);
    ctx.moveTo(447, 226);
    ctx.lineTo(447, 276);
    ctx.moveTo(444, 276);
    ctx.lineTo(450, 276);
    ctx.stroke();
    label(ctx, '48', 440, 254, signal(show), 'right');
  }

  // Components arrive as outlines; tokens give them their values.
  if (built.parts > 0) {
    PARTS.forEach((part, i) => {
      const seen = clamp01(built.parts * 1.7 - (i / PARTS.length) * 0.7);
      if (seen <= 0) return;
      const outline = seen * (1 - built.tokens) * 0.36;
      if (outline > 0.01) strokeRect(ctx, part.x + 0.5, part.y + 0.5, part.w - 1, part.h - 1, part.r, ink(outline));
      if (part.tone === 'second') {
        // A second solid action: what the check will catch and step down.
        fillRect(ctx, part.x, part.y, part.w, part.h, part.r, ink(TONE.second * built.tokens * (1 - built.check)));
        strokeRect(ctx, part.x + 0.5, part.y + 0.5, part.w - 1, part.h - 1, part.r, ink(0.32 * built.check));
        return;
      }
      if (built.tokens > 0) fillRect(ctx, part.x, part.y, part.w, part.h, part.r, ink(TONE[part.tone] * built.tokens));
    });
  }

  // Check: a scan down the screen, one finding, then the hairline settles.
  if (step === 5) {
    const scan = span(p, 0.08, 0.55);
    const y = FRAME.y + FRAME.h * scan;
    if (scan > 0 && scan < 1) {
      const gradient = ctx.createLinearGradient(0, y - 40, 0, y);
      gradient.addColorStop(0, ink(0));
      gradient.addColorStop(1, ink(0.08));
      ctx.fillStyle = gradient;
      ctx.fillRect(FRAME.x, Math.max(FRAME.y, y - 40), FRAME.w, Math.min(40, y - FRAME.y));
      line(ctx, FRAME.x - 8, y, FRAME.x + FRAME.w + 8, y, ink(0.85));
    }
    const found = y > 246 ? 1 - built.check : 0;
    if (found > 0.01) {
      strokeRect(ctx, 589.5, 228.5, 141, 35, 9, signal(found));
      fillRect(ctx, 589.5, 228.5, 141, 35, 9, signal(found * 0.08));
    }
  }
  if (built.check > 0) {
    ctx.strokeStyle = ink(built.check);
    ctx.beginPath();
    ctx.moveTo(668, 440);
    ctx.lineTo(671.5, 443.5);
    ctx.lineTo(678, 436);
    ctx.stroke();
    label(ctx, '0 errors', 736, 443.5, ink(built.check), 'right');
  }
}

/* ── The knowledge being searched, one figure per step ───────────────────── */
const UPRIGHT = Math.PI / 2;

function drawPlan(ctx: Ctx, p: number, fade: number): void {
  const cols = 13;
  const rows = 7;
  const cell = 21;
  const left = 46;
  const top = 167;
  const sx = left - cell + easeInOut(span(p, 0.04, 0.42)) * cell * (cols + 1);
  const names = ['layout', 'components', 'tokens'] as const;
  const targets: readonly Point[] = [
    [596, 151],
    [596, 342],
    [596, 247],
  ];
  const bounds = [
    [0, 3],
    [4, 8],
    [9, 12],
  ] as const;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      const group = c < 4 ? 0 : c < 9 ? 1 : 2;
      const x = left + c * cell;
      const y = top + r * cell;
      const aligned = easeInOut(clamp01((sx - x) / (cell * 2.5)));
      const lit = span(p, 0.44 + group * 0.07, 0.5 + group * 0.07);
      const wild = (seeded(index) - 0.5) * Math.PI * 1.6;
      const jx = (seeded(index + 99) - 0.5) * cell * 0.5 * (1 - aligned);
      const jy = (seeded(index + 199) - 0.5) * cell * 0.5 * (1 - aligned);
      const gap = aligned * (group - 1) * 6;
      tick(ctx, x + jx + gap, y + jy, cell * 0.46, UPRIGHT + wild * (1 - aligned), ink((0.34 + aligned * 0.22 + lit * 0.4) * fade));
    }
  }

  bounds.forEach(([from, to], group) => {
    const lit = span(p, 0.44 + group * 0.07, 0.5 + group * 0.07) * fade;
    const shift = (group - 1) * 6;
    const x1 = left + from * cell + shift - 4;
    const x2 = left + to * cell + shift + 4;
    const y = top + rows * cell - 2;
    line(ctx, x1, y, x2, y, ink(0.4 * lit));
    label(ctx, names[group] ?? '', (x1 + x2) / 2, y + 16, ink(0.6 * lit), 'center');
    const target = targets[group];
    if (target) fly(ctx, [(x1 + x2) / 2, top + (rows * cell) / 2 - 10], target, span(p, 0.52 + group * 0.07, 0.8 + group * 0.07));
  });
}

type Glyph = readonly (readonly [number, number, number, number])[];

const ARCHETYPES: readonly Glyph[] = [
  [[0, 0, 0.42, 1], [0.48, 0, 0.52, 1]],
  [[0, 0, 1, 0.26], [0, 0.37, 1, 0.26], [0, 0.74, 1, 0.26]],
  [[0.3, 0.18, 0.4, 0.64]],
  [[0.3, 0, 0.4, 0.3], [0.3, 0.4, 0.4, 0.6]],
  [[0.08, 0, 0.03, 1], [0.2, 0.04, 0.7, 0.22], [0.2, 0.39, 0.7, 0.22], [0.2, 0.74, 0.7, 0.22]],
  [[0, 0, 0.56, 1], [0.62, 0, 0.38, 0.46], [0.62, 0.54, 0.38, 0.46]],
  [[0, 0, 1, 0.16], [0, 0.26, 0.2, 0.74], [0.26, 0.26, 0.48, 0.74], [0.8, 0.26, 0.2, 0.74]],
  [[0, 0, 1, 0.16], [0, 0.26, 0.3, 0.48], [0.35, 0.26, 0.3, 0.48], [0.7, 0.26, 0.3, 0.48], [0, 0.84, 1, 0.16]],
  [[0, 0, 0.3, 1], [0.36, 0, 0.64, 1]],
  [[0, 0, 0.3, 1], [0.35, 0, 0.3, 1], [0.7, 0, 0.3, 1]],
  [[0, 0, 0.3, 0.3], [0.35, 0, 0.3, 0.3], [0.7, 0, 0.3, 0.3], [0, 0.4, 1, 0.6]],
  [[0, 0, 0.64, 1], [0.7, 0, 0.3, 0.55]],
];
const CHOSEN = 10;
const HOPS: readonly number[] = [0, 5, 2, 7, 9, 6, CHOSEN];

function tileBox(index: number): { x: number; y: number; w: number; h: number } {
  return { x: 32 + (index % 4) * 74, y: 150 + Math.floor(index / 4) * 56, w: 60, h: 42 };
}

function hopBox(hops: readonly number[], h: number, box: (i: number) => { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number } {
  const i = Math.min(Math.floor(h), hops.length - 2);
  const f = easeInOut(clamp01(h - i));
  const a = box(hops[i] ?? 0);
  const b = box(hops[i + 1] ?? 0);
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) };
}

function drawArchetypes(ctx: Ctx, p: number, fade: number): void {
  const look = hopBox(HOPS, span(p, 0.06, 0.52) * (HOPS.length - 1), tileBox);
  const chosen = span(p, 0.52, 0.6);

  ARCHETYPES.forEach((glyph, index) => {
    const box = tileBox(index);
    const near = clamp01(1 - (Math.abs(look.x - box.x) + Math.abs(look.y - box.y)) / 50);
    const weight = index === CHOSEN ? 1 + chosen * 1.4 : 1 - chosen * 0.4;
    const alpha = (0.075 + near * 0.07 * (1 - chosen)) * weight * fade;
    fillRect(ctx, box.x, box.y, box.w, box.h, 7, ink(alpha));
    for (const [gx, gy, gw, gh] of glyph) {
      fillRect(ctx, box.x + 7 + gx * (box.w - 14), box.y + 7 + gy * (box.h - 14), Math.max(gw * (box.w - 14), 1.5), gh * (box.h - 14), 2, ink(alpha * 1.9));
    }
  });

  reticle(ctx, look.x - 4, look.y - 4, look.w + 8, look.h + 8, ink(0.85 * fade * (1 - span(p, 0.62, 0.7))));

  // The chosen layout travels across and becomes the shape of the screen.
  const t = span(p, 0.6, 0.86);
  if (t > 0 && t < 1) {
    const from = tileBox(CHOSEN);
    const e = easeInOut(t);
    strokeRect(ctx, lerp(from.x, PANEL.x, e), lerp(from.y, PANEL.y, e), lerp(from.w, PANEL.w, e), lerp(from.h, LIST.y + LIST.h - PANEL.y, e), 10, ink(Math.sin(Math.PI * t) * 0.5));
  }
}

function drawCompose(ctx: Ctx, p: number, fade: number): void {
  const tray = { x: 70, y: 150, w: 210, h: 46 };
  const sheet = { x: 70, y: 220, w: 210, h: 120 };
  fillRect(ctx, tray.x, tray.y, tray.w, tray.h, 8, ink(0.08 * fade));
  for (let n = 0; n < 3; n += 1) fillRect(ctx, tray.x + 8 + n * 66, tray.y + 8, 62, tray.h - 16, 4, ink(0.13 * fade));
  fillRect(ctx, sheet.x, sheet.y, sheet.w, sheet.h, 8, ink(0.08 * fade));

  // The archetype's rhythm, ruled out as guides.
  [tray.y, tray.y + tray.h, sheet.y, sheet.y + sheet.h].forEach((y, k) => {
    const grow = easeOut(span(p, 0.08 + k * 0.05, 0.4 + k * 0.05));
    line(ctx, 46, y, 46 + 258 * grow, y, ink(0.2 * fade));
  });
  const gap = span(p, 0.3, 0.42) * fade;
  ctx.strokeStyle = ink(0.8 * gap);
  ctx.beginPath();
  ctx.moveTo(290, 196);
  ctx.lineTo(296, 196);
  ctx.moveTo(293, 196);
  ctx.lineTo(293, 220);
  ctx.moveTo(290, 220);
  ctx.lineTo(296, 220);
  ctx.stroke();
  label(ctx, '24', 302, 211.5, ink(0.8 * gap));

  const ends: readonly Point[] = [
    [PANEL.x, PANEL.y],
    [PANEL.x, PANEL.y + PANEL.h],
    [LIST.x, LIST.y],
    [LIST.x, LIST.y + LIST.h],
  ];
  [tray.y, tray.y + tray.h, sheet.y, sheet.y + sheet.h].forEach((y, k) => {
    const end = ends[k];
    if (end) fly(ctx, [304, y], end, span(p, 0.4 + k * 0.04, 0.7 + k * 0.04));
  });
}

const CATALOG_PICKS: readonly number[] = [9, 17, 26, 12];
const CATALOG_HOPS: readonly number[] = [3, 9, 20, 17, 30, 26, 5, 12];
const CATALOG_TARGETS: readonly Point[] = [
  [539, 104],
  [596, 155],
  [660, 246],
  [596, 342],
];

function glyphBox(index: number): { x: number; y: number; w: number; h: number } {
  return { x: 36 + (index % 7) * 40, y: 158 + Math.floor(index / 7) * 34, w: 30, h: 24 };
}

function drawCatalog(ctx: Ctx, p: number, fade: number): void {
  const h = span(p, 0.05, 0.52) * (CATALOG_HOPS.length - 1);
  const look = hopBox(CATALOG_HOPS, h, glyphBox);

  for (let index = 0; index < 35; index += 1) {
    const box = glyphBox(index);
    const pick = CATALOG_PICKS.indexOf(index);
    const reached = pick >= 0 ? clamp01((h - (pick * 2 + 1)) * 3 + 1) : 0;
    const alpha = (0.16 + reached * 0.7) * fade;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const kind = Math.floor(seeded(index + 7) * 5);
    if (kind === 0) fillRect(ctx, cx - 11, cy - 2.5, 22, 5, 2.5, ink(alpha));
    else if (kind === 1) fillRect(ctx, cx - 10, cy - 5, 20, 10, 5, ink(alpha));
    else if (kind === 2) fillRect(ctx, cx - 11, cy - 8, 22, 16, 3, ink(alpha));
    else if (kind === 3) {
      fillRect(ctx, cx - 11, cy - 5, 22, 4, 2, ink(alpha));
      fillRect(ctx, cx - 11, cy + 2, 14, 4, 2, ink(alpha * 0.7));
    } else {
      ctx.fillStyle = ink(alpha);
      ctx.beginPath();
      ctx.arc(cx - 7, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      fillRect(ctx, cx, cy - 2, 12, 4, 2, ink(alpha));
    }
    if (pick >= 0) {
      const target = CATALOG_TARGETS[pick];
      const start = 0.05 + ((pick * 2 + 1) / (CATALOG_HOPS.length - 1)) * 0.47;
      if (target) fly(ctx, [cx, cy], target, span(p, start, start + 0.3));
    }
  }
  reticle(ctx, look.x - 3, look.y - 3, look.w + 6, look.h + 6, ink(0.85 * fade * (1 - span(p, 0.54, 0.62))));
}

const LADDER: readonly number[] = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96];
const SWATCHES: readonly number[] = [0.92, 0.6, 0.38, 0.2, 0.1];

function drawTokens(ctx: Ctx, p: number, fade: number): void {
  const base = 336;
  line(ctx, 44, base, 300, base, ink(0.2 * fade));
  LADDER.forEach((value, i) => {
    const settle = easeOut(span(p, 0.05 + i * 0.03, 0.3 + i * 0.03));
    const x = 56 + i * 26;
    line(ctx, x, base, x, base - (5 + value * 1.25) * settle, ink((0.3 + 0.55 * settle) * fade));
  });
  SWATCHES.forEach((alpha, i) => {
    const seen = span(p, 0.26 + i * 0.03, 0.4 + i * 0.03) * fade;
    fillRect(ctx, 56 + i * 24, 158, 16, 16, 4, ink(alpha * seen));
  });
  fillRect(ctx, 56 + SWATCHES.length * 24, 158, 16, 16, 4, signal(0.9 * span(p, 0.41, 0.55) * fade));

  const sources: readonly Point[] = [
    [64, 166],
    [112, 166],
    [160, 300],
    [238, 270],
    [290, 216],
  ];
  const targets: readonly Point[] = [
    [539, 104],
    [596, 155],
    [660, 246],
    [540, 300],
    [596, 388],
  ];
  sources.forEach((from, k) => {
    const to = targets[k];
    if (to) fly(ctx, from, to, span(p, 0.44 + k * 0.045, 0.74 + k * 0.045));
  });
}

const RULES = 38;
const FLAGGED = 21;

function drawRules(ctx: Ctx, p: number, fade: number, fixed: number): void {
  const cols = 13;
  const cell = 21;
  const left = 46;
  const top = 204;
  const sx = left - cell + span(p, 0.08, 0.55) * cell * (cols + 1);
  for (let index = 0; index < RULES; index += 1) {
    const x = left + (index % cols) * cell;
    const y = top + Math.floor(index / cols) * cell * 1.4;
    const passed = clamp01((sx - x) / (cell * 0.9));
    if (index === FLAGGED && passed > 0 && fixed < 0.98) {
      const off = 1 - easeOut(fixed);
      tick(ctx, x + cell * 0.2 * off, y - cell * 0.1 * off, cell * 0.5, UPRIGHT + 0.62 * off, signal(0.95 * fade));
    } else {
      tick(ctx, x, y, cell * 0.5, UPRIGHT, ink((0.3 + passed * 0.58) * fade));
    }
  }
  if (p > 0.08 && p < 0.55) sweep(ctx, sx, top - cell, top + cell * 3.6);
  label(ctx, '38 rules', left - 2, top + cell * 4.6, ink(0.5 * fade));
}

/* ── The whole figure ────────────────────────────────────────────────────── */
function drawStory(surface: Surface, ms: number): void {
  const { ctx, width } = surface;
  const scale = width / W;
  if (scale <= 0) return;
  const step = Math.min(STEPS.length - 1, Math.floor(ms / STEP_MS));
  const p = clamp01((ms - step * STEP_MS) / STEP_MS);
  const done = (i: number): number => (step > i ? 1 : step === i ? easeInOut(span(p, 0.62, 0.9)) : 0);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(OFFSET.x, OFFSET.y);
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  // The loop closes by letting the finished screen fade before the next brief.
  ctx.globalAlpha = step === STEPS.length - 1 ? 1 - span(p, 0.95, 1) : step === 0 ? span(p, 0, 0.06) : 1;

  // The channel every answer passes through.
  ctx.setLineDash([1, 5]);
  line(ctx, 316, NODE.y, 446, NODE.y, ink(0.22));
  ctx.setLineDash([]);
  ctx.fillStyle = '#070708';
  ctx.beginPath();
  ctx.arc(NODE.x, NODE.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink(0.5);
  ctx.stroke();
  label(ctx, 'cli · mcp', NODE.x, NODE.y + 22, ink(0.6), 'center');

  drawDesign(ctx, { plan: done(0), layout: done(1), rhythm: done(2), parts: done(3), tokens: done(4), check: done(5) }, step, p);

  const fade = span(p, 0, 0.08) * (1 - span(p, 0.93, 1));
  if (step === 0) drawPlan(ctx, p, fade);
  else if (step === 1) drawArchetypes(ctx, p, fade);
  else if (step === 2) drawCompose(ctx, p, fade);
  else if (step === 3) drawCatalog(ctx, p, fade);
  else if (step === 4) drawTokens(ctx, p, fade);
  else drawRules(ctx, p, fade, done(5));

  ctx.restore();
}

export function ToolkitVignette(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const clock = useLoopClock(inView && !reduced, DURATION, REST);
  const msRef = useRef(clock.ms);
  msRef.current = clock.ms;

  const paint = useCallback((): void => {
    const surface = prepare(canvasRef.current);
    if (surface) drawStory(surface, msRef.current);
  }, []);

  useEffect(() => {
    paint();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    void document.fonts.ready.then(paint);
    return () => observer.disconnect();
  }, [paint]);

  const active = Math.min(STEPS.length - 1, Math.floor(clock.ms / STEP_MS));
  const progress = clamp01((clock.ms - active * STEP_MS) / STEP_MS);

  return (
    <div className="cx-stage cx-kit" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.85, 0.2]} seed={4} gain={0.4} />
      <div className="cx-kit-grid">
        <div className="cx-kit-side">
          <div className="cx-kit-brief">
            <span className="cx-mono cx-dim">One brief</span>
            <p>“Add the plan and usage block to billing.”</p>
          </div>
          <ol className="cx-kit-steps">
            {STEPS.map((item, i) => {
              const rail: CSSProperties = { transform: `scaleY(${i < active ? 1 : i === active ? progress : 0})` };
              return (
                <li key={item.title}>
                  <button
                    type="button"
                    className="cx-kit-step"
                    aria-pressed={i === active}
                    data-done={i < active ? '' : undefined}
                    onClick={() => clock.seek(i * STEP_MS)}
                  >
                    <span className="cx-kit-rail" style={rail} aria-hidden="true" />
                    <span className="cx-kit-step-index">0{i + 1}</span>
                    <span className="cx-kit-step-text">
                      <span className="cx-kit-step-name">{item.title}</span>
                      <span className="cx-kit-step-more">
                        <span className="cx-kit-step-note">{item.note}</span>
                        <span className="cx-kit-step-cmds">
                          <code>{item.cli}</code>
                          <code>mcp · {item.mcp}</code>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="cx-kit-figure">
          <div className="cx-kit-caps cx-mono cx-dim" aria-hidden="true">
            <span>What Caustic answers</span>
            <span>What the agent builds</span>
          </div>
          <canvas ref={canvasRef} role="img" aria-label={STEPS[active]?.note ?? ''} />
        </div>
      </div>
    </div>
  );
}

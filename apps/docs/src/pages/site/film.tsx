import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { Button } from '@caustic-ui/react';
import { SITE_META, type SiteMetaFinding } from '../../site-meta.ts';
import {
  clamp01,
  easeInOut,
  easeOut,
  span,
  useInView,
  useLoopClock,
  usePrefersReducedMotion,
} from './hooks.ts';
import { LightField } from './light-field.tsx';
import { prepare } from './line-art.tsx';
import { SettingsDriftScreen } from './screens/settings.drift.tsx';
import { SettingsScreen } from './screens/settings.tsx';
import { BillingScreen } from './screens/billing.tsx';
import { MembersScreen } from './screens/members.tsx';
import { choiceSummary, cssVars, skinStyle, surfaceMode, type TokenChoice } from './tokens.ts';
import { BillingDriftScreen } from './screens/billing.drift.tsx';
import { MembersDriftScreen } from './screens/members.drift.tsx';

/*
 * Before and after, as a short film. One stage,
 * three real screens side by side on one plane, one camera, three beats.
 *
 *   Unchecked  the camera travels across three drifted screens while the
 *              findings `caustic check` really prints for them lock on like
 *              tracking markers, then pulls back;
 *   Checked    a band of light crosses the frame and leaves the passing
 *              screens, with their measured gaps;
 *   Customize  the checked screens are re-skinned through four token sets
 *              (surface, corner, type, accent) and end on a brand colour. The
 *              gaps are measured again on every set, so the ticks are true.
 *
 * Everything is a function of one loop clock, so the beats can be jumped to and
 * the film pauses off screen. Markers are fractions of each screen, read from
 * the rendered DOM, so they hold under the camera move.
 *
 * The header is the only chrome: three equal columns, one per beat, each with
 * its number, its name and its result. A hairline fills across the running
 * column in step with the clock. The camera stays close enough to read a
 * screen for most of the loop and shows all three only as the loop turns over.
 */

/** Every screen is laid out at this size on the plane. */
const S_W = 1280;
const S_H = 800;
const GAP = 96;
const WORLD_W = S_W * 3 + GAP * 2;

const T_PASS = 3600;
const T_CHECKED = 4700;
const T_CUSTOM = 6200;
const T_RESET = 11000;
const DURATION = 11600;
/** The frame shown before the clock runs and when motion is reduced. */
const REST = T_CUSTOM - 60;
/** The still shown for each beat when motion is reduced and its column is picked. */
const STILLS: readonly number[] = [T_PASS - 20, REST, 10000];

/** When each token set starts to wipe in, and how long one wipe takes. */
const CUES: readonly number[] = [6300, 7350, 8400, 9450];
const WIPE_MS = 650;
const SLOT_LAG = 110;

/** Geometry of the light band, as fractions of the frame width. */
const BAND_FROM = -0.12;
const BAND_TRAVEL = 1.6;
const BAND_SLANT = 0.07;
const BAND_SPREAD = 0.36;

/* ── Camera ──────────────────────────────────────────────────────────────── */
interface Camera {
  /** Centre of the view on the plane, in plane pixels. */
  readonly cx: number;
  readonly cy: number;
  /** Width of the view, in plane pixels. */
  readonly vw: number;
}

interface CameraKey extends Camera {
  readonly at: number;
}

const MID_X = WORLD_W / 2;
const MID_Y = S_H / 2;
/** All three screens, the outer two cut by the frame. Held only while the loop turns over. */
const WIDE_VW = 2800;
/** A screen and a half: the band of light needs room to cross. */
const MID_VW = 2100;
/** One screen with its file name and its count, at about two thirds of its real size on a wide page. */
const CLOSE_VW = 1600;

function slotX(index: number): number {
  return index * (S_W + GAP);
}

function key(at: number, cx: number, vw: number): CameraKey {
  return { at, cx, cy: MID_Y, vw };
}

const CAMERA: readonly CameraKey[] = [
  key(0, MID_X, WIDE_VW),
  key(120, MID_X, WIDE_VW),
  // Unchecked: one screen at a time, close enough to read the findings.
  key(700, slotX(0) + S_W / 2, CLOSE_VW),
  key(1340, slotX(0) + S_W / 2 + 40, CLOSE_VW),
  key(1760, slotX(1) + S_W / 2 - 40, CLOSE_VW),
  key(2340, slotX(1) + S_W / 2 + 40, CLOSE_VW),
  key(2760, slotX(2) + S_W / 2 - 40, CLOSE_VW),
  key(T_PASS, slotX(2) + S_W / 2, CLOSE_VW),
  // Checked: back to the middle while the light crosses, then in on the measured gaps.
  key(T_CHECKED, MID_X + 320, MID_VW),
  key(T_CUSTOM, MID_X, CLOSE_VW),
  // Customize: a slow drift across the three as the token sets change.
  key(7300, MID_X - 420, 1800),
  key(9500, MID_X + 420, 1800),
  key(10500, MID_X, WIDE_VW),
  key(DURATION, MID_X, WIDE_VW),
] as const;

const REST_CAMERA: Camera = { cx: MID_X, cy: MID_Y, vw: WIDE_VW };

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function cameraAt(ms: number): Camera {
  for (let i = 1; i < CAMERA.length; i += 1) {
    const to = CAMERA[i];
    const from = CAMERA[i - 1];
    if (!to || !from || ms > to.at) continue;
    const t = easeInOut(span(ms, from.at, to.at));
    return { cx: mix(from.cx, to.cx, t), cy: mix(from.cy, to.cy, t), vw: mix(from.vw, to.vw, t) };
  }
  return REST_CAMERA;
}

/* ── Findings ────────────────────────────────────────────────────────────── */
type TagPlace =
  | 'below-start'
  | 'below-end'
  | 'inside-start'
  | 'inside-end'
  | 'centre-start'
  | 'above-start'
  | 'above-end';

interface MarkerPlacement {
  /** The data-v attribute of the offending element in the drifted file. */
  readonly target: string;
  readonly kind: 'box' | 'band' | 'tag';
  readonly tag: TagPlace;
  /** For a sibling margin: the height of the margin above the element, in plane pixels. */
  readonly margin?: number;
}

interface Finding extends MarkerPlacement {
  readonly line: number;
  readonly rule: string;
  readonly hit?: string;
  readonly level: 'error' | 'warning';
}

function hitFromMessage(message: string): string | undefined {
  return /^"([^"]+)"/.exec(message)?.[1];
}

function findingsFor(
  fileSuffix: string,
  placeOf: (finding: SiteMetaFinding) => MarkerPlacement | undefined,
): readonly Finding[] {
  const entry = SITE_META.driftFindings.find((item) => item.file.endsWith(fileSuffix));
  if (!entry) return [];
  const out: Finding[] = [];
  for (const item of entry.findings) {
    if (item.severity === 'advisory') continue;
    const placement = placeOf(item);
    if (!placement) continue;
    const hit = hitFromMessage(item.message);
    out.push({
      line: item.line,
      rule: item.rule,
      ...(hit === undefined ? {} : { hit }),
      level: item.severity,
      ...placement,
    });
  }
  return out;
}

/* Derived from SITE_META.driftFindings (live `caustic check` output for screens/*.drift.tsx). */
const MEMBERS_FINDINGS: readonly Finding[] = findingsFor('/members.drift.tsx', (item) => {
  if (item.rule === 'typo-kicker-tracking')
    return { target: 'kicker', kind: 'box', tag: 'above-start' };
  if (item.rule === 'token-unknown-class')
    return { target: 'unknown-class', kind: 'box', tag: 'below-start' };
  if (item.rule === 'compose-multi-primary')
    return { target: 'multi-primary', kind: 'box', tag: 'above-end' };
  if (item.rule === 'token-literal') {
    return item.severity === 'error'
      ? { target: 'literal-frame', kind: 'box', tag: 'inside-end' }
      : { target: 'literal-frame', kind: 'tag', tag: 'inside-start' };
  }
  if (item.rule === 'token-dark-variant')
    return { target: 'dark-variant', kind: 'box', tag: 'above-start' };
  return undefined;
});

const SETTINGS_FINDINGS: readonly Finding[] = findingsFor('/settings.drift.tsx', (item) => {
  if (item.rule === 'typo-semibold-banned')
    return { target: 'typo-semibold-banned', kind: 'box', tag: 'below-start' };
  if (item.rule === 'layout-card-in-card')
    return { target: 'layout-card-in-card', kind: 'box', tag: 'inside-end' };
  if (item.rule === 'layout-sibling-margin') {
    return { target: 'layout-sibling-margin', kind: 'band', tag: 'above-start', margin: 19 };
  }
  if (item.rule === 'token-literal') {
    return item.severity === 'error'
      ? { target: 'token-literal', kind: 'box', tag: 'below-end' }
      : { target: 'layout-sibling-margin', kind: 'tag', tag: 'above-end', margin: 19 };
  }
  if (item.rule === 'compose-multi-primary')
    return { target: 'compose-multi-primary', kind: 'box', tag: 'above-end' };
  return undefined;
});

const BILLING_FINDINGS: readonly Finding[] = findingsFor('/billing.drift.tsx', (item) => {
  if (item.rule === 'typo-semibold-banned')
    return { target: 'bold', kind: 'box', tag: 'below-start' };
  if (item.rule === 'token-literal')
    return { target: 'literal-type', kind: 'box', tag: 'below-end' };
  if (item.rule === 'layout-sibling-margin')
    return { target: 'sibling-margin', kind: 'band', tag: 'centre-start', margin: 48 };
  if (item.rule === 'motion-literal') return { target: 'motion', kind: 'box', tag: 'below-end' };
  return undefined;
});

interface SlotDef {
  readonly name: string;
  readonly drift: JSX.Element;
  readonly pass: JSX.Element;
  readonly findings: readonly Finding[];
  /** When the first marker locks on, and the delay between markers. */
  readonly cue: number;
  readonly every: number;
}

/* The screens never change, so the same elements are reused on every frame. */
const SLOTS: readonly SlotDef[] = [
  {
    name: 'members',
    drift: <MembersDriftScreen />,
    pass: <MembersScreen />,
    findings: MEMBERS_FINDINGS,
    cue: 700,
    every: 110,
  },
  {
    name: 'settings',
    drift: <SettingsDriftScreen />,
    pass: <SettingsScreen />,
    findings: SETTINGS_FINDINGS,
    cue: 1700,
    every: 110,
  },
  {
    name: 'billing',
    drift: <BillingDriftScreen />,
    pass: <BillingScreen />,
    findings: BILLING_FINDINGS,
    cue: 2700,
    every: 130,
  },
] as const;

function cueOf(def: SlotDef, index: number): number {
  return def.cue + index * def.every;
}

const TOTAL = SLOTS.reduce(
  (sum, def) => ({
    errors: sum.errors + def.findings.filter((finding) => finding.level === 'error').length,
    warnings: sum.warnings + def.findings.filter((finding) => finding.level === 'warning').length,
  }),
  { errors: 0, warnings: 0 },
);

/* ── Token sets ──────────────────────────────────────────────────────────── */
const CHOICES: readonly TokenChoice[] = [
  { surface: 'obsidian', accent: 'ink', corner: 'soft', type: 'geist', density: 'regular' },
  { surface: 'paper', accent: 'ink', corner: 'soft', type: 'geist', density: 'regular' },
  { surface: 'slate', accent: 'ink', corner: 'sharp', type: 'mono', density: 'regular' },
  { surface: 'warm', accent: 'ink', corner: 'round', type: 'serif', density: 'regular' },
  { surface: 'paper', accent: 'ember', corner: 'round', type: 'geist', density: 'regular' },
] as const;

interface Skin {
  readonly mode: 'light' | 'dark';
  readonly style: CSSProperties;
  readonly summary: readonly { readonly axis: string; readonly value: string }[];
}

const SKINS: readonly Skin[] = CHOICES.map((choice) => ({
  mode: surfaceMode(choice),
  style: skinStyle(choice),
  summary: choiceSummary(choice).filter((item) => item.axis !== 'Density'),
}));

const BEATS: readonly { readonly label: string; readonly start: number; readonly end: number }[] = [
  { label: 'Unchecked', start: 0, end: T_PASS },
  { label: 'Checked', start: T_PASS, end: T_CUSTOM },
  { label: 'Customize', start: T_CUSTOM, end: DURATION },
] as const;

/** A token set as one line: its surface, accent, corner and type. */
function skinName(skin: Skin | undefined): string {
  return skin ? skin.summary.map((item) => item.value).join(', ') : '';
}

/* ── Measuring ───────────────────────────────────────────────────────────── */
/** A box as fractions of one screen, so it survives the camera. */
interface Frac {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface Tick {
  readonly x: number;
  readonly y: number;
  readonly h: number;
  readonly label: string;
}

function fracOf(base: DOMRect, rect: DOMRect): Frac {
  return {
    x: (rect.left - base.left) / base.width,
    y: (rect.top - base.top) / base.height,
    w: rect.width / base.width,
    h: rect.height / base.height,
  };
}

/** Where a drifted screen breaks a rule, read from that screen as rendered. */
function locate(root: HTMLElement, finding: Finding): Frac | null {
  const el = root.querySelector(`[data-v="${finding.target}"]`);
  const base = root.getBoundingClientRect();
  if (!el || base.width === 0 || base.height === 0) return null;
  const box = fracOf(base, el.getBoundingClientRect());
  if (finding.margin === undefined) return box;
  // A sibling margin is the band above its element.
  const band = finding.margin / S_H;
  return { x: box.x, y: box.y - band, w: box.w, h: band };
}

/** The vertical gaps between the blocks of a screen, each labelled with its real height. */
function measureGaps(root: HTMLElement): Tick[] {
  const base = root.getBoundingClientRect();
  const main = root.querySelector('main');
  if (!main || base.width === 0 || base.height === 0) return [];
  const blocks = Array.from(main.children).map((child) =>
    fracOf(base, child.getBoundingClientRect()),
  );
  const ticks: Tick[] = [];
  for (let i = 1; i < blocks.length; i += 1) {
    const above = blocks[i - 1];
    const below = blocks[i];
    if (!above || !below) continue;
    const gap = below.y - (above.y + above.h);
    if (gap <= 0) continue;
    ticks.push({
      x: above.x - 24 / S_W,
      y: above.y + above.h,
      h: gap,
      label: String(Math.round(gap * S_H)),
    });
  }
  return ticks;
}

/* ── The band of light ───────────────────────────────────────────────────── */
function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const BAYER: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const RAYS = 104;
const DOT = 4;

/** The leading edge of the light band at `ms`, as a fraction of the frame width. */
function bandEdge(ms: number): number {
  return BAND_FROM + easeInOut(span(ms, T_PASS, T_CHECKED)) * BAND_TRAVEL;
}

/*
 * The band is not a line. Like the caustic of Fig. 1 it is only where rays
 * crowd: thin rays bunch up toward the leading edge, over a dithered falloff,
 * with a second, fainter cusp trailing the first.
 */
function paintLight(canvas: HTMLCanvasElement | null, ms: number): void {
  const surface = prepare(canvas);
  if (!surface || ms < T_PASS || ms > T_CHECKED) return;
  const { ctx, width, height } = surface;
  if (width <= 0 || height <= 0) return;

  const edge = bandEdge(ms) * width;
  const slant = BAND_SLANT * width;
  const spread = BAND_SPREAD * width;
  const envelope = span(ms, T_PASS, T_PASS + 160) * (1 - span(ms, T_CHECKED - 200, T_CHECKED));

  ctx.save();
  // Shear the plane so the band leans forward: the top of the frame is reached first.
  ctx.transform(1, 0, -slant / height, 1, slant / 2, 0);
  ctx.globalAlpha = envelope;

  const glow = ctx.createLinearGradient(edge - spread, 0, edge + 16, 0);
  glow.addColorStop(0, 'rgba(237, 238, 240, 0)');
  glow.addColorStop(0.6, 'rgba(237, 238, 240, 0.06)');
  glow.addColorStop(0.95, 'rgba(237, 238, 240, 0.3)');
  glow.addColorStop(1, 'rgba(237, 238, 240, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(edge - spread, -4, spread + 16, height + 8);

  // Ordered dither: the falloff breaks into print dots instead of a gradient.
  ctx.fillStyle = 'rgba(237, 238, 240, 0.6)';
  ctx.beginPath();
  const firstCol = Math.floor((edge - spread) / DOT);
  const lastCol = Math.ceil((edge + 12) / DOT);
  const rows = Math.ceil(height / DOT);
  for (let gx = firstCol; gx <= lastCol; gx += 1) {
    const behind = edge - gx * DOT;
    const level = behind >= 0 ? (1 - behind / spread) ** 2 : clamp01(1 + behind / 12);
    if (level <= 0.02) continue;
    const col = ((gx % 4) + 4) % 4;
    for (let gy = 0; gy < rows; gy += 1) {
      const threshold = ((BAYER[(gy % 4) * 4 + col] ?? 0) + 0.5) / 16;
      if (level * 0.95 > threshold) ctx.rect(gx * DOT, gy * DOT, 1, 1);
    }
  }
  ctx.fill();

  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 1;
  for (let i = 0; i < RAYS; i += 1) {
    const u = (i + 0.5) / RAYS;
    const behind = spread * u ** 2.4;
    const lean = (seeded(i) - 0.5) * spread * 0.16 * u;
    ctx.strokeStyle = `rgba(237, 238, 240, ${0.05 + 0.24 * (1 - u) ** 2})`;
    ctx.beginPath();
    ctx.moveTo(edge - behind + lean, -4);
    ctx.lineTo(edge - behind - lean, height + 4);
    ctx.stroke();
  }

  // The trailing cusp, then the cusp itself: where the rays agree.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.moveTo(edge - spread * 0.09, -4);
  ctx.lineTo(edge - spread * 0.09, height + 4);
  ctx.stroke();

  ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(edge, -4);
  ctx.lineTo(edge, height + 4);
  ctx.stroke();
  ctx.restore();
}

/* ── Small helpers ───────────────────────────────────────────────────────── */
function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function percent(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

interface FrameSize {
  readonly w: number;
  readonly h: number;
}

function useElementSize(ref: { readonly current: HTMLElement | null }): FrameSize {
  const [size, setSize] = useState<FrameSize>({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = (): void => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/** The token set each of the two checked layers wears at `t`, and how far the upper one is wiped in. */
function skinsAt(t: number): {
  readonly lower: number;
  readonly upper: number;
  readonly wipe: 'none' | 'in' | 'out';
  readonly p: number;
} {
  const [c1 = 0, c2 = 0, c3 = 0, c4 = 0] = CUES;
  const lower = t < c2 ? 0 : t < c4 ? 2 : 4;
  const upper = t < c3 ? 1 : 3;
  if (t < c1) return { lower, upper, wipe: 'none', p: 0 };
  const start = t < c2 ? c1 : t < c3 ? c2 : t < c4 ? c3 : c4;
  const wipe = start === c1 || start === c3 ? 'in' : 'out';
  return { lower, upper, wipe, p: easeInOut(span(t, start, start + WIPE_MS)) };
}

/* ── One screen on the plane ─────────────────────────────────────────────── */
function Slot({
  def,
  index,
  ms,
  camera,
  aspect,
  ready,
}: {
  def: SlotDef;
  index: number;
  ms: number;
  camera: Camera;
  /** Width of the frame over its height. */
  aspect: number;
  /** The frame has a size, so the screens can be measured. */
  ready: boolean;
}): JSX.Element {
  const lowerRef = useRef<HTMLDivElement | null>(null);
  const upperRef = useRef<HTMLDivElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const [boxes, setBoxes] = useState<readonly (Frac | null)[]>([]);
  const [lowerTicks, setLowerTicks] = useState<readonly Tick[]>([]);
  const [upperTicks, setUpperTicks] = useState<readonly Tick[]>([]);

  const x0 = slotX(index);
  const state = skinsAt(ms - index * SLOT_LAG);
  const lowerSkin = SKINS[state.lower] ?? SKINS[0];
  const upperSkin = SKINS[state.upper] ?? SKINS[0];

  const remeasure = useCallback((): void => {
    const drift = driftRef.current;
    if (drift) setBoxes(def.findings.map((finding) => locate(drift, finding)));
    if (lowerRef.current) setLowerTicks(measureGaps(lowerRef.current));
    if (upperRef.current) setUpperTicks(measureGaps(upperRef.current));
  }, [def]);

  // Measured again whenever a layer changes its token set, so the ticks stay true.
  useEffect(() => {
    if (!ready || state.lower < 0 || state.upper < 0) return;
    remeasure();
  }, [ready, remeasure, state.lower, state.upper]);

  useEffect(() => {
    void document.fonts.ready.then(remeasure);
  }, [remeasure]);

  /** A point of this screen, as fractions of the frame. */
  const toFrame = (fx: number, fy: number): { readonly x: number; readonly y: number } => ({
    x: 0.5 + (x0 + fx * S_W - camera.cx) / camera.vw,
    y: 0.5 + ((fy * S_H - camera.cy) * aspect) / camera.vw,
  });
  /** The band's leading edge at height `fy` of this screen, as a fraction of the screen's width. */
  const edge = bandEdge(ms);
  const edgeAt = (fy: number): number => {
    const frameEdge = edge + BAND_SLANT * (0.5 - toFrame(0, fy).y);
    return (camera.cx + (frameEdge - 0.5) * camera.vw - x0) / S_W;
  };

  const passing = ms >= T_PASS && ms < T_CHECKED;

  // The drifted screen sits on top and is cut away behind the band's leading edge.
  const drift: CSSProperties =
    ms < T_PASS
      ? { opacity: 1 }
      : passing
        ? {
            opacity: 1,
            clipPath: `polygon(${percent(edgeAt(0))} 0, 400% 0, 400% 100%, ${percent(edgeAt(1))} 100%)`,
          }
        : { opacity: ms >= T_RESET ? span(ms, T_RESET, DURATION) : 0 };

  // The upper checked layer wipes in with a new token set, then wipes out to reveal the next.
  const wipeAt = -0.06 + state.p * 1.12;
  const upperClip =
    state.wipe === 'none'
      ? 'inset(0 100% 0 0)'
      : state.wipe === 'in'
        ? `polygon(0 0, ${percent(wipeAt + 0.05)} 0, ${percent(wipeAt - 0.05)} 100%, 0 100%)`
        : `polygon(${percent(wipeAt + 0.05)} 0, 200% 0, 200% 100%, ${percent(wipeAt - 0.05)} 100%)`;
  const wiping = state.wipe !== 'none' && state.p > 0 && state.p < 1;

  // Marker labels are only legible when the camera is close.
  const closeness = clamp01((2500 - camera.vw) / 400);

  /** How far each marker is lit: it locks on at its cue and goes out as the band reaches it. */
  const shown = def.findings.map((finding, i) => {
    const box = boxes[i];
    if (!box || ms >= T_CHECKED) return { level: 0, hit: false };
    const at = cueOf(def, i);
    const on = easeOut(span(ms, at, at + 260));
    if (!passing) return { level: on, hit: false };
    const centre = toFrame(box.x + box.w / 2, box.y + box.h / 2);
    const out = clamp01((edge + BAND_SLANT * (0.5 - centre.y) - centre.x) / 0.03);
    return { level: on * (1 - out), hit: out > 0 };
  });

  let errors = 0;
  let warnings = 0;
  let latest = -1;
  def.findings.forEach((finding, i) => {
    if (ms < cueOf(def, i) || ms >= T_CHECKED) return;
    if (ms < T_PASS) latest = i;
    if ((shown[i]?.level ?? 0) < 0.5) return;
    if (finding.level === 'error') errors += 1;
    else warnings += 1;
  });
  const open = errors + warnings > 0;
  const checked = ms >= T_CHECKED && ms < T_RESET;

  // A crosshair flashes across the screen as each marker locks on.
  const lockBox = latest >= 0 ? boxes[latest] : null;
  const lockAge = latest >= 0 ? ms - cueOf(def, latest) : 0;
  const lock = lockBox && lockAge < 360 ? 1 - lockAge / 360 : 0;

  const tickFade = 1 - span(ms, T_RESET - 300, T_RESET);
  const ticksOf = (ticks: readonly Tick[]): JSX.Element[] =>
    ticks.map((tick, i) => {
      const start = T_CHECKED + 250 + i * 120;
      const style: CSSProperties = {
        left: percent(tick.x),
        top: percent(tick.y),
        height: percent(tick.h),
        opacity: easeOut(span(ms, start, start + 400)) * tickFade,
      };
      return (
        <span key={tick.y.toFixed(4)} className="cx-film-tick" style={style}>
          <span>{tick.label}</span>
        </span>
      );
    });

  return (
    <div className="cx-film-slot" style={{ left: x0, width: S_W, height: S_H }}>
      <span className="cx-film-file">
        {def.name}
        {ms < (T_PASS + T_CHECKED) / 2 || ms >= T_RESET ? '.drift' : ''}.tsx
      </span>

      <div className="cx-film-stack">
        <div
          className="cx-real cx-real-bare cx-film-skin cx-film-layer"
          ref={lowerRef}
          data-theme={lowerSkin?.mode}
          style={lowerSkin?.style}
        >
          {def.pass}
          {ticksOf(lowerTicks)}
        </div>
        <div
          className="cx-real cx-real-bare cx-film-skin cx-film-layer"
          ref={upperRef}
          data-theme={upperSkin?.mode}
          style={{ ...upperSkin?.style, clipPath: upperClip }}
        >
          {def.pass}
          {ticksOf(upperTicks)}
        </div>
        <div
          className="cx-real cx-real-bare cx-film-layer"
          ref={driftRef}
          data-theme="dark"
          style={drift}
        >
          {def.drift}
        </div>

        {wiping ? <span className="cx-film-wipe" style={{ left: percent(wipeAt) }} /> : null}

        {lockBox && lock > 0 ? (
          <>
            <span
              className="cx-film-lock"
              data-axis="x"
              style={{ top: percent(lockBox.y + lockBox.h / 2), opacity: lock * 0.7 }}
            />
            <span
              className="cx-film-lock"
              data-axis="y"
              style={{ left: percent(lockBox.x + lockBox.w / 2), opacity: lock * 0.7 }}
            />
          </>
        ) : null}

        {def.findings.map((finding, i) => {
          const box = boxes[i];
          const mark = shown[i];
          if (!box || !mark || mark.level <= 0.001) return null;
          const at = cueOf(def, i);
          const style: CSSProperties = {
            left: percent(box.x),
            top: percent(box.y),
            width: percent(box.w),
            height: percent(box.h),
            opacity: mark.level,
            transform:
              finding.kind === 'box'
                ? `scale(${(1.3 - 0.3 * easeOut(span(ms, at, at + 260))).toFixed(4)})`
                : undefined,
          };
          const tag: CSSProperties = { opacity: span(ms, at + 120, at + 320) * closeness };
          return (
            <span
              key={`${finding.line}-${finding.rule}-${finding.hit ?? ''}`}
              className="cx-film-mark"
              data-kind={finding.kind}
              data-hit={mark.hit ? '' : undefined}
              style={style}
            >
              <span className="cx-film-tag" data-place={finding.tag} style={tag}>
                <span className="cx-film-tag-line">L{finding.line}</span>
                {finding.rule}
                {finding.hit ? <span className="cx-film-tag-hit">{finding.hit}</span> : null}
              </span>
            </span>
          );
        })}
      </div>

      <span
        className="cx-film-chip"
        data-open={open ? '' : undefined}
        data-pass={checked ? '' : undefined}
      >
        {checked || (passing && !open)
          ? '0 errors, 0 warnings'
          : `${count(errors, 'error')}, ${count(warnings, 'warning')}`}
      </span>
    </div>
  );
}

/* ── The film ────────────────────────────────────────────────────────────── */
type StepState = 'done' | 'active' | 'todo';

export function CheckFilm(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const frame = useElementSize(frameRef);
  const clock = useLoopClock(inView && !reduced, DURATION, REST);
  /** With reduced motion the film is a still, and a column picks which one. */
  const [still, setStill] = useState(REST);
  const ms = reduced ? still : clock.ms;

  const lit = useRef(false);
  useEffect(() => {
    const active = ms >= T_PASS && ms <= T_CHECKED;
    if (!active && !lit.current) return;
    paintLight(canvasRef.current, ms);
    lit.current = active;
  });

  const beat = ms < T_PASS ? 0 : ms < T_CUSTOM ? 1 : 2;
  const camera = cameraAt(ms);
  const ready = frame.w > 0 && frame.h > 0;
  const aspect = ready ? frame.w / frame.h : 16 / 9;
  const k = ready ? frame.w / camera.vw : 0;
  const world: CSSProperties = {
    width: WORLD_W,
    height: S_H,
    transform: `translate(${(frame.w / 2 - camera.cx * k).toFixed(2)}px, ${(frame.h / 2 - camera.cy * k).toFixed(2)}px) scale(${k.toFixed(5)})`,
    visibility: ready ? 'visible' : 'hidden',
    // One CSS pixel of the frame, in plane pixels: markers keep their weight at any distance.
    ...cssVars({ '--cx-u': `${(k > 0 ? 1 / k : 1).toFixed(4)}px` }),
  };

  // The exposure lifts for a moment as the band leaves the frame.
  const flash = reduced ? 0 : Math.sin(span(ms, T_CHECKED - 220, T_CHECKED + 380) * Math.PI) * 0.16;

  // The findings located so far: the first column counts up to the real totals.
  let errors = 0;
  let warnings = 0;
  for (const def of SLOTS) {
    def.findings.forEach((finding, i) => {
      if (ms < cueOf(def, i)) return;
      if (finding.level === 'error') errors += 1;
      else warnings += 1;
    });
  }

  const skinIndex = CUES.filter((cue) => ms >= cue + WIPE_MS / 2).length;
  const results: readonly string[] = [
    `${count(beat === 0 ? errors : TOTAL.errors, 'error')}, ${count(beat === 0 ? warnings : TOTAL.warnings, 'warning')}`,
    '0 errors, 0 warnings',
    skinName(SKINS[beat === 2 ? skinIndex : 0]),
  ];

  return (
    <div className="cx-stage cx-film" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.5, 0.1]} seed={5} scale={0.8} gain={0.3} />

      <div className="cx-film-steps" role="group" aria-label="Jump to a state">
        {BEATS.map((item, i) => {
          const state: StepState = i < beat ? 'done' : i === beat ? 'active' : 'todo';
          const progress =
            state === 'done'
              ? 1
              : state === 'todo'
                ? 0
                : reduced
                  ? 1
                  : span(ms, item.start, item.end);
          return (
            <Button
              key={item.label}
              variant="ghost"
              className="cx-film-step"
              data-state={state}
              aria-pressed={i === beat}
              onClick={() => {
                if (reduced) setStill(STILLS[i] ?? REST);
                else clock.seek(item.start);
              }}
            >
              <span className="cx-film-step-index">0{i + 1}</span>
              <span className="cx-film-step-name">{item.label}</span>
              <span
                className="cx-film-step-result"
                data-open={i === 0 && state === 'active' ? '' : undefined}
              >
                {results[i]}
              </span>
              <span className="cx-film-step-bar" aria-hidden="true">
                <span style={{ transform: `scaleX(${progress.toFixed(4)})` }} />
              </span>
            </Button>
          );
        })}
      </div>

      <div className="cx-film-set">
        <p className="cx-sr">
          Three screens of one product: members, notification settings and billing. As first written
          they fail caustic check with {TOTAL.errors} errors and {TOTAL.warnings} warnings. After
          the check is followed they have 0 findings, and they keep their layout while the surface,
          corner, type and accent tokens change.
        </p>
        <div className="cx-film-frame" ref={frameRef}>
          <div className="cx-film-world" style={world} aria-hidden="true" inert>
            {SLOTS.map((def, i) => (
              <Slot
                key={def.name}
                def={def}
                index={i}
                ms={ms}
                camera={camera}
                aspect={aspect}
                ready={ready}
              />
            ))}
          </div>
          <canvas className="cx-film-light" ref={canvasRef} aria-hidden="true" />
          <span className="cx-film-flash" style={{ opacity: flash }} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

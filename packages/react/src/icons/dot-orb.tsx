'use client';

// Dot orb: a small dotted orb on a canvas, in the thinking-orbs family. The geometry (where the dots sit and
// how they move) comes from thinking-orbs' MODE_FRAMES and presets. This file only paints it. It does not use the
// library's ThinkingOrb component, for four reasons:
//   1) the library's sizes are 20, 32 and 64 px, but icon slots are 12 and 14 px (the same geometry is drawn smaller here),
//   2) the library caps the device scale at 2 and ignores the app's CSS zoom on <html>, so the orb blurs at 200%.
//      Here the scale is device pixel ratio × CSS zoom, capped at 4,
//   3) the library paints one ink. Here the status tones take one hue from CSS,
//   4) each orb would run its own animation frame loop. Here one clock draws only the orbs on screen.
// Orbs past the attention cap, or with reduced motion, show one still frame. Orbs off screen or in a hidden tab are not drawn.

import { useEffect, useRef, type ReactNode } from 'react';
import {
  MODE_FRAMES,
  resolvePreset,
  scaleRadii,
  type ModeKey,
  type ModeOpts,
  type OrbFrame,
  type OrbState,
} from 'thinking-orbs';
import { cn } from '../lib/cn.ts';
import { useAttentionLive, type AttentionLiveKind } from '../effects/attention-budget.ts';

/**
 * Ink tone. `ink` is grey. The other tones take one hue from the element's text colour, so set that colour with
 * className (for example `text-success`). `current` inherits it.
 */
export type DotOrbTone = 'ink' | 'success' | 'warning' | 'danger' | 'info' | 'current';

/** Canvas size in CSS px. 12, 14 and 16 are icon slots. 20 is the inline text size. 24 and 32 are the large rings of a LoadingIndicator. */
export type DotOrbSize = 12 | 14 | 16 | 20 | 24 | 32;

export interface DotOrbProps {
  readonly state: OrbState;
  readonly tone: DotOrbTone;
  readonly size: DotOrbSize;
  /** The attention cap this orb counts against while it moves */
  readonly kind: AttentionLiveKind;
  /** false draws one still frame from the start */
  readonly live?: boolean | undefined;
  /** Extra classes. For the status tones, include the colour class (for example `text-danger`). */
  readonly className?: string | undefined;
}

type Rgb = readonly [number, number, number];

/** Largest drawing scale: device pixel ratio × CSS zoom, up to 4. Sharp at 2× device and 200% app zoom. */
const MAX_SCALE = 4;

/** The still frame's time in seconds, before the preset speed. Matches the library's reduced-motion frame. */
const STILL_T = 0.6;

/** The mode, options and speed for one state, from the 20 px preset and scaled for the slot */
interface Plan {
  readonly mode: ModeKey;
  readonly opts: ModeOpts;
  readonly speed: number;
}

interface Entry {
  readonly canvas: HTMLCanvasElement;
  state: OrbState;
  tone: DotOrbTone;
  size: number;
  live: boolean;
  visible: boolean;
  /** The single hue for the tones other than ink, read from CSS. Null means grey. */
  hue: Rgb | null;
  plan: Plan;
  /** Re-reads the hue when the canvas class changes, since the colour class sets the hue. */
  readonly classWatch: MutationObserver | null;
}

const entries = new Set<Entry>();
let raf = 0;
let envBound = false;

/** The page is dark when `<html data-theme>` says so, else when the OS prefers dark. Browser only. */
function isDark(): boolean {
  const theme = document.documentElement.dataset.theme;
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

/** The CSS zoom on an element (the app scales `<html>`). 1 when the browser does not report one. */
function cssZoomOf(el: Element): number {
  if (!('currentCSSZoom' in el)) return 1;
  const zoom = el.currentCSSZoom;
  return typeof zoom === 'number' && Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/**
 * The ink for one dot. `white` is the library's ink value (0 is the darkest on paper).
 * The depth shading matches the library's: on dark, far dots fade toward black. On light, they fade toward white.
 * With no base, the ink is grey.
 */
function inkOf(base: Rgb | null, white: number, alpha: number, dark: boolean): string {
  const w = clamp01(white);
  if (base === null) {
    const g = Math.round((dark ? 1 - w : w) * 255);
    return `rgba(${String(g)},${String(g)},${String(g)},${String(alpha)})`;
  }
  const ramp = (c: number): number => Math.round(dark ? c * (1 - w) : c + (255 - c) * w);
  return `rgba(${String(ramp(base[0]))},${String(ramp(base[1]))},${String(ramp(base[2]))},${String(alpha)})`;
}

/** The base colour of an orb. Null is grey (ink). */
function baseAt(entry: Entry): Rgb | null {
  return entry.tone === 'ink' ? null : entry.hue;
}

function paintFrame(
  ctx: CanvasRenderingContext2D,
  frame: OrbFrame,
  entry: Entry,
  dark: boolean,
): void {
  for (const line of frame.lines) {
    ctx.strokeStyle = inkOf(baseAt(entry), line.white, line.a ?? 1, dark);
    ctx.lineWidth = line.w;
    ctx.beginPath();
    ctx.moveTo(line.x1, line.y1);
    ctx.lineTo(line.x2, line.y2);
    ctx.stroke();
  }
  for (const dot of frame.dots) {
    ctx.fillStyle = inkOf(baseAt(entry), dot.white, dot.a ?? 1, dark);
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws one orb at `seconds` on the wall clock. A still orb always draws the same frame. */
function draw(entry: Entry, seconds: number, dark: boolean): void {
  const scale = Math.min(MAX_SCALE, (window.devicePixelRatio || 1) * cssZoomOf(entry.canvas));
  const px = Math.round(entry.size * scale);
  if (entry.canvas.width !== px) entry.canvas.width = px;
  if (entry.canvas.height !== px) entry.canvas.height = px;
  const ctx = entry.canvas.getContext('2d');
  if (ctx === null) return;
  const unit = px / entry.size;
  ctx.setTransform(unit, 0, 0, unit, 0, 0);
  ctx.clearRect(0, 0, entry.size, entry.size);
  const t = (entry.live ? seconds : STILL_T) * entry.plan.speed;
  paintFrame(ctx, MODE_FRAMES[entry.plan.mode](entry.size, t, entry.plan.opts), entry, dark);
}

let scratch: CanvasRenderingContext2D | null | undefined;

/** A 1x1 canvas for reading colours. Made on first use, in the browser only. */
function scratchContext(): CanvasRenderingContext2D | null {
  if (scratch === undefined) {
    scratch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  }
  return scratch;
}

/**
 * Reads any CSS colour (rgb, oklch, color(...)) as sRGB by painting it on the scratch canvas.
 * Null when the colour is invalid or transparent, or when no canvas is available.
 */
function rgbOfCss(color: string): Rgb | null {
  const ctx = scratchContext();
  if (ctx === null) return null;
  ctx.clearRect(0, 0, 1, 1);
  // An invalid colour leaves the fill unchanged, so the transparent value stays and the pixel stays clear
  ctx.fillStyle = 'rgba(0, 0, 0, 0)';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return a === 0 ? null : [r, g, b];
}

/** The hue to draw an orb in. Only the tones other than ink read CSS. */
function hueOf(canvas: HTMLCanvasElement, tone: DotOrbTone): Rgb | null {
  if (tone === 'ink') return null;
  return rgbOfCss(getComputedStyle(canvas).color);
}

/** The mode, options and speed for a state at the 20 px preset. Small slots scale the dot radii. */
function planOf(state: OrbState, size: number): Plan {
  const { mode, opts, speed } = resolvePreset(state, 20);
  // The radii scale by the square root of the size ratio, so the dots stay readable in 12 and 14 px slots. Above 20 they grow with the size, so a large orb keeps the look of the 20 px one.
  return {
    mode,
    opts:
      size < 20
        ? scaleRadii(opts, Math.sqrt(20 / size))
        : size > 20
          ? scaleRadii(opts, size / 20)
          : opts,
    speed,
  };
}

/** The shared clock. It draws every live orb on screen once per frame, and stops when none is left to draw. */
function tick(): void {
  raf = 0;
  if (document.visibilityState === 'hidden') return;
  const dark = isDark();
  const seconds = performance.now() / 1000;
  let any = false;
  for (const entry of entries) {
    if (!entry.live || !entry.visible) continue;
    draw(entry, seconds, dark);
    any = true;
  }
  if (any) raf = requestAnimationFrame(tick);
}

/** Starts the clock when a live orb is on screen and the clock is not already running */
function wake(): void {
  if (raf !== 0 || document.visibilityState === 'hidden') return;
  for (const entry of entries) {
    if (entry.live && entry.visible) {
      raf = requestAnimationFrame(tick);
      return;
    }
  }
}

/** The theme, zoom or size changed: refresh each orb's hue and redraw it, live or still */
function redrawAll(): void {
  const dark = isDark();
  const seconds = performance.now() / 1000;
  for (const entry of entries) {
    entry.hue = hueOf(entry.canvas, entry.tone);
    draw(entry, seconds, dark);
  }
  wake();
}

/** Listens for theme, zoom and visibility changes. Runs once for the whole page. */
function bindEnv(): void {
  if (envBound) return;
  envBound = true;
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(redrawAll).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style', 'class'],
    });
  }
  if (typeof matchMedia === 'function') {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redrawAll);
  }
  window.addEventListener('resize', redrawAll);
  document.addEventListener('visibilitychange', wake);
}

let observer: IntersectionObserver | null = null;
const byCanvas = new WeakMap<Element, Entry>();

/** One observer for all orbs. Off-screen orbs do not draw. Created on first use, so SSR never builds it. */
function intersection(): IntersectionObserver | null {
  if (observer !== null) return observer;
  if (typeof IntersectionObserver === 'undefined') return null;
  observer = new IntersectionObserver((changes) => {
    for (const change of changes) {
      const entry = byCanvas.get(change.target);
      if (entry !== undefined) entry.visible = change.isIntersecting;
    }
    wake();
  });
  return observer;
}

/** Re-reads the hue of the orb on a canvas and redraws it. Runs on mount, on a prop change and on a class change. */
function refreshHue(canvas: HTMLCanvasElement): void {
  const entry = byCanvas.get(canvas);
  if (entry === undefined) return;
  entry.hue = hueOf(canvas, entry.tone);
  draw(entry, performance.now() / 1000, isDark());
  wake();
}

/**
 * A dotted orb. The meaning goes in text the caller provides (sr-only or a tooltip). The canvas is aria-hidden.
 */
export function DotOrb(props: DotOrbProps): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null);
  const entryRef = useRef<Entry | null>(null);
  const live = useAttentionLive(props.kind, props.live ?? true);

  // On unmount, take the canvas off the observer and the clock
  useEffect(
    () => () => {
      const entry = entryRef.current;
      if (entry === null) return;
      observer?.unobserve(entry.canvas);
      entry.classWatch?.disconnect();
      entries.delete(entry);
      byCanvas.delete(entry.canvas);
      entryRef.current = null;
    },
    [],
  );

  // On mount, register the canvas. On change, update it. Then read the hue and draw once. The clock starts if the orb moves.
  useEffect(() => {
    const canvas = ref.current;
    if (canvas === null) return;
    let entry = entryRef.current;
    if (entry === null) {
      bindEnv();
      const classWatch =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver(() => refreshHue(canvas))
          : null;
      entry = {
        canvas,
        state: props.state,
        tone: props.tone,
        size: props.size,
        live,
        visible: true,
        hue: null,
        plan: planOf(props.state, props.size),
        classWatch,
      };
      entries.add(entry);
      byCanvas.set(canvas, entry);
      entryRef.current = entry;
      intersection()?.observe(canvas);
      classWatch?.observe(canvas, { attributes: true, attributeFilter: ['class'] });
    } else {
      if (entry.state !== props.state || entry.size !== props.size) {
        entry.plan = planOf(props.state, props.size);
      }
      entry.state = props.state;
      entry.tone = props.tone;
      entry.size = props.size;
      entry.live = live;
    }
    refreshHue(canvas);
  }, [props.state, props.tone, props.size, live]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-slot="dot-orb"
      data-tone={props.tone}
      data-live={live ? 'true' : 'false'}
      className={cn('inline-block flex-none align-middle', props.className)}
      style={{ width: props.size, height: props.size }}
    />
  );
}

/** A progress orb: a grey dotted orb in the connecting shape. Use it for work in progress. */
export function ProgressOrb(props: {
  /** md is a 14 px icon slot. sm is a 12 px slot for dense rows. */
  readonly size?: 'md' | 'sm' | undefined;
  /** false draws one still frame from the start */
  readonly live?: boolean | undefined;
  readonly className?: string | undefined;
}): ReactNode {
  return (
    <DotOrb
      state="connecting"
      tone="ink"
      size={props.size === 'sm' ? 12 : 14}
      kind="progress"
      live={props.live}
      className={props.className}
    />
  );
}

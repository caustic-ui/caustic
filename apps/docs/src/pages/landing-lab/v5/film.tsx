import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import {
  clamp01,
  easeInOut,
  easeOut,
  span,
  useFitZoom,
  useInView,
  useLoopClock,
  usePrefersReducedMotion,
} from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { prepare } from '../v4/line-art.tsx';
import { SettingsDriftScreen } from '../v4/screens/settings.drift.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';

/*
 * Before and after, as a short film. One stage, one screen, three beats:
 *
 *   Unchecked  the drifted screen, with the findings `caustic check` really
 *              prints for it snapping on like tracking markers;
 *   The pass   a band of light crosses the frame and leaves the passing screen;
 *   Checked    the passing screen holds and a few measurements fade in.
 *
 * Everything is a function of one loop clock, so the beats can be jumped to and
 * the film pauses off screen. Markers are placed as fractions of the screen,
 * read from the rendered DOM, so they hold under the zoom and the camera move.
 */

/** The screen is laid out at this size and scaled to the frame. */
const SCREEN_W = 1120;
const SCREEN_H = 740;

const T_PASS = 4400;
const T_CHECKED = 6100;
const T_RESET = 9600;
const DURATION = 10200;
/** The frame shown before the clock runs and when motion is reduced. */
const REST = 8400;

const PUSH_IN = 0.03;
const DRIFT_MARGIN = 19;

/** Geometry of the light band, as fractions of the frame width. */
const BAND_FROM = -0.1;
const BAND_TRAVEL = 1.52;
const BAND_SLANT = 0.06;
const BAND_SPREAD = 0.28;

type TagPlace = 'below-start' | 'below-end' | 'inside-end' | 'above-start' | 'above-end';

interface Finding {
  readonly line: number;
  readonly rule: string;
  readonly hit?: string;
  readonly level: 'error' | 'warning';
  /** The data-v attribute of the offending element in settings.drift.tsx. */
  readonly target: string;
  readonly kind: 'box' | 'band' | 'tag';
  readonly tag: TagPlace;
  readonly at: number;
}

/* What `caustic check screens/settings.drift.tsx` prints: 2 errors, 4 warnings. */
const FINDINGS: readonly Finding[] = [
  {
    line: 47,
    rule: 'typo-semibold-banned',
    level: 'warning',
    target: 'typo-semibold-banned',
    kind: 'box',
    tag: 'below-start',
    at: 500,
  },
  {
    line: 51,
    rule: 'token-literal',
    hit: 'bg-[#7c5cff]',
    level: 'error',
    target: 'token-literal',
    kind: 'box',
    tag: 'below-end',
    at: 1050,
  },
  {
    line: 58,
    rule: 'layout-card-in-card',
    level: 'error',
    target: 'layout-card-in-card',
    kind: 'box',
    tag: 'inside-end',
    at: 1600,
  },
  {
    line: 87,
    rule: 'layout-sibling-margin',
    level: 'warning',
    target: 'layout-sibling-margin',
    kind: 'band',
    tag: 'above-start',
    at: 2150,
  },
  {
    line: 87,
    rule: 'token-literal',
    hit: 'mt-[19px]',
    level: 'warning',
    target: 'layout-sibling-margin',
    kind: 'tag',
    tag: 'above-end',
    at: 2700,
  },
  {
    line: 106,
    rule: 'compose-multi-primary',
    level: 'warning',
    target: 'compose-multi-primary',
    kind: 'box',
    tag: 'above-end',
    at: 3250,
  },
] as const;

const BEATS: readonly { readonly label: string; readonly start: number; readonly end: number }[] = [
  { label: 'Unchecked', start: 0, end: T_PASS },
  { label: 'The pass', start: T_PASS, end: T_CHECKED },
  { label: 'Checked', start: T_CHECKED, end: DURATION },
] as const;

/** A box as fractions of the screen, so it survives any uniform scale. */
interface Frac {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface Tick extends Frac {
  readonly key: string;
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

/** Where the drifted screen breaks a rule, read from that screen as rendered. */
function locate(root: HTMLElement, target: string): Frac | null {
  const el = root.querySelector(`[data-v="${target}"]`);
  const base = root.getBoundingClientRect();
  if (!el || base.width === 0 || base.height === 0) return null;
  const box = fracOf(base, el.getBoundingClientRect());
  if (target !== 'layout-sibling-margin') return box;
  // The sibling margin is the band above its element.
  const band = DRIFT_MARGIN / SCREEN_H;
  return { x: box.x, y: box.y - band, w: box.w, h: band };
}

/** The vertical gaps of the passing screen, each labelled with its real height. */
function measureGaps(root: HTMLElement): Tick[] {
  const base = root.getBoundingClientRect();
  if (base.width === 0 || base.height === 0) return [];
  const ticks: Tick[] = [];
  for (const key of ['head', 'lists', 'foot']) {
    const els = root.querySelectorAll(`[data-gv~="${key}"]`);
    const first = els[0];
    const second = els[1];
    if (!first || !second) continue;
    const a = fracOf(base, first.getBoundingClientRect());
    const b = fracOf(base, second.getBoundingClientRect());
    const gap = b.y - (a.y + a.h);
    if (gap <= 0) continue;
    ticks.push({
      key,
      x: a.x - 22 / SCREEN_W,
      y: a.y + a.h,
      w: 0,
      h: gap,
      label: String(Math.round(gap * SCREEN_H)),
    });
  }
  return ticks;
}

function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const BAYER: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const RAYS = 72;
const DOT = 4;

/** The leading edge of the light band at `ms`, as a fraction of the width. */
function bandEdge(ms: number): number {
  return BAND_FROM + easeInOut(span(ms, T_PASS, T_CHECKED)) * BAND_TRAVEL;
}

/*
 * The band is not a line. Like the caustic of Fig. 1 it is only where rays
 * crowd: thin rays bunch up toward the leading edge, over a dithered falloff.
 */
function paintLight(canvas: HTMLCanvasElement | null, ms: number): void {
  const surface = prepare(canvas);
  if (!surface || ms < T_PASS || ms > T_CHECKED) return;
  const { ctx, width, height } = surface;
  if (width <= 0 || height <= 0) return;

  const edge = bandEdge(ms) * width;
  const slant = BAND_SLANT * width;
  const spread = BAND_SPREAD * width;
  const envelope = span(ms, T_PASS, T_PASS + 220) * (1 - span(ms, T_CHECKED - 260, T_CHECKED));

  ctx.save();
  // Shear the plane so the band leans forward: the top of the frame is reached first.
  ctx.transform(1, 0, -slant / height, 1, slant / 2, 0);
  ctx.globalAlpha = envelope;

  const glow = ctx.createLinearGradient(edge - spread, 0, edge + 12, 0);
  glow.addColorStop(0, 'rgba(237, 238, 240, 0)');
  glow.addColorStop(0.72, 'rgba(237, 238, 240, 0.05)');
  glow.addColorStop(0.96, 'rgba(237, 238, 240, 0.2)');
  glow.addColorStop(1, 'rgba(237, 238, 240, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(edge - spread, -4, spread + 12, height + 8);

  // Ordered dither: the falloff breaks into print dots instead of a gradient.
  ctx.fillStyle = 'rgba(237, 238, 240, 0.55)';
  ctx.beginPath();
  const firstCol = Math.floor((edge - spread) / DOT);
  const lastCol = Math.ceil((edge + 10) / DOT);
  const rows = Math.ceil(height / DOT);
  for (let gx = firstCol; gx <= lastCol; gx += 1) {
    const behind = edge - gx * DOT;
    const level = behind >= 0 ? (1 - behind / spread) ** 2.2 : clamp01(1 + behind / 10);
    if (level <= 0.02) continue;
    const col = ((gx % 4) + 4) % 4;
    for (let gy = 0; gy < rows; gy += 1) {
      const threshold = ((BAYER[(gy % 4) * 4 + col] ?? 0) + 0.5) / 16;
      if (level * 0.92 > threshold) ctx.rect(gx * DOT, gy * DOT, 1, 1);
    }
  }
  ctx.fill();

  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 1;
  for (let i = 0; i < RAYS; i += 1) {
    const u = (i + 0.5) / RAYS;
    const behind = spread * u ** 2.6;
    const lean = (seeded(i) - 0.5) * spread * 0.14 * u;
    ctx.strokeStyle = `rgba(237, 238, 240, ${0.05 + 0.2 * (1 - u) ** 2})`;
    ctx.beginPath();
    ctx.moveTo(edge - behind + lean, -4);
    ctx.lineTo(edge - behind - lean, height + 4);
    ctx.stroke();
  }

  // The cusp itself: where the rays agree.
  ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(edge, -4);
  ctx.lineTo(edge, height + 4);
  ctx.stroke();
  ctx.restore();
}

function timecode(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const frames = Math.floor(((ms % 1000) / 1000) * 24);
  return `00:${String(seconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function percent(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

/* The screens never change, so the same elements are reused on every frame. */
const DRIFT_SCREEN: JSX.Element = <SettingsDriftScreen />;
const PASS_SCREEN: JSX.Element = <SettingsScreen />;

export function CheckFilm(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const passRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const zoom = useFitZoom(frameRef, SCREEN_W);
  const clock = useLoopClock(inView && !reduced, DURATION, REST);
  const ms = reduced ? REST : clock.ms;

  const [boxes, setBoxes] = useState<readonly (Frac | null)[]>([]);
  const [ticks, setTicks] = useState<readonly Tick[]>([]);

  const remeasure = useCallback((): void => {
    const drift = driftRef.current;
    if (drift) setBoxes(FINDINGS.map((finding) => locate(drift, finding.target)));
    const pass = passRef.current;
    if (pass) setTicks(measureGaps(pass));
  }, []);

  useEffect(() => {
    remeasure();
    const frame = frameRef.current;
    if (!frame) return undefined;
    const observer = new ResizeObserver(remeasure);
    observer.observe(frame);
    void document.fonts.ready.then(remeasure);
    return () => observer.disconnect();
  }, [remeasure]);

  // Fractions do not change with the zoom, but the first layout does.
  useEffect(() => {
    remeasure();
  }, [zoom, remeasure]);

  const lit = useRef(false);
  useEffect(() => {
    const active = ms >= T_PASS && ms <= T_CHECKED;
    if (!active && !lit.current) return;
    paintLight(canvasRef.current, ms);
    lit.current = active;
  });

  const beat = ms < T_PASS ? 0 : ms < T_CHECKED ? 1 : 2;
  const passing = beat === 1;
  const edge = bandEdge(ms);

  // Camera: a slow push in on the unchecked screen, settling once it passes.
  const push =
    ms < T_PASS
      ? ms / T_PASS
      : ms < T_CHECKED
        ? 1
        : ms < T_RESET
          ? 1 - easeInOut(span(ms, T_CHECKED, T_CHECKED + 1500))
          : 0;
  const camera: CSSProperties = { transform: `scale(${(1 + PUSH_IN * push).toFixed(5)})` };

  // The drifted screen sits on top and is cut away behind the band's leading edge.
  const top = edge + BAND_SLANT / 2;
  const bottom = edge - BAND_SLANT / 2;
  const drift: CSSProperties =
    ms < T_PASS
      ? { opacity: 1 }
      : passing
        ? { opacity: 1, clipPath: `polygon(${percent(top)} 0, 200% 0, 200% 100%, ${percent(bottom)} 100%)` }
        : { opacity: ms >= T_RESET ? span(ms, T_RESET, DURATION) : 0 };

  /** How far a marker is lit: it snaps on at its cue and goes out as the band reaches it. */
  const shown = FINDINGS.map((finding, i) => {
    const box = boxes[i];
    if (!box || ms >= T_CHECKED) return 0;
    const on = easeOut(span(ms, finding.at, finding.at + 280));
    if (!passing) return on;
    const edgeHere = edge + BAND_SLANT * (0.5 - (box.y + box.h / 2));
    return on * (1 - clamp01((edgeHere - (box.x + box.w / 2)) / 0.035));
  });

  let errors = 0;
  let warnings = 0;
  FINDINGS.forEach((finding, i) => {
    if (ms < finding.at || ms >= T_CHECKED || (shown[i] ?? 0) < 0.5) return;
    if (finding.level === 'error') errors += 1;
    else warnings += 1;
  });
  const checked = beat === 2;
  const tally = checked ? '0 findings' : `${count(errors, 'error')}, ${count(warnings, 'warning')}`;
  const file = checked ? 'screens/settings.tsx' : 'screens/settings.drift.tsx';

  return (
    <div className="cx-stage cx5-film" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.5, 0.1]} seed={5} scale={0.8} gain={0.55} />

      <div className="cx5-film-bar">
        <span className="cx5-film-tc" aria-hidden="true">
          <span className="cx5-film-rec" data-on={inView && !reduced ? '' : undefined} />
          <span>TC {timecode(ms)}</span>
          <span className="cx5-film-tc-beat">{BEATS[beat]?.label ?? ''}</span>
        </span>
        {reduced ? (
          <span className="cx5-film-static">Before and after one check</span>
        ) : (
          <div className="cx5-film-beats" role="group" aria-label="Jump to a beat">
            {BEATS.map((item, i) => {
              const bar: CSSProperties = { transform: `scaleX(${span(ms, item.start, item.end).toFixed(4)})` };
              return (
                <button
                  key={item.label}
                  type="button"
                  className="cx5-film-beat"
                  aria-pressed={i === beat}
                  onClick={() => clock.seek(item.start)}
                >
                  <span className="cx5-film-beat-index">0{i + 1}</span>
                  {item.label}
                  <span className="cx5-film-beat-bar" aria-hidden="true">
                    <span style={bar} />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="cx5-film-set">
        <p className="cx-sr">
          The same settings screen twice. As first written it fails caustic check with 2 errors and 4 warnings. After
          the check is followed it has 0 findings.
        </p>
        <div className="cx5-film-frame" ref={frameRef}>
          <div className="cx5-film-cam" style={camera} aria-hidden="true" inert>
            <div
              className="cx-real cx-real-bare cx5-film-fit"
              style={{ width: SCREEN_W, height: SCREEN_H, zoom }}
            >
              <div className="cx5-film-layer" ref={passRef}>
                {PASS_SCREEN}
              </div>
              <div className="cx5-film-layer" ref={driftRef} style={drift}>
                {DRIFT_SCREEN}
              </div>
            </div>

            <canvas className="cx5-film-light" ref={canvasRef} />

            <div className="cx5-film-marks">
              {FINDINGS.map((finding, i) => {
                const box = boxes[i];
                const level = shown[i] ?? 0;
                if (!box || level <= 0.001) return null;
                const style: CSSProperties = {
                  left: percent(box.x),
                  top: percent(box.y),
                  width: percent(box.w),
                  height: percent(box.h),
                  opacity: level,
                  transform: finding.kind === 'box' ? `scale(${(1.06 - 0.06 * level).toFixed(4)})` : undefined,
                };
                const tag: CSSProperties = { opacity: span(ms, finding.at + 140, finding.at + 380) };
                return (
                  <span
                    key={`${finding.line}-${finding.rule}`}
                    className="cx5-track"
                    data-kind={finding.kind}
                    data-level={finding.level}
                    style={style}
                  >
                    <span className="cx5-track-tag" data-place={finding.tag} style={tag}>
                      <span className="cx5-track-line">L{finding.line}</span>
                      {finding.rule}
                      {finding.hit ? <span className="cx5-track-hit">{finding.hit}</span> : null}
                    </span>
                  </span>
                );
              })}

              {ticks.map((tick, i) => {
                const start = T_CHECKED + 500 + i * 160;
                const style: CSSProperties = {
                  left: percent(tick.x),
                  top: percent(tick.y),
                  height: percent(tick.h),
                  opacity: easeOut(span(ms, start, start + 420)) * (1 - span(ms, T_RESET - 320, T_RESET)),
                };
                return (
                  <span key={tick.key} className="cx5-tick" style={style}>
                    <span>{tick.label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {reduced ? (
        <div className="cx5-film-foot cx5-film-foot-static">
          <span>
            <span className="cx5-film-foot-key">Unchecked</span> screens/settings.drift.tsx
            <span className="cx5-film-tally" data-open="">
              2 errors, 4 warnings
            </span>
          </span>
          <span>
            <span className="cx5-film-foot-key">Checked</span> screens/settings.tsx
            <span className="cx5-film-tally">0 findings</span>
          </span>
        </div>
      ) : (
        <div className="cx5-film-foot">
          <span className="cx5-film-cmd">
            <span className="cx5-film-foot-key" aria-hidden="true">
              $
            </span>
            caustic check {file}
          </span>
          <span className="cx5-film-tally" data-open={!checked && errors + warnings > 0 ? '' : undefined}>
            {tally}
          </span>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, type JSX } from 'react';
import {
  clamp01,
  easeInOut,
  easeOut,
  useFrame,
  useInView,
  usePrefersReducedMotion,
} from './hooks.ts';

const INK = '237, 238, 240';
const SIGNAL = '255, 122, 77';

export interface Surface {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
}

/** Sizes the backing store to the element and returns a context in CSS pixels. */
export function prepare(canvas: HTMLCanvasElement | null): Surface | null {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const bw = Math.round(width * dpr);
  const bh = Math.round(height * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

/* ── Fig. 1: the caustic ─────────────────────────────────────────────────────
 * Parallel light enters a circle and reflects once. No curve is drawn: the
 * bright cusp is only where the reflected rays crowd together. Moving the
 * pointer moves the light source, and the cusp follows.
 */
const RAY_COUNT = 150;

export function CausticFigure({ className }: { className?: string }): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(canvasRef, '80px');
  const reduced = usePrefersReducedMotion();
  const pointer = useRef({ target: 0, value: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      // The light comes from the pointer's side of the circle.
      pointer.current.target = Math.atan2(dy, dx) + Math.PI;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame(inView && !reduced, (seconds) => {
    const surface = prepare(canvasRef.current);
    if (!surface) return;
    const { ctx, width, height } = surface;
    const radius = Math.min(width, height) / 2 - 2;
    if (radius <= 0) return;
    const reveal = reduced ? 1 : easeOut(seconds / 2.8);

    const p = pointer.current;
    const rest = -0.42 + Math.sin(seconds * 0.23) * 0.1;
    let delta = p.target - p.value;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    p.value += delta * 0.035;
    const angle = rest + Math.sin(p.value - rest) * 0.55;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(angle);
    ctx.lineWidth = 0.75;

    ctx.strokeStyle = `rgba(${INK}, 0.2)`;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < RAY_COUNT; k += 1) {
      const u = (k + 0.5) / RAY_COUNT;
      const theta = (u - 0.5) * Math.PI * 0.985;
      const order = Math.abs(u - 0.5) * 2;
      const shown = clamp01((reveal - order * 0.7) / 0.3);
      if (shown <= 0) continue;
      const px = Math.cos(theta) * radius;
      const py = Math.sin(theta) * radius;
      const chord = 2 * Math.cos(theta) * shown;
      const qx = px - Math.cos(2 * theta) * radius * chord;
      const qy = py - Math.sin(2 * theta) * radius * chord;

      ctx.strokeStyle = `rgba(${INK}, 0.045)`;
      ctx.beginPath();
      ctx.moveTo(-px, py);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${INK}, 0.17)`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(qx, qy);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    // The light source: a small ring on the incoming axis.
    ctx.strokeStyle = `rgba(${INK}, 0.7)`;
    ctx.fillStyle = '#070708';
    ctx.beginPath();
    ctx.arc(-radius, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

/* ── Extract · Codify · Verify ───────────────────────────────────────────────
 * One field of marks told in three beats: scattered marks find a shared
 * direction, the direction is ruled into a scale, a scan confirms every mark.
 */
export type PrincipleKind = 'extract' | 'codify' | 'verify';

const COLS = 11;
const ROWS = 5;

function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  color: string,
): void {
  const dx = (Math.cos(angle) * length) / 2;
  const dy = (Math.sin(angle) * length) / 2;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
}

const UPRIGHT = Math.PI / 2;
const DRIFTED = new Set<number>([14, 30, 41]);

export function PrincipleFigure({ kind }: { kind: PrincipleKind }): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(canvasRef, '40px');
  const reduced = usePrefersReducedMotion();

  useFrame(inView && !reduced, (seconds) => {
    const surface = prepare(canvasRef.current);
    if (!surface) return;
    const { ctx, width, height } = surface;
    const cell = Math.min(width / (COLS + 1), height / (ROWS + 1.5), 26);
    if (cell <= 0) return;
    const left = (width - cell * (COLS - 1)) / 2;
    const top = (height - cell * (ROWS - 1)) / 2;
    const cycle = reduced ? 0.62 : (seconds % 7) / 7;
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';

    const sweepX = left - cell + easeInOut(cycle / 0.62) * (cell * (COLS + 1));
    const fade = cycle > 0.9 ? 1 - (cycle - 0.9) / 0.1 : 1;

    if (kind === 'codify') {
      for (let r = 0; r < ROWS; r += 1) {
        const grow = easeOut((cycle - r * 0.06) / 0.4);
        const y = top + r * cell + cell * 0.42;
        ctx.strokeStyle = `rgba(${INK}, ${0.16 * fade})`;
        ctx.beginPath();
        ctx.moveTo(left - cell * 0.4, y);
        ctx.lineTo(left - cell * 0.4 + cell * (COLS - 0.2) * grow, y);
        ctx.stroke();
      }
    }

    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const index = r * COLS + c;
        const x = left + c * cell;
        const y = top + r * cell;
        const wild = (seeded(index) - 0.5) * Math.PI * 1.6;

        if (kind === 'extract') {
          const aligned = easeInOut((sweepX - x) / (cell * 2.5)) * fade;
          const jx = (seeded(index + 99) - 0.5) * cell * 0.5 * (1 - aligned);
          const jy = (seeded(index + 199) - 0.5) * cell * 0.5 * (1 - aligned);
          const angle = UPRIGHT + wild * (1 - aligned);
          drawMark(ctx, x + jx, y + jy, cell * 0.46, angle, `rgba(${INK}, ${0.3 + aligned * 0.6})`);
        } else if (kind === 'codify') {
          const step = 1 + (c % 4);
          const settle = easeOut((cycle - c * 0.03) / 0.35) * fade;
          const length = cell * (0.46 + (step * 0.18 - 0.26) * settle);
          drawMark(
            ctx,
            x,
            y + cell * 0.42 - length / 2,
            length,
            UPRIGHT,
            `rgba(${INK}, ${0.5 + 0.4 * settle})`,
          );
        } else {
          const off = DRIFTED.has(index);
          const passed = clamp01((sweepX - x) / (cell * 0.9));
          const fixed = off ? easeOut(passed) : 1;
          const angle = UPRIGHT + (off ? 0.62 * (1 - fixed) : 0);
          const shift = off ? cell * 0.24 * (1 - fixed) : 0;
          const color =
            off && fixed < 0.98 ? `rgba(${SIGNAL}, 0.95)` : `rgba(${INK}, ${0.36 + passed * 0.54})`;
          drawMark(ctx, x + shift, y - shift * 0.5, cell * 0.46, angle, color);
        }
      }
    }

    if (kind === 'verify' && cycle < 0.66) {
      const gradient = ctx.createLinearGradient(sweepX - cell * 2.2, 0, sweepX, 0);
      gradient.addColorStop(0, `rgba(${INK}, 0)`);
      gradient.addColorStop(1, `rgba(${INK}, 0.09)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(
        sweepX - cell * 2.2,
        top - cell * 0.7,
        cell * 2.2,
        cell * (ROWS - 1) + cell * 1.4,
      );
      ctx.strokeStyle = `rgba(${INK}, 0.85)`;
      ctx.beginPath();
      ctx.moveTo(sweepX, top - cell * 0.7);
      ctx.lineTo(sweepX, top + cell * (ROWS - 1) + cell * 0.7);
      ctx.stroke();
    }
  });

  return <canvas ref={canvasRef} aria-hidden="true" className="cx-principle-canvas" />;
}

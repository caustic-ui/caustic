import { useCallback, useEffect, useRef, type JSX } from 'react';
import { clamp01, easeInOut, easeOut, useFrame, useInView, usePrefersReducedMotion } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { prepare, type Surface } from '../v4/line-art.tsx';
import { MCP_TOOLS } from '../v4/toolkit-agents.ts';

/*
 * Three in one. A component library, a design skill and a linter are usually
 * three tools. Here they are three layers of one system with a single way in.
 * The figure is one canvas across the three layers, so a single line of light
 * passes through all of them at once: 111 marks stand as the foundation, 12
 * groups fall onto their rule as the grammar, and the 38 marks of the check
 * are straightened where they drifted.
 */

const INK = '237, 238, 240';
const SIGNAL = '255, 122, 77';
const UPRIGHT = Math.PI / 2;

const COMPONENTS = 111;
const ARCHETYPES = 12;
const RULES = 38;

const FOUNDATION_COLS = 37;
const FOUNDATION_ROWS = COMPONENTS / FOUNDATION_COLS;
const GROUP_MARKS = 4;
const STEPS: readonly number[] = [0.4, 0.6, 0.8, 1];
const DRIFTED: readonly number[] = [5, 13, 22, 31];
const CYCLE_SECONDS = 8;

const CLI_COMMANDS: readonly string[] = ['plan', 'archetypes', 'compose', 'show', 'tokens', 'check'] as const;

interface Layer {
  readonly name: string;
  readonly usually: string;
  readonly body: string;
  readonly value: number;
  readonly unit: string;
}

const LAYERS: readonly Layer[] = [
  {
    name: 'Foundation and components',
    usually: 'a component library',
    body: 'Restrained, standards-following parts for dense product screens, with 330 icons.',
    value: COMPONENTS,
    unit: 'components',
  },
  {
    name: 'Design grammar',
    usually: 'a design skill',
    body: 'Design judgment filed as archetypes the agent asks for by name.',
    value: ARCHETYPES,
    unit: 'archetypes',
  },
  {
    name: 'Static check',
    usually: 'a linter',
    body: 'Every miss is named with its line and its fix, before merge.',
    value: RULES,
    unit: 'check rules',
  },
] as const;

function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function mark(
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

function drawStack(surface: Surface, cycle: number): void {
  const { ctx, width, height } = surface;
  if (width <= 0 || height <= 0) return;
  const band = height / LAYERS.length;
  const sweep = -0.06 * width + easeInOut(cycle / 0.6) * width * 1.12;
  const fade = cycle > 0.9 ? 1 - (cycle - 0.9) / 0.1 : 1;
  const size = Math.min(band * 0.11, 13);
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';

  // The hairlines between layers continue the ones drawn by the rows beside the canvas.
  ctx.strokeStyle = `rgba(${INK}, 0.08)`;
  for (let i = 1; i < LAYERS.length; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, Math.round(band * i) + 0.5);
    ctx.lineTo(width, Math.round(band * i) + 0.5);
    ctx.stroke();
  }

  // 01 Foundation: 111 marks, already standing. The light only shows them.
  const stepX = width / (FOUNDATION_COLS + 1);
  for (let r = 0; r < FOUNDATION_ROWS; r += 1) {
    for (let c = 0; c < FOUNDATION_COLS; c += 1) {
      const x = stepX * (c + 1);
      const y = band * 0.5 + (r - (FOUNDATION_ROWS - 1) / 2) * size * 2.1;
      const glint = Math.exp(-(((x - sweep) / (width * 0.07)) ** 2)) * fade;
      mark(ctx, x, y, size, UPRIGHT, `rgba(${INK}, ${0.38 + 0.57 * glint})`);
    }
  }

  // 02 Grammar: 12 groups. Loose marks fall onto a rule and take a step of the scale.
  const groupW = width / (ARCHETYPES + 0.6);
  const tall = Math.min(band * 0.32, 38);
  const base = band * 1.5 + tall / 2;
  for (let g = 0; g < ARCHETYPES; g += 1) {
    const gx = groupW * (g + 0.3) + groupW * 0.14;
    const inner = (groupW * 0.72) / GROUP_MARKS;
    const ruled = easeOut((sweep - gx) / (groupW * 1.4)) * fade;
    if (ruled > 0) {
      ctx.strokeStyle = `rgba(${INK}, ${0.22 * ruled})`;
      ctx.beginPath();
      ctx.moveTo(gx - inner * 0.3, base + 0.5);
      ctx.lineTo(gx - inner * 0.3 + (inner * GROUP_MARKS - inner * 0.4) * ruled, base + 0.5);
      ctx.stroke();
    }
    for (let k = 0; k < GROUP_MARKS; k += 1) {
      const index = g * GROUP_MARKS + k;
      const x = gx + inner * k;
      const aligned = easeInOut((sweep - x) / (width * 0.05)) * fade;
      const step = STEPS[(k + g * 3) % STEPS.length] ?? 1;
      const length = tall * (0.5 + (step - 0.5) * aligned);
      const wild = (seeded(index) - 0.5) * Math.PI * 1.5;
      const jx = (seeded(index + 99) - 0.5) * inner * 0.7 * (1 - aligned);
      const jy = (seeded(index + 199) - 0.5) * tall * 0.5 * (1 - aligned);
      const rest = band * 1.5 + jy;
      const y = rest + (base - length / 2 - rest) * aligned;
      mark(ctx, x + jx, y, length, UPRIGHT + wild * (1 - aligned), `rgba(${INK}, ${0.3 + 0.6 * aligned})`);
    }
  }

  // 03 Check: 38 marks, one per rule. The ones that drifted are set straight.
  const ruleX = width / (RULES + 1);
  for (let i = 0; i < RULES; i += 1) {
    const x = ruleX * (i + 1);
    const y = band * 2.5;
    const off = DRIFTED.includes(i);
    const passed = clamp01((sweep - x) / (ruleX * 1.6)) * fade;
    const fixed = off ? easeOut(passed) : 1;
    const shift = off ? size * 0.5 * (1 - fixed) : 0;
    const color = off && fixed < 0.98 ? `rgba(${SIGNAL}, 0.95)` : `rgba(${INK}, ${0.36 + 0.54 * passed})`;
    mark(ctx, x + shift, y - shift * 0.6, size * 1.5, UPRIGHT + (off ? 0.62 * (1 - fixed) : 0), color);
  }

  // One line of light through all three layers.
  if (cycle < 0.64) {
    const trail = ctx.createLinearGradient(sweep - width * 0.08, 0, sweep, 0);
    trail.addColorStop(0, `rgba(${INK}, 0)`);
    trail.addColorStop(1, `rgba(${INK}, 0.07)`);
    ctx.fillStyle = trail;
    ctx.fillRect(sweep - width * 0.08, 0, width * 0.08, height);
    ctx.strokeStyle = `rgba(${INK}, 0.85)`;
    ctx.beginPath();
    ctx.moveTo(sweep, 0);
    ctx.lineTo(sweep, height);
    ctx.stroke();
  }
}

function StackCanvas(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(canvasRef, '40px');
  const reduced = usePrefersReducedMotion();
  const secondsRef = useRef(0);

  const paint = useCallback((): void => {
    const surface = prepare(canvasRef.current);
    if (!surface) return;
    // With reduced motion the figure rests on its finished state.
    drawStack(surface, reduced ? 0.7 : (secondsRef.current % CYCLE_SECONDS) / CYCLE_SECONDS);
  }, [reduced]);

  useFrame(inView && !reduced, (seconds) => {
    secondsRef.current = seconds;
    paint();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [paint]);

  return <canvas ref={canvasRef} className="cx5-stack-canvas" aria-hidden="true" />;
}

export function StackFigure(): JSX.Element {
  return (
    <div className="cx-stage cx5-stack">
      <LightField className="cx-stage-field" focus={[0.1, 0.5]} seed={6} gain={0.45} />
      <div className="cx5-stack-grid">
        <div className="cx5-gate">
          <span className="cx-mono cx-dim">One way in</span>
          <div className="cx5-door">
            <div className="cx5-door-head">
              <span>CLI</span>
              <span className="cx-mono cx-dim">any shell</span>
            </div>
            <ul className="cx5-door-cmds" aria-label="CLI commands, in the order an agent calls them">
              {CLI_COMMANDS.map((command) => (
                <li key={command}>{command}</li>
              ))}
            </ul>
          </div>
          <div className="cx5-door">
            <div className="cx5-door-head">
              <span>MCP server</span>
              <span className="cx-mono cx-dim">stdio</span>
            </div>
            <p className="cx5-door-count">
              <span>{MCP_TOOLS.length}</span> tools, the same catalog
            </p>
          </div>
        </div>

        <svg className="cx5-stack-wires" viewBox="0 0 64 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 150 C34 150 30 50 64 50" />
          <path d="M0 150 H64" />
          <path d="M0 150 C34 150 30 250 64 250" />
        </svg>

        <div className="cx5-layers">
          <StackCanvas />
          {LAYERS.map((layer, i) => (
            <LayerRow key={layer.name} layer={layer} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LayerRow({ layer, index }: { layer: Layer; index: number }): JSX.Element {
  const first = index === 0 ? '' : undefined;
  return (
    <>
      <div className="cx5-layer-text" data-first={first}>
        <span className="cx5-layer-usually">
          <span className="cx-dim">0{index + 1}</span> Usually {layer.usually}
        </span>
        <h3>{layer.name}</h3>
        <p>{layer.body}</p>
      </div>
      <div className="cx5-layer-num" data-first={first}>
        <span>{layer.value}</span>
        <span className="cx-mono cx-dim">{layer.unit}</span>
      </div>
    </>
  );
}

import { useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { TriangleAlert } from '@caustic-ui/icons';
import { Badge, Button, Popover, PopoverDescription } from '@caustic-ui/react';
import tokens from '@caustic-ui/tokens/tokens';
import {
  DEFAULT_THEME,
  MODES,
  colourVars,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { cssVars } from './tokens.ts';
import { colourKey } from './theme-model.ts';

/*
 * The live contrast check of the theme editor.
 *
 * The rules are the ones the token build checks (tokens.contrastRules). Here
 * they are measured in the browser, on the colours the preview really gets:
 * a hidden probe per semantic colour sits inside a data-theme container that
 * carries the same inputs as the preview, and its computed colour is whatever
 * the token file resolved. Each pair is painted bottom-up onto one pixel over
 * white, read back, and compared with the WCAG ratio.
 *
 * Both appearances are always measured, each with its own inputs, whatever
 * the preview shows: the export carries both.
 *
 * A pair is checked only if it passes at the neutral defaults; the few that
 * already miss there are not counted. A checked pair fails if it is under its
 * minimum now. The defaults are measured once per appearance.
 *
 * While every checked pair passes, nothing is shown. When pairs fail, the top
 * bar gets one compact warning: the count, and a popover that lists the
 * failing pairs by appearance.
 */

interface Rule {
  readonly fg: string;
  /** Background layers, bottom first. */
  readonly layers: readonly string[];
  readonly min: number;
}

const RULES: readonly Rule[] = tokens.contrastRules.map(([fg, bg, min]) => ({
  fg,
  // "a@b" is a painted over b.
  layers: bg.split('@').reverse(),
  min,
}));

const NAMES: readonly string[] = [...new Set(RULES.flatMap((rule) => [rule.fg, ...rule.layers]))];

const DEFAULT_VARS: CSSProperties = cssVars(colourVars(DEFAULT_THEME, 'light'));

export interface FailingPair {
  readonly mode: Mode;
  readonly fg: string;
  readonly bg: string;
  readonly ratio: number;
  readonly min: number;
}

function Probes({ mode, kind, style }: { mode: Mode; kind: 'now' | 'base'; style: CSSProperties }): JSX.Element {
  return (
    <div data-theme={mode} data-probe={`${kind}-${mode}`} style={style}>
      {NAMES.map((name) => (
        <i key={name} data-token={name} style={{ color: `var(--cs-color-${name})` }} />
      ))}
    </div>
  );
}

function readColours(root: HTMLElement, selector: string): Map<string, string> | null {
  const host = root.querySelector(`[data-probe="${selector}"]`);
  if (!host) return null;
  const out = new Map<string, string>();
  for (const el of host.querySelectorAll<HTMLElement>('[data-token]')) {
    const name = el.dataset['token'];
    if (name) out.set(name, getComputedStyle(el).color);
  }
  return out;
}

type Rgb = readonly [number, number, number];

function paint(ctx: CanvasRenderingContext2D, layers: readonly string[]): Rgb {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1, 1);
  for (const layer of layers) {
    ctx.fillStyle = layer;
    ctx.fillRect(0, 0, 1, 1);
  }
  const { data } = ctx.getImageData(0, 0, 1, 1);
  return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0];
}

function luminance([r, g, b]: Rgb): number {
  const channel = (value: number): number => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratioOf(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The ratio of every rule, in rule order. A colour the probe did not yield counts as the page colour under it. */
function measure(ctx: CanvasRenderingContext2D, colours: Map<string, string>): number[] {
  return RULES.map((rule) => {
    const under = rule.layers.flatMap((name) => {
      const colour = colours.get(name);
      return colour ? [colour] : [];
    });
    const fg = colours.get(rule.fg);
    const bg = paint(ctx, under);
    // The text colour may be translucent, so it is painted over its ground too.
    return ratioOf(paint(ctx, fg ? [...under, fg] : under), bg);
  });
}

const MODE_LABEL: Readonly<Record<Mode, string>> = { light: 'Light', dark: 'Dark' };

function pairLabel(rule: Rule): string {
  const [base, ...over] = rule.layers;
  const top = over[over.length - 1];
  return top && base ? `${top} over ${base}` : (base ?? '');
}

/**
 * The contrast warning of the top bar. It always holds the hidden probes; it
 * shows a control only while pairs fail.
 */
export function ContrastWarning({ state }: { state: ThemeState }): JSX.Element {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<CanvasRenderingContext2D | null>(null);
  const baseline = useRef<Map<Mode, readonly number[]>>(new Map());
  const [fails, setFails] = useState<readonly FailingPair[]>([]);
  const [open, setOpen] = useState(false);
  const key = colourKey(state);

  useEffect(() => {
    // Debounced, so a drag measures once it rests instead of on every move.
    const timer = window.setTimeout(() => {
      const root = rootRef.current;
      if (!root) return;
      if (!canvasRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        canvasRef.current = canvas.getContext('2d', { willReadFrequently: true });
      }
      const ctx = canvasRef.current;
      if (!ctx) return;

      const found: FailingPair[] = [];
      for (const mode of MODES) {
        const known = baseline.current.get(mode);
        const defaults = known ? null : readColours(root, `base-${mode}`);
        const base: readonly number[] | null = known ?? (defaults ? measure(ctx, defaults) : null);
        const colours = readColours(root, `now-${mode}`);
        if (!base || !colours) continue;
        baseline.current.set(mode, base);
        const now = measure(ctx, colours);
        RULES.forEach((rule, index) => {
          const before = base[index];
          const after = now[index];
          if (before === undefined || after === undefined || before < rule.min) return;
          if (after < rule.min) found.push({ mode, fg: rule.fg, bg: pairLabel(rule), ratio: after, min: rule.min });
        });
      }
      setFails(found);
      if (found.length === 0) setOpen(false);
    }, 140);
    return () => window.clearTimeout(timer);
  }, [key]);

  const count = fails.length;
  const summary = `${count} contrast ${count === 1 ? 'pair' : 'pairs'} below minimum`;

  return (
    <div ref={rootRef} className="relative flex flex-none items-center">
      <div className="pointer-events-none invisible absolute size-0 overflow-hidden" aria-hidden="true">
        {MODES.map((mode) => (
          <Probes key={`now-${mode}`} mode={mode} kind="now" style={cssVars(colourVars(state, mode))} />
        ))}
        {MODES.map((mode) => (
          <Probes key={`base-${mode}`} mode={mode} kind="base" style={DEFAULT_VARS} />
        ))}
      </div>

      {count > 0 ? (
        <Popover
          open={open}
          onOpenChange={setOpen}
          align="end"
          title="Contrast"
          showClose
          closeLabel="Close"
          anchor={
            <Button variant="ghost" size="sm" aria-label={summary}>
              <Badge tone="warning" icon={<TriangleAlert />}>
                {count}
              </Badge>
            </Button>
          }
        >
          <PopoverDescription>
            These pairs pass at the defaults and fall below their minimum with the current tints. Lower the strength for that
            appearance.
          </PopoverDescription>
          <div className="flex max-h-listbox-max flex-col gap-12 overflow-y-auto">
            {MODES.map((mode) => {
              const rows = fails.filter((fail) => fail.mode === mode);
              if (rows.length === 0) return null;
              return (
                <div key={mode} className="flex flex-col gap-4">
                  <span className="text-caption font-medium text-text-secondary">{MODE_LABEL[mode]}</span>
                  <ul className="m-0 flex list-none flex-col gap-4 p-0">
                    {rows.map((fail) => (
                      <li key={`${fail.fg}-${fail.bg}`} className="flex items-baseline justify-between gap-12 text-caption">
                        <span className="min-w-0 break-words text-text">
                          {fail.fg} on {fail.bg}
                        </span>
                        <span className="flex-none tabular-nums text-text-secondary">
                          {fail.ratio.toFixed(2)}, min {fail.min}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Popover>
      ) : null}
      <span className="sr-only" role="status">
        {count > 0 ? summary : ''}
      </span>
    </div>
  );
}

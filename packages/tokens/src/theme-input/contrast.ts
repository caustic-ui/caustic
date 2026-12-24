// Pure floating-point OKLCH -> sRGB gamut-mapped/clipped and WCAG 2.1 contrast evaluation for ThemeState.
// Matches packages/ir/src/emitters/token-engine.mjs without a DOM or <canvas>, compositing translucent layers
// over each appearance's actual `bg` token (never hardcoded white).
import type { HueName, Mode, ThemeState } from './types.ts';
import {
  tokenContrastRules,
  tokenPrimitive,
  tokenThemeSpec,
  tokenTintInputs,
  tokenToneState,
  type Oklch,
} from './source.ts';

export type Srgb = readonly [r: number, g: number, b: number];
export type GamutMode = 'map' | 'clip';

export interface ContrastFailure {
  readonly mode: Mode;
  readonly fg: string;
  readonly bg: string;
  readonly ratio: number;
  readonly min: number;
  readonly baselineRatio: number;
  readonly warn: boolean;
}

export interface EvaluateContrastOptions {
  /** Include pairs that already fall below their minimum at the neutral defaults. Defaults to false. */
  readonly includeBaselineFailures?: boolean;
}

const HUE_PREFIXES: readonly HueName[] = [
  'green',
  'yellow',
  'coral',
  'blue',
  'purple',
  'cobalt',
  'teal',
  'orange',
  'pink',
];

function oklchToLinear(l: number, c: number, h: number): readonly [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function inGamut(rgb: readonly [number, number, number]): boolean {
  return (
    rgb[0] >= -1e-4 &&
    rgb[0] <= 1 + 1e-4 &&
    rgb[1] >= -1e-4 &&
    rgb[1] <= 1 + 1e-4 &&
    rgb[2] >= -1e-4 &&
    rgb[2] <= 1 + 1e-4
  );
}

function encodeSrgb(v: number): number {
  const clamped = Math.min(1, Math.max(0, v));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function decodeSrgb(v: number): number {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** Convert OKLCH [L, C, h] to gamma-encoded sRGB [0..1, 0..1, 0..1]. */
export function oklchToSrgb(l: number, c: number, h: number, gamut: GamutMode = 'map'): Srgb {
  let rgb = oklchToLinear(l, c, h);
  if (gamut === 'map' && !inGamut(rgb)) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear(l, mid, h))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear(l, lo, h);
  }
  return [encodeSrgb(rgb[0]), encodeSrgb(rgb[1]), encodeSrgb(rgb[2])];
}

/** WCAG 2.1 relative luminance of a gamma-encoded sRGB colour (0..1 per channel). */
export function relativeLuminance(srgb: Srgb): number {
  return 0.2126 * decodeSrgb(srgb[0]) + 0.7152 * decodeSrgb(srgb[1]) + 0.0722 * decodeSrgb(srgb[2]);
}

/** WCAG 2.1 contrast ratio between two opaque gamma-encoded sRGB colours. */
export function contrastRatio(a: Srgb, b: Srgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Alpha-over compositing in gamma-encoded sRGB (matching browser CSS blending). */
export function alphaOver(fg: Srgb, alpha: number, bg: Srgb): Srgb {
  const inv = 1 - alpha;
  return [fg[0] * alpha + bg[0] * inv, fg[1] * alpha + bg[1] * inv, fg[2] * alpha + bg[2] * inv];
}

function parseSpec(spec: string): { readonly name: string; readonly alpha: number } {
  const slash = spec.indexOf('/');
  if (slash < 0) return { name: spec, alpha: 1 };
  const alpha = Number(spec.slice(slash + 1));
  return { name: spec.slice(0, slash), alpha: Number.isFinite(alpha) ? alpha : 1 };
}

const TINT_LIMITS = tokenTintInputs();

function resolvePrimitiveOklch(state: ThemeState, mode: Mode, name: string): Oklch {
  if (name === 'white') return [1, 0, 0];
  if (name === 'black') return [0, 0, 0];
  const base = tokenPrimitive(name);
  if (!base) throw new Error(`@caustic-ui/tokens/theme-input: unknown primitive "${name}"`);
  const gray = /^gray-(?:light|dark)-(\d+)$/.exec(name);
  if (gray) {
    if (base[0] >= TINT_LIMITS.neutralMaxL) return base;
    const step = Number(gray[1]);
    const inputs = state[mode];
    if (step <= TINT_LIMITS.paperMaxStep) {
      return [base[0], inputs.paperChroma / 1000, inputs.paperHue];
    }
    return [base[0], inputs.inkChroma / 1000, inputs.inkHue];
  }
  const hueName = HUE_PREFIXES.find((h) => name.startsWith(`${h}-`));
  if (hueName) return [base[0], base[1], state.hues[hueName]];
  return base;
}

/** A tone state face (hover, pressed): its face mixed toward its ink in OKLab, as caustic.css color-mix() draws it. */
function toneStateOklch(state: ThemeState, mode: Mode, name: string): Oklch | undefined {
  const tone = tokenToneState(name);
  if (!tone) return undefined;
  const [face, ink, step] = tone;
  const lab = (token: string): readonly [number, number, number] => {
    const [l, c, h] = resolvePrimitiveOklch(
      state,
      mode,
      parseSpec(tokenThemeSpec(mode, token) ?? token).name,
    );
    const rad = (h * Math.PI) / 180;
    return [l, c * Math.cos(rad), c * Math.sin(rad)];
  };
  const f = lab(face);
  const k = lab(ink);
  const l = f[0] * (1 - step) + k[0] * step;
  const a = f[1] * (1 - step) + k[1] * step;
  const b = f[2] * (1 - step) + k[2] * step;
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [l, Math.hypot(a, b), h < 0 ? h + 360 : h];
}

function resolveTokenRgb(
  state: ThemeState,
  mode: Mode,
  nameOrSpec: string,
  gamut: GamutMode,
): { readonly rgb: Srgb; readonly alpha: number } {
  const tone = toneStateOklch(state, mode, nameOrSpec);
  if (tone) return { rgb: oklchToSrgb(tone[0], tone[1], tone[2], gamut), alpha: 1 };
  const spec = tokenThemeSpec(mode, nameOrSpec) ?? nameOrSpec;
  const { name, alpha } = parseSpec(spec);
  const [l, c, h] = resolvePrimitiveOklch(state, mode, name);
  return { rgb: oklchToSrgb(l, c, h, gamut), alpha };
}

function layerRgb(state: ThemeState, mode: Mode, expr: string, gamut: GamutMode): Srgb {
  const parts = expr.split('@');
  const bottomName = parts[parts.length - 1] ?? 'bg';
  const base = resolveTokenRgb(state, mode, bottomName, gamut);
  let rgb =
    base.alpha < 1
      ? alphaOver(base.rgb, base.alpha, resolveTokenRgb(state, mode, 'bg', gamut).rgb)
      : base.rgb;
  for (let i = parts.length - 2; i >= 0; i--) {
    const part = parts[i];
    if (!part) continue;
    const top = resolveTokenRgb(state, mode, part, gamut);
    rgb = alphaOver(top.rgb, top.alpha, rgb);
  }
  return rgb;
}

/** Worst WCAG contrast ratio across chroma-mapped and clipped gamut modes for one fg/bg pair. */
export function evaluatePairContrast(
  state: ThemeState,
  mode: Mode,
  fg: string,
  bgExpr: string,
): number {
  let worst = Number.POSITIVE_INFINITY;
  for (const gamut of ['map', 'clip'] as const) {
    const bgRgb = layerRgb(state, mode, bgExpr, gamut);
    const f = resolveTokenRgb(state, mode, fg, gamut);
    const fgRgb = f.alpha < 1 ? alphaOver(f.rgb, f.alpha, bgRgb) : f.rgb;
    worst = Math.min(worst, contrastRatio(fgRgb, bgRgb));
  }
  return worst;
}

function isWarnRule(level: string | undefined, mode: Mode): boolean {
  if (level === 'warn') return true;
  if (typeof level === 'string' && level.startsWith('warn:')) {
    return level.slice(5).split(',').includes(mode);
  }
  return false;
}

const NEUTRAL_STATE: ThemeState = {
  light: { paperHue: 0, paperChroma: 0, inkHue: 0, inkChroma: 0, depth: 100, fieldEdge: 0 },
  dark: { paperHue: 0, paperChroma: 0, inkHue: 0, inkChroma: 0, depth: 100, fieldEdge: 6 },
  hues: {
    green: 150,
    yellow: 88,
    coral: 33,
    blue: 235,
    purple: 288,
    cobalt: 260,
    teal: 210,
    orange: 58,
    pink: 345,
  },
  corner: 14,
  uiFont: { source: 'default', family: '', url: '' },
  monoFont: { source: 'default', family: '', url: '' },
  scale: 100,
  headingWeight: 0,
  density: 0,
  appearance: 'light',
  focus: 'light',
  locks: {
    paper: false,
    ink: false,
    hues: false,
    corner: false,
    depth: false,
    font: false,
    scale: false,
    density: false,
  },
};

/** Text and marks only. A rule under 3:1 tunes how faint a line is (field-edge); it is no legibility floor to report. */
const RULES = tokenContrastRules().filter(([, , min]) => min >= 3);

let cachedBaseline: ReadonlyMap<string, number> | null = null;
function baselineMap(): ReadonlyMap<string, number> {
  if (cachedBaseline) return cachedBaseline;
  const map = new Map<string, number>();
  for (const mode of ['light', 'dark'] as const) {
    for (const [fg, bg] of RULES) {
      map.set(`${mode}|${fg}|${bg}`, evaluatePairContrast(NEUTRAL_STATE, mode, fg, bg));
    }
  }
  cachedBaseline = map;
  return map;
}

/**
 * Evaluate every Caustic contrast rule in both light and dark modes for a ThemeState using pure
 * floating-point OKLCH -> sRGB math (worst of chroma-mapped and channel-clipped).
 */
export function evaluateThemeContrast(
  state: ThemeState,
  options: EvaluateContrastOptions = {},
): readonly ContrastFailure[] {
  const includeBaselineFailures = options.includeBaselineFailures === true;
  const baseline = baselineMap();
  const out: ContrastFailure[] = [];
  for (const mode of ['light', 'dark'] as const) {
    for (const [fg, bg, min, , level] of RULES) {
      const baseRatio = baseline.get(`${mode}|${fg}|${bg}`) ?? min;
      if (!includeBaselineFailures && baseRatio < min) continue;
      const ratio = evaluatePairContrast(state, mode, fg, bg);
      if (ratio < min) {
        out.push({
          mode,
          fg,
          bg,
          ratio,
          min,
          baselineRatio: baseRatio,
          warn: isWarnRule(level, mode),
        });
      }
    }
  }
  return out;
}

// Builds packages/tokens/dist/ from @caustic-ui/ir/src/foundation/tokens.mjs and validates contrast policy.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from '../foundation/tokens.mjs';
import { semanticGroups, semanticGroupOf, semanticUse } from '../foundation/usage.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const foundationDir = join(here, '..', 'foundation');
const dist = join(here, '..', '..', '..', 'tokens', 'dist');
const P = T.meta.prefix;
const MODES = ['light', 'dark'];

/* ── Color math (OKLCH → sRGB, CSS Color 4 chroma-reduction gamut map) ── */
function oklchToLinear(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180),
    b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
const enc = (v) => {
  v = Math.min(1, Math.max(0, v));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
// Browsers differ on out-of-gamut OKLCH: CSS Color 4 reduces chroma, Chromium clips each channel.
// Contrast is checked under both, so a pair passes however it is rendered.
let GAMUT = 'map';
function toSrgb(L, C, h) {
  let rgb = oklchToLinear(L, C, h);
  if (GAMUT === 'map' && !inGamut(rgb)) {
    let lo = 0,
      hi = C;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear(L, mid, h))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear(L, lo, h);
  }
  return rgb.map(enc); // gamma-encoded 0..1
}
const lum = (srgb) => {
  const [r, g, b] = srgb.map(dec);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].toSorted((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// Browsers blend CSS colours in gamma-encoded sRGB, so alpha layers are mixed there.
const over = (fg, a, bg) => fg.map((v, i) => v * a + bg[i] * (1 - a));
const hex = (srgb) =>
  '#' +
  srgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/* ── Primitive lookup ── a spec is "<primitive>" or "<primitive>/<alpha>"; white and black are fixed. */
const r4 = (n) => +n.toFixed(4);
const parse = (spec) => {
  const [name, a] = spec.split('/');
  return { name, alpha: a === undefined ? 1 : +a };
};
/* The tint inputs reach the gray steps by role: paper is steps 50-400 of either ladder, ink is 500-950. A step at
   near-white lightness cannot carry chroma and stays neutral (see "Tint inputs" below). */
const NEUTRAL_MAX_L = T.tintInputs.neutralMaxL;
const neutralRole = (step) => (Number(step) <= T.tintInputs.paperMaxStep ? 'paper' : 'ink');
/** The tint role of a primitive, or null when no tint input reaches it. */
function tintRole(name, c) {
  const gray = name.match(/^gray-(?:light|dark)-(\d+)$/);
  return gray && c[0] < NEUTRAL_MAX_L ? neutralRole(gray[1]) : null;
}
/* The hue sweep sets TINT to one point of the tint input space and records the primitives a rule reads in TOUCHED.
   Both stay null while the shipped themes are checked and emitted. */
let TINT = null;
let TOUCHED = null;
function primitive(spec) {
  const { name } = parse(spec);
  if (name === 'white') return [1, 0, 0];
  if (name === 'black') return [0, 0, 0];
  const c = T.primitives[name];
  if (!c) throw new Error(`unknown primitive ${name}`);
  TOUCHED?.add(name);
  if (TINT !== null) {
    const role = tintRole(name, c);
    if (role) return [c[0], TINT[`${role}Chroma`], TINT[`${role}Hue`]];
  }
  return c;
}
const oklch = ([L, C, h], alpha = 1) =>
  `oklch(${r4(L)} ${r4(C)} ${r4(h)}${alpha < 1 ? ` / ${alpha}` : ''})`;
/** The semantic map of a theme; 'light-more' and 'dark-more' are the increased-contrast branch (the theme with its overrides). */
const MORE = Object.fromEntries(
  MODES.map((m) => [`${m}-more`, { ...T.themes[m], ...T.contrastMore[m] }]),
);
const themeMap = (theme) => T.themes[theme] ?? MORE[theme];
/** The primitive spec a semantic token points at in a theme. */
function specOf(theme, name) {
  const spec = themeMap(theme)[name];
  if (spec === undefined) throw new Error(`${theme}: unknown semantic color ${name}`);
  return spec;
}
const kebab = (s) => String(s).replace(/\./g, '-');

/* Runtime references: a semantic colour is emitted as a reference to its primitive, not as the resolved value, so
   an app that overrides a primitive on :root moves every semantic colour that reads it. Alpha is color-mix() with
   transparent; white and black are fixed and stay literal. The resolved values still drive contrast validation, the
   JSON files and the docs below. */
const primitiveRef = (name) =>
  name === 'white' ? oklch([1, 0, 0]) : name === 'black' ? oklch([0, 0, 0]) : `var(--${P}-${name})`;
const pct = (alpha) => `${+(alpha * 100).toFixed(4)}%`;
const refSpec = (spec) => {
  const { name, alpha } = parse(spec);
  return alpha < 1
    ? `color-mix(in oklab, ${primitiveRef(name)} ${pct(alpha)}, transparent)`
    : primitiveRef(name);
};

/** field-edge in the two base themes: its alpha is an input (--cs-field-edge-strength), with the token value as the fallback
    of each theme. The increased-contrast branch keeps its fixed 3:1 edge. */
const fieldEdgeRef = (spec) => {
  const { name, alpha } = parse(spec);
  return `color-mix(in oklab, ${primitiveRef(name)} var(--${P}-field-edge-strength, ${pct(alpha)}), transparent)`;
};

// Every spec must resolve in both themes before anything is emitted.
for (const theme of MODES)
  for (const name of Object.keys(T.themes[theme])) primitive(specOf(theme, name));
for (const name of Object.keys(T.themes.light))
  if (!(name in T.themes.dark)) throw new Error(`dark is missing ${name}`);
for (const name of Object.keys(T.themes.dark))
  if (!(name in T.themes.light)) throw new Error(`light is missing ${name}`);

/* ── Step order (FOUNDATION.md, Primitive): hues and gray-light fall in lightness as step rises (desc);
   gray-dark rises in lightness as step rises (asc) so both neutral scales run from background (50) to ink (950). */
const rampOrderErrors = [];
const rampOrder = (name, steps, dir = 'desc') => {
  const sorted = Object.entries(steps)
    .map(([s, L]) => [Number(s), L])
    .toSorted((a, b) => a[0] - b[0]);
  for (let i = 1; i < sorted.length; i++) {
    const [s0, L0] = sorted[i - 1],
      [s1, L1] = sorted[i];
    if (dir === 'desc' && L1 >= L0)
      rampOrderErrors.push(`${name}-${s1} (L ${L1}) is not darker than ${name}-${s0} (L ${L0})`);
    if (dir === 'asc' && L1 <= L0)
      rampOrderErrors.push(`${name}-${s1} (L ${L1}) is not lighter than ${name}-${s0} (L ${L0})`);
  }
};
for (const [name, [, steps]] of Object.entries(T.hues))
  rampOrder(name, Object.fromEntries(Object.entries(steps).map(([s, [L]]) => [s, L])), 'desc');
rampOrder('gray-light', T.grayLight, 'desc');
rampOrder('gray-dark', T.grayDark, 'asc');
// Validated inside runTokenBuild() below.

/* ── Tone state faces (tokens.mjs toneStates) ── A state is its face mixed toward its ink in OKLab, as the emitted
   color-mix(in oklab, ink step, face) does. The face and ink are read through the theme, so the increased-contrast
   branch and the tint sweep see the same value the browser draws. */
const toLab = ([L, C, h]) => [
  L,
  C * Math.cos((h * Math.PI) / 180),
  C * Math.sin((h * Math.PI) / 180),
];
const toLch = ([L, a, b]) => {
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [L, Math.hypot(a, b), h < 0 ? h + 360 : h];
};
function toneStateOklch(theme, name) {
  const [face, ink, step] = T.toneStates[name];
  const f = toLab(primitive(specOf(theme, face)));
  const k = toLab(primitive(specOf(theme, ink)));
  return toLch(f.map((x, i) => x * (1 - step) + k[i] * step));
}
/** Gamma-encoded sRGB back to OKLCH: what a drawn colour measures after gamut mapping. */
function srgbToOklch(srgb) {
  const [r, g, b] = srgb.map(dec);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return toLch([
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]);
}
/** A colour as drawn: gamut-mapped sRGB back to OKLCH, rounded. */
const measureOklch = (theme, name) => srgbToOklch(resolveRgb(theme, name).rgb).map(r4);
/** Face, hover and pressed of every toned face in every theme, measured as drawn.
    G0 reads this from contrast.json and checks that a state keeps the hue and chroma of its face. */
function toneStateReport() {
  const faces = [...new Set(Object.values(T.toneStates).map(([face]) => face))];
  return [...MODES, ...Object.keys(MORE)].flatMap((theme) =>
    faces.map((face) => ({
      theme,
      face,
      oklch: {
        face: measureOklch(theme, face),
        hover: measureOklch(theme, `${face}-hover`),
        pressed: measureOklch(theme, `${face}-pressed`),
      },
    })),
  );
}

/* ── Contrast validation ── */
function resolveRgb(theme, name) {
  if (name in T.toneStates) return { rgb: toSrgb(...toneStateOklch(theme, name)), alpha: 1 };
  const spec = name in themeMap(theme) ? specOf(theme, name) : name;
  const { alpha } = parse(spec);
  return { rgb: toSrgb(...primitive(spec)), alpha };
}
function layer(theme, expr) {
  const parts = expr.split('@');
  const base = resolveRgb(theme, parts[parts.length - 1]);
  let rgb = base.alpha < 1 ? over(base.rgb, base.alpha, resolveRgb(theme, 'bg').rgb) : base.rgb;
  for (let i = parts.length - 2; i >= 0; i--) {
    const top = resolveRgb(theme, parts[i]);
    rgb = over(top.rgb, top.alpha, rgb);
  }
  return rgb;
}
/* Surface-relative opaque fills: there are no translucent backgrounds. The interaction fills are authored as alpha in
   tokens.mjs, but never painted as alpha: each is emitted as the opaque colour it makes over a surface. Per theme,
   --<fill>--on-<surface> holds that composite; the fill token itself defaults to the composite over bg, and an element
   carrying a surface background class re-points the fill tokens at its own surface (SURFACE_RULE below), so a hover
   inside a raised card is the hover-over-raised colour, opaque. */
const FILLS = ['fill-hover', 'fill-pressed', 'fill-selected'];
const UNDER = {
  bg: ['bg-bg'],
  'bg-sunken': ['bg-bg-sunken'],
  surface: ['bg-surface'],
  'surface-muted': ['bg-surface-muted'],
  'surface-raised': ['bg-surface-raised', 'glass', 'glass-thick'],
  'surface-inverse': [],
  // surface-inverse: the selected item (the selected utility re-points the fills itself; no static class)
};
const onVar = (f, u) => `${P}-color-${kebab(f)}--on-${kebab(u)}`;
/** The composite is left for the browser: color-mix in sRGB is the alpha-over of the fill on the surface, and it
    follows an overridden primitive or surface. Over the inverted selection the fill direction flips too: it reads
    the dark theme's fill (paper alpha) on the ink. */
const refOver = (theme, f, u) => {
  const { name, alpha } = parse(specOf(u === 'surface-inverse' ? 'dark' : theme, f));
  return `color-mix(in srgb, ${primitiveRef(name)} ${pct(alpha)}, var(--${P}-color-${kebab(u)}))`;
};
/** The neutral fill inside a selected item and its interaction states (tokens.mjs inverseFill). They are declared with the theme
    and not in the selected utility, because inside the item the text colour they are mixed from is already inverted. */
const NEUTRAL_FACES = ['surface-muted', 'bg-sunken'];
const INVERSE_FILL = `${P}-color-surface-muted--on-surface-inverse`;
const inverseFillVar = (f) => `${onVar(f, 'surface-muted')}--on-surface-inverse`;
const inverseFillDecls = () =>
  [
    [INVERSE_FILL, T.inverseFill.rest],
    ...FILLS.map((f) => [inverseFillVar(f), T.inverseFill[f]]),
  ].map(
    ([name, share]) =>
      `  --${name}: color-mix(in srgb, var(--${P}-color-text) ${pct(share)}, var(--${P}-color-surface-inverse));`,
  );
/** The lines inside a selected item, for its children: neutral edges in one colour, and the edge and halo of a focused field.
    The composite is written out, because the one of the theme is resolved on the root. */
const INVERSE_EDGES = ['border-subtle', 'border', 'border-strong', 'field-edge'];
const inverseEdges = (colour) =>
  INVERSE_EDGES.flatMap((k) => [`--${P}-color-${k}: ${colour};`, `--color-${k}: ${colour};`]).join(
    ' ',
  );
const inverseFocusField = (edge, halo) =>
  `--${P}-focus-field-halo: 0 0 0 3px ${halo}; --${P}-focus-field: inset 0 0 0 1px ${edge}, 0 0 0 3px ${halo};`;
/** The focus band of a control inside a selected item, as a share of paper in ink: 3:1 on the ink and on a paper face (a checked
    switch) in both themes. The band of the theme is made for the page and is under 3:1 on the ink. */
const INVERSE_FOCUS = 45;
const inverseFocusRing = (colour) =>
  `--${P}-color-focus-ring: ${colour}; --color-focus-ring: ${colour};`;
/** The edge of a hued tag without a fill (Badge and Chip outline). Its fill and text are set per hue in the selected utility. */
const inverseOutlineEdge = (colour) => `--${P}-outline-edge: ${colour};`;
/** The line around a control filled with a status colour (a checked Switch with a tone). The fill keeps its colour, and some of
    them are close to the ink, so the line carries the shape: this share of paper in ink is over 3:1 on the ink in both themes. */
const INVERSE_SOLID_EDGE = 64;
const inverseSolidEdge = (colour) => `--${P}-solid-edge: ${colour};`;
/** The text of a filled category tag inside a selected item: this share of the category ink in black. The ink alone is 4.49:1 on
    purple once the browser rounds both colours to 8 bits; with this every category is over 4.6:1. */
const INVERSE_CATEGORY_INK = 95;

const results = [];
let failures = 0;
// The increased-contrast branch must meet its own floors; unlike the theme rules there is no design-over-contrast waiver.
for (const theme of Object.keys(MORE)) {
  for (const [fg, bg, min, note] of T.contrastMoreRules) {
    let worst = Infinity;
    for (const mode of ['map', 'clip']) {
      GAMUT = mode;
      const bgRgb = layer(theme, bg);
      const f = resolveRgb(theme, fg);
      const fgRgb = f.alpha < 1 ? over(f.rgb, f.alpha, bgRgb) : f.rgb;
      worst = Math.min(worst, ratio(fgRgb, bgRgb));
    }
    GAMUT = 'map';
    const pass = worst >= min;
    if (!pass) failures++;
    results.push({ theme, fg, bg, min, ratio: +worst.toFixed(2), pass, warn: false, note });
  }
}
for (const theme of MODES) {
  for (const [fg, bg, min, note, level] of T.contrastRules) {
    let worst = Infinity;
    for (const mode of ['map', 'clip']) {
      GAMUT = mode;
      const bgRgb = layer(theme, bg);
      const f = resolveRgb(theme, fg);
      const fgRgb = f.alpha < 1 ? over(f.rgb, f.alpha, bgRgb) : f.rgb;
      worst = Math.min(worst, ratio(fgRgb, bgRgb));
    }
    GAMUT = 'map';
    // level 'warn': a design-over-contrast pair; reported, never failing. 'warn:<mode>[,<mode>]' waives
    // only those modes.
    const warn =
      level === 'warn' ||
      (typeof level === 'string' &&
        level.startsWith('warn:') &&
        level.slice(5).split(',').includes(theme));
    const pass = worst >= min;
    if (!pass && !warn) failures++;
    results.push({
      theme,
      fg,
      bg,
      min,
      ratio: +worst.toFixed(2),
      pass,
      warn,
      note,
      sweep: false,
      worstHue: null,
    });
  }
}

/* ── Tint sweep ── The tint inputs (--cs-paper-hue/-chroma, --cs-ink-hue/-chroma) keep the lightness of every gray
   step and change its hue and chroma, so a pair that passes untinted can lose contrast at some hue and chroma. The
   sweep checks every contrast rule again over a grid of tints, up to the largest chroma the customizer allows (RANGE
   in @caustic-ui/tokens/theme-input: paper 30, ink 160 thousandths), and keeps the worst ratio of each pair. Light
   and dark have tints of their own, so each theme is swept alone. It reports and never fails the build: the shipped
   themes are the untinted point, checked above. */
const SWEEP_HUE_STEP = 15;
const SWEEP_CHROMA = { paper: [0, 0.01, 0.02, 0.03], ink: [0, 0.04, 0.08, 0.12, 0.16] };
const SWEEP_HUES = Array.from({ length: 360 / SWEEP_HUE_STEP }, (_, i) => i * SWEEP_HUE_STEP);
/** Every tint of a role on the grid. Chroma 0 has no hue, so it is one point. */
const sweepTints = (role) =>
  SWEEP_CHROMA[role].flatMap((chroma) =>
    chroma === 0 ? [{ hue: 0, chroma }] : SWEEP_HUES.map((hue) => ({ hue, chroma })),
  );
const UNTINTED = [{ hue: 0, chroma: 0 }];

/** The rule's ratio under both gamut mappings, as the checks above compute it. */
function pairRatio(theme, fg, bg) {
  let worst = Infinity;
  for (const mode of ['map', 'clip']) {
    GAMUT = mode;
    const bgRgb = layer(theme, bg);
    const f = resolveRgb(theme, fg);
    const fgRgb = f.alpha < 1 ? over(f.rgb, f.alpha, bgRgb) : f.rgb;
    worst = Math.min(worst, ratio(fgRgb, bgRgb));
  }
  GAMUT = 'map';
  return worst;
}

/** Sweeps every result in place (sweep, worstHue) and returns the hueSweep report. */
function runHueSweep() {
  const below = [];
  for (const r of results) {
    TOUCHED = new Set();
    pairRatio(r.theme, r.fg, r.bg);
    const roles = new Set([...TOUCHED].map((name) => tintRole(name, T.primitives[name])));
    TOUCHED = null;
    r.sweep = true;
    if (!roles.has('paper') && !roles.has('ink')) {
      r.worstHue = null;
      continue;
    }
    let worst = { ratio: Infinity };
    for (const paper of roles.has('paper') ? sweepTints('paper') : UNTINTED) {
      for (const ink of roles.has('ink') ? sweepTints('ink') : UNTINTED) {
        TINT = {
          paperHue: paper.hue,
          paperChroma: paper.chroma,
          inkHue: ink.hue,
          inkChroma: ink.chroma,
        };
        const value = pairRatio(r.theme, r.fg, r.bg);
        if (value < worst.ratio) worst = { ratio: value, ...TINT };
      }
    }
    TINT = null;
    // Rounded down: a worst case never reads better than it is (4.499 is not shown as 4.5).
    r.worstHue = { ...worst, ratio: Math.floor(worst.ratio * 100) / 100 };
    if (worst.ratio < r.min) {
      below.push({
        theme: r.theme,
        fg: r.fg,
        bg: r.bg,
        min: r.min,
        warn: r.warn,
        ratio: r.ratio,
        worst: r.worstHue,
      });
    }
  }
  return {
    hueStep: SWEEP_HUE_STEP,
    paperChroma: SWEEP_CHROMA.paper,
    inkChroma: SWEEP_CHROMA.ink,
    pairs: results.length,
    below,
  };
}

// Contrast results & spring logging execute inside runTokenBuild().

/* ── Motion ── a spring is a CSS linear() curve and a settle time, so `ease-spring duration-spring` always pair. */
const LOOPS = new Set(['spin', 'indeterminate', 'orb', 'shimmer', 'slide', 'scan', 'agent']);
const UI_DURATIONS = Object.keys(T.motion.duration).filter((k) => !LOOPS.has(k));
/** A damped spring (mass 1, ω0 = √stiffness, ζ = damping) from rest to a unit step: its linear() easing and settle time. */
function springCurve({ stiffness, damping: z }) {
  const w = Math.sqrt(stiffness);
  const x = (t) => {
    if (z < 1) {
      const wd = w * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
    }
    if (z === 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const wr = w * Math.sqrt(z * z - 1);
    return 1 - Math.exp(-z * w * t) * (Math.cosh(wr * t) + ((z * w) / wr) * Math.sinh(wr * t));
  };
  // Settle: the first ms after which |x - 1| stays under 0.005, rounded up to 10 ms.
  let last = 0;
  for (let ms = 0; ms <= 10000; ms++) if (Math.abs(x(ms / 1000) - 1) >= 0.005) last = ms;
  const settle = Math.ceil((last + 1) / 10) * 10;
  const N = 40;
  const pts = Array.from({ length: N + 1 }, (_, i) =>
    i === N ? 1 : +x((i * settle) / N / 1000).toFixed(4),
  );
  return { ms: settle, easing: `linear(${pts.join(', ')})`, points: pts.length };
}
const SPRINGS = Object.fromEntries(
  Object.entries(T.motion.spring).map(([k, s]) => [k, springCurve(s)]),
);
// Spring curves computed at module scope; printed in runTokenBuild().

/* ── Emit CSS ── */
const v = (name, value) => `  --${P}-${name}: ${value};`;
const root = [];
root.push(
  `  /* ${T.meta.name} ${T.meta.version} — generated by packages/ir/src/emitters/token-engine.mjs. Do not edit. */`,
);
root.push('', '  /* primitives: gray, hues and alpha (theme-free) */');
/* Tint inputs (tokens.mjs tintInputs). The lightness of every step is fixed; an app changes only hue and chroma, so the
   contrast the ladders were built for holds. The neutral ladders are split by role, the way a photo is split-toned:
   paper is the background end (steps 50-400 of either ladder) and ink is the text and emphasis end (steps 500-950).
   Emphasis stays ink: tinting the ink is how a brand colour reaches the solid button (surface-inverse) and the selection
   in both themes. A step at near-white lightness (L >= neutralMaxL) cannot carry chroma in
   sRGB and stays neutral: light gray-light-50 (surfaces) and dark gray-dark-950, so dark text
   stays white whatever the ink tint. Each hue ramp turns on its own angle. The defaults reproduce the neutral, untinted
   values exactly. */
for (const role of ['paper', 'ink']) root.push(v(`${role}-hue`, 0), v(`${role}-chroma`, 0));
root.push(v('shadow-strength', T.tintInputs.shadowStrength));
for (const [name, [h]] of Object.entries(T.hues)) root.push(v(`hue-${name}`, r4(h)));
const hueNames = Object.keys(T.hues).toSorted((x, y) => y.length - x.length);
const primitiveCss = (name, c) => {
  const gray = name.match(/^gray-(?:light|dark)-(\d+)$/);
  if (gray) {
    if (c[0] >= NEUTRAL_MAX_L) return oklch(c);
    const role = neutralRole(gray[1]);
    return `oklch(${r4(c[0])} var(--${P}-${role}-chroma) var(--${P}-${role}-hue))`;
  }
  const hue = hueNames.find((h) => name.startsWith(`${h}-`));
  if (!hue) throw new Error(`primitive ${name} has no tint input`);
  return `oklch(${r4(c[0])} ${r4(c[1])} var(--${P}-hue-${hue}))`;
};
const primitiveDecls = Object.entries(T.primitives).map(([name, c]) =>
  v(name, primitiveCss(name, c)),
);
root.push(...primitiveDecls);
// black-aN is gray-light-950 at N% (black-a50 is pure black), as a reference so the ink tint reaches it too.
for (const a of T.alphaSteps) {
  root.push(
    v(`black-a${a}`, a === 50 ? oklch([0, 0, 0], a / 100) : refSpec(`gray-light-950/${a / 100}`)),
  );
  root.push(v(`white-a${a}`, oklch([1, 0, 0], a / 100)));
}
const SPECTRUM = ['purple', 'cobalt', 'teal'];
const inkMix = (weight) =>
  weight === 100
    ? `var(--${P}-color-text-inverse)`
    : `color-mix(in oklab, var(--${P}-color-text-inverse) ${weight}%, var(--${P}-color-surface-inverse))`;
/** The lines inside a selected item in increased contrast. */
const inverseMore = `${inverseEdges(inkMix(64))} ${inverseOutlineEdge(inkMix(64))} ${inverseSolidEdge(inkMix(64))} --${P}-solid-thumb-line: 1px; ${inverseFocusField(inkMix(64), inkMix(64))}`;
const stop = (i) => `var(--${P}-color-category-${SPECTRUM[i - 1]})`;
root.push(
  v(
    'spectrum-conic',
    `conic-gradient(from var(--${P}-spin, 0deg), ${stop(1)}, ${stop(2)}, ${stop(3)}, ${stop(1)})`,
  ),
);
root.push(
  v('spectrum-linear', `linear-gradient(90deg, ${stop(1)}, ${stop(2)}, ${stop(3)}, ${stop(1)})`),
);

// A space role points at the surface padding it reuses, else at the size step (gap-xs … gap-5xl) with its value,
// else at the raw step (0, 2, 20 and 28 have no size step). An alias points at its target role; a two-axis role
// (cell, bubble) gets one variable per axis, read by its padding utilities; a ratio role takes its default value.
function spaceStepValue(px) {
  const step = Object.entries(T.spaceSemantic).find(([k, n]) => k.startsWith('gap-') && n === px);
  if (step) return `var(--${P}-${step[0]})`;
  if (String(px) in T.space) return `var(--${P}-space-${px})`;
  throw new Error(`space role value ${px}px is not on the space scale`);
}
/* The space of one density: only what differs from the default. `:root` alone carries data-density, so an alias
   (--cs-space-buttons) and the Tailwind --spacing-<role> names, declared on :root too, follow. */
function densitySpaceDecls(level) {
  const base = T.densitySpaceVars(0);
  return Object.entries(T.densitySpaceVars(level))
    .filter(([name, px]) => px !== base[name])
    .map(([name, px]) => v(name, spaceStepValue(px)))
    .join('\n');
}
function spaceRoleVariables(role, spec) {
  if ('alias' in spec) return [[`space-${role}`, `var(--${P}-space-${spec.alias})`]];
  if ('x' in spec)
    return [
      [`space-${role}-x`, spaceStepValue(spec.x.default)],
      [`space-${role}-y`, spaceStepValue(spec.y.default)],
    ];
  if (spec.pad) return [[`space-${role}`, `var(--${P}-${spec.pad})`]];
  return [[`space-${role}`, spaceStepValue(T.spaceRoleScale[role].default)]];
}
const twoAxisRoles = Object.entries(T.spaceRoles).flatMap(([role, spec]) =>
  'x' in spec ? [role] : [],
);
root.push('', '  /* space */');
for (const [k, px] of Object.entries(T.space)) root.push(v(`space-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.spaceSemantic)) root.push(v(k, `${px}px`));
root.push('', '  /* space roles (default density) */');
for (const [role, spec] of Object.entries(T.spaceRoles))
  for (const [name, value] of spaceRoleVariables(role, spec)) root.push(v(name, value));
root.push(
  '',
  '  /* page container insets, density steps, surface insets and their ratio roles (surface-inset-<px>) */',
);
for (const [name, px] of Object.entries(T.densitySpaceVars(0)))
  if (/^(?:container|layout|step|surface-inset)-/.test(name))
    root.push(v(name, spaceStepValue(px)));
for (const [k, px] of Object.entries(T.stroke)) root.push(v(`stroke-${k}`, `${px}px`));
root.push('', '  /* inset (container padding) */');
for (const [k, [y, x]] of Object.entries(T.inset)) {
  root.push(v(`inset-${k}`, `var(--${P}-inset-${k}-y) var(--${P}-inset-${k}-x)`));
  root.push(v(`inset-${k}-y`, `${y}px`));
  root.push(v(`inset-${k}-x`, `${x}px`));
}
root.push('', '  /* radius */');
for (const [k, px] of Object.entries(T.radius)) root.push(v(`radius-${k}`, `${px}px`));
root.push('', '  /* size */');
for (const [k, px] of Object.entries(T.size.control)) root.push(v(`control-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size.field)) root.push(v(`field-${k}`, `${px}px`));
// The compact steps also exist as fixed sizes (they do not follow density): a 22px badge is 22px everywhere.
for (const [k, px] of Object.entries(T.size['control-compact']))
  root.push(v(`control-compact-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size['field-compact']))
  root.push(v(`field-compact-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size.component)) root.push(v(`size-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size.icon)) root.push(v(`icon-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size.row)) root.push(v(`row-${k}`, `${px}px`));
for (const [k, px] of Object.entries(T.size['row-compact']))
  root.push(v(`row-compact-${k}`, `${px}px`));
root.push(v('hit-min', `${T.size['hit-min']}px`));
root.push('', '  /* typography */');
for (const [k, f] of Object.entries(T.font)) root.push(v(`font-${k}`, f));
for (const [k, [fam, sz, lh, w, tr]] of Object.entries(T.type)) {
  root.push(v(`text-${k}`, `${w} ${sz}px/${lh}px var(--${P}-font-${fam})`));
  root.push(v(`text-${k}-tracking`, `${tr}em`));
}
for (const [k, tr] of Object.entries(T.tracking)) root.push(v(`tracking-${k}`, `${tr}em`));
for (const [k, w] of Object.entries(T.weight)) root.push(v(`weight-${k}`, w));
// Icon size by text role (tokens.mjs textIconPair): beside a label, and in an icon-only button.
const iconPairs = [
  ...Object.entries(T.textIconPair).map(([role, step]) => [`icon-${role}`, step]),
  ...Object.entries(T.iconOnlyPair).map(([role, step]) => [`icon-only-${role}`, step]),
];
for (const [name, step] of iconPairs) root.push(v(name, `var(--${P}-icon-${step})`));
for (const [k, ch] of Object.entries(T.measure)) root.push(v(`measure-${k}`, ch));
for (const [k, rem] of Object.entries(T.pageWidth)) root.push(v(`page-${k}`, rem));
root.push('', '  /* blur, motion, opacity, z */');
for (const [k, px] of Object.entries(T.blur)) root.push(v(`blur-${k}`, `${px}px`));
for (const [k, ms] of Object.entries(T.motion.duration)) root.push(v(`duration-${k}`, `${ms}ms`));
for (const [k, s] of Object.entries(SPRINGS)) root.push(v(`duration-${k}`, `${s.ms}ms`));
for (const [k, e] of Object.entries(T.motion.easing)) root.push(v(`ease-${k}`, e));
for (const [k, s] of Object.entries(SPRINGS)) root.push(v(`ease-${k}`, s.easing));
for (const [k, n] of Object.entries(T.motion.scale)) root.push(v(`scale-${k}`, n));
for (const [k, px] of Object.entries(T.motion.shift)) root.push(v(`shift-${k}`, `${px}px`));
root.push(v('stagger', `${T.motion.stagger.step}ms`));
for (const [k, o] of Object.entries(T.opacity)) root.push(v(`opacity-${k}`, o));
for (const [k, n] of Object.entries(T.z)) root.push(v(`z-${k}`, n));
root.push('', '  /* shell */');
for (const [k, px] of Object.entries(T.shell)) root.push(v(`shell-${k}`, `${px}px`));
root.push('', '  /* studio shell */');
for (const [k, px] of Object.entries(T.studio)) root.push(v(`studio-${k}`, `${px}px`));

/* Shadow strength input: the alpha of every depth shadow (tokens.mjs depthShadows: sm, md, lg) is multiplied by
   --cs-shadow-strength (1 by default, 0 is flat). Offsets and blur stay as authored, so depth keeps its shape and only
   its weight changes. Component geometry (thumb, thumb-sm) keeps its weight: a switch or slider thumb needs its edge on
   a flat theme too. A depth shadow whose alpha layers the pattern does not find is a build error, never a silent no-op. */
const SHADOW_ALPHA = /oklch\(0 0 0 \/ ([0-9.]+)\)/g;
const shadowRef = (key, shadow) => {
  if (!T.depthShadows.includes(key)) return shadow;
  let layers = 0;
  const out = shadow.replace(SHADOW_ALPHA, (_, a) => {
    layers++;
    return `oklch(0 0 0 / calc(${+a} * var(--${P}-shadow-strength)))`;
  });
  if (layers !== shadow.split(/,(?![^(]*\))/).length)
    throw new Error(
      `elevation ${key}: every layer of a depth shadow must be oklch(0 0 0 / <alpha>)`,
    );
  return out;
};

/**
 * The forced-colours branch (tokens.mjs forcedColors), emitted last in caustic.css. The declarations are important: the
 * palette the user chose wins over a theme an app sets on :root.
 */
const TEXT_FIELD =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"]), textarea, select';
const DRAWS_SHADOW =
  '[class*="shadow-"], [class*="box-shadow:"], [class*="ring-"], [class~="glass"], .cs-glass';
const important = (name, value) => `    --${name}: ${value} !important;`;
const forcedBlock = () => {
  const out = Object.entries(T.forcedColors).map(([name, value]) =>
    important(`${P}-color-${kebab(name)}`, value),
  );
  for (const f of FILLS)
    for (const u of Object.keys(UNDER)) out.push(important(onVar(f, u), T.forcedColors[f]));
  // The neutral fill inside a selected item is the ink of that item; its text is paper (Canvas) there.
  out.push(important(INVERSE_FILL, T.forcedColors['surface-inverse']));
  for (const f of FILLS) out.push(important(inverseFillVar(f), T.forcedColors[f]));
  for (const k of [...T.depthShadows, 'thumb', 'thumb-sm'])
    out.push(important(`${P}-elevation-${k}`, T.forcedDepth));
  return `/* Forced colours (Windows high contrast). The tokens are system colours here (tokens.mjs forcedColors), so a fill, an edge
   or a mark drawn from a token is kept by the browser and follows the palette of the user. */
@media (forced-colors: active) {
  :root, [data-theme] {
${out.join('\n')}
  }
  /* The browser drops every box shadow, and most edges, the ring of a control and the focus band are one. An element that
     draws a shadow opts out, because its colours are already the system's; what is inside it stays forced. */
  :where(${DRAWS_SHADOW}) { forced-color-adjust: none; }
  :where(${DRAWS_SHADOW}) > :where(:not(svg, ${DRAWS_SHADOW})) { forced-color-adjust: auto; }
  /* An app that draws focus with box-shadow: var(--${P}-focus) and no outline would show nothing. Its elements take the outline
     the shadow stands for. The parts of Caustic (data-slot) mark focus themselves, and a text field leaves it to its box. */
  :focus-visible:not([data-slot], ${TEXT_FIELD}) { outline: 2px solid var(--${P}-color-focus-ring) !important; outline-offset: var(--${P}-forced-focus-offset, -1px) !important; }
  ::selection { background: Highlight; color: HighlightText; }
}
`;
};

/** The increased-contrast overrides of a theme as custom-property declarations, as references to primitives like the base themes. */
const moreBlock = (theme) =>
  Object.entries(T.contrastMore[theme])
    .map(([name, spec]) => v(`color-${kebab(name)}`, refSpec(spec)))
    .join('\n');

const themeBlock = (theme) => {
  const out = [];
  out.push('  /* agent spectrum: three category hues */');
  for (const i of [1, 2, 3])
    out.push(v(`spectrum-${i}`, `var(--${P}-color-category-${SPECTRUM[i - 1]})`));
  out.push(`  /* semantic: ${theme} */`);
  for (const [name, spec] of Object.entries(T.themes[theme]))
    out.push(
      v(
        `color-${kebab(name)}`,
        FILLS.includes(name)
          ? `var(--${onVar(name, 'bg')})`
          : name === 'field-edge'
            ? fieldEdgeRef(spec)
            : refSpec(spec),
      ),
    );
  // A tint of the current text colour, for a control that sits on any face (a chip's remove button): alpha lives here.
  out.push(
    v('color-tint-hover', 'color-mix(in oklab, currentColor 12%, transparent)'),
    v('color-tint-pressed', 'color-mix(in oklab, currentColor 20%, transparent)'),
  );
  // Hover and pressed of a toned face: the face moved toward its own ink, so the hue stays (tokens.mjs toneStates).
  for (const [name, [face, ink, step]] of Object.entries(T.toneStates))
    out.push(
      v(
        `color-${name}`,
        `color-mix(in oklab, var(--${P}-color-${ink}) ${pct(step)}, var(--${P}-color-${face}))`,
      ),
    );
  out.push('  /* opaque interaction fills over each surface (see FILLS) */');
  for (const f of FILLS)
    for (const u of Object.keys(UNDER)) out.push(`  --${onVar(f, u)}: ${refOver(theme, f, u)};`);
  out.push(
    '  /* the neutral fill inside a selected item (see inverseFill) */',
    ...inverseFillDecls(),
  );
  for (const [k, s] of Object.entries(T.elevation[theme]))
    out.push(v(`elevation-${k}`, shadowRef(k, s)));
  // A focused text field keeps a quiet edge and adds a soft halo outside it; it never takes the focus band.
  out.push(v('focus-field-halo', `0 0 0 3px var(--${P}-color-focus-field-halo)`));
  out.push(
    v(
      'focus-field',
      `inset 0 0 0 1px var(--${P}-color-focus-field-border), var(--${P}-focus-field-halo)`,
    ),
  );
  out.push(
    // The focus band as a shadow, for an element without a border that cannot take an outline: 1px on the edge of the element
    // (it covers a 1px inset edge listed after it) and 1px outside, the same place as the outline of focus-ring. A shadow never
    // paints on a border, so on a bordered element these are two lines: use focus-ring or shadow-focus there.
    v(
      'focus',
      `inset 0 0 0 1px var(--${P}-color-focus-ring), 0 0 0 1px var(--${P}-color-focus-ring)`,
    ),
  );
  return out.join('\n');
};

// Corner smoothing: progressive enhancement. Where CSS corner-shape exists (Chromium 139+), base.css turns
// rounded corners into squircles. A squircle corner bulges toward the box corner, so it reads smaller than a
// circular arc of the same radius; the radius tokens are scaled up by corner-scale to compensate.
// Without corner-shape (WebKit/WKWebView, Firefox) there is no CSS that draws a squircle and keeps box-shadow, border and
// focus ring on it (a mask or clip-path cuts them). The fallback is the best-fit circular arc instead: a circle of
// 0.57 x the squircle's corner size stays within 0.012 x that size of the superellipse (0.17px at the 12px token,
// measured in WKWebView against Chrome corner-shape). Tokens in that browser are
// therefore scaled by 1.65 x 0.57 = 0.9405, written 0.941; with the nominal radius the arc was up to 0.12 x too round.
// The radius tokens are only correct together with the matching shape, so --cs-corner-shape (squircle or round) is
// emitted next to the scale: plain CSS pairs border-radius: var(--cs-radius-*) with corner-shape: var(--cs-corner-shape).
// Both scales are data (tokens.mjs corner), so @caustic-ui/tokens/theme-input reads the same numbers.
const CORNER_SCALE = T.corner.squircle;
const CORNER_SCALE_FALLBACK = T.corner.round;
const cornerScaled = [
  ...Object.entries(T.radius)
    .filter(([k]) => k !== 'none' && k !== 'full')
    .map(([k, px]) => v(`radius-${k}`, `calc(${px}px * var(--${P}-corner-scale))`)),
  ...Object.entries(T.studio)
    .filter(([k]) => k.includes('radius'))
    .map(([k, px]) => v(`studio-${k}`, `calc(${px}px * var(--${P}-corner-scale))`)),
].join('\n');

// Korean tracking per role: mono keeps its grid, `except` wins, otherwise the first size step the role reaches.
const hangulTracking = ([fam, sz, , , tr], k) => {
  if (fam === 'mono') return tr;
  if (k in T.hangul.except) return T.hangul.except[k];
  return T.hangul.tracking.find(([from]) => sz >= from)[1];
};
const trackingDecls = (fn) =>
  Object.entries(T.type)
    .flatMap(([k, t]) => [
      v(`text-${k}-tracking`, `${fn(t, k)}em`),
      `  --text-${k}--letter-spacing: var(--${P}-text-${k}-tracking);`,
    ])
    .join('\n');
const scopedTailwindThemeDecls = [
  ...Object.keys(T.themes.light).map(
    (name) => `  --color-${kebab(name)}: var(--${P}-color-${kebab(name)});`,
  ),
  `  --color-tint-hover: var(--${P}-color-tint-hover);`,
  `  --color-tint-pressed: var(--${P}-color-tint-pressed);`,
  ...Object.keys(T.toneStates).map((name) => `  --color-${name}: var(--${P}-color-${name});`),
  ...Object.keys(T.elevation.light).map((k) => `  --shadow-${k}: var(--${P}-elevation-${k});`),
  `  --shadow-focus-field: var(--${P}-focus-field);`,
].join('\n');
const fillDecls = (u) =>
  FILLS.flatMap((f) =>
    [`--${P}-color-${kebab(f)}`, `--color-${kebab(f)}`].map(
      (k) => `  ${k}: var(--${onVar(f, u)});`,
    ),
  );
const SURFACE_RULE = Object.entries(UNDER)
  .filter(([, classes]) => classes.length)
  .map(([u, classes]) => {
    const decl = FILLS.flatMap((f) =>
      [`--${P}-color-${kebab(f)}`, `--color-${kebab(f)}`].map(
        (k) => `  ${k}: var(--${onVar(f, u)});`,
      ),
    );
    return `:where(${classes.map((c) => `[class~="${c}"]`).join(', ')}) {\n${decl.join('\n')}\n}`;
  })
  .join('\n');

/* Responsive compact heading scale (tokens.mjs breakpoint.compact, typeCompact): the large roles step down one tier. */
const compactTypeDecls = Object.entries(T.typeCompact)
  .flatMap(([role, target]) => {
    const [fam, sz, lh, w] = T.type[target];
    const lines = [
      `    --${P}-text-${role}: ${w} ${sz}px/${lh}px var(--${P}-font-${fam});`,
      `    --text-${role}: ${sz}px;`,
      `    --text-${role}--line-height: ${lh}px;`,
    ];
    if (T.textIconPair[role] !== T.textIconPair[target])
      lines.push(`    --${P}-icon-${role}: var(--${P}-icon-${T.textIconPair[target]});`);
    return lines;
  })
  .join('\n');

const css = `/* ${T.meta.name} foundation ${T.meta.version} — tokens. Generated; edit packages/ir/src/foundation/tokens.mjs, then run pnpm ir. */
@property --${P}-spin { syntax: '<angle>'; inherits: true; initial-value: 0deg; }
@property --${P}-progress { syntax: '<percentage>'; inherits: false; initial-value: 0%; }

:root {
  color-scheme: light;
${root.join('\n')}

  /* semantic: light */
${themeBlock('light')}
}

@supports (corner-shape: squircle) {
  :root {
${v('corner-scale', CORNER_SCALE)}
${v('corner-shape', 'squircle')}
${cornerScaled}
  }
}

@supports not (corner-shape: squircle) {
  :root {
${v('corner-scale', CORNER_SCALE_FALLBACK)}
${v('corner-shape', 'round')}
${cornerScaled}
  }
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${themeBlock('dark').replace(/^/gm, '  ')}
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
${themeBlock('dark')}
}

/* Element-scoped theme overrides: nested [data-theme="light"] / [data-theme="dark"] containers
   re-bind semantic --cs-* tokens, color-scheme, and Tailwind --color-* / --shadow-* twins locally.
   Zero specificity (:where) lets SURFACE_RULE below override interaction fills on the same element. */
:where([data-theme="light"]) {
  color-scheme: light;
${themeBlock('light')}
}

:where([data-theme="dark"]) {
  color-scheme: dark;
${themeBlock('dark')}
}

:where([data-theme="light"], [data-theme="dark"]) {
  /* primitives again, so tint inputs set on a themed subtree re-resolve there. A primitive an app overrides itself must
     be set on :root and [data-theme] alike (README, "Theme inputs"), or a nested theme re-derives it from the inputs. */
${primitiveDecls.join('\n')}
${scopedTailwindThemeDecls}
}

/* Increased contrast: prefers-contrast: more, or data-contrast="more" as a manual override. Only the hairlines and the
   secondary and tertiary text change (tokens.mjs contrastMore). Placed after the theme blocks so equal specificity resolves by order. */
@media (prefers-contrast: more) {
  :root {
${moreBlock('light')}
  }
  :where([data-theme="light"]) {
${moreBlock('light')}
  }
}

:root[data-contrast="more"] {
${moreBlock('light')}
}

@media (prefers-contrast: more) and (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${moreBlock('dark').replace(/^/gm, '  ')}
  }
}

@media (prefers-color-scheme: dark) {
  :root[data-contrast="more"]:not([data-theme="light"]) {
${moreBlock('dark').replace(/^/gm, '  ')}
  }
}

@media (prefers-contrast: more) {
  :root[data-theme="dark"],
  :where([data-theme="dark"]) {
${moreBlock('dark').replace(/^/gm, '  ')}
  }
}

:root[data-contrast="more"][data-theme="dark"],
:root[data-contrast="more"] :where([data-theme="dark"]) {
${moreBlock('dark')}
}

/* A light subtree inside a manually raised root (a light panel on a dark page) raises with it. */
:root[data-contrast="more"] :where([data-theme="light"]) {
${moreBlock('light')}
}

:root[data-density="compact"] {
${Object.entries(T.size['control-compact'])
  .map(([k, px]) => v(`control-${k}`, `${px}px`))
  .join('\n')}
${Object.entries(T.size['field-compact'])
  .map(([k, px]) => v(`field-${k}`, `${px}px`))
  .join('\n')}
${Object.entries(T.size['row-compact'])
  .map(([k, px]) => v(`row-${k}`, `${px}px`))
  .join('\n')}
${densitySpaceDecls(-2)}
}

/* Spacious density: the space between surfaces grows (cards, columns, sections, turns, section and page insets). Heights
   and the space inside a surface keep their default. */
:root[data-density="spacious"] {
${densitySpaceDecls(2)}
}

/* Desktop density: fields take the control scale (tokens.mjs densityDesktop). Spacing keeps its default. */
:root[data-density="desktop"] {
${Object.entries(T.densityDesktop.field)
  .map(([k, px]) => v(`field-${k}`, `${px}px`))
  .join('\n')}
${Object.entries(T.densityDesktop.component)
  .map(([k, px]) => v(`size-${k}`, `${px}px`))
  .join('\n')}
}

/* Responsive compact heading scale (tokens.mjs breakpoint.compact): large roles step down one tier. */
@media (max-width: ${T.breakpoint.compact}px) {
  :root {
${compactTypeDecls}
  }
}

/* Korean tracking (tokens.mjs hangul). Attribute selectors, so only the elements that carry lang declare these:
   the Korean block on a ko root or subtree, the Latin block on any other lang subtree (an en island inside a ko page).
   Both the --cs- tracking and its Tailwind twin are re-declared, because a custom property inherits its resolved value. */
:where([lang|="${T.hangul.lang}"]) {
${trackingDecls(hangulTracking)}
${Object.keys(T.tracking)
  .flatMap((k) => [v(`tracking-${k}`, '0em'), `  --tracking-${k}: var(--${P}-tracking-${k});`])
  .join('\n')}
}
:where([lang]:not([lang|="${T.hangul.lang}"])) {
${trackingDecls(([, , , , tr]) => tr)}
${Object.entries(T.tracking)
  .flatMap(([k, tr]) => [
    v(`tracking-${k}`, `${tr}em`),
    `  --tracking-${k}: var(--${P}-tracking-${k});`,
  ])
  .join('\n')}
}

/* Surface-relative opaque fills: a surface re-points the interaction fills (and the Tailwind
   --color-* twins) at the composite over itself. Static surface classes only; zero specificity. */
${SURFACE_RULE}
`;

/* ── Emit DTCG JSON ── */
const dtcgColor = ([L, C, h], alpha = 1) => ({
  colorSpace: 'oklch',
  components: [L, C, h],
  alpha,
  hex: hex(toSrgb(L, C, h)),
});
const core = {
  $description: `${T.meta.name} ${T.meta.version} primitives: gray and hue steps`,
  color: {},
};
for (const [name, c] of Object.entries(T.primitives)) {
  const [hue, step] = [name.slice(0, name.lastIndexOf('-')), name.slice(name.lastIndexOf('-') + 1)];
  (core.color[hue] ??= { $description: `primitive ${hue}` })[step] = {
    $type: 'color',
    $value: dtcgColor(c),
  };
}
core.space = Object.fromEntries(
  Object.entries(T.space).map(([k, px]) => [
    k,
    { $type: 'dimension', $value: { value: px, unit: 'px' } },
  ]),
);
core.inset = Object.fromEntries(
  Object.entries(T.inset).map(([k, [y, x]]) => [
    k,
    {
      $type: 'dimension',
      $description: `block ${y}px, inline ${x}px`,
      $value: { value: y, unit: 'px' },
      $extensions: { 'cs.inline': { value: x, unit: 'px' } },
    },
  ]),
);
core.radius = Object.fromEntries(
  Object.entries(T.radius).map(([k, px]) => [
    k,
    { $type: 'dimension', $value: { value: px, unit: 'px' } },
  ]),
);
core.size = {
  control: Object.fromEntries(
    Object.entries(T.size.control).map(([k, px]) => [
      k,
      { $type: 'dimension', $value: { value: px, unit: 'px' } },
    ]),
  ),
  icon: Object.fromEntries(
    Object.entries(T.size.icon).map(([k, px]) => [
      k,
      { $type: 'dimension', $value: { value: px, unit: 'px' } },
    ]),
  ),
};
core.font = {
  family: Object.fromEntries(
    Object.entries(T.font).map(([k, f]) => [
      k,
      { $type: 'fontFamily', $value: f.split(',').map((s) => s.trim().replace(/"/g, '')) },
    ]),
  ),
};
core.typography = Object.fromEntries(
  Object.entries(T.type).map(([k, [fam, sz, lh, w, tr]]) => [
    k,
    {
      $type: 'typography',
      $value: {
        fontFamily: `{font.family.${fam}}`,
        fontSize: { value: sz, unit: 'px' },
        lineHeight: lh / sz,
        fontWeight: w,
        letterSpacing: { value: tr, unit: 'em' },
      },
    },
  ]),
);
core.measure = Object.fromEntries(
  Object.entries(T.measure).map(([k, ch]) => [
    k,
    { $type: 'dimension', $value: { value: Number.parseFloat(ch), unit: 'ch' } },
  ]),
);
core.pageWidth = Object.fromEntries(
  Object.entries(T.pageWidth).map(([k, rem]) => [
    k,
    { $type: 'dimension', $value: { value: Number.parseFloat(rem), unit: 'rem' } },
  ]),
);
core.shell = Object.fromEntries(
  Object.entries(T.shell).map(([k, px]) => [
    k,
    { $type: 'dimension', $value: { value: px, unit: 'px' } },
  ]),
);
core.duration = Object.fromEntries(
  Object.entries(T.motion.duration).map(([k, ms]) => [
    k,
    { $type: 'duration', $value: { value: ms, unit: 'ms' } },
  ]),
);
core.blur = Object.fromEntries(
  Object.entries(T.blur).map(([k, px]) => [
    k,
    { $type: 'dimension', $value: { value: px, unit: 'px' } },
  ]),
);

/** DTCG reference for a primitive spec: {color.<hue>.<step>}, or an inline value when white, black or an alpha is involved. */
function dtcgRef(spec) {
  const p = parse(spec);
  if (p.name === 'white' || p.name === 'black')
    return { colorSpace: 'oklch', components: [p.name === 'white' ? 1 : 0, 0, 0], alpha: p.alpha };
  const i = p.name.lastIndexOf('-');
  const [hue, step] = [p.name.slice(0, i), p.name.slice(i + 1)];
  return p.alpha < 1
    ? { ...core.color[hue][step].$value, alpha: p.alpha }
    : `{color.${hue}.${step}}`;
}
const semantic = (theme) => {
  const out = { $description: `${T.meta.name} ${T.meta.version} semantic tokens — ${theme}` };
  for (const [name, spec] of Object.entries(T.themes[theme])) {
    // Names split at the first hyphen (text-secondary → text.secondary, bg → bg.$root).
    const i = name.indexOf('-');
    const [group, key] = i < 0 ? [name, '$root'] : [name.slice(0, i), name.slice(i + 1)];
    out[group] ??= {};
    out[group][key] = {
      $type: 'color',
      $value: dtcgRef(spec),
      ...(semanticUse[name] ? { $description: semanticUse[name] } : {}),
    };
  }
  return out;
};

const padCol = (s, n) => String(s).padEnd(n);

// A build writes each dist file; --check builds the same text and lists the files whose committed copy differs, so a source or
// version change that was not rebuilt fails the check.
export function runTokenBuild(options = {}) {
  const checkOnly = Boolean(options.checkOnly);
  const verbose = Boolean(options.verbose);

  if (rampOrderErrors.length) {
    for (const e of rampOrderErrors) process.stderr.write(`ramp order: ${e}\n`);
    throw new Error(
      `${rampOrderErrors.length} ramp step(s) out of order in tokens.mjs (gray and hues).`,
    );
  }

  for (const r of results.filter((res) => !res.pass || verbose))
    process.stdout.write(
      `${!r.pass && r.warn ? 'WARN' : r.pass ? 'ok  ' : 'FAIL'} ${padCol(r.theme, 6)} ${padCol(r.fg, 22)} on ${padCol(r.bg, 34)} ${r.ratio.toFixed(2).padStart(6)} ≥ ${r.min}\n`,
    );
  if (verbose) {
    process.stdout.write(
      `contrast: ${results.length - failures}/${results.length} rules pass (${results.filter((r) => r.warn && !r.pass).length} design-over-contrast warnings) across ${MODES.length} themes (${Object.keys(T.primitives).length} primitives, ${Object.keys(T.themes.light).length} semantic colors)\n`,
    );
    for (const [k, s] of Object.entries(SPRINGS))
      process.stdout.write(
        `spring ${k}: settle ${s.ms} ms, linear() ${s.points} points, ${s.easing.length} chars\n`,
      );
  }
  if (failures) {
    process.stderr.write(`${failures} contrast rule(s) failed.\n`);
    return { ok: false, stale: [], written: 0 };
  }

  const hueSweep = runHueSweep();
  if (hueSweep.below.length || verbose) {
    const hard = hueSweep.below.filter((b) => !b.warn).length;
    process.stdout.write(
      `hue sweep: ${hueSweep.below.length} of ${hueSweep.pairs} contrast pairs fall below their minimum at some tint (${hard} hard rules, ${hueSweep.below.length - hard} design-over-contrast); see hueSweep in contrast.json\n`,
    );
  }

  const stale = [];
  const emitted = new Set();
  const emit = (name, text) => {
    emitted.add(name);
    const path = join(dist, name);
    if (!checkOnly) writeFileSync(path, text);
    else if (!existsSync(path) || readFileSync(path, 'utf8') !== text) stale.push(name);
  };
  {
    if (!checkOnly) mkdirSync(dist, { recursive: true });
    const base = readFileSync(join(foundationDir, 'base.css'), 'utf8');
    emit('caustic.tokens.css', css);
    emit('caustic.css', `${css}\n${base}\n${forcedBlock()}`);
    emit('tokens.core.json', JSON.stringify(core, null, 2));
    emit('tokens.light.json', JSON.stringify(semantic('light'), null, 2));
    emit('tokens.dark.json', JSON.stringify(semantic('dark'), null, 2));
    const report = { version: T.meta.version, hueSweep, results, toneStates: toneStateReport() };
    emit('contrast.json', JSON.stringify(report, null, 2));
    emit('contrast.js', `window.CS_CONTRAST = ${JSON.stringify(report)};\n`);
    const {
      meta,
      grayLight,
      grayDark,
      hues,
      primitives,
      semantic: semanticPairs,
      themes,
      space,
      spaceCanonical,
      spaceSemantic,
      spaceRoles,
      spaceRoleScale,
      surfaceRatios,
      surfaceRatioInset,
      densitySteps,
      surfaceInsetScale,
      stroke,
      inset,
      radius,
      size,
      font,
      fontHref,
      suitFontHref,
      hangulUnicodeRange,
      hangul,
      type,
      iconTextRatio,
      textIconPair,
      iconOnlyPair,
      weight,
      tracking,
      measure,
      pageWidth,
      elevation,
      blur,
      motion,
      opacity,
      z,
      breakpoint,
      shell,
      studio,
      corner,
      typeCompact,
      tintInputs,
      depthShadows,
      toneStates,
      toneStateSteps,
    } = T;
    const resolved = {};
    for (const theme of MODES) {
      resolved[theme] = {};
      for (const name of Object.keys(themes[theme])) {
        const spec = specOf(theme, name);
        resolved[theme][name] = { hex: hex(toSrgb(...primitive(spec))), alpha: parse(spec).alpha };
      }
    }
    // sRGB hex of every primitive, for display next to the OKLCH source values.
    const primitiveHex = Object.fromEntries(
      Object.entries(primitives).map(([name, c]) => [name, hex(toSrgb(...c))]),
    );
    const source = {
      semanticUse,
      semanticGroups,
      semanticGroupOf: Object.fromEntries(
        Object.keys(themes.light).map((n) => [n, semanticGroupOf(n)]),
      ),
      meta,
      grayLight,
      grayDark,
      hues,
      primitives,
      primitiveHex,
      semantic: semanticPairs,
      themes,
      resolved,
      space,
      spaceCanonical,
      spaceSemantic,
      spaceRoles,
      spaceRoleScale,
      surfaceRatios,
      surfaceRatioInset,
      densitySteps,
      surfaceInsetScale,
      // Density level → CSS variable (without the prefix) → px (the theme editor's five levels).
      densitySpace: Object.fromEntries(T.densityLevels.map((l) => [l, T.densitySpaceVars(l)])),
      stroke,
      inset,
      radius,
      size,
      font,
      fontHref,
      suitFontHref,
      hangulUnicodeRange,
      hangul,
      type,
      iconTextRatio,
      textIconPair,
      iconOnlyPair,
      weight,
      tracking,
      measure,
      pageWidth,
      elevation,
      blur,
      motion: {
        ...motion,
        uiDuration: Object.fromEntries(UI_DURATIONS.map((k) => [k, motion.duration[k]])),
        loopDuration: Object.fromEntries(
          Object.keys(motion.duration)
            .filter((k) => LOOPS.has(k))
            .map((k) => [k, motion.duration[k]]),
        ),
        springs: Object.fromEntries(
          Object.entries(motion.spring).map(([k, s]) => [
            k,
            {
              stiffness: s.stiffness,
              damping: s.damping,
              ms: SPRINGS[k].ms,
              easing: SPRINGS[k].easing,
            },
          ]),
        ),
      },
      opacity,
      z,
      breakpoint,
      shell,
      studio,
      corner,
      typeCompact,
      tintInputs,
      depthShadows,
      toneStates,
      toneStateSteps,
    };
    emit('tokens.js', `window.CS_TOKENS = ${JSON.stringify(source)};\n`);
    emit(
      'tokens.mjs',
      `export default ${JSON.stringify({ ...source, contrastRules: T.contrastRules }, null, 2)};\n`,
    );
    emit(
      'tokens.d.mts',
      `/** The Caustic token source (values, scales, themes). Generated by packages/ir/src/emitters/token-engine.mjs. Do not edit. */\ndeclare const tokens: { readonly [group: string]: unknown };\nexport default tokens;\n`,
    );
    emit('theme.css', tailwindTheme());
    emit('allowlist.json', JSON.stringify(allowlist(), null, 2));
    emit('tw-merge.json', JSON.stringify(twMergeScales(), null, 2));
    if (!checkOnly)
      process.stdout.write(
        'wrote dist/caustic.css, caustic.tokens.css, theme.css, allowlist.json, tw-merge.json, tokens.{core,light,dark}.json, tokens.{js,mjs,d.mts}, contrast.{json,js}\n',
      );
  }
  // A file the build no longer makes would still ship in the package.
  if (checkOnly && existsSync(dist))
    for (const name of readdirSync(dist))
      if (!name.startsWith('.') && !emitted.has(name)) stale.push(`${name} (not built)`);
  if (stale.length) {
    process.stderr.write(
      `dist is stale (${stale.join(', ')}). Run \`pnpm ir\`, delete the files that are not built, and commit packages/tokens/dist.\n`,
    );
    return { ok: false, stale, written: 0 };
  }
  if (checkOnly) process.stdout.write('tokens:check: dist is up to date\n');
  return { ok: true, stale: [], written: emitted.size };
}

/* ── Tailwind 4 theme ──────────────────────────────────────────────────
   Every Tailwind namespace is reset, then re-declared from Caustic tokens
   only. A utility that is not backed by a token generates no CSS, which the
   gateway reports as a non-token class. Colors point at --cs-* variables so
   themes and the live accent hue keep working at runtime. */
const TONE_NAMES = ['success', 'warning', 'danger', 'info'];
/** The pale fills that are a face: a control or a tag drawn by one of these has no other boundary. */
const FORCED_FACES = [
  'surface-muted',
  ...TONE_NAMES.map((tone) => `${tone}-wash`),
  ...T.categoryHues.map((hue) => `category-${hue}-face`),
];
/** The text colours that are only ever written on ink. */
const FORCED_ON_INK = [
  'text-inverse',
  'text-inverse-secondary',
  ...TONE_NAMES.map((tone) => `${tone}-on`),
];
const FORCED_EDGE = `  @media (forced-colors: active) {
    &:not(:focus-visible) { outline: 1px solid var(--${P}-color-border-strong); outline-offset: var(--${P}-forced-edge-offset, -1px); }
    &:is(:disabled, [aria-disabled="true"], [data-disabled]) { outline-color: var(--${P}-color-text-disabled); }
  }`;
/**
 * Increased contrast (prefers-contrast: more, or data-contrast="more"): a pale fill is close to 1.2:1 against the page, so what
 * must be seen by its fill alone, a control or a chosen item, draws a line inside its edge (border-strong is 3:1 there).
 */
const CONTROL = ':is(button, a, [role="button"])';
const RESTING = ':not(:focus-visible, :disabled, [aria-disabled="true"], [data-disabled])';
const moreEdge = (at) => {
  const line = `outline: 1px solid var(--${P}-color-border-strong); outline-offset: -1px;`;
  return `  @media (forced-colors: none) {
    @media (prefers-contrast: more) { &${at} { ${line} } }
    :where(:root[data-contrast="more"]) &${at} { ${line} }
  }`;
};
/** Inside a highlighted item paper is the highlight and ink is the text on it, whatever the tone. */
const forcedSelectedDecls = Object.entries(T.forcedColors)
  .filter(([name]) => !/^(category|syntax|terminal|track|control)-|-on$/.test(name))
  .flatMap(([name, role]) => {
    // The fill of the item itself stays the highlight; everything else drawn on it is the text of the highlight.
    const inside =
      name === 'fill-selected' || role === 'Canvas'
        ? 'Highlight'
        : role === 'transparent'
          ? role
          : 'HighlightText';
    return [`--${P}-color-${kebab(name)}`, `--color-${kebab(name)}`].map(
      (prop) => `    ${prop}: ${inside};`,
    );
  })
  .join('\n');
const FORCED_SELECTED = `  @media (forced-colors: active) {
    &, & * { forced-color-adjust: none; }
    & * { --${P}-forced-focus-offset: initial; }
    background-color: Highlight !important; background-image: none !important; color: HighlightText !important; --${P}-forced-focus-offset: -4px;
${forcedSelectedDecls}
    &:focus-visible { outline: 2px solid HighlightText !important; outline-offset: -4px !important; }
  }`;

function tailwindTheme() {
  const L = [];
  const add = (k, val) => L.push(`  --${k}: ${val};`);
  L.push(
    `/* ${T.meta.name} ${T.meta.version} — Tailwind 4 theme. Generated by packages/ir/src/emitters/token-engine.mjs. Do not edit. */`,
  );
  L.push('@theme {');
  for (const ns of [
    'color',
    'radius',
    'spacing',
    'shadow',
    'inset-shadow',
    'drop-shadow',
    'text-shadow',
    'font',
    'text',
    'tracking',
    'leading',
    'blur',
    'breakpoint',
    'ease',
    'animate',
    'container',
    'perspective',
  ])
    L.push(`  --${ns}-*: initial;`);
  L.push('', '  /* color: semantic tokens only (primitives are not exposed) */');
  for (const name of Object.keys(T.themes.light))
    add(`color-${kebab(name)}`, `var(--${P}-color-${kebab(name)})`);
  add('color-tint-hover', `var(--${P}-color-tint-hover)`);
  add('color-tint-pressed', `var(--${P}-color-tint-pressed)`);
  for (const name of Object.keys(T.toneStates)) add(`color-${name}`, `var(--${P}-color-${name})`);
  L.push('', '  /* radius */');
  for (const k of Object.keys(T.radius)) add(`radius-${k}`, `var(--${P}-radius-${k})`);
  add('radius-window', `var(--${P}-studio-window-radius)`);
  add('radius-panel', `var(--${P}-studio-panel-radius)`);
  add('radius-toolbar', `var(--${P}-studio-toolbar-radius)`);
  add('radius-toolbar-item', `var(--${P}-studio-toolbar-item-radius)`);
  add('radius-toast', `var(--${P}-studio-toast-radius)`);
  L.push('', '  /* spacing: 1px multiplier (names are pixels) + named tokens */');
  add('spacing', '1px');
  for (const k of Object.keys(T.spaceSemantic)) add(`spacing-${k}`, `var(--${P}-${k})`);
  // Friction-free semantic spacing aliases: gap-xs…gap-5xl and p-card, p-panel, py-section, py-section-lg, px-page.
  for (const k of Object.keys(T.spaceSemantic)) {
    if (k.startsWith('gap-')) add(`spacing-${k.slice(4)}`, `var(--${P}-${k})`);
    else if (k.startsWith('pad-') && !k.startsWith('pad-control-'))
      add(`spacing-${k.slice(4)}`, `var(--${P}-${k})`);
  }
  // Space roles: gap-header-body, p-dialog. Roles that reuse a surface padding already have their alias above, and
  // two-axis roles (cell, bubble) are the static utilities below: a --spacing-cell would add a second padding rule.
  for (const [role, spec] of Object.entries(T.spaceRoles))
    if (!('pad' in spec) && !('x' in spec)) add(`spacing-${role}`, `var(--${P}-space-${role})`);
  // PageContainer insets and the widest gap of the card layouts.
  for (const k of Object.keys(T.spaceFollowers))
    if (k.startsWith('container-') || k.startsWith('layout-'))
      add(`spacing-${k}`, `var(--${P}-${k})`);
  // Density steps: px-step-12 is 12 and narrows in compact density.
  for (const k of Object.keys(T.densitySteps)) add(`spacing-step-${k}`, `var(--${P}-step-${k})`);
  // p-surface: the inset the surface states (surface-inset-<px> sets it), the card inset outside one.
  add('spacing-surface', `var(--${P}-pad-card)`);
  for (const k of Object.keys(T.size.row)) add(`spacing-row-${k}`, `var(--${P}-row-${k})`);
  for (const k of Object.keys(T.size['row-compact']))
    add(`spacing-row-compact-${k}`, `var(--${P}-row-compact-${k})`);
  for (const [k] of Object.entries(T.inset)) {
    add(`spacing-inset-${k}-x`, `var(--${P}-inset-${k}-x)`);
    add(`spacing-inset-${k}-y`, `var(--${P}-inset-${k}-y)`);
  }
  for (const k of Object.keys(T.size.control))
    add(`spacing-control-${k}`, `var(--${P}-control-${k})`);
  for (const k of Object.keys(T.size.field)) add(`spacing-field-${k}`, `var(--${P}-field-${k})`);
  for (const k of Object.keys(T.size['control-compact']))
    add(`spacing-control-compact-${k}`, `var(--${P}-control-compact-${k})`);
  for (const k of Object.keys(T.size['field-compact']))
    add(`spacing-field-compact-${k}`, `var(--${P}-field-compact-${k})`);
  for (const k of Object.keys(T.size.icon)) add(`spacing-icon-${k}`, `var(--${P}-icon-${k})`);
  // size-icon-body beside text-body; size-icon-only-body in an icon-only button.
  for (const [name] of iconPairs) add(`spacing-${name}`, `var(--${P}-${name})`);
  for (const k of Object.keys(T.size.component)) add(`spacing-${k}`, `var(--${P}-size-${k})`);
  add('spacing-hit', `var(--${P}-hit-min)`);
  for (const k of Object.keys(T.shell)) add(`spacing-shell-${k}`, `var(--${P}-shell-${k})`);
  for (const k of Object.keys(T.studio))
    if (!k.includes('radius')) add(`spacing-studio-${k}`, `var(--${P}-studio-${k})`);
  L.push('', '  /* typography */');
  for (const k of Object.keys(T.font)) add(`font-${k}`, `var(--${P}-font-${k})`);
  for (const [k, [, sz, lh, w]] of Object.entries(T.type)) {
    add(`text-${k}`, `${sz}px`);
    add(`text-${k}--line-height`, `${lh}px`);
    add(`text-${k}--letter-spacing`, `var(--${P}-text-${k}-tracking)`);
    add(`text-${k}--font-weight`, `${w}`);
  }
  for (const k of Object.keys(T.tracking)) add(`tracking-${k}`, `var(--${P}-tracking-${k})`);
  // font-emphasis: the weight of emphasis inside body text.
  for (const k of Object.keys(T.weight)) add(`font-weight-${k}`, `var(--${P}-weight-${k})`);
  for (const k of Object.keys(T.measure)) add(`container-measure-${k}`, `var(--${P}-measure-${k})`);
  for (const k of Object.keys(T.pageWidth)) add(`container-page-${k}`, `var(--${P}-page-${k})`);
  L.push('', '  /* depth, blur, motion */');
  for (const k of Object.keys(T.elevation.light)) add(`shadow-${k}`, `var(--${P}-elevation-${k})`);
  add('shadow-focus-field', `var(--${P}-focus-field)`);
  for (const k of Object.keys(T.blur)) add(`blur-${k}`, `var(--${P}-blur-${k})`);
  // Durations and curves for transitions; springs (move only) are named with the curves. Tailwind 4 reads duration-* from
  // --transition-duration-*, so the names must be spelt that way.
  for (const k of [...UI_DURATIONS, ...Object.keys(SPRINGS)])
    add(`transition-duration-${k}`, `var(--${P}-duration-${k})`);
  for (const k of [...Object.keys(T.motion.easing), ...Object.keys(SPRINGS)])
    add(`ease-${k}`, `var(--${P}-ease-${k})`);
  add('default-transition-duration', `var(--${P}-duration-swift)`);
  add('default-transition-timing-function', `var(--${P}-ease-out)`);
  for (const [k, px] of Object.entries(T.breakpoint)) add(`breakpoint-${k}`, `${px}px`);
  add('animate-orb', `cs-spin var(--${P}-duration-orb) linear infinite`);
  add('animate-shimmer', `cs-shimmer var(--${P}-duration-shimmer) linear infinite`);
  add('animate-spinner', `cs-rot var(--${P}-duration-spin) linear infinite`);
  add(
    'animate-indeterminate',
    `cs-indet var(--${P}-duration-indeterminate) var(--${P}-ease-out) infinite`,
  );
  add('animate-slide', `cs-slide var(--${P}-duration-slide) linear infinite`);
  // Agent scanning a region: a glow band sweeping down a 200%-tall gradient.
  add('animate-scan', `cs-scan var(--${P}-duration-scan) var(--${P}-ease-out) infinite`);
  // Presets (motion v2). Enter and exit take their offset and scale from the --cs-enter-* variables set by the modifiers.
  add('animate-enter', `cs-enter var(--${P}-duration-swift) var(--${P}-ease-out) backwards`);
  add('animate-exit', `cs-exit var(--${P}-duration-quick) var(--${P}-ease-in) both`);
  add('animate-enter-dialog', `cs-enter var(--${P}-duration-base) var(--${P}-ease-out) backwards`);
  add(
    'animate-enter-panel',
    `cs-enter var(--${P}-duration-gentle) var(--${P}-ease-drawer) backwards`,
  );
  add('animate-exit-panel', `cs-exit var(--${P}-duration-swift) var(--${P}-ease-in) both`);
  add('animate-collapse-open', `cs-collapse-open var(--${P}-duration-base) var(--${P}-ease-out)`);
  add(
    'animate-collapse-close',
    `cs-collapse-close var(--${P}-duration-swift) var(--${P}-ease-standard) forwards`,
  );
  add('animate-rise', `cs-rise var(--${P}-duration-swift) var(--${P}-ease-out) backwards`);
  add('animate-pop', `cs-pop var(--${P}-duration-snappy) var(--${P}-ease-snappy) backwards`);
  // Live step (Stepper): a glint that runs along the grooves (each groove with its own
  // delay), and the particles of the default live mark (breathe, orbit). Loops: only where the spec sets flags.motionLoop.
  add('animate-glint', `cs-glint var(--${P}-duration-orb) var(--${P}-ease-in-out) infinite`);
  add('animate-breathe', `cs-breathe var(--${P}-duration-orb) var(--${P}-ease-in-out) infinite`);
  add('animate-orbit', `cs-rot var(--${P}-duration-shimmer) linear infinite`);
  L.push('  @keyframes cs-rot { to { transform: rotate(360deg); } }');
  L.push(
    '  @keyframes cs-scan { from { background-position: 0 100%; } to { background-position: 0 -100%; } }',
  );
  L.push(
    '  @keyframes cs-indet { from { transform: translateX(-100%); } to { transform: translateX(300%); } }',
  );
  L.push('  @keyframes cs-slide { to { background-position: -200% 0; } }');
  // Enter and exit move with transform, so they compose with the translate/scale properties (centring, press). Exits run at
  // about 60% of the enter on the in curve; a collapse closes a little longer (swift) on standard.
  L.push(
    `  @keyframes cs-enter { from { opacity: 0; transform: translate(var(--${P}-enter-x, 0), var(--${P}-enter-y, 0)) scale(var(--${P}-enter-scale, 1)); } }`,
  );
  L.push(
    `  @keyframes cs-exit { to { opacity: 0; transform: translate(var(--${P}-enter-x, 0), var(--${P}-enter-y, 0)) scale(var(--${P}-enter-scale, 1)); } }`,
  );
  L.push(
    `  @keyframes cs-collapse-open { from { height: 0; padding-block: 0; opacity: 0; } to { height: var(--${P}-collapse-height, var(--radix-accordion-content-height, var(--radix-collapsible-content-height, auto))); } }`,
  );
  L.push(
    `  @keyframes cs-collapse-close { from { height: var(--${P}-collapse-height, var(--radix-accordion-content-height, var(--radix-collapsible-content-height, auto))); } to { height: 0; padding-block: 0; opacity: 0; } }`,
  );
  L.push(
    `  @keyframes cs-rise { from { opacity: 0; transform: translateY(var(--${P}-shift-enter)); } }`,
  );
  L.push('  @keyframes cs-pop { from { opacity: 0; transform: scale(0.6); } }');
  L.push('  @keyframes cs-glint { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }');
  L.push(
    '  @keyframes cs-breathe { 0%, 100% { opacity: 0.35; transform: scale(0.75); } 50% { opacity: 1; transform: scale(1); } }',
  );
  L.push('}', '');
  // Two-axis space roles: one name, the utility picks the axis (p-cell is y then x, px-cell and py-cell one axis, pt-, pb-,
  // ps- and pe-cell one side). Tailwind sorts utilities by property, so one side wins over an axis and an axis over p-. There
  // is no pl- or pr-: ps- and pe- are the same sides and also turn with the text direction.
  L.push(
    '/* Two-axis space roles: p-, px-, py-, pt-, pb-, ps- and pe- utilities over --cs-space-<role>-x and -y */',
  );
  for (const role of twoAxisRoles) {
    const x = `var(--${P}-space-${role}-x)`;
    const y = `var(--${P}-space-${role}-y)`;
    L.push(
      `@utility p-${role} { padding: ${y} ${x}; }`,
      `@utility px-${role} { padding-inline: ${x}; }`,
      `@utility py-${role} { padding-block: ${y}; }`,
      `@utility pt-${role} { padding-top: ${y}; }`,
      `@utility pb-${role} { padding-bottom: ${y}; }`,
      `@utility ps-${role} { padding-inline-start: ${x}; }`,
      `@utility pe-${role} { padding-inline-end: ${x}; }`,
    );
  }
  L.push(
    '',
    '/* Surface insets: the padding p-surface and the ratio roles of a surface with that inset, for everything inside it.',
    '   The number is the default size; the inset and its ratios follow data-density together. */',
  );
  for (const inset of T.surfaceInsets) {
    const own = `var(--${P}-surface-inset-${inset}`;
    const roles = Object.keys(T.surfaceRatios).map((role) => `--spacing-${role}: ${own}-${role});`);
    L.push(`@utility surface-inset-${inset} { --spacing-surface: ${own}); ${roles.join(' ')} }`);
  }
  L.push('');
  L.push(`/* Caustic utilities: materials, agent signature, focus policy */
@utility glass {
  /* Solid floating surface (the name is historical): flat fill + one elevation shadow. No blur, no hairline, no specular. */
  position: relative;
  background: var(--${P}-material, var(--${P}-color-surface-raised));
  box-shadow: var(--${P}-shadow, var(--${P}-elevation-md));
  /* The ring of an avatar presence dot inside takes the material, not the page surface. */
  --${P}-focus-offset: var(--${P}-material, var(--${P}-color-surface-raised));
}
@utility glass-ultrathin { --${P}-material: var(--${P}-color-surface); }
@utility glass-thin { --${P}-material: var(--${P}-color-surface); }
@utility glass-thick { --${P}-material: var(--${P}-color-surface-raised); }
@utility glass-shadow-* { --${P}-shadow: --value(--shadow-*); }
/* A selected item: the ink fill with paper text, no edge. Descendants invert with it:
   text roles, the ink pair (a check box or tick inside reads paper on ink) and the strong border are re-pointed,
   in both the --${P}-color-* and the Tailwind --color-* names. Muted text is an opaque mix of paper into ink. */
@utility selected {
  background-color: var(--${P}-color-surface-inverse); background-image: none; color: var(--${P}-color-text-inverse);
  --${P}-focus-offset: var(--${P}-color-surface-inverse);
${[
  ['text', inkMix(100)],
  ['text-secondary', inkMix(72)],
  ['text-tertiary', inkMix(64)],
  ['text-placeholder', inkMix(64)],
]
  .flatMap(([k, to]) => [`  --${P}-color-${k}: ${to};`, `  --color-${k}: ${to};`])
  .join('\n')}
  /* controls inside (checks, ticks, boxes) read the Tailwind twins; the raw --${P}-color-* stay, so a swatch that shows a
     token's colour as content keeps the real colour */
${[
  ['surface-inverse', inkMix(100)],
  ['text-inverse', `var(--${P}-color-surface-inverse)`],
  ['border-strong', inkMix(40)],
  ['surface', `var(--${P}-color-surface-inverse)`],
]
  .map(([k, to]) => `  --color-${k}: ${to};`)
  .join('\n')}
  /* the interaction fills inside a selected item are composited over the ink */
${fillDecls('surface-inverse').join('\n')}
  /* neutral faces inside (a soft badge or button, a key cap, a field) take the neutral fill of the ink. The interaction fills
     follow by surface name, because a face with a surface class reads the ones of that surface */
${NEUTRAL_FACES.map((u) => `  --color-${u}: var(--${INVERSE_FILL});`).join('\n')}
${FILLS.flatMap((f) =>
  [
    ['surface', onVar(f, 'surface-inverse')],
    ...NEUTRAL_FACES.map((u) => [u, inverseFillVar(f)]),
  ].map(([u, to]) => `  --${onVar(f, u)}: var(--${to});`),
).join('\n')}
  /* A hued tag without a fill (Badge and Chip outline) has no colour that reads on the ink of both themes, so inside it takes the
     solid of its tone or category and the text made for it, and a quiet part of the tag (a count) takes that text too. Under the
     pointer a filled tag gets lighter: a tint of its own dark text would take the text under 4.5:1. Outside, these names are not
     set and the tag keeps its own edge, text and tint. */
${TONE_NAMES.flatMap((tone) => [
  `  --${P}-outline-${tone}-fill: var(--${P}-color-${tone}-solid);`,
  `  --${P}-outline-${tone}-text: var(--${P}-color-${tone}-on);`,
]).join('\n')}
${T.categoryHues
  .flatMap((hue) => [
    `  --${P}-outline-category-${hue}-fill: var(--${P}-color-category-${hue});`,
    `  --${P}-outline-category-${hue}-text: color-mix(in oklab, var(--${P}-color-category-${hue}-ink) ${INVERSE_CATEGORY_INK}%, black);`,
  ])
  .join('\n')}
  --${P}-outline-quiet: currentcolor; --${P}-outline-shimmer: color-mix(in oklab, currentcolor 64%, transparent);
  --${P}-outline-hover: color-mix(in oklab, var(--${P}-color-control-thumb) 12%, transparent);
  --${P}-outline-pressed: color-mix(in oklab, var(--${P}-color-control-thumb) 20%, transparent);
  ${inverseOutlineEdge('transparent')}
  ${inverseSolidEdge(inkMix(INVERSE_SOLID_EDGE))}
  /* A focused control or field inside marks itself with paper. The item keeps its own: it lies on the page. */
  & > * { ${inverseFocusRing(inkMix(INVERSE_FOCUS))} ${inverseFocusField(inkMix(16), inkMix(16))} }
  /* In increased contrast the edges of the theme are ink on ink here, so they turn to paper. */
  @media (forced-colors: none) {
    @media (prefers-contrast: more) { & > * { ${inverseMore} } }
    :where(:root[data-contrast="more"]) & > * { ${inverseMore} }
  }
  /* The highlight can be as dark as the ink: focus on the item stands off it, and focus on a control inside is paper. So is the
     line around a neutral face, whose fill is the ink itself there, and GrayText is not made for ink: a disabled label is a mix
     of paper into it. A checked control is filled with paper, so its focus line stands off it. The text of a category is ink there
     and so is its mark, so a category tag is filled with paper, as its pale face is. */
  @media (forced-colors: active) {
${T.categoryHues.map((hue) => `    --${P}-outline-category-${hue}-fill: Canvas; --${P}-outline-category-${hue}-text: CanvasText;`).join('\n')}
    --${P}-outline-hover: initial; --${P}-outline-pressed: initial;
    &, & * { forced-color-adjust: none; }
    &:focus-visible { outline-offset: 2px; }
    & * { --${P}-color-focus-ring: Canvas; --color-focus-ring: Canvas; }
    & [aria-checked="true"]:focus-visible { outline-offset: 2px; }
    & > * { ${inverseEdges('Canvas')} ${inverseOutlineEdge('Canvas')} ${inverseSolidEdge('Canvas')} ${inverseFocusField('Canvas', 'Canvas')} --${P}-color-text-disabled: ${inkMix(64)}; --color-text-disabled: ${inkMix(64)}; }
  }
}
/* High contrast, the part a token cannot carry (in forced colours the tokens themselves are system colours, caustic.css). Outside
   forced colours and increased contrast none of these rules exists. In forced colours a fill says what is chosen and a line
   says where the keyboard is; in increased contrast the fills of the theme stay and each takes a line inside its edge.
   contrast-selected: a chosen item is the system highlight. The quiet fill of the theme is not a colour the user has, so the item
   inverts with everything inside it, and a focus line lies inside the highlight. bg-fill-selected carries it; the class is
   for an item whose choice is drawn another way. */
@utility contrast-selected {
${moreEdge(RESTING)}
${FORCED_SELECTED}
}
@utility bg-fill-selected {
${moreEdge(RESTING)}
${FORCED_SELECTED}
}
/* contrast-cursor: the item the arrow keys stand on, when its hover fill is the only mark. It wins over the edge
   that the fill of the item draws (a danger wash). */
@utility contrast-cursor {
${moreEdge('')}
  @media (forced-colors: active) { outline: 2px solid var(--${P}-color-focus-ring) !important; outline-offset: var(--${P}-forced-focus-offset, -2px) !important; }
}
/* contrast-edge: a face that stands apart only by its fill draws its edge. The pale fills carry it themselves (below), so a class
   is needed only for another fill. A bar too thin for a line inside sets --${P}-forced-edge-offset: 0px. */
@utility contrast-edge {
${moreEdge(CONTROL + RESTING)}
${FORCED_EDGE}
}
${FORCED_FACES.map((name) => `@utility bg-${name} {\n${moreEdge(CONTROL + RESTING)}\n${FORCED_EDGE}\n}`).join('\n')}
/* A status fill is a face with its own label, but yellow and green are under 3:1 on a light page. */
${TONE_NAMES.map((tone) => `@utility bg-${tone}-solid {\n${moreEdge(CONTROL + RESTING)}\n}`).join('\n')}
/* contrast-keep: a colour that is the content (a preview of a theme, a sample of a stroke) is shown as it is. */
@utility contrast-keep { @media (forced-colors: active) { &, & * { forced-color-adjust: none; } } }
/* A mark filled with the text colour (a dot, a stop glyph) keeps its fill. */
@utility bg-current { @media (forced-colors: active) { forced-color-adjust: none; } }
/* Text on ink: the browser lays a plate of the page colour behind forced text, and paper text on that plate is gone. The focus
   band of an ink control stands off it, because the highlight can be as dark as the ink. */
${FORCED_ON_INK.map(
  (name) =>
    `@utility text-${name} { @media (forced-colors: active) { &, & * { forced-color-adjust: none; } &:focus-visible { outline-offset: 2px; } } }`,
).join('\n')}
@utility orb {
  --orb: 14px; --orb-hole: 3.4px;
  width: var(--orb); height: var(--orb); border-radius: var(--${P}-radius-full); flex: none; background: var(--${P}-spectrum-conic); animation: cs-spin var(--${P}-duration-orb) linear infinite;
  -webkit-mask: radial-gradient(circle, transparent var(--orb-hole), #000 calc(var(--orb-hole) + .5px));
  mask: radial-gradient(circle, transparent var(--orb-hole), #000 calc(var(--orb-hole) + .5px));
  @media (forced-colors: active) { forced-color-adjust: none; background: currentColor; }
}
@utility orb-sm { --orb: 12px; --orb-hole: 2.8px; }
@utility orb-lg { --orb: 28px; --orb-hole: 9px; }
@utility orb-dot { --orb: 8px; -webkit-mask: none; mask: none; animation-duration: var(--${P}-duration-agent); }
@utility shimmer {
  color: var(--${P}-shimmer-rest, var(--${P}-color-text-tertiary));
  background: linear-gradient(90deg, var(--${P}-shimmer-rest, var(--${P}-color-text-tertiary)) 0 35%, var(--${P}-shimmer-peak, var(--${P}-color-text)) 50%, var(--${P}-shimmer-rest, var(--${P}-color-text-tertiary)) 65% 100%);
  background-size: 260% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
  animation: cs-shimmer var(--${P}-duration-shimmer) linear infinite;
}
/* Motion presets. Scale and translate are their own properties in Tailwind 4, so a transition list names them (or uses
   transition-control). press only moves when the user allows motion: the media query, or an app that sets
   data-motion="reduce" on the root for its own setting. Reduced motion is otherwise global (base.css). Nothing scales or
   moves on hover (no lift).  */
/* Colour and opacity change on quick/out; scale and translate (press release) settle on the spring, so a release
   eases back instead of snapping. press and press-sm take the press-in itself on swift/out (the transition of the state
   being entered applies). The lists follow the property order. */
@utility transition-control {
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, box-shadow, opacity, scale, translate;
  transition-duration: var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-spring), var(--${P}-duration-spring);
  transition-timing-function: var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-spring), var(--${P}-ease-spring);
}
/* A switch thumb: travel and the press widening take the snappy spring (critically damped, no overshoot); its colour
   changes on quick/out like every other control colour. */
@utility transition-thumb {
  transition-property: translate, width, background-color;
  transition-duration: var(--${P}-duration-snappy), var(--${P}-duration-snappy), var(--${P}-duration-quick);
  transition-timing-function: var(--${P}-ease-snappy), var(--${P}-ease-snappy), var(--${P}-ease-out);
}
@utility press {
  @media (prefers-reduced-motion: no-preference) {
    :root:not([data-motion="reduce"]) &:active:not(:disabled, [aria-disabled="true"], [data-disabled], :has(:is(button, a, input, [role="button"]):active)) { scale: var(--${P}-scale-press); }
    &:is(.transition-control):active { transition-duration: var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-swift), var(--${P}-duration-spring); transition-timing-function: var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-spring); }
  }
}
@utility press-sm {
  @media (prefers-reduced-motion: no-preference) {
    :root:not([data-motion="reduce"]) &:active:not(:disabled, [aria-disabled="true"], [data-disabled], :has(:is(button, a, input, [role="button"]):active)) { scale: var(--${P}-scale-press-sm); }
    &:is(.transition-control):active { transition-duration: var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-quick), var(--${P}-duration-swift), var(--${P}-duration-spring); transition-timing-function: var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-out), var(--${P}-ease-spring); }
  }
}
@utility enter-scale { --${P}-enter-scale: var(--${P}-scale-enter); }
@utility enter-from-side {
  &[data-side=bottom] { --${P}-enter-y: calc(var(--${P}-shift-enter) * -1); }
  &[data-side=top] { --${P}-enter-y: var(--${P}-shift-enter); }
  &[data-side=left] { --${P}-enter-x: var(--${P}-shift-enter); }
  &[data-side=right] { --${P}-enter-x: calc(var(--${P}-shift-enter) * -1); }
}
@utility enter-up { --${P}-enter-y: var(--${P}-shift-enter); }
@utility enter-from-end { --${P}-enter-x: 100%; &:dir(rtl) { --${P}-enter-x: -100%; } }
@utility enter-from-start { --${P}-enter-x: -100%; &:dir(rtl) { --${P}-enter-x: 100%; } }
@utility enter-from-bottom { --${P}-enter-y: 100%; }
@utility stagger { animation-delay: calc(min(var(--${P}-stagger-index, 0), ${T.motion.stagger.max}) * var(--${P}-stagger)); }
/* Collapse without a Radix height variable: the content stays mounted, the grid row opens. */
@utility reveal {
  display: grid; grid-template-rows: 0fr;
  transition-property: grid-template-rows, opacity, visibility;
  transition-duration: var(--${P}-duration-base);
  transition-timing-function: var(--${P}-ease-out);
  opacity: 0; visibility: hidden;
  &:is([data-state=open], [data-open=true]) { grid-template-rows: 1fr; opacity: 1; visibility: visible; }
  & > * { min-height: 0; overflow: hidden; }
}
@utility spectrum-fill { background: var(--${P}-spectrum-conic); @media (forced-colors: active) { forced-color-adjust: none; background: currentColor; } }
@utility spectrum-line { background: var(--${P}-spectrum-linear); background-size: 200% 100%; }
/* The focus band of a control: one 2px line on the edge of the element, half inside and half outside. An outline paints over
   a border and an inset edge, so the two never show as two lines, and it survives forced colours. */
@utility focus-ring { outline: 2px solid var(--${P}-color-focus-ring); outline-offset: -1px; }
/* The same band under the shadow name. It is an outline too, because a shadow cannot cover a border: the border would split the
   band into two lines. The style is important, so outline-none on the same element (the usual partner of a focus shadow)
   does not take the band away whatever the order of the classes. The shadow of the element itself stays. */
@utility shadow-focus { outline: 2px solid var(--${P}-color-focus-ring); outline-style: solid !important; outline-offset: -1px; }
@utility focus-field { box-shadow: var(--${P}-focus-field); }
@utility checker {
  background-color: var(--${P}-color-surface);
  background-image: conic-gradient(var(--${P}-color-surface-muted) 25%, transparent 0 50%, var(--${P}-color-surface-muted) 0 75%, transparent 0);
  background-size: 8px 8px;
}
@utility canvas-grid {
  background-color: var(--${P}-color-bg-sunken);
  background-image: radial-gradient(var(--${P}-color-border-strong) 1px, transparent 1.2px); background-size: 20px 20px;
}
@utility scrollbar-none { scrollbar-width: none; &::-webkit-scrollbar { display: none; } }
`);
  return L.join('\n');
}

// Named theme scales for tailwind-merge, so conflicting Caustic utilities resolve (last wins).
function twMergeScales() {
  const fullTheme = tailwindTheme();
  const cutoff = fullTheme.indexOf('/* Caustic utilities:');
  const theme = cutoff > 0 ? fullTheme.slice(0, cutoff) : fullTheme;
  const names = (ns) => [
    ...new Set(
      [...theme.matchAll(new RegExp(`--${ns}-([a-z0-9-]+):`, 'g'))]
        .map((m) => m[1])
        .filter((n) => !n.includes('--')),
    ),
  ];
  return {
    spacing: names('spacing'),
    text: names('text'),
    radius: names('radius'),
    // shadow-focus is a utility of its own (an outline), but stays in the group so that a later shadow-none still removes it.
    shadow: [...names('shadow'), 'focus'],
    blur: names('blur'),
    color: names('color'),
    container: names('container'),
    duration: names('transition-duration'),
    ease: names('ease'),
    animate: names('animate'),
    // font-emphasis: without it tailwind-merge reads the name as a font family and drops font-ui beside it.
    fontWeight: Object.keys(T.weight),
    // p-cell, px-cell, pb-cell …: padding utilities with no spacing value, merged as p, px, pb and so on.
    twoAxisInsets: twoAxisRoles,
    // surface-inset-<px>: one surface states one inset, the last one wins.
    surfaceInsets: T.surfaceInsets.map(String),
  };
}

// Numeric scales the gateway accepts for numeric utilities (p-3, z-40, opacity-42). Durations are named (durationNames).
function allowlist() {
  return {
    spacingSteps: Object.keys(T.space).map(Number),
    durations: Object.values(T.motion.duration),
    durationNames: [...UI_DURATIONS, ...Object.keys(T.motion.spring)],
    zIndex: Object.values(T.z),
    opacity: [0, 100, ...Object.values(T.opacity).map((o) => Math.round(o * 100))],
    fontWeights: ['normal', 'medium', ...Object.keys(T.weight)],
    arbitraryPx: ['0.5px', '1px', '1.5px', '2px'],
    semanticColors: [
      ...Object.keys(T.themes.light).map(kebab),
      'tint-hover',
      'tint-pressed',
      ...Object.keys(T.toneStates),
    ],
    textRoles: Object.keys(T.type),
    radii: [...Object.keys(T.radius), 'window', 'panel', 'toolbar', 'toolbar-item', 'toast'],
  };
}

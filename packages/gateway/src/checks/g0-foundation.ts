// G0 · Foundation integrity. Runs once per gate invocation; a failure stops every other gate.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  RADIUS_TOKENS,
  SIZE_SCALE_ORDER,
  SPACE_CANONICAL_PX,
  SPACE_ROLES,
} from '@caustic-ui/catalog';
import type { Collector } from '../report.ts';
import { reactSrc, root, tokensDist } from '../paths.ts';
import { tokenIndex } from '../tokens.ts';
import { colorContrast } from './color-language.ts';
import { twCompiler } from '../tw.ts';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function getProp(obj: unknown, key: string): unknown {
  return isRecord(obj) && Object.hasOwn(obj, key) ? obj[key] : undefined;
}

function numberMap(v: unknown): Record<string, number> | null {
  if (!isRecord(v)) return null;
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(v)) {
    if (typeof val !== 'number') return null;
    out[k] = val;
  }
  return out;
}

function numberArray(v: unknown): number[] | null {
  if (!Array.isArray(v) || !v.every((x): x is number => typeof x === 'number')) return null;
  return v;
}

/** Extract the body of a CSS rule block matching `selector { ... }`. */
function cssBlock(css: string, selector: string): string | null {
  const i = css.indexOf(selector);
  if (i < 0) return null;
  const open = css.indexOf('{', i);
  if (open < 0) return null;
  let depth = 0;
  for (let j = open; j < css.length; j++) {
    if (css[j] === '{') depth++;
    else if (css[j] === '}' && --depth === 0) return css.slice(open + 1, j);
  }
  return null;
}

const INVALID_OPENTYPE_RE = /["'](cv\d{2})["']/g;

function checkMonotonicLadder(
  c: Collector,
  label: string,
  map: Record<string, number> | null,
  order: readonly string[],
): void {
  if (!map) {
    c.fail({
      gate: 'G0',
      check: 'G0-G1 geometry-ladders',
      message: `Missing or invalid "${label}" scale in packages/ir/src/foundation/tokens.mjs.`,
    });
    return;
  }
  let prevKey: string | null = null;
  let prevVal = Number.NEGATIVE_INFINITY;
  for (const key of order) {
    const val = map[key];
    if (val === undefined) {
      c.fail({
        gate: 'G0',
        check: 'G0-G1 geometry-ladders',
        message: `${label}.${key} is missing from packages/ir/src/foundation/tokens.mjs.`,
      });
      continue;
    }
    if (val <= prevVal) {
      c.fail({
        gate: 'G0',
        check: 'G0-G1 geometry-ladders',
        message: `${label} ladder is not strictly monotonic: ${prevKey} (${prevVal}) -> ${key} (${val}).`,
        expected: `> ${prevVal}`,
        actual: String(val),
      });
    }
    prevKey = key;
    prevVal = val;
  }
}

/* G0-C1 · Tone state faces keep their tone (#152). For each toned face in each theme, the token build measures face,
   hover and pressed as drawn (gamut-mapped sRGB back to OKLCH, contrast.json toneStates). A state passes when its hue is
   within 6° of the face, its chroma is at least 0.6 × the face chroma, and hover moves lightness by at least 0.015, so
   the change can be seen. These three numbers are fixed. A neutral overlay fails: it has no chroma. */
const TONE_STATE_HUE_MAX = 6;
const TONE_STATE_CHROMA_KEEP = 0.6;
const TONE_STATE_HOVER_L_MIN = 0.015;

type Oklch = readonly [l: number, c: number, h: number];
function oklch(v: unknown): Oklch | null {
  if (!Array.isArray(v) || v.length !== 3) return null;
  const items: readonly unknown[] = v;
  const [l, c, h] = items;
  return typeof l === 'number' && typeof c === 'number' && typeof h === 'number' ? [l, c, h] : null;
}

export interface ToneStateHit {
  where: string;
  message: string;
  expected: string;
  actual: string;
}

/** The faces that must carry hover and pressed states: every status solid and wash, and every category face. */
const TONED_FACE_RE = /^((success|warning|danger|info)-(solid|wash)|category-[a-z]+-face)$/;

/** G0-C1 over the toneStates list of contrast.json: one hit per state that loses its face's hue, chroma or visibility,
 *  and one per toned face of the theme (`themeTokens`, the semantic names) that a measured theme does not list. */
export function toneStateHits(
  report: unknown,
  themeTokens: readonly string[] = [],
): ToneStateHit[] {
  const list = getProp(report, 'toneStates');
  if (!Array.isArray(list) || list.length === 0)
    return [
      {
        where: 'packages/tokens/dist/contrast.json',
        message: 'contrast.json has no toneStates; the tone state faces are not measured.',
        expected: 'toneStates for every toned face and theme',
        actual: 'missing',
      },
    ];
  const hits: ToneStateHit[] = [];
  const measured = new Set(
    list.map((e) => `${String(getProp(e, 'theme'))} · ${String(getProp(e, 'face'))}`),
  );
  const themes = [...new Set(list.map((e) => String(getProp(e, 'theme'))))];
  for (const theme of themes)
    for (const face of themeTokens.filter((n) => TONED_FACE_RE.test(n)))
      if (!measured.has(`${theme} · ${face}`))
        hits.push({
          where: `${theme} · ${face}`,
          message: `${face} (${theme}) has no hover and pressed state faces; it would take a neutral overlay.`,
          expected: `${face}-hover and ${face}-pressed in toneStates`,
          actual: 'missing',
        });
  for (const entry of list) {
    const theme = String(getProp(entry, 'theme'));
    const face = String(getProp(entry, 'face'));
    const values = getProp(entry, 'oklch');
    const f = oklch(getProp(values, 'face'));
    const where = `${theme} · ${face}`;
    if (!f) {
      hits.push({ where, message: `${where}: no face value.`, expected: '[L, C, h]', actual: '—' });
      continue;
    }
    for (const state of ['hover', 'pressed'] as const) {
      const s = oklch(getProp(values, state));
      const name = `${face}-${state}`;
      if (!s) {
        hits.push({
          where,
          message: `${name} (${theme}) has no value.`,
          expected: '[L, C, h]',
          actual: '—',
        });
        continue;
      }
      const dh = Math.abs(s[2] - f[2]) % 360;
      const hue = Math.min(dh, 360 - dh);
      if (hue > TONE_STATE_HUE_MAX)
        hits.push({
          where,
          message: `${name} (${theme}) turns the hue by ${hue.toFixed(1)}°.`,
          expected: `≤ ${TONE_STATE_HUE_MAX}°`,
          actual: `${hue.toFixed(1)}°`,
        });
      if (s[1] < TONE_STATE_CHROMA_KEEP * f[1])
        hits.push({
          where,
          message: `${name} (${theme}) loses chroma: ${s[1].toFixed(4)} against ${f[1].toFixed(4)} on the face (it reads gray).`,
          expected: `≥ ${(TONE_STATE_CHROMA_KEEP * f[1]).toFixed(4)}`,
          actual: s[1].toFixed(4),
        });
      if (state === 'hover' && Math.abs(s[0] - f[0]) < TONE_STATE_HOVER_L_MIN)
        hits.push({
          where,
          message: `${name} (${theme}) moves lightness by ${Math.abs(s[0] - f[0]).toFixed(4)}; the hover cannot be seen.`,
          expected: `≥ ${TONE_STATE_HOVER_L_MIN}`,
          actual: Math.abs(s[0] - f[0]).toFixed(4),
        });
    }
  }
  return hits;
}

/** The text of a failed child process: its stdout, else its message (execFileSync throws an Error that carries stdout). */
function failureOutput(e: unknown): string {
  const stdout = typeof e === 'object' && e !== null && 'stdout' in e ? e.stdout : undefined;
  const message = typeof e === 'object' && e !== null && 'message' in e ? e.message : undefined;
  return String(stdout || message).slice(0, 2000);
}

/** Tailwind utilities that take a spacing value: `<prefix>-<role>` exists for every space role. */
const SPACING_PREFIXES = [
  'p',
  'px',
  'py',
  'pt',
  'pr',
  'pb',
  'pl',
  'ps',
  'pe',
  'm',
  'mx',
  'my',
  'mt',
  'mr',
  'mb',
  'ml',
  'ms',
  'me',
  'gap',
  'gap-x',
  'gap-y',
  'space-x',
  'space-y',
  'w',
  'h',
  'size',
  'min-w',
  'max-w',
  'min-h',
  'max-h',
  'inline',
  'block',
  'min-inline',
  'max-inline',
  'min-block',
  'max-block',
  'inset',
  'inset-x',
  'inset-y',
  'top',
  'right',
  'bottom',
  'left',
  'start',
  'end',
  'basis',
  'indent',
  'scroll-m',
  'scroll-p',
  'translate-x',
  'translate-y',
  'border-spacing',
] as const;

/**
 * A space role named like an existing utility suffix silently rewrites that utility: role `grid` made
 * `inline-grid` also set `inline-size: var(--spacing-grid)`. For every `<prefix>-<role>`, the compiled CSS
 * may only contain rules that read the role's spacing variable, or for a two-axis role (p-cell) its axis variables.
 */
export function spaceRoleUtilityClashes(
  roles: readonly string[],
  build: (candidates: string[]) => string,
): string[] {
  const names = roles.flatMap((role) =>
    SPACING_PREFIXES.map((prefix) => ({ role, candidate: `${prefix}-${role}` })),
  );
  // One build for all names, with its rules filed by class: a build per name reads the whole CSS again each time.
  const rulesOf = new Map<string, string[]>();
  for (const rule of build(names.map((n) => n.candidate)).match(/[^{}]+\{[^{}]*\}/g) ?? []) {
    const selector = rule.slice(0, rule.indexOf('{'));
    for (const [, name = ''] of selector.matchAll(/\.([\w-]+)/g))
      rulesOf.set(name, [...(rulesOf.get(name) ?? []), rule]);
  }
  return names.flatMap(({ role, candidate }) => {
    const foreign = (rulesOf.get(candidate) ?? []).find(
      (rule) =>
        !rule.includes(`--spacing-${role}`) &&
        !rule.includes(`--cs-space-${role}-x`) &&
        !rule.includes(`--cs-space-${role}-y`),
    );
    return foreign === undefined ? [] : [`${candidate} already means: ${foreign.trim()}`];
  });
}

const COMMENT_RE = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

/**
 * G0-S3 · A custom property that component source reads without a fallback and nothing declares. CSS drops the whole
 * declaration in silence: a role renamed from `bezel` to `tray` left `var(--spacing-bezel)` behind and the inner panel lost
 * its corners. Declared means set in the token CSS or in component source; --radix-* is set by Radix at run time.
 */
export function undefinedCssVars(
  sources: readonly { rel: string; text: string }[],
  tokenCss: readonly string[],
): string[] {
  const code = sources.map((src) => ({ rel: src.rel, text: src.text.replace(COMMENT_RE, '') }));
  const declared = new Set(
    [...tokenCss, ...code.map((src) => src.text)].flatMap((text) =>
      Array.from(text.matchAll(/(--[\w-]+)(?:['"`]?\]?\s*:|['"`]\s*,)/g), (m) => m[1] ?? ''),
    ),
  );
  return code.flatMap(({ rel, text }) =>
    Array.from(text.matchAll(/var\((--[\w-]*\w)\)/g), (m) => m[1] ?? '')
      .filter((name) => !declared.has(name) && !name.startsWith('--radix-'))
      .map((name) => `${rel}: ${name}`),
  );
}

export async function g0(c: Collector): Promise<void> {
  // 1. Contrast gate and build integrity: read-only --check must succeed (never mutate dist/ during static checks).
  try {
    execFileSync(process.execPath, [join(root, 'packages/tokens/src/build.mjs'), '--check'], {
      stdio: 'pipe',
    });
  } catch (e) {
    const out = failureOutput(e);
    const isStale = out.includes('dist is stale');
    c.fail({
      gate: 'G0',
      check: isStale ? 'dist-stale' : 'contrast',
      message: isStale
        ? 'packages/tokens/dist is out of date with packages/ir/src/foundation/tokens.mjs.'
        : 'Token build failed (contrast rule or token error).',
      actual: out,
      fix: 'Fix packages/ir/src/foundation/tokens.mjs and run pnpm ir; components cannot be gated on a broken or stale foundation.',
    });
    return;
  }

  // G0-S2 · Space role names never collide with an existing Tailwind utility (`inline-grid`, `inline-block` …).
  {
    const tw = await twCompiler();
    for (const clash of spaceRoleUtilityClashes(SPACE_ROLES, (names) => tw.build(names))) {
      c.fail({
        gate: 'G0',
        check: 'G0-S2 space-role-clash',
        message: `Space role name collides with a Tailwind utility: ${clash}`,
        fix: 'Rename the space role in packages/ir/src/foundation/tokens.mjs (spaceRoles) and run pnpm ir.',
      });
    }
  }

  // G0-S3 · Every custom property the components read exists.
  {
    const sources = readdirSync(reactSrc, { recursive: true, encoding: 'utf8' })
      .filter((rel) => /\.(?:tsx?|css)$/.test(rel))
      .map((rel) => ({ rel, text: readFileSync(join(reactSrc, rel), 'utf8') }));
    const tokenCss = ['caustic.css', 'theme.css'].map((f) =>
      readFileSync(join(tokensDist, f), 'utf8'),
    );
    for (const missing of undefinedCssVars(sources, tokenCss)) {
      c.fail({
        gate: 'G0',
        check: 'G0-S3 undefined-css-var',
        message: `A component reads a custom property that nothing declares: ${missing}`,
        fix: 'Use the current token or role name; after a rename, change every var() that reads it.',
      });
    }
  }

  const t = await tokenIndex();
  // 2. Naming: every semantic color is group.role in kebab-case and maps into theme.css.
  const theme = readFileSync(join(tokensDist, 'theme.css'), 'utf8');
  for (const name of t.colors) {
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name))
      c.fail({
        gate: 'G0',
        check: 'token-naming',
        message: `Semantic color "${name}" is not kebab-case.`,
      });
    if (!theme.includes(`--color-${name.replace('.', '-')}:`))
      c.fail({
        gate: 'G0',
        check: 'theme-coverage',
        message: `theme.css does not expose ${name}.`,
      });
  }
  // 3. Semantic layer references primitives only.
  for (const [mode, tokens] of Object.entries(t.raw.themes))
    for (const [name, spec] of Object.entries(tokens)) {
      if (
        !/^(gray|gray-light|gray-dark|green|yellow|coral|blue|purple|cobalt|teal|orange|pink)-\d+(\/[\d.]+)?$|^(white|black)\/[\d.]+$|^=[a-z][a-z0-9-]*$/.test(
          spec,
        )
      )
        c.fail({
          gate: 'G0',
          check: 'semantic-refs',
          message: `${mode}.${name} = "${spec}" does not reference a ramp step, white or black with alpha, or another semantic token.`,
        });
    }
  // 4. Concentric studio chain: window - inset = panel; toolbar - 4 = toolbar-item.
  const s = t.studio;
  // A missing token makes the difference NaN (as undefined arithmetic did before), so the chain fails and names the rule.
  const chain: [string, number, number | undefined][] = [
    [
      'window - inset = panel',
      (s['window-radius'] ?? Number.NaN) - (s['window-inset'] ?? Number.NaN),
      s['panel-radius'],
    ],
    [
      'toolbar - 4 = toolbar-item',
      (s['toolbar-radius'] ?? Number.NaN) - 4,
      s['toolbar-item-radius'],
    ],
  ];
  for (const [label, got, want] of chain)
    if (got !== want)
      c.fail({
        gate: 'G0',
        check: 'concentric-chain',
        message: `Concentric rule broken: ${label}.`,
        expected: String(want),
        actual: String(got),
      });
  // 5. G0-S1 · Spatial scale integrity: strictly increasing integer space steps, canonical ladder, semantic membership.
  const spaceMap = numberMap(getProp(t.raw, 'space'));
  const spaceCanonical = numberArray(getProp(t.raw, 'spaceCanonical'));
  const spaceSemantic = numberMap(getProp(t.raw, 'spaceSemantic'));
  if (!spaceMap) {
    c.fail({
      gate: 'G0',
      check: 'G0-S1 space-scale',
      message: 'packages/ir/src/foundation/tokens.mjs is missing the numeric space scale.',
    });
  } else {
    const spaceEntries = Object.entries(spaceMap).toSorted((a, b) => Number(a[0]) - Number(b[0]));
    let prev = Number.NEGATIVE_INFINITY;
    const spaceValues = new Set<number>();
    for (const [k, v] of spaceEntries) {
      if (!Number.isInteger(v) || v < 0)
        c.fail({
          gate: 'G0',
          check: 'G0-S1 space-scale',
          message: `space["${k}"] = ${v} is not a non-negative integer.`,
        });
      if (v <= prev)
        c.fail({
          gate: 'G0',
          check: 'G0-S1 space-scale',
          message: `space steps are not strictly increasing at "${k}" (${v} <= ${prev}).`,
        });
      prev = v;
      spaceValues.add(v);
    }
    const canonicalToCheck = spaceCanonical ?? [...SPACE_CANONICAL_PX];
    let prevCan = Number.NEGATIVE_INFINITY;
    for (const step of canonicalToCheck) {
      if (!Number.isInteger(step) || step <= prevCan)
        c.fail({
          gate: 'G0',
          check: 'G0-S1 space-scale',
          message: `spaceCanonical is not strictly increasing integers at ${step}.`,
        });
      if (!spaceValues.has(step))
        c.fail({
          gate: 'G0',
          check: 'G0-S1 space-scale',
          message: `Canonical space step ${step} is missing from space.`,
        });
      prevCan = step;
    }
    for (const required of SPACE_CANONICAL_PX) {
      if (!spaceValues.has(required))
        c.fail({
          gate: 'G0',
          check: 'G0-S1 space-scale',
          message: `Required Polar canonical space step ${required} is missing from space.`,
        });
    }
    if (!spaceSemantic) {
      c.fail({
        gate: 'G0',
        check: 'G0-S1 space-scale',
        message: 'packages/ir/src/foundation/tokens.mjs is missing numeric spaceSemantic.',
      });
    } else {
      for (const [name, px] of Object.entries(spaceSemantic)) {
        if (!spaceValues.has(px))
          c.fail({
            gate: 'G0',
            check: 'G0-S1 space-scale',
            message: `spaceSemantic["${name}"] = ${px}px is not a member of space.`,
            fix: 'Set every semantic space token to an existing step in space.',
          });
      }
    }
  }

  // 6. G0-T1 · Typography floor (12px min), integer line-heights, and [lang|="ko"] tracking coverage.
  const tokensCssPath = join(tokensDist, 'caustic.tokens.css');
  const tokensCss = existsSync(tokensCssPath) ? readFileSync(tokensCssPath, 'utf8') : '';
  const koBlock =
    cssBlock(tokensCss, ':where([lang|="ko"])') ?? cssBlock(tokensCss, '[lang|="ko"]');
  if (koBlock === null) {
    c.fail({
      gate: 'G0',
      check: 'G0-T1 type-floor',
      where: 'packages/tokens/dist/caustic.tokens.css',
      message: 'Missing [lang|="ko"] tracking block in caustic.tokens.css.',
    });
  }
  for (const [role, [fam, sz, lh]] of Object.entries(t.type)) {
    if (fam !== 'mono') {
      if (sz < 12)
        c.fail({
          gate: 'G0',
          check: 'G0-T1 type-floor',
          message: `type.${role} fontSize ${sz}px violates the 12px minimum floor.`,
          expected: '>= 12',
          actual: String(sz),
        });
      if (!Number.isInteger(lh) || lh <= sz)
        c.fail({
          gate: 'G0',
          check: 'G0-T1 type-floor',
          message: `type.${role} lineHeight ${lh} must be an integer greater than fontSize (${sz}).`,
          expected: `integer > ${sz}`,
          actual: String(lh),
        });
      if (koBlock !== null && !koBlock.includes(`--cs-text-${role}-tracking:`))
        c.fail({
          gate: 'G0',
          check: 'G0-T1 type-floor',
          where: 'packages/tokens/dist/caustic.tokens.css',
          message: `[lang|="ko"] block does not declare --cs-text-${role}-tracking.`,
          fix: 'Ensure hangul tracking in packages/ir/src/emitters/token-engine.mjs (run pnpm ir) emits tracking for every non-mono type role.',
        });
    }
  }

  // 7. G0-T2 · Base stylesheet must not contain invalid Inter OpenType tags (cv11, etc.).
  const baseCssPath = join(root, 'packages/ir/src/foundation/base.css');
  const baseCss = readFileSync(baseCssPath, 'utf8');
  for (const m of baseCss.matchAll(INVALID_OPENTYPE_RE)) {
    const tag = m[1] ?? m[0];
    c.fail({
      gate: 'G0',
      check: 'G0-T2 opentype-tags',
      where: 'packages/ir/src/foundation/base.css',
      actual: m[0],
      message: `Invalid Inter OpenType tag "${tag}" in base.css (Geist does not define ${tag}).`,
      fix: 'Remove Inter-specific cvNN tags from font-feature-settings in base.css.',
    });
  }

  // 8. G0-G1 · Geometry ladders strictly monotonic (radius, control, field, row) and --cs-hit-min >= 24.
  checkMonotonicLadder(c, 'radius', t.raw.radius, RADIUS_TOKENS);
  checkMonotonicLadder(c, 'size.control', t.raw.size.control, SIZE_SCALE_ORDER);
  checkMonotonicLadder(c, 'size.field', t.raw.size.field, SIZE_SCALE_ORDER.slice(0, 4));
  checkMonotonicLadder(c, 'size.row', numberMap(getProp(t.raw.size, 'row')), SIZE_SCALE_ORDER);
  const hitMin = t.raw.size['hit-min'];
  if (typeof hitMin !== 'number' || hitMin < 24) {
    c.fail({
      gate: 'G0',
      check: 'G0-G1 geometry-ladders',
      message: `size["hit-min"] (${hitMin}px) must be at least 24px (WCAG 2.2 target size minimum).`,
      expected: '>= 24',
      actual: String(hitMin),
    });
  }
  const hitCssMatch = tokensCss.match(/--cs-hit-min\s*:\s*(\d+(?:\.\d+)?)px/);
  if (!hitCssMatch || Number(hitCssMatch[1]) < 24) {
    c.fail({
      gate: 'G0',
      check: 'G0-G1 geometry-ladders',
      where: 'packages/tokens/dist/caustic.tokens.css',
      message: `--cs-hit-min must be declared and >= 24px in caustic.tokens.css.`,
      expected: '>= 24px',
      actual: hitCssMatch ? `${hitCssMatch[1]}px` : 'missing',
    });
  }

  // 9. G0-C1 · Tone state faces keep their tone: hue, chroma and a visible hover step (contrast.json toneStates).
  const contrastPath = join(tokensDist, 'contrast.json');
  const report: unknown = existsSync(contrastPath)
    ? JSON.parse(readFileSync(contrastPath, 'utf8'))
    : null;
  for (const h of toneStateHits(report, Object.keys(t.raw.themes.light ?? {})))
    c.fail({
      gate: 'G0',
      check: 'G0-C1 tone-state',
      where: h.where,
      message: h.message,
      expected: h.expected,
      actual: h.actual,
      fix: 'Tone state faces mix the face toward its own ink (toneStates in packages/ir/src/foundation/tokens.mjs); never paint a neutral fill on a toned face. Run pnpm ir.',
    });

  // 10. Colour language color.slot-contrast: slot contrast pairs (warnings unless contrastBlocking in src/color-language.json).
  colorContrast(c);
}

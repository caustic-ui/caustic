// G0 · Foundation integrity. Runs once per gate invocation; a failure stops every other gate.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RADIUS_TOKENS, SIZE_SCALE_ORDER, SPACE_CANONICAL_PX } from '@caustic-ui/catalog';
import type { Collector } from '../report.ts';
import { root, tokensDist } from '../paths.ts';
import { tokenIndex } from '../tokens.ts';
import { colorContrast } from './color-language.ts';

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

/** The text of a failed child process: its stdout, else its message (execFileSync throws an Error that carries stdout). */
function failureOutput(e: unknown): string {
  const stdout = typeof e === 'object' && e !== null && 'stdout' in e ? e.stdout : undefined;
  const message = typeof e === 'object' && e !== null && 'message' in e ? e.message : undefined;
  return String(stdout || message).slice(0, 2000);
}

export async function g0(c: Collector): Promise<void> {
  // 1. Contrast gate and build integrity: rebuilding must succeed and leave dist unchanged.
  const before =
    readFileSync(join(tokensDist, 'caustic.css'), 'utf8') +
    readFileSync(join(tokensDist, 'theme.css'), 'utf8');
  try {
    execFileSync(process.execPath, [join(root, 'packages/tokens/src/build.mjs')], {
      stdio: 'pipe',
    });
  } catch (e) {
    c.fail({
      gate: 'G0',
      check: 'contrast',
      message: 'Token build failed (contrast rule or token error).',
      actual: failureOutput(e),
      fix: 'Fix packages/ir/src/foundation/tokens.mjs and run pnpm ir; components cannot be gated on a broken foundation.',
    });
    return;
  }
  const after =
    readFileSync(join(tokensDist, 'caustic.css'), 'utf8') +
    readFileSync(join(tokensDist, 'theme.css'), 'utf8');
  if (before !== after)
    c.warn({
      gate: 'G0',
      check: 'dist-stale',
      message:
        'dist/ was out of date and has been rebuilt from packages/ir/src/foundation/tokens.mjs (run pnpm ir). Commit the rebuilt files.',
    });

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
  checkMonotonicLadder(
    c,
    'size.row',
    numberMap(getProp(t.raw.size, 'row')),
    SIZE_SCALE_ORDER.slice(1),
  );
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

  // 9. Colour language CL7: slot contrast pairs (warnings unless contrastBlocking in src/color-language.json).
  colorContrast(c);
}

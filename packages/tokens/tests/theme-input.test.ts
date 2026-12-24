// The theme input model (@caustic-ui/tokens/theme-input) and token-engine invariants:
// validation, exported stylesheet, share link, pure OKLCH contrast math, and generated CSS guarantees.
//   pnpm exec tsx --test packages/tokens/tests/theme-input.test.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import contrast from '../dist/contrast.json' with { type: 'json' };
import {
  CORNER_DEFAULT,
  DEFAULT_THEME,
  FONT_LIBRARY,
  HEADING_WEIGHTS,
  RANGE,
  TYPE_FLOOR,
  cleanFileName,
  colourVars,
  decodeTheme,
  densitySizes,
  densitySpace,
  encodeTheme,
  evaluatePairContrast,
  evaluateThemeContrast,
  exportCss,
  isDefaultTheme,
  sameInputs,
  sanitizeTheme,
  iconPairs,
  sharedVars,
  textSteps,
} from '@caustic-ui/tokens/theme-input';

const state = sanitizeTheme({
  light: { paperHue: 85, paperChroma: 10, inkHue: 262, inkChroma: 40, depth: 60 },
  dark: { paperHue: 262, paperChroma: 6, inkHue: 262, inkChroma: 40, depth: 140 },
  hues: { coral: 20 },
  corner: 8,
  uiFont: { source: 'library', family: 'Inter' },
  monoFont: {
    source: 'upload',
    family: 'Code',
    files: [{ name: 'Code-Var.woff2', weight: 0, style: 'normal' }],
  },
  scale: 104,
  headingWeight: 500,
  density: -1,
  appearance: 'both',
});

/** The density level a share query reads as. */
const linkDensity = (query: string): number => decodeTheme(new URLSearchParams(query)).density;

/** The icon pairs of a theme at a type scale. */
const pairsAt = (scale: number) => iconPairs(textSteps(sanitizeTheme({ scale })));

void describe('theme input', () => {
  void it('reads the medium radius and type floor from the tokens', () => {
    assert.equal(CORNER_DEFAULT, 14);
    assert.equal(TYPE_FLOOR, 12);
  });

  void it('clamps every input into RANGE and rejects banned 600 weight', () => {
    assert.deepEqual(HEADING_WEIGHTS, [0, 400, 500, 600]);
    const clamped = sanitizeTheme({
      light: { paperChroma: 99, inkChroma: -4, depth: 999, paperHue: 725 },
      corner: 99,
      scale: 10,
      density: 9,
      headingWeight: 700,
    });
    assert.equal(clamped.light.paperChroma, RANGE.paperChroma.max);
    assert.equal(clamped.light.inkChroma, RANGE.inkChroma.min);
    assert.equal(clamped.light.depth, RANGE.depth.max);
    assert.equal(clamped.light.paperHue, 5);
    assert.equal(clamped.corner, RANGE.corner.max);
    assert.equal(clamped.scale, RANGE.scale.min);
    assert.equal(clamped.density, RANGE.density.max);
    assert.equal(clamped.headingWeight, 0);
    assert.ok(isDefaultTheme(sanitizeTheme('not a theme')));
  });

  void it('never scales any text step below the 12px functional floor', () => {
    const minScaled = sanitizeTheme({ scale: RANGE.scale.min });
    const steps = textSteps(minScaled);
    assert.ok(steps.length > 0);
    for (const step of steps) {
      assert.ok(step.size >= 12, `${step.role} scaled below 12px: ${step.size}`);
    }
  });

  void it('asks FONT_LIBRARY for 400, 500 and the emphasis weight, and handles Unicode font filenames', () => {
    for (const font of FONT_LIBRARY) {
      assert.equal(
        font.weights,
        // DM Mono has no 600.
        font.family === 'DM Mono' ? '400;500' : '400;500;600',
        `${font.family} has unexpected weights ${font.weights}`,
      );
    }
    assert.equal(cleanFileName('프리텐다드.woff2'), '프리텐다드.woff2');
    assert.equal(cleanFileName('Pretendard-Medium.woff2'), 'Pretendard-Medium.woff2');
    assert.equal(cleanFileName('.woff2'), '');
    assert.equal(cleanFileName('../../../evil.woff2'), 'evil.woff2');
  });

  void it('exports the defaults as an empty override sheet', () => {
    assert.equal(
      exportCss(DEFAULT_THEME),
      '/* caustic-theme.css: Caustic theme overrides. Import after the Caustic styles. */\n\n/* No overrides: these are the Caustic defaults. */\n',
    );
  });

  void it('exports a theme byte for byte with zero remote @import calls', () => {
    const css = exportCss(state);
    assert.ok(!css.includes('@import'), 'exportCss must never emit remote @import');
    const expected = readFileSync(
      new URL('./fixtures/theme-input-export.css', import.meta.url),
      'utf8',
    );
    assert.equal(css, expected);
  });

  void it('round-trips a share link and still reads first-version links', () => {
    const query = encodeTheme(state);
    assert.equal(
      query,
      't=lp85-10_li262-40_ls60_dp262-6_di262-40_ds140_c8_z104_w500_m1_ab_hco20&uf=g%3AInter&mf=c%3ACode',
    );
    const back = decodeTheme(new URLSearchParams(query));
    // An uploaded font travels as its family name only.
    assert.ok(sameInputs(back, { ...state, monoFont: back.monoFont }));
    assert.deepEqual(back.monoFont, { source: 'custom', family: 'Code', url: '' });
    // Links from before headings could take the emphasis weight still open, and 600 travels like the others.
    for (const weight of HEADING_WEIGHTS) {
      const link = encodeTheme({ ...DEFAULT_THEME, headingWeight: weight });
      assert.equal(decodeTheme(new URLSearchParams(link)).headingWeight, weight);
    }
    const legacy = decodeTheme(new URLSearchParams('t=p85-10_i262-40_c80'));
    assert.equal(legacy.light.paperChroma, 10);
    assert.equal(legacy.dark.inkHue, 262);
    assert.equal(legacy.corner, Math.round((CORNER_DEFAULT * 80) / 100));
  });

  void it('field edge: per appearance, exported and shared, and older links and saved themes take the default', () => {
    assert.equal(DEFAULT_THEME.light.fieldEdge, 0);
    assert.equal(DEFAULT_THEME.dark.fieldEdge, 6);
    const old = decodeTheme(new URLSearchParams('t=dp262-6_ds140'));
    assert.deepEqual([old.light.fieldEdge, old.dark.fieldEdge], [0, 6]);
    assert.ok(isDefaultTheme(sanitizeTheme({ light: { depth: 100 }, dark: { depth: 100 } })));

    const darker = sanitizeTheme({ dark: { fieldEdge: 10 } });
    assert.equal(encodeTheme(darker), 't=de10');
    assert.ok(sameInputs(decodeTheme(new URLSearchParams(encodeTheme(darker))), darker));
    assert.match(exportCss(darker), /\[data-theme="dark"\] \{\n {2}--cs-field-edge-strength: 10%;/);
    assert.match(exportCss(darker), /\[data-theme="light"\] \{\n {2}--cs-field-edge-strength: 0%;/);
    // A light edge on :root would carry into dark, so dark states its own.
    const both = exportCss(sanitizeTheme({ light: { fieldEdge: 4 } }));
    assert.match(both, /:root \{\n {2}--cs-field-edge-strength: 4%;/);
    assert.match(both, /\[data-theme="dark"\] \{\n {2}--cs-field-edge-strength: 6%;/);
    assert.equal(sanitizeTheme({ dark: { fieldEdge: 99 } }).dark.fieldEdge, RANGE.fieldEdge.max);
  });

  void it('derives the custom properties of a themed scope', () => {
    assert.deepEqual(colourVars(state, 'dark'), {
      '--cs-paper-hue': 262,
      '--cs-paper-chroma': '0.006',
      '--cs-ink-hue': 262,
      '--cs-ink-chroma': '0.04',
      '--cs-shadow-strength': '1.4',
      '--cs-field-edge-strength': '6%',
      '--cs-hue-green': 150,
      '--cs-hue-yellow': 88,
      '--cs-hue-coral': 20,
      '--cs-hue-blue': 235,
      '--cs-hue-purple': 288,
      '--cs-hue-cobalt': 260,
      '--cs-hue-teal': 210,
      '--cs-hue-orange': 58,
      '--cs-hue-pink': 345,
    });
    const shared = sharedVars(state);
    assert.equal(shared['--font-mono'], 'var(--cs-font-mono)');
    assert.equal(shared['--text-title--font-weight'], '500');
    assert.equal(shared['--cs-control-md'], '26px');
    // A nested scope also needs what :root derives from the space variables: the Tailwind names, a padding shared with a
    // surface and an alias role.
    assert.equal(shared['--cs-pad-card'], '20px');
    assert.equal(shared['--spacing-card'], '20px');
    assert.equal(shared['--cs-space-card'], '20px');
    assert.equal(shared['--spacing-buttons'], shared['--cs-space-icon-text']);
    assert.equal(shared['--spacing-surface'], '20px');
  });

  void it('moves the icon beside a text step with the type scale, and exports only the pairs that moved', () => {
    // At the default scale the pairs are the ones of the token file.
    const css = readFileSync(new URL('../dist/caustic.tokens.css', import.meta.url), 'utf8');
    for (const [name, step] of Object.entries(pairsAt(100)))
      assert.ok(css.includes(`  --cs-${name}: var(--cs-icon-${step});`), `${name} is not ${step}`);
    assert.equal(pairsAt(90)['icon-body'], 'sm');
    assert.equal(pairsAt(90)['icon-only-body'], 'md');
    assert.equal(pairsAt(112)['icon-body'], 'lg');
    const large = exportCss(sanitizeTheme({ scale: 112 }));
    assert.match(large, /--cs-icon-body: var\(--cs-icon-lg\);/);
    assert.doesNotMatch(large, /--cs-icon-title:/);
    assert.equal(
      sharedVars(sanitizeTheme({ scale: 112 }))['--spacing-icon-body'],
      'var(--cs-icon-lg)',
    );
  });

  void it('density: heights never grow, the levels above regular widen only the space between surfaces, and all five differ', () => {
    const levels = [-2, -1, 0, 1, 2];
    const [compact, , regular, roomy, comfortable] = levels.map((level) => ({
      heights: densitySizes(level).map((size) => size.px),
      space: densitySpace(level),
    }));
    assert.ok(compact && regular && roomy && comfortable);
    assert.deepEqual(roomy.heights, regular.heights);
    assert.deepEqual(comfortable.heights, regular.heights);
    const grown = (space: Readonly<Record<string, number>>) =>
      Object.fromEntries(Object.entries(space).filter(([name, px]) => px !== regular.space[name]));
    assert.deepEqual(grown(roomy.space), {
      'space-cards': 24,
      'space-sections': 32,
      'space-page-sections': 64,
      'space-turns': 28,
      'container-y': 32,
      'container-x-sm': 20,
      'layout-gap-xl': 32,
    });
    assert.deepEqual(grown(comfortable.space), {
      'pad-section': 64,
      'pad-page': 64,
      'space-cards': 32,
      'space-columns': 48,
      'space-sections': 48,
      'space-page-sections': 96,
      'space-turns': 32,
      'pad-section-lg': 96,
      'container-y': 48,
      'container-x': 48,
      'container-x-sm': 24,
      'layout-gap-xl': 48,
    });
    // No value shrinks from one level to the next, and each level changes something.
    levels.slice(1).forEach((level, index) => {
      const before = densitySpace(levels[index] ?? 0);
      const now = densitySpace(level);
      assert.ok(Object.keys(now).every((name) => (now[name] ?? 0) >= (before[name] ?? 0)));
      assert.notDeepEqual(now, before);
    });
    // The two ends are the densities of the token file: a theme at either level equals data-density on the root.
    const css = readFileSync(new URL('../dist/caustic.tokens.css', import.meta.url), 'utf8');
    for (const [name, level] of [
      ['compact', -2],
      ['spacious', 2],
    ] as const) {
      const rule = css.split(`:root[data-density="${name}"] {`)[1]?.split('\n}')[0] ?? '';
      const set = [
        ...rule.matchAll(
          /--cs-((?:space|pad|step|container|layout|inset|surface-inset)-[a-z0-9-]+):/g,
        ),
      ];
      assert.deepEqual(
        set.map((m) => m[1]),
        Object.keys(grown(densitySpace(level))),
      );
    }
  });

  void it('density: links and stored themes from before spacing followed it still read, at the same level', () => {
    assert.deepEqual(['t=m0', 't=m1', 't=m3', 't=m4'].map(linkDensity), [-2, -1, 1, 2]);
    // The first version had compact only, the second seven steps.
    assert.deepEqual(['t=dc', 't=n0', 't=n3', 't=n6'].map(linkDensity), [-2, -2, 0, 2]);
    const stored = sanitizeTheme(JSON.parse(JSON.stringify({ ...DEFAULT_THEME, density: 2 })));
    assert.equal(stored.density, 2);
    const css = exportCss(stored);
    assert.ok(!css.includes('--cs-control-'), 'level 2 exports no height');
    assert.ok(css.includes('--cs-space-cards: 32px;'));
  });

  void it('evaluates contrast with pure OKLCH math over each mode bg', () => {
    assert.deepEqual(evaluateThemeContrast(DEFAULT_THEME), []);
    const darkTextOnBg = evaluatePairContrast(DEFAULT_THEME, 'dark', 'text', 'bg');
    assert.ok(darkTextOnBg > 15, `expected high dark contrast, got ${darkTextOnBg}`);
    // Extreme ink tint at yellow hue lowers contrast on light text-tertiary / surface-inverse
    const extreme = sanitizeTheme({
      light: {
        paperHue: 90,
        paperChroma: 30,
        inkHue: 90,
        inkChroma: 160,
        depth: 100,
        fieldEdge: 0,
      },
      dark: {
        paperHue: 260,
        paperChroma: 30,
        inkHue: 260,
        inkChroma: 160,
        depth: 100,
        fieldEdge: 6,
      },
    });
    const fails = evaluateThemeContrast(extreme);
    assert.ok(fails.length > 0, 'expected extreme chroma to produce contrast failures');
    assert.ok(fails.every((f) => f.ratio < f.min && f.baselineRatio >= f.min));
  });

  void it('the contrast hue sweep reaches the largest chroma RANGE allows', () => {
    assert.equal(Math.max(...contrast.hueSweep.paperChroma), RANGE.paperChroma.max / 1000);
    assert.equal(Math.max(...contrast.hueSweep.inkChroma), RANGE.inkChroma.max / 1000);
    assert.ok(contrast.results.every((r) => r.sweep));
  });

  void it('generated caustic.tokens.css preserves thumb shadows, references black-a*, uses 0.941 arc scale, and raises nested light contrast', () => {
    const css = readFileSync(new URL('../dist/caustic.tokens.css', import.meta.url), 'utf8');
    assert.ok(css.includes('--cs-corner-scale: 0.941;'));
    assert.ok(
      css.includes(
        '--cs-elevation-thumb: 0 1px 2px oklch(0 0 0 / 0.10), 0 2px 6px oklch(0 0 0 / 0.08);',
      ),
    );
    assert.ok(css.includes('--cs-elevation-thumb-sm: 0 1px 4px oklch(0 0 0 / 0.12);'));
    assert.ok(!css.includes('--cs-elevation-thumb: 0 1px 2px oklch(0 0 0 / calc('));
    assert.ok(
      css.includes('--cs-black-a5: color-mix(in oklab, var(--cs-gray-light-950) 5%, transparent);'),
    );
    assert.ok(css.includes(':root[data-contrast="more"] :where([data-theme="light"]) {'));
  });
});

import { type CSSProperties } from 'react';
import tokens from '@caustic-ui/tokens/tokens';
import { cssVars, type CssVars } from '../v6/tokens.ts';
import {
  DEFAULT_FAMILY,
  DEFAULT_FONT,
  FONT_LIBRARY,
  cleanFamily,
  filesOf,
  fontFaceRule,
  fontHref,
  fontLabel,
  fontStack,
  libraryFont,
  sameFont,
  sanitizeFont,
  type FontChoice,
} from './theme-fonts.ts';

/*
 * The inputs of the theme tool and everything derived from them: the inline
 * custom properties that theme a preview, the exported stylesheet, the share
 * link, the list of changes and the randomizer.
 *
 * Colour and shadow are kept per appearance: a paper tint, an ink tint and a
 * shadow strength for light, and the same three for dark. The status and
 * category hues, the corner, the type and the density are shared. Lightness
 * never moves, so the token file resolves every colour from these inputs at
 * runtime (--cs-paper-*, --cs-ink-*, --cs-hue-*, --cs-shadow-strength).
 *
 * Every stored number is an integer, so states compare exactly: chroma in
 * thousandths, shadow strength in percent, the corner as the px radius of a
 * medium control, the type scale in percent, the density as a level from -2
 * (compact) through 0 (regular) to 2 (comfortable).
 */

export const HUE_NAMES = ['green', 'yellow', 'coral', 'blue', 'purple', 'cobalt', 'teal', 'orange', 'pink'] as const;
export type HueName = (typeof HUE_NAMES)[number];
export type HueAngles = Readonly<Record<HueName, number>>;

export type Appearance = 'light' | 'dark' | 'both';
export type Mode = 'light' | 'dark';
export const MODES: readonly Mode[] = ['light', 'dark'] as const;

/** The inputs one appearance has of its own. */
export interface ModeInputs {
  /** Hue angle of the backgrounds, 0 to 359. */
  readonly paperHue: number;
  /** Chroma of the backgrounds in thousandths, 0 to 30. */
  readonly paperChroma: number;
  /** Hue angle of text and emphasis, 0 to 359. */
  readonly inkHue: number;
  /** Chroma of text and emphasis in thousandths, 0 to 160. */
  readonly inkChroma: number;
  /** Shadow strength in percent, 0 (flat) to 200. */
  readonly depth: number;
}

/** What Randomize can leave alone. */
export const LOCK_IDS = ['paper', 'ink', 'hues', 'corner', 'depth', 'font', 'scale', 'density'] as const;
export type LockId = (typeof LOCK_IDS)[number];
export type Locks = Readonly<Record<LockId, boolean>>;

/** 0 keeps the weight each heading step has in the tokens. */
export type HeadingWeight = 0 | 400 | 500 | 600;
export const HEADING_WEIGHTS: readonly HeadingWeight[] = [0, 400, 500, 600] as const;

export interface ThemeState {
  readonly light: ModeInputs;
  readonly dark: ModeInputs;
  /** One angle per status and category ramp, shared by both appearances. */
  readonly hues: HueAngles;
  /** Radius of a medium control in px, 0 to 24. */
  readonly corner: number;
  readonly uiFont: FontChoice;
  readonly monoFont: FontChoice;
  /** Type scale in percent, 90 to 112. */
  readonly scale: number;
  readonly headingWeight: HeadingWeight;
  /** Density level, -2 to 2. */
  readonly density: number;
  /** The appearance the preview shows. Not an input: it is not exported and not undone. */
  readonly appearance: Appearance;
  /** The appearance the panel edits. Not an input. */
  readonly focus: Mode;
  /** Not an input. */
  readonly locks: Locks;
}

/** The angles in @caustic-ui/tokens (caustic.tokens.css, --cs-hue-*). */
export const DEFAULT_HUES: HueAngles = {
  green: 150,
  yellow: 88,
  coral: 33,
  blue: 235,
  purple: 288,
  cobalt: 260,
  teal: 210,
  orange: 58,
  pink: 345,
};

/** What each ramp is used for, where it has a status role. */
export const HUE_ROLE: Readonly<Record<HueName, string>> = {
  green: 'Success',
  yellow: 'Warning',
  coral: 'Danger',
  blue: 'Info',
  purple: 'Category',
  cobalt: 'Category',
  teal: 'Category',
  orange: 'Category',
  pink: 'Category',
};

/** The radius of a medium control in the tokens (radius.md), before the browser's corner scale. */
export const CORNER_DEFAULT: number = tokens.radius['md'] ?? 14;

export const DEFAULT_MODE: ModeInputs = { paperHue: 0, paperChroma: 0, inkHue: 0, inkChroma: 0, depth: 100 };

export const NO_LOCKS: Locks = {
  paper: false,
  ink: false,
  hues: false,
  corner: false,
  depth: false,
  font: false,
  scale: false,
  density: false,
};

export const DEFAULT_THEME: ThemeState = {
  light: DEFAULT_MODE,
  dark: DEFAULT_MODE,
  hues: DEFAULT_HUES,
  corner: CORNER_DEFAULT,
  uiFont: DEFAULT_FONT,
  monoFont: DEFAULT_FONT,
  scale: 100,
  headingWeight: 0,
  density: 0,
  appearance: 'light',
  focus: 'light',
  locks: NO_LOCKS,
};

export const RANGE = {
  paperChroma: { min: 0, max: 30 },
  inkChroma: { min: 0, max: 160 },
  depth: { min: 0, max: 200, step: 5 },
  corner: { min: 0, max: 24, step: 1 },
  scale: { min: 90, max: 112, step: 1 },
  density: { min: -2, max: 2, step: 1 },
} as const;

export const DENSITY_LABELS: readonly string[] = ['Compact', 'Cozy', 'Regular', 'Roomy', 'Comfortable'] as const;

/**
 * The strength a tint gets when its hue is moved while it is still neutral, in
 * thousandths of chroma: enough to see the hue, well inside the range where
 * every checked contrast pair holds.
 */
export const TINT_START = { paper: 6, ink: 24 } as const;

export function densityLabel(step: number): string {
  return DENSITY_LABELS[step - RANGE.density.min] ?? 'Regular';
}

/** The default --cs-corner-scale: one value for squircle corners, one for circular arcs. */
const CORNER_SCALE = { squircle: 1.65, arc: 0.94 } as const;

// ── Validation ───────────────────────────────────────────────────────────────

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function wrapHue(value: number): number {
  return ((Math.round(value) % 360) + 360) % 360;
}

function hueOf(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? wrapHue(value) : fallback;
}

export function appearanceOf(value: unknown): Appearance | undefined {
  return value === 'light' || value === 'dark' || value === 'both' ? value : undefined;
}

export function headingWeightOf(value: unknown): HeadingWeight | undefined {
  return HEADING_WEIGHTS.find((weight) => weight === value || String(weight) === value);
}

function field(data: unknown, name: string): unknown {
  if (typeof data !== 'object' || data === null) return undefined;
  return Object.entries(data).find(([key]) => key === name)?.[1];
}

function huesOf(data: unknown): HueAngles {
  return {
    green: hueOf(field(data, 'green'), DEFAULT_HUES.green),
    yellow: hueOf(field(data, 'yellow'), DEFAULT_HUES.yellow),
    coral: hueOf(field(data, 'coral'), DEFAULT_HUES.coral),
    blue: hueOf(field(data, 'blue'), DEFAULT_HUES.blue),
    purple: hueOf(field(data, 'purple'), DEFAULT_HUES.purple),
    cobalt: hueOf(field(data, 'cobalt'), DEFAULT_HUES.cobalt),
    teal: hueOf(field(data, 'teal'), DEFAULT_HUES.teal),
    orange: hueOf(field(data, 'orange'), DEFAULT_HUES.orange),
    pink: hueOf(field(data, 'pink'), DEFAULT_HUES.pink),
  };
}

function modeOf(data: unknown): ModeInputs {
  const depth = clampInt(field(data, 'depth'), RANGE.depth.min, RANGE.depth.max, DEFAULT_MODE.depth);
  return {
    paperHue: hueOf(field(data, 'paperHue'), 0),
    paperChroma: clampInt(field(data, 'paperChroma'), RANGE.paperChroma.min, RANGE.paperChroma.max, 0),
    inkHue: hueOf(field(data, 'inkHue'), 0),
    inkChroma: clampInt(field(data, 'inkChroma'), RANGE.inkChroma.min, RANGE.inkChroma.max, 0),
    depth: Math.round(depth / RANGE.depth.step) * RANGE.depth.step,
  };
}

function locksOf(data: unknown): Locks {
  return {
    paper: field(data, 'paper') === true,
    ink: field(data, 'ink') === true,
    hues: field(data, 'hues') === true,
    corner: field(data, 'corner') === true,
    depth: field(data, 'depth') === true,
    font: field(data, 'font') === true,
    scale: field(data, 'scale') === true,
    density: field(data, 'density') === true,
  };
}

/** Any value read from storage or a link, brought into the ranges the tool allows. */
export function sanitizeTheme(data: unknown): ThemeState {
  const appearance = appearanceOf(field(data, 'appearance')) ?? DEFAULT_THEME.appearance;
  const focus = field(data, 'focus') === 'dark' ? 'dark' : 'light';
  return {
    light: modeOf(field(data, 'light')),
    dark: modeOf(field(data, 'dark')),
    hues: huesOf(field(data, 'hues')),
    corner: clampInt(field(data, 'corner'), RANGE.corner.min, RANGE.corner.max, CORNER_DEFAULT),
    uiFont: sanitizeFont(field(data, 'uiFont'), 'ui'),
    monoFont: sanitizeFont(field(data, 'monoFont'), 'mono'),
    scale: clampInt(field(data, 'scale'), RANGE.scale.min, RANGE.scale.max, 100),
    headingWeight: headingWeightOf(field(data, 'headingWeight')) ?? 0,
    density: clampInt(field(data, 'density'), RANGE.density.min, RANGE.density.max, 0),
    appearance,
    // One appearance on show is the one being edited.
    focus: appearance === 'both' ? focus : appearance,
    locks: locksOf(field(data, 'locks')),
  };
}

export function sameHues(a: HueAngles, b: HueAngles): boolean {
  return HUE_NAMES.every((name) => a[name] === b[name]);
}

/** A tint without chroma has no hue to speak of. */
function sameTint(hueA: number, chromaA: number, hueB: number, chromaB: number): boolean {
  if (chromaA === 0 && chromaB === 0) return true;
  return hueA === hueB && chromaA === chromaB;
}

export function sameMode(a: ModeInputs, b: ModeInputs): boolean {
  return (
    a.paperHue === b.paperHue &&
    a.paperChroma === b.paperChroma &&
    a.inkHue === b.inkHue &&
    a.inkChroma === b.inkChroma &&
    a.depth === b.depth
  );
}

/** The same theme inputs, whatever the preview shows and whatever is locked. */
export function sameInputs(a: ThemeState, b: ThemeState): boolean {
  return (
    sameMode(a.light, b.light) &&
    sameMode(a.dark, b.dark) &&
    sameHues(a.hues, b.hues) &&
    a.corner === b.corner &&
    sameFont(a.uiFont, b.uiFont) &&
    sameFont(a.monoFont, b.monoFont) &&
    a.scale === b.scale &&
    a.headingWeight === b.headingWeight &&
    a.density === b.density
  );
}

/** The same inputs and the same view of them. */
export function sameTheme(a: ThemeState, b: ThemeState): boolean {
  return (
    sameInputs(a, b) &&
    a.appearance === b.appearance &&
    a.focus === b.focus &&
    LOCK_IDS.every((id) => a.locks[id] === b.locks[id])
  );
}

export function isDefaultTheme(state: ThemeState): boolean {
  return sameInputs(state, DEFAULT_THEME);
}

export function modesOf(appearance: Appearance): readonly Mode[] {
  return appearance === 'both' ? MODES : [appearance];
}

export function otherMode(mode: Mode): Mode {
  return mode === 'light' ? 'dark' : 'light';
}

/** The state with one appearance's inputs changed. */
export function withMode(state: ThemeState, mode: Mode, change: Partial<ModeInputs>): ThemeState {
  return mode === 'light' ? { ...state, light: { ...state.light, ...change } } : { ...state, dark: { ...state.dark, ...change } };
}

/** The state with both appearances changed the same way. */
export function withBothModes(state: ThemeState, change: Partial<ModeInputs>): ThemeState {
  return { ...state, light: { ...state.light, ...change }, dark: { ...state.dark, ...change } };
}

/** Show one appearance, or both. One appearance on show becomes the one being edited. */
export function withAppearance(state: ThemeState, appearance: Appearance): ThemeState {
  return { ...state, appearance, focus: appearance === 'both' ? state.focus : appearance };
}

/** Edit one appearance. If the preview shows only the other one, it follows. */
export function withFocus(state: ThemeState, focus: Mode): ThemeState {
  return { ...state, focus, appearance: state.appearance === 'both' ? 'both' : focus };
}

// ── Randomize ────────────────────────────────────────────────────────────────

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(items: readonly T[], fallback: T): T {
  return items[randomInt(0, items.length - 1)] ?? fallback;
}

/*
 * A new value for every unlocked group, inside ranges that stay usable: ink
 * chroma at or under 40 and paper chroma at or under 10 (where every contrast
 * pair that passes by default still passes at any hue), status hues within 12
 * degrees of their role, a readable type scale. Both appearances get the same
 * tints, so the theme stays one brand; the shadow is rolled per appearance.
 */
export function randomizeTheme(state: ThemeState): ThemeState {
  const { locks } = state;
  let next = state;
  if (!locks.ink) {
    next = withBothModes(next, { inkHue: randomInt(0, 359), inkChroma: randomInt(16, 40) });
  }
  if (!locks.paper) {
    const follow = Math.random() < 0.5;
    next = withBothModes(next, {
      paperHue: follow ? next.light.inkHue : randomInt(0, 359),
      paperChroma: randomInt(3, 10),
    });
  }
  if (!locks.hues) {
    next = {
      ...next,
      hues: {
        green: wrapHue(DEFAULT_HUES.green + randomInt(-12, 12)),
        yellow: wrapHue(DEFAULT_HUES.yellow + randomInt(-12, 12)),
        coral: wrapHue(DEFAULT_HUES.coral + randomInt(-12, 12)),
        blue: wrapHue(DEFAULT_HUES.blue + randomInt(-12, 12)),
        purple: wrapHue(DEFAULT_HUES.purple + randomInt(-12, 12)),
        cobalt: wrapHue(DEFAULT_HUES.cobalt + randomInt(-12, 12)),
        teal: wrapHue(DEFAULT_HUES.teal + randomInt(-12, 12)),
        orange: wrapHue(DEFAULT_HUES.orange + randomInt(-12, 12)),
        pink: wrapHue(DEFAULT_HUES.pink + randomInt(-12, 12)),
      },
    };
  }
  if (!locks.corner) next = { ...next, corner: randomInt(2, 20) };
  if (!locks.depth) {
    next = {
      ...next,
      light: { ...next.light, depth: randomInt(8, 32) * RANGE.depth.step },
      dark: { ...next.dark, depth: randomInt(8, 28) * RANGE.depth.step },
    };
  }
  if (!locks.font) {
    const sans = FONT_LIBRARY.filter((option) => option.kind === 'sans');
    const mono = FONT_LIBRARY.filter((option) => option.kind === 'mono');
    const ui = pick(sans, undefined);
    const code = pick(mono, undefined);
    next = {
      ...next,
      uiFont: ui ? { source: 'library', family: ui.family, url: '' } : DEFAULT_FONT,
      monoFont: code ? { source: 'library', family: code.family, url: '' } : DEFAULT_FONT,
    };
  }
  if (!locks.scale) next = { ...next, scale: randomInt(96, 106), headingWeight: pick(HEADING_WEIGHTS, 0) };
  if (!locks.density) next = { ...next, density: randomInt(-1, 1) };
  return next;
}

// ── Derived tokens ───────────────────────────────────────────────────────────

type Line = readonly [name: `--${string}`, value: string];

function chroma(thousandths: number): string {
  return String(thousandths / 1000);
}

function strength(percent: number): string {
  return String(percent / 100);
}

/** The corner as a multiplier on the browser's own --cs-corner-scale. */
export function cornerFactor(corner: number): number {
  return corner / CORNER_DEFAULT;
}

const HEADING_ROLES: readonly string[] = ['title-sm', 'title', 'title-lg', 'display', 'display-lg'] as const;

export interface TextStep {
  readonly role: string;
  readonly family: 'ui' | 'mono';
  /** Font size in px. */
  readonly size: number;
  /** Line height in px. */
  readonly line: number;
  readonly weight: number;
}

function scaledStep(role: string, family: 'ui' | 'mono', size: number, line: number, weight: number, state: ThemeState): TextStep {
  const factor = state.scale / 100;
  // Sizes land on quarter pixels and never under 11px; line heights on whole pixels.
  const nextSize = state.scale === 100 ? size : Math.max(11, Math.round(size * factor * 4) / 4);
  const nextLine = state.scale === 100 ? line : Math.max(Math.ceil(nextSize), Math.round(line * factor));
  const heading = state.headingWeight !== 0 && HEADING_ROLES.includes(role);
  return { role, family, size: nextSize, line: nextLine, weight: heading ? state.headingWeight : weight };
}

/** Every --cs-text-* step with the type scale and the heading weight applied. */
export function textSteps(state: ThemeState): readonly TextStep[] {
  return Object.entries(tokens.type).map(([role, [family, size, line, weight]]) =>
    scaledStep(role, family, size, line, weight, state),
  );
}

/*
 * The steps the token file sets again at or under its compact breakpoint
 * (caustic.tokens.css, "Responsive compact heading scale"). An override on
 * :root would otherwise undo them, so the export scales these too.
 */
const COMPACT_STEPS: readonly (readonly [role: string, size: number, line: number])[] = [
  ['title-lg', 20, 28],
  ['stat', 24, 32],
  ['display', 30, 40],
  ['display-lg', 36, 44],
] as const;
const COMPACT_BREAKPOINT = 720;

function shorthand(step: TextStep): string {
  return `${step.weight} ${step.size}px/${step.line}px var(--cs-font-${step.family})`;
}

/** The --cs-text-* shorthand of a step and the Tailwind theme twins the components read. */
function textLines(step: TextStep, withWeight: boolean): Line[] {
  const lines: Line[] = [
    [`--cs-text-${step.role}`, shorthand(step)],
    [`--text-${step.role}`, `${step.size}px`],
    [`--text-${step.role}--line-height`, `${step.line}px`],
  ];
  if (withWeight) lines.push([`--text-${step.role}--font-weight`, String(step.weight)]);
  return lines;
}

const DENSITY_GROUPS = ['control', 'field', 'row'] as const;

export interface DensitySize {
  readonly group: (typeof DENSITY_GROUPS)[number];
  readonly step: string;
  readonly px: number;
}

/*
 * Control, field and row heights at a density level. Level -2 is the compact
 * ladder of the tokens, level 0 the regular one and level -1 halfway between
 * them. Levels 1 and 2 add 4px and 8px to the regular ladder, so each of the
 * five levels gives every height a value of its own.
 */
export function densitySizes(density: number): readonly DensitySize[] {
  const out: DensitySize[] = [];
  for (const group of DENSITY_GROUPS) {
    const regular = tokens.size[group] ?? {};
    const compact = tokens.size[`${group}-compact`] ?? {};
    for (const [step, value] of Object.entries(regular)) {
      const low = compact[step] ?? value;
      const px = density >= 0 ? value + density * 4 : density === -1 ? Math.round((value + low) / 2) : low;
      out.push({ group, step, px });
    }
  }
  return out;
}

function densityLines(density: number): Line[] {
  return densitySizes(density).map((size) => [`--cs-${size.group}-${size.step}`, `${size.px}px`]);
}

function fontLines(state: ThemeState): Line[] {
  const lines: Line[] = [];
  const ui = fontStack(state.uiFont, 'ui');
  const mono = fontStack(state.monoFont, 'mono');
  // --cs-font-voice is an alias of the UI font in the tokens.
  if (ui !== undefined) lines.push(['--cs-font-ui', ui], ['--cs-font-voice', ui]);
  if (mono !== undefined) lines.push(['--cs-font-mono', mono]);
  return lines;
}

/** The colour and shadow inputs of one appearance: what a contrast probe or a ramp needs. */
export function colourVars(state: ThemeState, mode: Mode): CssVars {
  const inputs = state[mode];
  const vars: CssVars = {
    '--cs-paper-hue': inputs.paperHue,
    '--cs-paper-chroma': chroma(inputs.paperChroma),
    '--cs-ink-hue': inputs.inkHue,
    '--cs-ink-chroma': chroma(inputs.inkChroma),
    '--cs-shadow-strength': strength(inputs.depth),
  };
  for (const name of HUE_NAMES) vars[`--cs-hue-${name}`] = state.hues[name];
  return vars;
}

/**
 * Everything a preview of one appearance needs, as inline custom properties
 * for an element that is, or wraps, a `.cx6-skin` with data-theme. The token
 * file resolves colours and shadows again under data-theme. It does not derive
 * radii, text steps or control sizes again in a nested scope, so they are
 * declared here: the corner factor (which `.cx6-skin` turns into radii), the
 * fonts, every text step with its Tailwind twins, and the density heights.
 */
export function themeStyle(state: ThemeState, mode: Mode): CSSProperties {
  const vars = colourVars(state, mode);
  vars['--cx6-corner'] = cornerFactor(state.corner);
  for (const [name, value] of fontLines(state)) vars[name] = value;
  vars['--font-mono'] = 'var(--cs-font-mono)';
  for (const step of textSteps(state)) {
    for (const [name, value] of textLines(step, true)) vars[name] = value;
  }
  for (const [name, value] of densityLines(state.density)) vars[name] = value;
  return cssVars(vars);
}

/** A key that changes only when a colour input does. */
export function colourKey(state: ThemeState): string {
  return [
    ...MODES.flatMap((mode) => [state[mode].paperHue, state[mode].paperChroma, state[mode].inkHue, state[mode].inkChroma]),
    ...HUE_NAMES.map((name) => state.hues[name]),
  ].join('.');
}

// ── Changes ──────────────────────────────────────────────────────────────────

export interface Change {
  readonly name: string;
  readonly from: string;
  readonly to: string;
}

function weightLabel(weight: HeadingWeight): string {
  return weight === 0 ? 'Default' : String(weight);
}

/** The inputs that differ from the defaults, as before and after pairs. */
export function changesOf(state: ThemeState): readonly Change[] {
  const d = DEFAULT_THEME;
  const out: Change[] = [];
  for (const mode of MODES) {
    const now = state[mode];
    const base = d[mode];
    if (now.paperChroma !== base.paperChroma) {
      out.push({ name: `--cs-paper-hue, ${mode}`, from: String(base.paperHue), to: String(now.paperHue) });
      out.push({ name: `--cs-paper-chroma, ${mode}`, from: chroma(base.paperChroma), to: chroma(now.paperChroma) });
    }
    if (now.inkChroma !== base.inkChroma) {
      out.push({ name: `--cs-ink-hue, ${mode}`, from: String(base.inkHue), to: String(now.inkHue) });
      out.push({ name: `--cs-ink-chroma, ${mode}`, from: chroma(base.inkChroma), to: chroma(now.inkChroma) });
    }
    if (now.depth !== base.depth) {
      out.push({ name: `--cs-shadow-strength, ${mode}`, from: strength(base.depth), to: strength(now.depth) });
    }
  }
  for (const name of HUE_NAMES) {
    if (state.hues[name] !== d.hues[name]) {
      out.push({ name: `--cs-hue-${name}`, from: String(d.hues[name]), to: String(state.hues[name]) });
    }
  }
  if (state.corner !== d.corner) out.push({ name: 'Corner, medium control', from: `${d.corner}px`, to: `${state.corner}px` });
  if (!sameFont(state.uiFont, d.uiFont)) {
    out.push({ name: '--cs-font-ui', from: DEFAULT_FAMILY.ui, to: fontLabel(state.uiFont, 'ui') });
  }
  if (!sameFont(state.monoFont, d.monoFont)) {
    out.push({ name: '--cs-font-mono', from: DEFAULT_FAMILY.mono, to: fontLabel(state.monoFont, 'mono') });
  }
  if (state.scale !== d.scale) out.push({ name: 'Type scale', from: `${d.scale}%`, to: `${state.scale}%` });
  if (state.headingWeight !== d.headingWeight) {
    out.push({ name: 'Heading weight', from: weightLabel(d.headingWeight), to: weightLabel(state.headingWeight) });
  }
  if (state.density !== d.density) {
    out.push({ name: 'Density', from: densityLabel(d.density), to: densityLabel(state.density) });
  }
  return out;
}

// ── The exported stylesheet ──────────────────────────────────────────────────

export const EXPORT_FILE = 'caustic-theme.css';

function block(selector: string, lines: readonly Line[], indent: string = ''): string {
  const body = lines.map(([name, value]) => `${indent}  ${name}: ${value};`);
  return [`${indent}${selector} {`, ...body, `${indent}}`].join('\n');
}

function round2(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** The colour and shadow lines of one appearance that differ from a base. */
function modeLines(now: ModeInputs, base: ModeInputs): Line[] {
  const lines: Line[] = [];
  if (!sameTint(now.paperHue, now.paperChroma, base.paperHue, base.paperChroma)) {
    // A hue with no chroma changes nothing, so it is written only with its chroma.
    if (now.paperChroma !== 0) lines.push(['--cs-paper-hue', String(now.paperHue)]);
    lines.push(['--cs-paper-chroma', chroma(now.paperChroma)]);
  }
  if (!sameTint(now.inkHue, now.inkChroma, base.inkHue, base.inkChroma)) {
    if (now.inkChroma !== 0) lines.push(['--cs-ink-hue', String(now.inkHue)]);
    lines.push(['--cs-ink-chroma', chroma(now.inkChroma)]);
  }
  if (now.depth !== base.depth) lines.push(['--cs-shadow-strength', strength(now.depth)]);
  return lines;
}

/** The uploaded files the theme names, each once: the files the export expects in fonts/ beside the stylesheet. */
export function uploadedFiles(state: ThemeState): readonly string[] {
  const names = [state.uiFont, state.monoFont].flatMap((choice) =>
    choice.source === 'upload' ? filesOf(choice).map((file) => file.name) : [],
  );
  return [...new Set(names)];
}

/** One @font-face rule per uploaded file, each family and file once. */
function fontFaces(state: ThemeState): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const choice of [state.uiFont, state.monoFont]) {
    if (choice.source !== 'upload') continue;
    for (const file of filesOf(choice)) {
      const key = `${choice.family}|${file.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(fontFaceRule(choice.family, file));
    }
  }
  return out;
}

function fontImports(state: ThemeState): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [choice, role] of [
    [state.uiFont, 'ui'],
    [state.monoFont, 'mono'],
  ] as const) {
    if (choice.source === 'default' || choice.source === 'upload') continue;
    const href = fontHref(choice);
    if (href !== undefined) {
      if (!seen.has(href)) out.push(`@import url("${href}");`);
      seen.add(href);
    } else {
      out.push(`/* "${choice.family}" (${role === 'ui' ? 'UI' : 'mono'} font) is not imported here: load it in your app. */`);
    }
  }
  return out;
}

/**
 * The theme as a stylesheet to import after the Caustic styles. It holds only
 * what differs from the defaults, in this order: font imports, a @font-face
 * rule per uploaded font file (served from fonts/ beside this file), the shared
 * inputs and the variables derived from them on :root, the light colour and
 * shadow inputs on :root, and the dark ones under :root[data-theme="dark"] and
 * the system preference (which an explicit data-theme="light" overrides).
 *
 * The dark block is written against the light one, not against the defaults:
 * a value set on :root for light would otherwise reach dark too.
 */
export function exportCss(state: ThemeState): string {
  const d = DEFAULT_THEME;
  const head: string[] = [`/* ${EXPORT_FILE}: Caustic theme overrides. Import after the Caustic styles. */`];
  const imports = fontImports(state);
  if (imports.length > 0) {
    head.push(...imports);
    if (imports.some((line) => line.startsWith('@import'))) {
      head.push('/* If your bundler drops a remote @import, load the same address with a <link> in the document head. */');
    }
  }
  const out: string[] = [head.join('\n')];

  const faces = fontFaces(state);
  if (faces.length > 0) {
    out.push(`/* Uploaded fonts: put these files in a fonts/ folder beside ${EXPORT_FILE}. */\n${faces.join('\n')}`);
  }

  // Shared inputs and what is derived from them.
  const shared: Line[] = [];
  for (const name of HUE_NAMES) {
    if (state.hues[name] !== d.hues[name]) shared.push([`--cs-hue-${name}`, String(state.hues[name])]);
  }
  shared.push(...fontLines(state));
  const typeChanged = state.scale !== d.scale || state.headingWeight !== d.headingWeight;
  const base = textSteps(d);
  const steps = textSteps(state);
  const written = new Set<string>();
  if (typeChanged) {
    steps.forEach((step, index) => {
      const before = base[index];
      if (!before) return;
      const sized = step.size !== before.size || step.line !== before.line;
      const weighted = step.weight !== before.weight;
      if (!sized && !weighted) return;
      shared.push(...textLines(step, weighted));
      written.add(step.role);
    });
  }
  if (state.density !== d.density) {
    const regular = densitySizes(d.density);
    densitySizes(state.density).forEach((size, index) => {
      if (size.px !== regular[index]?.px) shared.push([`--cs-${size.group}-${size.step}`, `${size.px}px`]);
    });
  }
  if (shared.length > 0) out.push(`/* Shared: hues, fonts, text steps, control heights. */\n${block(':root', shared)}`);

  // A step written above would undo the narrow-screen value of the Caustic styles, so that value is written again.
  const compactRoles = COMPACT_STEPS.filter(([role]) => written.has(role));
  if (compactRoles.length > 0) {
    const compact: Line[] = [];
    for (const [role, size, line] of compactRoles) {
      const from = steps.find((step) => step.role === role);
      if (!from) continue;
      const step = scaledStep(role, from.family, size, line, from.weight, { ...state, headingWeight: 0 });
      compact.push(...textLines({ ...step, weight: from.weight }, false));
    }
    out.push(
      [
        '/* The large text steps step down on narrow screens in the Caustic styles; this keeps that. */',
        `@media (max-width: ${COMPACT_BREAKPOINT}px) {`,
        block(':root', compact, '  '),
        '}',
      ].join('\n'),
    );
  }

  if (state.corner !== d.corner) {
    const factor = cornerFactor(state.corner);
    out.push(
      [
        `/* Corner: a medium control at ${state.corner}px (default ${CORNER_DEFAULT}px). Every radius follows this scale. */`,
        '@supports (corner-shape: squircle) {',
        block(':root', [['--cs-corner-scale', round2(CORNER_SCALE.squircle * factor)]], '  '),
        '}',
        '@supports not (corner-shape: squircle) {',
        block(':root', [['--cs-corner-scale', round2(CORNER_SCALE.arc * factor)]], '  '),
        '}',
      ].join('\n'),
    );
  }

  const light = modeLines(state.light, d.light);
  if (light.length > 0) out.push(`/* Light: paper, ink, shadow. */\n${block(':root', light)}`);

  const dark = modeLines(state.dark, state.light);
  if (dark.length > 0) {
    out.push(
      [
        '/* Dark: paper, ink, shadow. */',
        block(':root[data-theme="dark"]', dark),
        '@media (prefers-color-scheme: dark) {',
        block(':root:not([data-theme="light"])', dark, '  '),
        '}',
      ].join('\n'),
    );
  }

  if (out.length === 1) out.push('/* No overrides: these are the Caustic defaults. */');
  return `${out.join('\n\n')}\n`;
}

/** The prompt a coding agent can follow to put the theme into a project. */
export function agentPrompt(css: string, state: ThemeState): string {
  const files = uploadedFiles(state);
  const steps = [
    'If the project has no caustic.json, run `npx @caustic-ui/cli init` first. It writes caustic.json, which names the stylesheet entry.',
    `Create \`${EXPORT_FILE}\` in the same folder as the stylesheet entry named in caustic.json, with exactly the contents below.`,
  ];
  if (files.length > 0) {
    steps.push(
      `Create a \`fonts/\` folder beside \`${EXPORT_FILE}\` and put these font files in it, with these exact names: ${files
        .map((name) => `\`${name}\``)
        .join(', ')}. The user has the files. If one is not in the project, stop and ask the user for it; do not download or replace a font.`,
    );
  }
  steps.push(
    `In that stylesheet entry, add \`@import "./${EXPORT_FILE}";\` after the import of the Caustic styles and before any other rule.`,
    'Set `data-theme="light"` or `data-theme="dark"` on the <html> element. Without the attribute the theme follows the system appearance.',
    'Change nothing else, and do not edit the values. If a step cannot be done as written, stop and report why.',
  );
  return [
    'Apply this Caustic theme to the project.',
    '',
    ...steps.map((step, index) => `${index + 1}. ${step}`),
    '',
    `${EXPORT_FILE}:`,
    '',
    '```css',
    css.trimEnd(),
    '```',
    '',
  ].join('\n');
}

// ── The share link ───────────────────────────────────────────────────────────

/*
 * The inputs as query values, defaults left out. The link works wherever the
 * route of this page is served; whether a deployment serves it is outside
 * this page.
 *
 * ?t= holds segments joined with "_":
 *   lp<hue>-<chroma>  light paper     li<hue>-<chroma>  light ink     ls<percent>  light shadow
 *   dp<hue>-<chroma>  dark paper      di<hue>-<chroma>  dark ink      ds<percent>  dark shadow
 *   c<px>             corner          z<percent>        type scale    w<weight>    heading weight
 *   m<0..4>           density level   ad | ab           dark | both   h<code><angle>  one ramp hue
 * ?uf= and ?mf= hold the UI and mono fonts: "g:<family>" from the library, "c:<family>" for the user's own.
 * The stylesheet address of a user's own font is never put in a link: a link
 * must not make someone else's browser load an arbitrary stylesheet. An
 * uploaded font travels as its family name only; its files stay with the user.
 *
 * Links of the first version (p<hue>-<chroma>, i<hue>-<chroma>, c<percent>,
 * dc) are still read: their tints apply to both appearances. So is the density
 * of the second version (n<0..6>, seven steps), brought onto the five levels.
 *
 * Example: ?t=lp85-10_li262-40_dp262-6_di262-40_c8_z104_ab&uf=g:Inter
 */
export const SHARE_PARAM = 't';
export const SHARE_UI_FONT = 'uf';
export const SHARE_MONO_FONT = 'mf';

const HUE_CODE: Readonly<Record<HueName, string>> = {
  green: 'gr',
  yellow: 'ye',
  coral: 'co',
  blue: 'bl',
  purple: 'pu',
  cobalt: 'cb',
  teal: 'te',
  orange: 'or',
  pink: 'pi',
};

const MODE_CODE: Readonly<Record<Mode, string>> = { light: 'l', dark: 'd' };

function encodeFont(choice: FontChoice): string {
  if (choice.source === 'library') return `g:${choice.family}`;
  if (choice.source === 'custom' || choice.source === 'upload') return `c:${choice.family}`;
  return '';
}

/** The query of a share link, without the leading "?". Empty for the defaults. */
export function encodeTheme(state: ThemeState): string {
  const d = DEFAULT_THEME;
  const parts: string[] = [];
  for (const mode of MODES) {
    const now = state[mode];
    const code = MODE_CODE[mode];
    if (now.paperChroma !== 0) parts.push(`${code}p${now.paperHue}-${now.paperChroma}`);
    if (now.inkChroma !== 0) parts.push(`${code}i${now.inkHue}-${now.inkChroma}`);
    if (now.depth !== d[mode].depth) parts.push(`${code}s${now.depth}`);
  }
  if (state.corner !== d.corner) parts.push(`c${state.corner}`);
  if (state.scale !== d.scale) parts.push(`z${state.scale}`);
  if (state.headingWeight !== d.headingWeight) parts.push(`w${state.headingWeight}`);
  if (state.density !== d.density) parts.push(`m${state.density - RANGE.density.min}`);
  if (state.appearance === 'dark') parts.push('ad');
  if (state.appearance === 'both') parts.push('ab');
  for (const name of HUE_NAMES) {
    if (state.hues[name] !== d.hues[name]) parts.push(`h${HUE_CODE[name]}${state.hues[name]}`);
  }
  const query = new URLSearchParams();
  if (parts.length > 0) query.set(SHARE_PARAM, parts.join('_'));
  const ui = encodeFont(state.uiFont);
  const mono = encodeFont(state.monoFont);
  if (ui !== '') query.set(SHARE_UI_FONT, ui);
  if (mono !== '') query.set(SHARE_MONO_FONT, mono);
  return query.toString();
}

function intOf(text: string | undefined): number | undefined {
  if (text === undefined || !/^\d{1,3}$/.test(text)) return undefined;
  return Number.parseInt(text, 10);
}

function decodeFont(value: string | null): { source: string; family: string } | undefined {
  if (value === null) return undefined;
  const family = cleanFamily(value.slice(2));
  if (value.startsWith('g:') && libraryFont(family)) return { source: 'library', family };
  if (value.startsWith('c:') && family !== '') return { source: 'custom', family };
  return undefined;
}

interface TintDraft {
  paperHue?: number | undefined;
  paperChroma?: number | undefined;
  inkHue?: number | undefined;
  inkChroma?: number | undefined;
  depth?: number | undefined;
}

/** Whether a query carries a theme. */
export function hasSharedTheme(query: URLSearchParams): boolean {
  return query.has(SHARE_PARAM) || query.has(SHARE_UI_FONT) || query.has(SHARE_MONO_FONT);
}

/** A share query back into a state. Unknown or malformed segments are skipped. */
export function decodeTheme(query: URLSearchParams): ThemeState {
  const light: TintDraft = {};
  const dark: TintDraft = {};
  let corner: number | undefined;
  let scale: number | undefined;
  let headingWeight: number | undefined;
  let density: number | undefined;
  let appearance: string | undefined;
  const hues: Partial<Record<HueName, number>> = {};

  const tint = (draft: TintDraft, kind: string, rest: string): void => {
    if (kind === 's') {
      draft.depth = intOf(rest);
      return;
    }
    const [hue, amount] = rest.split('-');
    if (kind === 'p') {
      draft.paperHue = intOf(hue);
      draft.paperChroma = intOf(amount);
    } else if (kind === 'i') {
      draft.inkHue = intOf(hue);
      draft.inkChroma = intOf(amount);
    }
  };

  for (const part of (query.get(SHARE_PARAM) ?? '').split('_')) {
    const head = part.slice(0, 1);
    const rest = part.slice(1);
    const kind = rest.slice(0, 1);
    if (part === 'ad') appearance = 'dark';
    else if (part === 'ab') appearance = 'both';
    else if (part === 'dc') density = RANGE.density.min;
    else if (head === 'l' && 'pis'.includes(kind) && kind !== '') tint(light, kind, rest.slice(1));
    else if (head === 'd' && 'pis'.includes(kind) && kind !== '') tint(dark, kind, rest.slice(1));
    else if (head === 'p' || head === 'i') {
      // First-version links: one tint for both appearances.
      tint(light, head, rest);
      tint(dark, head, rest);
    } else if (head === 'c') {
      const value = intOf(rest);
      // First-version links gave the corner in percent of the default (30 to 140).
      if (value !== undefined) corner = value > RANGE.corner.max ? Math.round((CORNER_DEFAULT * value) / 100) : value;
    } else if (head === 'z') scale = intOf(rest);
    else if (head === 'w') headingWeight = intOf(rest);
    else if (head === 'm') {
      const value = intOf(rest);
      if (value !== undefined) density = value + RANGE.density.min;
    } else if (head === 'n') {
      // Second-version links: seven steps, -3 to 3.
      const value = intOf(rest);
      if (value !== undefined) density = Math.round(((value - 3) * 2) / 3);
    } else if (head === 'h') {
      const name = HUE_NAMES.find((item) => HUE_CODE[item] === rest.slice(0, 2));
      const angle = intOf(rest.slice(2));
      if (name && angle !== undefined) hues[name] = angle;
    }
  }
  return sanitizeTheme({
    light,
    dark,
    hues,
    corner,
    scale,
    headingWeight,
    density,
    appearance,
    uiFont: decodeFont(query.get(SHARE_UI_FONT)),
    monoFont: decodeFont(query.get(SHARE_MONO_FONT)),
  });
}

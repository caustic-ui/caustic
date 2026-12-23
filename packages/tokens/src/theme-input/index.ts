import {
  DEFAULT_FAMILY,
  DEFAULT_FONT,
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
} from './fonts.ts';
import {
  tokenBreakpoint,
  tokenCorner,
  tokenDensitySpace,
  tokenFieldEdge,
  tokenHueAngles,
  tokenIconSizing,
  tokenRadius,
  tokenSizes,
  tokenSpaceAliases,
  tokenTypeCompact,
  tokenTypeRoles,
} from './source.ts';

import type {
  Appearance,
  HeadingWeight,
  HueAngles,
  HueName,
  LockId,
  Locks,
  Mode,
  ModeInputs,
  ThemeState,
} from './types.ts';

export * from './fonts.ts';
export * from './contrast.ts';
export type {
  Appearance,
  HeadingWeight,
  HueAngles,
  HueName,
  LockId,
  Locks,
  Mode,
  ModeInputs,
  ThemeState,
} from './types.ts';

/*
 * The theme input model of the Caustic customizer and everything derived from
 * it without a document: validation, the exported stylesheet, the share-link
 * codec and the custom properties that theme a scoped preview.
 *
 * Colour and shadow are kept per appearance: a paper tint, an ink tint, a
 * shadow strength and a field edge for light, and the same four for dark. The status and
 * category hues, the corner, the type and the density are shared. Lightness
 * never moves, so the token file resolves every colour from these inputs at
 * runtime (--cs-paper-*, --cs-ink-*, --cs-hue-*, --cs-shadow-strength,
 * --cs-field-edge-strength).
 *
 * Every stored number is an integer, so states compare exactly: chroma in
 * thousandths, shadow strength in percent, the corner as the px radius of a
 * medium control, the type scale in percent, the density as a level from -2
 * (compact) through 0 (regular) to 2 (comfortable). A stored theme or a link
 * keeps its level; what the levels above 0 widen is the space between surfaces.
 */

/** Custom properties by name. */
export type ThemeVars = Record<`--${string}`, string | number>;

export const HUE_NAMES: readonly HueName[] = [
  'green',
  'yellow',
  'coral',
  'blue',
  'purple',
  'cobalt',
  'teal',
  'orange',
  'pink',
] as const;

export const MODES: readonly Mode[] = ['light', 'dark'] as const;

/** What Randomize can leave alone. */
export const LOCK_IDS: readonly LockId[] = [
  'paper',
  'ink',
  'hues',
  'corner',
  'depth',
  'font',
  'scale',
  'density',
] as const;

export const HEADING_WEIGHTS: readonly HeadingWeight[] = [0, 400, 500, 600] as const;

const HUE_ANGLES = tokenHueAngles();
function tokenHue(name: HueName): number {
  const angle = HUE_ANGLES[name];
  if (angle === undefined)
    throw new Error(`@caustic-ui/tokens/theme-input: tokens.hues.${name} is missing`);
  return angle;
}

/** The angles in @caustic-ui/tokens (tokens.hues, emitted as --cs-hue-*). */
export const DEFAULT_HUES: HueAngles = {
  green: tokenHue('green'),
  yellow: tokenHue('yellow'),
  coral: tokenHue('coral'),
  blue: tokenHue('blue'),
  purple: tokenHue('purple'),
  cobalt: tokenHue('cobalt'),
  teal: tokenHue('teal'),
  orange: tokenHue('orange'),
  pink: tokenHue('pink'),
};

const RADIUS_MD = tokenRadius('md');
if (RADIUS_MD === undefined)
  throw new Error('@caustic-ui/tokens/theme-input: tokens.radius.md is missing');

/** The radius of a medium control in the tokens (radius.md), before the browser's corner scale. */
export const CORNER_DEFAULT: number = RADIUS_MD;

const DEFAULT_TINT = { paperHue: 0, paperChroma: 0, inkHue: 0, inkChroma: 0, depth: 100 } as const;

/** The inputs of each appearance in the tokens. Only the field edge differs: light draws none, dark one faint line. */
export const DEFAULT_MODES: Readonly<Record<Mode, ModeInputs>> = {
  light: { ...DEFAULT_TINT, fieldEdge: tokenFieldEdge('light') },
  dark: { ...DEFAULT_TINT, fieldEdge: tokenFieldEdge('dark') },
};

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
  light: DEFAULT_MODES.light,
  dark: DEFAULT_MODES.dark,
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
  fieldEdge: { min: 0, max: 16, step: 1 },
  corner: { min: 0, max: 24, step: 1 },
  scale: { min: 90, max: 112, step: 1 },
  density: { min: -2, max: 2, step: 1 },
} as const;

export const DENSITY_LABELS: readonly string[] = [
  'Compact',
  'Cozy',
  'Regular',
  'Roomy',
  'Comfortable',
] as const;

export function densityLabel(step: number): string {
  return DENSITY_LABELS[step - RANGE.density.min] ?? 'Regular';
}

/** The default --cs-corner-scale (tokens.corner): one value for squircle corners, one for circular arcs. */
const CORNER_SCALE = tokenCorner();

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

function modeOf(data: unknown, mode: Mode): ModeInputs {
  const depth = clampInt(
    field(data, 'depth'),
    RANGE.depth.min,
    RANGE.depth.max,
    DEFAULT_MODES[mode].depth,
  );
  return {
    paperHue: hueOf(field(data, 'paperHue'), 0),
    paperChroma: clampInt(
      field(data, 'paperChroma'),
      RANGE.paperChroma.min,
      RANGE.paperChroma.max,
      0,
    ),
    inkHue: hueOf(field(data, 'inkHue'), 0),
    inkChroma: clampInt(field(data, 'inkChroma'), RANGE.inkChroma.min, RANGE.inkChroma.max, 0),
    depth: Math.round(depth / RANGE.depth.step) * RANGE.depth.step,
    // A theme saved, or a link made, before this input has none and takes the token value.
    fieldEdge: clampInt(
      field(data, 'fieldEdge'),
      RANGE.fieldEdge.min,
      RANGE.fieldEdge.max,
      DEFAULT_MODES[mode].fieldEdge,
    ),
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
    light: modeOf(field(data, 'light'), 'light'),
    dark: modeOf(field(data, 'dark'), 'dark'),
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
    a.depth === b.depth &&
    a.fieldEdge === b.fieldEdge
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
  return mode === 'light'
    ? { ...state, light: { ...state.light, ...change } }
    : { ...state, dark: { ...state.dark, ...change } };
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

const HEADING_ROLES: readonly string[] = [
  'title-sm',
  'title',
  'title-lg',
  'display',
  'display-lg',
] as const;

export interface TextStep {
  readonly role: string;
  readonly family: 'ui' | 'mono';
  /** Font size in px. */
  readonly size: number;
  /** Line height in px. */
  readonly line: number;
  readonly weight: number;
}

/**
 * The smallest size a scaled text step may take: the smallest step of the tokens, which is the 12px functional floor
 * (FOUNDATION.md). Scaling the type down never takes caption or code-sm under it.
 */
export const TYPE_FLOOR: number = Math.min(...tokenTypeRoles().map(([, [, size]]) => size));

function scaledStep(
  role: string,
  family: 'ui' | 'mono',
  size: number,
  line: number,
  weight: number,
  state: ThemeState,
): TextStep {
  const factor = state.scale / 100;
  // Sizes land on quarter pixels and never under TYPE_FLOOR; line heights on whole pixels.
  const nextSize =
    state.scale === 100 ? size : Math.max(TYPE_FLOOR, Math.round(size * factor * 4) / 4);
  const nextLine =
    state.scale === 100 ? line : Math.max(Math.ceil(nextSize), Math.round(line * factor));
  const heading = state.headingWeight !== 0 && HEADING_ROLES.includes(role);
  return {
    role,
    family,
    size: nextSize,
    line: nextLine,
    weight: heading ? state.headingWeight : weight,
  };
}

/** Every --cs-text-* step with the type scale and the heading weight applied. */
export function textSteps(state: ThemeState): readonly TextStep[] {
  return tokenTypeRoles().map(([role, [family, size, line, weight]]) =>
    scaledStep(role, family, size, line, weight, state),
  );
}

const ICON_SIZING = tokenIconSizing();

/** The index of the icon step for a font size: size x ratio, snapped to the nearest step, ties up (tokens.mjs textIconStep). */
function iconStepIndex(size: number): number {
  const want = size * ICON_SIZING.ratio;
  const distance = (index: number) => Math.abs((ICON_SIZING.steps[index]?.[1] ?? Infinity) - want);
  return ICON_SIZING.steps.reduce(
    (best, _, index) => (distance(index) <= distance(best) ? index : best),
    0,
  );
}

/**
 * The icon size of every text step, by CSS variable without the prefix: `icon-body` beside the text and `icon-only-body`,
 * one step more, in an icon-only button. The value is the icon step (xs to xl), so the type scale moves the icons.
 */
export function iconPairs(steps: readonly TextStep[]): Readonly<Record<string, string>> {
  const out: Record<string, string> = {};
  const last = ICON_SIZING.steps.length - 1;
  const name = (index: number) => ICON_SIZING.steps[Math.min(index, last)]?.[0] ?? '';
  for (const step of steps) {
    const index = iconStepIndex(step.size);
    out[`icon-${step.role}`] = name(index);
    if (ICON_SIZING.onlyRoles.includes(step.role)) out[`icon-only-${step.role}`] = name(index + 1);
  }
  return out;
}

/** The icon pairs as custom properties; `nested` adds the Tailwind names that :root derives from them. */
function iconLines(pairs: Readonly<Record<string, string>>, nested: boolean): Line[] {
  return Object.entries(pairs).flatMap(([name, step]): Line[] => {
    const value = `var(--cs-icon-${step})`;
    const own: Line = [`--cs-${name}`, value];
    return nested ? [own, [`--spacing-${name}`, value]] : [own];
  });
}

/*
 * The steps the token file sets again at or under its compact breakpoint
 * (tokens.typeCompact and breakpoint.compact; caustic.tokens.css, "Responsive
 * compact heading scale"). An override on :root would otherwise undo them, so
 * the export scales these too.
 */
const TYPE_ROLES = new Map(tokenTypeRoles());
const COMPACT_STEPS: readonly (readonly [role: string, size: number, line: number])[] =
  tokenTypeCompact().flatMap(([role, target]) => {
    const spec = TYPE_ROLES.get(target);
    return spec ? [[role, spec[1], spec[2]] as const] : [];
  });
const COMPACT_BREAKPOINT = tokenBreakpoint('compact');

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
 * ladder of the tokens, level -1 halfway to it and level 0 the regular one.
 * Levels 1 and 2 keep the regular heights: a roomier page has more space
 * between its surfaces, not taller controls (densitySpace).
 */
export function densitySizes(density: number): readonly DensitySize[] {
  const out: DensitySize[] = [];
  for (const group of DENSITY_GROUPS) {
    const regular = tokenSizes(group) ?? {};
    const compact = tokenSizes(`${group}-compact`) ?? {};
    for (const [step, value] of Object.entries(regular)) {
      const low = compact[step] ?? value;
      const px = density >= 0 ? value : density === -1 ? Math.round((value + low) / 2) : low;
      out.push({ group, step, px });
    }
  }
  return out;
}

/*
 * The space roles, density steps and surface insets at a density level, by CSS
 * variable without the prefix ("space-cards", "pad-card"). The values come from
 * the token source: -2 is data-density="compact", 0 the default and 2
 * data-density="spacious". The levels between take the ladder step nearest the
 * middle, and the default when the middle is as far from both:
 * -1 narrows the large insets (card, dialog, panel 24 to 20) and the space
 *    between groups, and keeps the small gaps;
 *  1 widens cards (24), sections (32), page sections (64) and turns (28);
 *  2 goes on to 32, 48, 96 and 32, and widens columns and the section and page
 *    insets too, which have no ladder step between their two values.
 */
export function densitySpace(density: number): Readonly<Record<string, number>> {
  return tokenDensitySpace(density);
}

function densityLines(density: number): Line[] {
  return [
    ...densitySizes(density).map((size): Line => [
      `--cs-${size.group}-${size.step}`,
      `${size.px}px`,
    ]),
    ...Object.entries(densitySpace(density)).map(([name, px]): Line => [`--cs-${name}`, `${px}px`]),
  ];
}

/*
 * What the token file derives from the space variables on :root only, for a
 * nested scope: the padding a role shares with a surface (--cs-space-card), the
 * alias roles (--cs-space-buttons) and the Tailwind --spacing-* names. The
 * two-axis roles and the surface insets have no such name: their utilities read
 * the --cs-* variables themselves.
 */
function nestedSpaceLines(density: number): Line[] {
  const px = densitySpace(density);
  const lines: Line[] = [];
  for (const [name, value] of Object.entries(px)) {
    const size = `${value}px`;
    if (name.startsWith('surface-inset-')) continue;
    if (name.startsWith('pad-')) {
      const role = name.slice('pad-'.length);
      lines.push(
        [`--cs-space-${role}`, size],
        [`--spacing-${name}`, size],
        [`--spacing-${role}`, size],
      );
    } else if (name.startsWith('space-')) {
      if (!/-[xy]$/.test(name)) lines.push([`--spacing-${name.slice('space-'.length)}`, size]);
    } else lines.push([`--spacing-${name}`, size]);
  }
  for (const [alias, role] of tokenSpaceAliases()) {
    const size = `${px[`space-${role}`] ?? 0}px`;
    lines.push([`--cs-space-${alias}`, size], [`--spacing-${alias}`, size]);
  }
  lines.push(['--spacing-surface', `${px['pad-card'] ?? 0}px`]);
  return lines;
}

/** A density level as custom properties for a nested scope: heights, space, and what :root derives from the space. */
export function densityVars(density: number): ThemeVars {
  const vars: ThemeVars = {};
  for (const [name, value] of [...densityLines(density), ...nestedSpaceLines(density)])
    vars[name] = value;
  return vars;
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
export function colourVars(state: ThemeState, mode: Mode): ThemeVars {
  const inputs = state[mode];
  const vars: ThemeVars = {
    '--cs-paper-hue': inputs.paperHue,
    '--cs-paper-chroma': chroma(inputs.paperChroma),
    '--cs-ink-hue': inputs.inkHue,
    '--cs-ink-chroma': chroma(inputs.inkChroma),
    '--cs-shadow-strength': strength(inputs.depth),
    '--cs-field-edge-strength': `${inputs.fieldEdge}%`,
  };
  for (const name of HUE_NAMES) vars[`--cs-hue-${name}`] = state.hues[name];
  return vars;
}

/**
 * The shared inputs as custom properties for a nested scope: the fonts, every
 * text step with its Tailwind twins and its icon sizes, and the heights and spacing of the density.
 * The token file derives these on :root only, so a scope that is not :root
 * (a themed preview) declares them again. Colour comes from colourVars.
 */
export function sharedVars(state: ThemeState): ThemeVars {
  const vars: ThemeVars = {};
  for (const [name, value] of fontLines(state)) vars[name] = value;
  vars['--font-mono'] = 'var(--cs-font-mono)';
  for (const step of textSteps(state)) {
    for (const [name, value] of textLines(step, true)) vars[name] = value;
  }
  for (const [name, value] of iconLines(iconPairs(textSteps(state)), true)) vars[name] = value;
  return { ...vars, ...densityVars(state.density) };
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
      out.push({
        name: `--cs-paper-hue, ${mode}`,
        from: String(base.paperHue),
        to: String(now.paperHue),
      });
      out.push({
        name: `--cs-paper-chroma, ${mode}`,
        from: chroma(base.paperChroma),
        to: chroma(now.paperChroma),
      });
    }
    if (now.inkChroma !== base.inkChroma) {
      out.push({
        name: `--cs-ink-hue, ${mode}`,
        from: String(base.inkHue),
        to: String(now.inkHue),
      });
      out.push({
        name: `--cs-ink-chroma, ${mode}`,
        from: chroma(base.inkChroma),
        to: chroma(now.inkChroma),
      });
    }
    if (now.depth !== base.depth) {
      out.push({
        name: `--cs-shadow-strength, ${mode}`,
        from: strength(base.depth),
        to: strength(now.depth),
      });
    }
    if (now.fieldEdge !== base.fieldEdge) {
      out.push({
        name: `--cs-field-edge-strength, ${mode}`,
        from: `${base.fieldEdge}%`,
        to: `${now.fieldEdge}%`,
      });
    }
  }
  for (const name of HUE_NAMES) {
    if (state.hues[name] !== d.hues[name]) {
      out.push({
        name: `--cs-hue-${name}`,
        from: String(d.hues[name]),
        to: String(state.hues[name]),
      });
    }
  }
  if (state.corner !== d.corner)
    out.push({ name: 'Corner, medium control', from: `${d.corner}px`, to: `${state.corner}px` });
  if (!sameFont(state.uiFont, d.uiFont)) {
    out.push({ name: '--cs-font-ui', from: DEFAULT_FAMILY.ui, to: fontLabel(state.uiFont, 'ui') });
  }
  if (!sameFont(state.monoFont, d.monoFont)) {
    out.push({
      name: '--cs-font-mono',
      from: DEFAULT_FAMILY.mono,
      to: fontLabel(state.monoFont, 'mono'),
    });
  }
  if (state.scale !== d.scale)
    out.push({ name: 'Type scale', from: `${d.scale}%`, to: `${state.scale}%` });
  if (state.headingWeight !== d.headingWeight) {
    out.push({
      name: 'Heading weight',
      from: weightLabel(d.headingWeight),
      to: weightLabel(state.headingWeight),
    });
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

/*
 * Fonts the theme names. The export never writes a remote @import: Caustic stylesheets stay free of remote requests
 * (safe under a strict CSP and offline, tokens.mjs `font`). A library or named font gets a comment with the <link> to
 * put in the document head instead; `npx @caustic-ui/cli fonts` sets up the default faces.
 */
function fontImports(state: ThemeState): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [choice, role] of [
    [state.uiFont, 'ui'],
    [state.monoFont, 'mono'],
  ] as const) {
    if (choice.source === 'default' || choice.source === 'upload') continue;
    const label = `"${choice.family}" (${role === 'ui' ? 'UI' : 'mono'} font)`;
    const href = fontHref(choice);
    if (href !== undefined) {
      if (seen.has(href)) continue;
      seen.add(href);
      // A comment cannot hold "*/": the address is percent-encoded there.
      const safe = href.replaceAll('*/', '*%2F');
      out.push(
        `/* Load ${label} in your app: <link rel="stylesheet" href="${safe}"> in the document head. */`,
      );
    } else {
      out.push(`/* ${label} is not loaded here: load it in your app. */`);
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
  const head: string[] = [
    `/* ${EXPORT_FILE}: Caustic theme overrides. Import after the Caustic styles. */`,
  ];
  const imports = fontImports(state);
  if (imports.length > 0) head.push(...imports);
  const out: string[] = [head.join('\n')];

  const faces = fontFaces(state);
  if (faces.length > 0) {
    out.push(
      `/* Uploaded fonts: put these files in a fonts/ folder beside ${EXPORT_FILE}. */\n${faces.join('\n')}`,
    );
  }

  // Shared inputs and what is derived from them.
  const shared: Line[] = [];
  for (const name of HUE_NAMES) {
    if (state.hues[name] !== d.hues[name])
      shared.push([`--cs-hue-${name}`, String(state.hues[name])]);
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
    // The icons follow the text they sit beside; only the pairs that moved to another step are written.
    const beforePairs = iconPairs(base);
    const moved = Object.entries(iconPairs(steps)).filter(
      ([name, step]) => step !== beforePairs[name],
    );
    shared.push(...iconLines(Object.fromEntries(moved), false));
  }
  if (state.density !== d.density) {
    const regular = new Map(densityLines(d.density));
    shared.push(...densityLines(state.density).filter(([name, px]) => px !== regular.get(name)));
  }
  if (shared.length > 0)
    out.push(
      `/* Shared: hues, fonts, text steps, control heights, spacing. */\n${block(':root', shared)}`,
    );

  // A step written above would undo the narrow-screen value of the Caustic styles, so that value is written again.
  const compactRoles = COMPACT_STEPS.filter(([role]) => written.has(role));
  if (compactRoles.length > 0) {
    const compact: Line[] = [];
    for (const [role, size, line] of compactRoles) {
      const from = steps.find((step) => step.role === role);
      if (!from) continue;
      const step = scaledStep(role, from.family, size, line, from.weight, {
        ...state,
        headingWeight: 0,
      });
      compact.push(...textLines({ ...step, weight: from.weight }, false));
      const wide = iconPairs([from]);
      const narrow = Object.entries(iconPairs([step])).filter(
        ([name, icon]) => icon !== wide[name],
      );
      compact.push(...iconLines(Object.fromEntries(narrow), false));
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
        block(':root', [['--cs-corner-scale', round2(CORNER_SCALE.round * factor)]], '  '),
        '}',
      ].join('\n'),
    );
  }

  // The field edge has a default of its own in each appearance, and a value on :root would carry into dark. So dark is
  // written when it differs from its default or when light is written, and a light subtree then takes its value back.
  const edge = (mode: Mode): Line => ['--cs-field-edge-strength', `${state[mode].fieldEdge}%`];
  const lightEdge = state.light.fieldEdge === d.light.fieldEdge ? [] : [edge('light')];
  const darkEdge =
    lightEdge.length === 0 && state.dark.fieldEdge === d.dark.fieldEdge ? [] : [edge('dark')];

  const light = [...modeLines(state.light, d.light), ...lightEdge];
  if (light.length > 0) out.push(`/* Light: paper, ink, shadow. */\n${block(':root', light)}`);

  // Written against the light block, which :root carries into dark. A nested [data-theme="dark"] subtree takes it too.
  const dark = [...modeLines(state.dark, state.light), ...darkEdge];
  if (dark.length > 0) {
    out.push(
      [
        '/* Dark: paper, ink, shadow. */',
        block(':root[data-theme="dark"],\n[data-theme="dark"]', dark),
        '@media (prefers-color-scheme: dark) {',
        block(':root:not([data-theme="light"])', dark, '  '),
        '}',
      ].join('\n'),
    );
    // A light subtree inside a dark page inherits the dark inputs, so it takes back each light value that differs.
    out.push(
      [
        '/* A light subtree inside a dark page: the light inputs again. */',
        block('[data-theme="light"]', [
          ...modeLines(state.light, state.dark),
          ...(darkEdge.length > 0 ? [edge('light')] : []),
        ]),
      ].join('\n'),
    );
  }

  if (out.length === 1) out.push('/* No overrides: these are the Caustic defaults. */');
  return `${out.join('\n\n')}\n`;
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
 * Links from before the field edge (le<percent>, de<percent>) have none and take the token value.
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
    if (now.fieldEdge !== d[mode].fieldEdge) parts.push(`${code}e${now.fieldEdge}`);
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
  fieldEdge?: number | undefined;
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
    if (kind === 'e') {
      draft.fieldEdge = intOf(rest);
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
    else if (head === 'l' && 'pise'.includes(kind) && kind !== '') tint(light, kind, rest.slice(1));
    else if (head === 'd' && 'pise'.includes(kind) && kind !== '') tint(dark, kind, rest.slice(1));
    else if (head === 'p' || head === 'i') {
      // First-version links: one tint for both appearances.
      tint(light, head, rest);
      tint(dark, head, rest);
    } else if (head === 'c') {
      const value = intOf(rest);
      // First-version links gave the corner in percent of the default (30 to 140).
      if (value !== undefined)
        corner = value > RANGE.corner.max ? Math.round((CORNER_DEFAULT * value) / 100) : value;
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

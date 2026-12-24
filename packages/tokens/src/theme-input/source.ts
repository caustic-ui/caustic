// Typed reads of the token values (@caustic-ui/tokens/tokens) that the theme input model needs. Every value the model
// derives from comes from here, so nothing is copied by hand from packages/ir/src/foundation/tokens.mjs. A value the
// token source must hold and does not is an error, never a silent default.
import tokens from '@caustic-ui/tokens/tokens';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const values: unknown = tokens;

function group(name: string): Record<string, unknown> {
  const found = isRecord(values) ? values[name] : undefined;
  return isRecord(found) ? found : {};
}

function numberRecord(value: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isRecord(value)) return out;
  for (const [key, item] of Object.entries(value)) if (typeof item === 'number') out[key] = item;
  return out;
}

function required<T>(value: T | undefined, what: string): T {
  if (value === undefined)
    throw new Error(`@caustic-ui/tokens/theme-input: tokens.${what} is missing`);
  return value;
}

/** A text role of the tokens: font family, size and line height in px, weight. */
export type TypeRole = readonly [family: 'ui' | 'mono', size: number, line: number, weight: number];

/** An OKLCH colour: lightness 0-1, chroma, hue angle. */
export type Oklch = readonly [l: number, c: number, h: number];

/** `radius.<name>` in px. */
export function tokenRadius(name: string): number | undefined {
  const value = group('radius')[name];
  return typeof value === 'number' ? value : undefined;
}

/** `font.<name>`: a font-family stack. */
export function tokenFont(name: string): string | undefined {
  const value = group('font')[name];
  return typeof value === 'string' ? value : undefined;
}

/** `size.<group>`: step to px. */
export function tokenSizes(name: string): Record<string, number> | undefined {
  const value = group('size')[name];
  return isRecord(value) ? numberRecord(value) : undefined;
}

/** `densitySpace.<level>`: the space variables density sets (name without `--cs-`) in px, at a level from -2 to 2. */
export function tokenDensitySpace(level: number): Record<string, number> {
  return numberRecord(required(group('densitySpace')[String(level)], `densitySpace.${level}`));
}

/** The space roles that read another role's variable: alias → role. */
export function tokenSpaceAliases(): readonly (readonly [alias: string, role: string])[] {
  return Object.entries(group('spaceRoleScale')).flatMap(([role, spec]) =>
    isRecord(spec) && typeof spec['alias'] === 'string' ? [[role, spec['alias']] as const] : [],
  );
}

/** Every `type.<role>` in token order. */
export function tokenTypeRoles(): readonly (readonly [role: string, spec: TypeRole])[] {
  const out: (readonly [string, TypeRole])[] = [];
  for (const [role, spec] of Object.entries(group('type'))) {
    if (!Array.isArray(spec)) continue;
    const items: readonly unknown[] = spec;
    const [family, size, line, weight] = items;
    if (
      (family === 'ui' || family === 'mono') &&
      typeof size === 'number' &&
      typeof line === 'number' &&
      typeof weight === 'number'
    ) {
      out.push([role, [family, size, line, weight]]);
    }
  }
  return out;
}

/** `iconTextRatio` and the icon scale: what sizes an icon from the text beside it. */
export function tokenIconSizing(): {
  readonly ratio: number;
  readonly steps: readonly (readonly [step: string, px: number])[];
  /** Roles that have an icon-only size: one step more than the icon beside their text. */
  readonly onlyRoles: readonly string[];
} {
  const ratio = isRecord(values) ? values['iconTextRatio'] : undefined;
  return {
    ratio: required(typeof ratio === 'number' ? ratio : undefined, 'iconTextRatio'),
    steps: Object.entries(required(tokenSizes('icon'), 'size.icon')),
    onlyRoles: Object.keys(group('iconOnlyPair')),
  };
}

/** `corner`: the --cs-corner-scale for squircle corners and for the best-fit circular arc. */
export function tokenCorner(): { readonly squircle: number; readonly round: number } {
  const corner = numberRecord(group('corner'));
  return {
    squircle: required(corner['squircle'], 'corner.squircle'),
    round: required(corner['round'], 'corner.round'),
  };
}

/** `breakpoint.<name>` in px. */
export function tokenBreakpoint(name: string): number {
  return required(numberRecord(group('breakpoint'))[name], `breakpoint.${name}`);
}

/** `typeCompact`: role → the role whose size it takes at or under the compact breakpoint. */
export function tokenTypeCompact(): readonly (readonly [role: string, target: string])[] {
  return Object.entries(group('typeCompact')).flatMap(([role, target]) =>
    typeof target === 'string' ? [[role, target] as const] : [],
  );
}

/** `hues.<name>[0]`: the default angle of every hue ramp. */
export function tokenHueAngles(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [name, ramp] of Object.entries(group('hues'))) {
    if (Array.isArray(ramp) && typeof ramp[0] === 'number') out[name] = ramp[0];
  }
  return out;
}

/** `tintInputs`: where the paper and ink tints reach the gray ladders. */
export function tokenTintInputs(): { readonly paperMaxStep: number; readonly neutralMaxL: number } {
  const tint = numberRecord(group('tintInputs'));
  return {
    paperMaxStep: required(tint['paperMaxStep'], 'tintInputs.paperMaxStep'),
    neutralMaxL: required(tint['neutralMaxL'], 'tintInputs.neutralMaxL'),
  };
}

/** `primitives.<name>`: the untinted OKLCH value of a primitive. */
export function tokenPrimitive(name: string): Oklch | undefined {
  const value = group('primitives')[name];
  if (!Array.isArray(value)) return undefined;
  const items: readonly unknown[] = value;
  const [l, c, h] = items;
  return typeof l === 'number' && typeof c === 'number' && typeof h === 'number'
    ? [l, c, h]
    : undefined;
}

/** `themes.<mode>.<name>`: the primitive spec ("<primitive>" or "<primitive>/<alpha>") of a semantic colour. */
export function tokenThemeSpec(mode: 'light' | 'dark', name: string): string | undefined {
  const theme = group('themes')[mode];
  const spec = isRecord(theme) ? theme[name] : undefined;
  return typeof spec === 'string' ? spec : undefined;
}

/** The alpha of the `field-edge` token in percent: the edge of a soft field, 0 where the theme draws none. */
export function tokenFieldEdge(mode: 'light' | 'dark'): number {
  const spec = required(tokenThemeSpec(mode, 'field-edge'), `themes.${mode}.field-edge`);
  return Math.round(Number(spec.split('/')[1] ?? 1) * 100);
}

/** `toneStates.<name>`: a tone state face as [face token, ink token, mix step toward the ink in OKLab]. */
export function tokenToneState(
  name: string,
): readonly [face: string, ink: string, step: number] | undefined {
  const value = group('toneStates')[name];
  if (!Array.isArray(value)) return undefined;
  const items: readonly unknown[] = value;
  const [face, ink, step] = items;
  return typeof face === 'string' && typeof ink === 'string' && typeof step === 'number'
    ? [face, ink, step]
    : undefined;
}

/** A contrast rule of the token build: foreground, background ("a@b" is a over b), minimum, note, level. */
export type ContrastRule = readonly [
  fg: string,
  bg: string,
  min: number,
  note: string,
  level: string | undefined,
];

/** `contrastRules`: the pairs the token build checks. */
export function tokenContrastRules(): readonly ContrastRule[] {
  const rules = isRecord(values) ? values['contrastRules'] : undefined;
  if (!Array.isArray(rules)) return [];
  const list: readonly unknown[] = rules;
  return list.flatMap((rule): ContrastRule[] => {
    if (!Array.isArray(rule)) return [];
    const items: readonly unknown[] = rule;
    const [fg, bg, min, note, level] = items;
    if (typeof fg !== 'string' || typeof bg !== 'string' || typeof min !== 'number') return [];
    return [
      [
        fg,
        bg,
        min,
        typeof note === 'string' ? note : '',
        typeof level === 'string' ? level : undefined,
      ],
    ];
  });
}

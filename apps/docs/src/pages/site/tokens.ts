import { type CSSProperties } from 'react';
import rawTokens from '@caustic-ui/tokens/tokens';

/*
 * The five axes of the template preview: inline custom properties that restyle
 * the real screens on the page.
 *
 * Every axis is a set of real `--cs-*` tokens from @caustic-ui/tokens:
 *   Surface  data-theme plus --cs-color-bg / surface / bg-sunken / border(-subtle)
 *   Accent   --cs-color-surface-inverse / text-inverse / focus-ring. Caustic has
 *            no separate accent token: emphasis is the inverse surface, which
 *            the solid Button and the neutral Progress both use.
 *   Corner   --cs-corner-scale
 *   Type     --cs-font-ui
 *   Density  --cs-control-* / --cs-field-* / --cs-row-* (derived from tokens.mjs)
 *
 * The token file derives radii and the Tailwind theme twins on :root, so a
 * scope that is not :root has to derive them again. `.cx-skin` in site.css
 * does that; in an app the overrides sit on :root and need no such help.
 */

export type CssVars = Record<`--${string}`, string | number>;

export const cssVars = (vars: CssVars): CSSProperties => vars;

type Decl = readonly [name: `--${string}`, value: string];

export type SurfaceId = 'paper' | 'warm' | 'obsidian' | 'slate';
export type AccentId = 'ink' | 'cobalt' | 'violet' | 'forest' | 'ember';
export type CornerId = 'sharp' | 'soft' | 'round';
export type TypeId = 'geist' | 'system' | 'serif' | 'mono';
export type DensityId = 'regular' | 'compact';

export interface TokenChoice {
  readonly surface: SurfaceId;
  readonly accent: AccentId;
  readonly corner: CornerId;
  readonly type: TypeId;
  readonly density: DensityId;
}

interface Option<Id extends string> {
  readonly id: Id;
  readonly label: string;
  /** The color shown on the option's swatch, when the axis is a color. */
  readonly swatch?: string;
  readonly decls: readonly Decl[];
}

interface SurfaceOption extends Option<SurfaceId> {
  readonly mode: 'light' | 'dark';
}

interface CornerOption extends Option<CornerId> {
  /** Multiplier on the default --cs-corner-scale. */
  readonly factor: number;
}

const SURFACES: readonly SurfaceOption[] = [
  { id: 'paper', label: 'Paper', mode: 'light', swatch: '#fbfbfa', decls: [] },
  {
    id: 'warm',
    label: 'Warm',
    mode: 'light',
    swatch: '#f3ecdf',
    decls: [
      ['--cs-color-bg', '#f3ecdf'],
      ['--cs-color-surface', '#fbf7ef'],
      ['--cs-color-bg-sunken', '#ebe2d2'],
      ['--cs-color-border-subtle', '#e4d9c6'],
      ['--cs-color-border', '#d6c8b0'],
    ],
  },
  { id: 'obsidian', label: 'Dark', mode: 'dark', swatch: '#131315', decls: [] },
  {
    id: 'slate',
    label: 'Slate',
    mode: 'dark',
    swatch: '#121821',
    decls: [
      ['--cs-color-bg', '#0c1016'],
      ['--cs-color-surface', '#121821'],
      ['--cs-color-bg-sunken', '#080b10'],
      ['--cs-color-border-subtle', '#1f2835'],
      ['--cs-color-border', '#2a3545'],
    ],
  },
] as const;

function accent(id: AccentId, label: string, hex: string): Option<AccentId> {
  return {
    id,
    label,
    swatch: hex,
    decls: [
      ['--cs-color-surface-inverse', hex],
      ['--cs-color-text-inverse', '#ffffff'],
      ['--cs-color-focus-ring', hex],
    ],
  };
}

const ACCENTS: readonly Option<AccentId>[] = [
  { id: 'ink', label: 'Ink', decls: [] },
  accent('cobalt', 'Cobalt', '#2f5fe0'),
  accent('violet', 'Violet', '#6a4fd6'),
  accent('forest', 'Forest', '#1f7a52'),
  accent('ember', 'Ember', '#c2491d'),
] as const;

const CORNERS: readonly CornerOption[] = [
  { id: 'sharp', label: 'Sharp', factor: 0.3, decls: [] },
  { id: 'soft', label: 'Soft', factor: 1, decls: [] },
  { id: 'round', label: 'Round', factor: 1.4, decls: [] },
] as const;

const TYPES: readonly Option<TypeId>[] = [
  { id: 'geist', label: 'Geist', decls: [] },
  {
    id: 'system',
    label: 'System',
    decls: [['--cs-font-ui', 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif']],
  },
  {
    id: 'serif',
    label: 'Serif',
    decls: [
      [
        '--cs-font-ui',
        '"Newsreader", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
      ],
    ],
  },
  {
    id: 'mono',
    label: 'Mono',
    decls: [
      [
        '--cs-font-ui',
        '"Geist Mono", ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
      ],
    ],
  },
] as const;

function compactScale(
  group: 'control-compact' | 'field-compact' | 'row-compact',
  prefix: 'control' | 'field' | 'row',
): readonly Decl[] {
  const size: unknown = rawTokens.size;
  if (typeof size !== 'object' || size === null || !(group in size)) return [];
  const entries: unknown = Reflect.get(size, group);
  if (typeof entries !== 'object' || entries === null) return [];
  const out: Decl[] = [];
  for (const [step, px] of Object.entries(entries)) {
    if (typeof px === 'number') out.push([`--cs-${prefix}-${step}`, `${px}px`]);
  }
  return out;
}

/** The values `:root[data-density="compact"]` sets in @caustic-ui/tokens. */
const COMPACT: readonly Decl[] = [
  ...compactScale('control-compact', 'control'),
  ...compactScale('field-compact', 'field'),
  ...compactScale('row-compact', 'row'),
] as const;

const DENSITIES: readonly Option<DensityId>[] = [
  { id: 'regular', label: 'Regular', decls: [] },
  { id: 'compact', label: 'Compact', decls: COMPACT },
] as const;

function pick<Id extends string, T extends Option<Id>>(
  options: readonly T[],
  id: Id,
): T | undefined {
  return options.find((option) => option.id === id);
}

export function surfaceMode(choice: TokenChoice): 'light' | 'dark' {
  return pick(SURFACES, choice.surface)?.mode ?? 'light';
}

function chosenDecls(choice: TokenChoice): readonly Decl[] {
  return [
    ...(pick(SURFACES, choice.surface)?.decls ?? []),
    ...(pick(ACCENTS, choice.accent)?.decls ?? []),
    ...(pick(TYPES, choice.type)?.decls ?? []),
    ...(pick(DENSITIES, choice.density)?.decls ?? []),
  ];
}

/** Inline custom properties for a `.cx-skin` wrapper around a real screen. */
export function skinStyle(choice: TokenChoice): CSSProperties {
  const vars: CssVars = { '--cx-corner': pick(CORNERS, choice.corner)?.factor ?? 1 };
  for (const [name, value] of chosenDecls(choice)) vars[name] = value;
  return cssVars(vars);
}

/** The choice as short readable pairs, for the token strip of the preview. */
export function choiceSummary(
  choice: TokenChoice,
): readonly { readonly axis: string; readonly value: string }[] {
  return [
    { axis: 'Surface', value: pick(SURFACES, choice.surface)?.label ?? '' },
    { axis: 'Accent', value: pick(ACCENTS, choice.accent)?.label ?? '' },
    { axis: 'Corner', value: pick(CORNERS, choice.corner)?.label ?? '' },
    { axis: 'Type', value: pick(TYPES, choice.type)?.label ?? '' },
    { axis: 'Density', value: pick(DENSITIES, choice.density)?.label ?? '' },
  ];
}

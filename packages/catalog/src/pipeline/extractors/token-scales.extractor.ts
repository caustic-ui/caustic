// Extracts token utility lists, semantic color/elevation/motion tables, and generated token-scale constants from @caustic-ui/tokens dist.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import type { CatalogSemantic } from '../../schema/catalog.schema.ts';

const Allowlist = z.object({
  spacingSteps: z.array(z.number()),
  durationNames: z.array(z.string()),
  fontWeights: z.array(z.string()),
});

const Resolved = z.object({ hex: z.string(), alpha: z.number() });

export interface TokensSource {
  meta: { name: string; version: string };
  font: Record<string, string>;
  type: Record<string, [string, number, number, number, number]>;
  radius: Record<string, number>;
  space: Record<string, number>;
  spaceCanonical?: number[] | undefined;
  spaceSemantic: Record<string, number>;
  size: {
    control: Record<string, number>;
    field?: Record<string, number> | undefined;
    'field-compact'?: Record<string, number> | undefined;
    row?: Record<string, number> | undefined;
    'row-compact'?: Record<string, number> | undefined;
    icon: Record<string, number>;
  };
  tracking?: Record<string, number> | undefined;
  measure?: Record<string, string> | undefined;
  pageWidth?: Record<string, string> | undefined;
  elevation: { light: Record<string, string>; dark: Record<string, string> };
  motion: {
    duration: Record<string, number>;
    easing: Record<string, string>;
    scale: Record<string, number>;
    shift: { enter: number };
    stagger: { step: number; max: number };
  };
  z: Record<string, number>;
  contrastRules: [string, string, number, ...unknown[]][];
  resolved: {
    light: Record<string, { hex: string; alpha: number }>;
    dark: Record<string, { hex: string; alpha: number }>;
  };
  semanticUse: Record<string, string>;
  semanticGroups: Record<string, string>;
  semanticGroupOf: Record<string, string>;
}

export const TokensSource: z.ZodType<TokensSource> = z.object({
  meta: z.object({ name: z.string(), version: z.string() }),
  font: z.record(z.string(), z.string()),
  type: z.record(z.string(), z.tuple([z.string(), z.number(), z.number(), z.number(), z.number()])),
  radius: z.record(z.string(), z.number()),
  space: z.record(z.string(), z.number()),
  spaceCanonical: z.array(z.number()).optional(),
  spaceSemantic: z.record(z.string(), z.number()),
  size: z.object({
    control: z.record(z.string(), z.number()),
    field: z.record(z.string(), z.number()).optional(),
    'field-compact': z.record(z.string(), z.number()).optional(),
    row: z.record(z.string(), z.number()).optional(),
    'row-compact': z.record(z.string(), z.number()).optional(),
    icon: z.record(z.string(), z.number()),
  }),
  tracking: z.record(z.string(), z.number()).optional(),
  measure: z.record(z.string(), z.string()).optional(),
  pageWidth: z.record(z.string(), z.string()).optional(),
  elevation: z.object({
    light: z.record(z.string(), z.string()),
    dark: z.record(z.string(), z.string()),
  }),
  motion: z.object({
    duration: z.record(z.string(), z.number()),
    easing: z.record(z.string(), z.string()),
    scale: z.record(z.string(), z.number()),
    shift: z.object({ enter: z.number() }),
    stagger: z.object({ step: z.number(), max: z.number() }),
  }),
  z: z.record(z.string(), z.number()),
  contrastRules: z.array(z.tuple([z.string(), z.string(), z.number()]).rest(z.unknown())),
  resolved: z.object({
    light: z.record(z.string(), Resolved),
    dark: z.record(z.string(), Resolved),
  }),
  semanticUse: z.record(z.string(), z.string()),
  semanticGroups: z.record(z.string(), z.string()),
  semanticGroupOf: z.record(z.string(), z.string()),
});

const readJsonFile = (f: string): unknown => JSON.parse(readFileSync(f, 'utf8'));
const uniq = (xs: string[]) => [...new Set(xs)];
const byNumber = (a: number, b: number) => a - b;

export async function loadTokensSource(tokensDist: string): Promise<TokensSource> {
  const mod: unknown = await import(pathToFileURL(join(tokensDist, 'tokens.mjs')).href);
  const def = typeof mod === 'object' && mod !== null && 'default' in mod ? mod.default : undefined;
  return TokensSource.parse(def);
}

/** Token names an author writes after a utility prefix, grouped. Read from the built Tailwind theme and allowlist. */
export function deriveTokens(tokensDist: string): Record<string, string[]> {
  const css = readFileSync(join(tokensDist, 'theme.css'), 'utf8');
  const allow = Allowlist.parse(readJsonFile(join(tokensDist, 'allowlist.json')));
  const theme = css.slice(css.indexOf('@theme'), css.indexOf('\n}', css.indexOf('@theme')));
  const ns = (prefix: string) =>
    [
      ...theme.matchAll(new RegExp(`^\\s*--${prefix}-([a-z0-9][a-z0-9-]*?)(?:--[a-z-]+)?:`, 'gm')),
    ].map((m) => m[1] ?? '');
  const utilities = [...css.matchAll(/^@utility ([a-z][a-z0-9-]*(?:-\*)?) \{/gm)].map(
    (m) => m[1] ?? '',
  );
  return {
    color: uniq(ns('color')),
    size: uniq([...ns('spacing'), ...ns('container')]),
    spacing: [...allow.spacingSteps].toSorted(byNumber).map(String),
    radius: uniq(ns('radius')),
    shadow: uniq(ns('shadow')),
    text: uniq(ns('text')),
    font: uniq([...ns('font'), ...allow.fontWeights]),
    motion: uniq([
      ...allow.durationNames.map((n) => `duration-${n}`),
      ...ns('ease').map((n) => `ease-${n}`),
      ...ns('animate').map((n) => `animate-${n}`),
    ]),
    material: uniq(utilities),
  };
}

const cssColor = (v: { hex: string; alpha: number }) =>
  v.alpha < 1
    ? `${v.hex}${Math.round(v.alpha * 255)
        .toString(16)
        .padStart(2, '0')}`
    : v.hex;

export function deriveSemantic(src: TokensSource): { semantic: CatalogSemantic; errors: string[] } {
  const tokens: CatalogSemantic['tokens'] = {};
  const errors: string[] = [];
  for (const name of Object.keys(src.resolved.light)) {
    const light = src.resolved.light[name];
    const dark = src.resolved.dark[name];
    const use = src.semanticUse[name];
    const group = src.semanticGroupOf[name];
    if (!light || !dark || !use || !group) {
      errors.push(
        `semantic token ${name}: missing a value, a group or a usage note (run pnpm tokens)`,
      );
      continue;
    }
    tokens[name] = {
      group,
      use,
      light: { ...light, css: cssColor(light) },
      dark: { ...dark, css: cssColor(dark) },
    };
  }
  return {
    semantic: {
      name: src.meta.name,
      version: src.meta.version,
      groups: src.semanticGroups,
      tokens,
      elevation: src.elevation,
      motion: src.motion,
    },
    errors,
  };
}

const CANONICAL_SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const fmtKey = (k: string) => (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `'${k}'`);
const fmtRecord = (entries: [string, number][]) =>
  entries.map(([k, v]) => `  ${fmtKey(k)}: ${v},`).join('\n');
const fmtStringTuple = (items: readonly string[]) => items.map((item) => `  '${item}',`).join('\n');

export function renderTokenScalesTs(src: TokensSource): string {
  const canonical = src.spaceCanonical ?? [0, 4, 8, 12, 16, 24, 32, 48, 64, 96];
  const canonicalSet = new Set(canonical);
  const offPolar = Object.values(src.space)
    .filter((n) => !canonicalSet.has(n) && n > 2 && n <= 20)
    .toSorted(byNumber);

  const gapEntries = Object.entries(src.spaceSemantic).filter(([k]) => k.startsWith('gap-'));
  const padEntries = Object.entries(src.spaceSemantic).filter(
    ([k]) => k.startsWith('pad-') && k !== 'pad-control-x' && k !== 'pad-control-y',
  );

  const semanticGapEntries: [string, number][] = gapEntries.map(([k, v]) => [k, v]);
  const semanticPadEntries: [string, number][] = padEntries.map(([k, v]) => [
    k.replace(/^pad-/, 'p-'),
    v,
  ]);
  const grammarGapEntries: [string, number][] = [
    ['none', 0],
    ...gapEntries.map(([k, v]): [string, number] => [k.replace(/^gap-/, ''), v]),
  ];
  const surfacePaddingEntries: [string, number][] = [
    ...padEntries.map(([k, v]): [string, number] => [k.replace(/^pad-/, ''), v]),
    ...Object.entries(src.spaceSemantic).filter(
      ([k]) => k === 'pad-control-x' || k === 'pad-control-y',
    ),
  ];
  const typeRoles = Object.keys(src.type);
  const typeRolePxEntries: [string, number][] = Object.entries(src.type).map(([k, spec]) => [
    `text-${k}`,
    spec[1],
  ]);

  const gapSteps = [
    ...(Object.hasOwn(src.space, '2') && !canonicalSet.has(2) ? [2] : []),
    ...canonical,
  ].toSorted(byNumber);
  const canonicalGapTokens = gapSteps.map((n) => `gap-${n}`);
  const containerPadTokens = [
    'none',
    ...canonical.filter((n) => n > 0 && n <= 32).map((n) => `p-${n}`),
    ...semanticPadEntries.map(([k]) => k),
  ];
  const pageWidthTokens = [...Object.keys(src.pageWidth ?? {}).map((k) => `page-${k}`), 'full'];
  const measureTokens = [...Object.keys(src.measure ?? {}).map((k) => `measure-${k}`), 'none'];
  const radiusTokens = Object.keys(src.radius);

  const sizeUnion = new Set([...Object.keys(src.size.control), ...Object.keys(src.size.row ?? {})]);
  const sizeScaleOrder = [
    ...CANONICAL_SIZE_ORDER.filter((k) => sizeUnion.has(k)),
    ...[...sizeUnion].filter((k) => !CANONICAL_SIZE_ORDER.some((c) => c === k)),
  ];

  return [
    '// Generated from packages/tokens/dist/tokens.mjs by packages/catalog/src/pipeline/build.ts. Do not edit by hand.',
    '',
    `export const SPACE_CANONICAL_PX: readonly number[] = [${canonical.join(', ')}];`,
    '',
    `export const OFF_POLAR_STEPS_PX: readonly number[] = [${offPolar.join(', ')}];`,
    '',
    'export const SEMANTIC_GAP_PX: Readonly<Record<string, number>> = {',
    fmtRecord(semanticGapEntries),
    '};',
    '',
    'export const SEMANTIC_PAD_PX: Readonly<Record<string, number>> = {',
    fmtRecord(semanticPadEntries),
    '};',
    '',
    'export const GRAMMAR_GAP_ALIASES: Readonly<Record<string, number>> = {',
    fmtRecord(grammarGapEntries),
    '};',
    '',
    'export const SURFACE_PADDINGS_PX: Readonly<Record<string, number>> = {',
    fmtRecord(surfacePaddingEntries),
    '};',
    '',
    'export const TYPE_ROLE_NAMES: readonly string[] = [',
    fmtStringTuple(typeRoles),
    '];',
    '',
    'export const TYPE_ROLE_PX: Readonly<Record<string, number>> = {',
    fmtRecord(typeRolePxEntries),
    '};',
    '',
    'export const RADIUS_TOKENS = [',
    fmtStringTuple(radiusTokens),
    '] as const;',
    'export type RadiusTokenId = (typeof RADIUS_TOKENS)[number];',
    '',
    'export const SIZE_SCALE_ORDER = [',
    fmtStringTuple(sizeScaleOrder),
    '] as const;',
    'export type SizeScaleStep = (typeof SIZE_SCALE_ORDER)[number];',
    '',
    'export const CANONICAL_GAP_TOKENS = [',
    fmtStringTuple(canonicalGapTokens),
    '] as const;',
    'export type GapToken = (typeof CANONICAL_GAP_TOKENS)[number];',
    '',
    'export const CONTAINER_PAD_TOKENS = [',
    fmtStringTuple(containerPadTokens),
    '] as const;',
    'export type ContainerPadToken = (typeof CONTAINER_PAD_TOKENS)[number];',
    '',
    'export const PAGE_WIDTH_TOKENS = [',
    fmtStringTuple(pageWidthTokens),
    '] as const;',
    'export type PageWidthToken = (typeof PAGE_WIDTH_TOKENS)[number];',
    '',
    'export const MEASURE_TOKENS = [',
    fmtStringTuple(measureTokens),
    '] as const;',
    'export type MeasureToken = (typeof MEASURE_TOKENS)[number];',
    '',
  ].join('\n');
}

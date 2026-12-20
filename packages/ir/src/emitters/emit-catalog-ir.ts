import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { z } from 'zod';
import * as T from '../foundation/tokens.mjs';
import {
  ICON_STROKE_SPEC,
  LUMINANCE_SUNKEN_DELTA,
  OPTION_ROW_SIZES,
} from '../foundation/style-vocab.ts';
import {
  CompositionArchetype,
  CompositionArchetypesSchema,
} from '../grammar/archetypes/_schema.ts';
import { computeIrFingerprint } from './fingerprint.ts';

export interface CatalogIrEmitResult {
  readonly stale: string[];
  readonly wrote: number;
  readonly removed: string[];
  readonly dsFingerprint: string;
}

const GENERATED_HEADER = '// Generated from @caustic-ui/ir — do not edit by hand.\n';
const CANONICAL_SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const byNumber = (a: number, b: number) => a - b;
const px = (n: number) => `${n}px`;
const group = (prefix: string, rec: Readonly<Record<string, number>>): [string, string][] =>
  Object.entries(rec).map(([k, v]) => [`${prefix}-${k}`, px(v)]);
const fmtKey = (k: string) => (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `'${k}'`);
const fmtRecord = (entries: readonly (readonly [string, number])[]) =>
  entries.map(([k, v]) => `  ${fmtKey(k)}: ${v},`).join('\n');
const fmtStringRecord = (entries: readonly (readonly [string, string])[]) =>
  entries.map(([k, v]) => `  ${fmtKey(k)}: '${v}',`).join('\n');
const fmtStringTuple = (items: readonly string[]) => items.map((item) => `  '${item}',`).join('\n');

function remOrPxToPx(spec: string): number {
  const trimmed = spec.trim();
  if (trimmed.endsWith('rem')) return Math.round(Number.parseFloat(trimmed) * 16);
  if (trimmed.endsWith('px')) return Math.round(Number.parseFloat(trimmed));
  return Math.round(Number.parseFloat(trimmed));
}

export interface TokenScalesBundleJson {
  readonly version: string;
  readonly spaceCanonicalPx: readonly number[];
  readonly gapPx: Readonly<Record<string, number>>;
  readonly padPx: Readonly<Record<string, number>>;
  readonly radiusPx: Readonly<Record<string, number>>;
  readonly pageWidthPx: Readonly<Record<string, number>>;
  readonly measureCh: Readonly<Record<string, string>>;
  readonly typeRolePx: Readonly<Record<string, number>>;
  readonly luminanceSunkenDelta: number;
  readonly sizeLadders: {
    readonly row: Readonly<Record<string, number>>;
    readonly rowCompact: Readonly<Record<string, number>>;
    readonly field: Readonly<Record<string, number>>;
    readonly fieldCompact: Readonly<Record<string, number>>;
    readonly control: Readonly<Record<string, number>>;
    readonly controlCompact: Readonly<Record<string, number>>;
    readonly icon: Readonly<Record<string, number>>;
  };
  readonly iconStrokeSpec: typeof ICON_STROKE_SPEC;
  readonly optionRowSizes: readonly string[];
  readonly trackingEm: Readonly<Record<string, number>>;
  readonly blurPx: Readonly<Record<string, number>>;
  readonly zIndex: Readonly<Record<string, number>>;
  readonly opacity: Readonly<Record<string, number>>;
  readonly breakpointPx: Readonly<Record<string, number>>;
  readonly strokePx: Readonly<Record<string, number>>;
}

/**
 * Every theme token the grammar may name, with its value in the default theme. The name is the CSS variable without
 * `--cs-` (`gap-xl` for `--cs-gap-xl`). Compact ladders and tracking are left out: the density and type scale reach
 * them through the regular names.
 */
export function themeTokenEntries(): [string, string][] {
  return [
    ...Object.entries(T.spaceSemantic).map(([k, v]): [string, string] => [k, px(v)]),
    ...group('radius', T.radius),
    ...group('control', T.size.control),
    ...group('field', T.size.field),
    ...group('row', T.size.row),
    ...group('icon', T.size.icon),
    ...Object.entries(T.type).map(([k, spec]): [string, string] => [
      `text-${k}`,
      `${spec[1]}px/${spec[2]}px`,
    ]),
    ...Object.entries(T.pageWidth).map(([k, v]): [string, string] => [`page-${k}`, v]),
    ...Object.entries(T.measure).map(([k, v]): [string, string] => [`measure-${k}`, v]),
    ...group('shell', T.shell),
  ];
}

const SPACE_DENSITIES = ['compact', 'default', 'spacious'] as const;

/**
 * Ordering rules between space roles, checked in every density so a theme can never make a label sit closer to its
 * input than a lockup, or a section closer than the blocks inside it. Each entry reads `a >= factor * b` (or `>` when
 * strict).
 */
const SPACE_ROLE_ORDER: readonly {
  readonly a: string;
  readonly b: string;
  readonly factor: number;
  readonly strict: boolean;
}[] = [
  { a: 'label', b: 'lockup', factor: 1, strict: true },
  { a: 'inline', b: 'label', factor: 1, strict: false },
  { a: 'part', b: 'blocks', factor: 1, strict: true },
  { a: 'fields', b: 'label', factor: 2, strict: false },
  { a: 'fieldsets', b: 'fields', factor: 2, strict: false },
  { a: 'stack', b: 'blocks', factor: 2, strict: false },
  { a: 'band', b: 'stack', factor: 1, strict: false },
  { a: 'turn', b: 'beat', factor: 2, strict: false },
];

/** How many times `name:` is declared in a stylesheet. */
const declarations = (css: string, name: string) => css.split(`${name}:`).length - 1;

/**
 * G-7 and G-8: space role names collide with no other spacing name and with no other role, every role is emitted
 * where gap-<role> and p-<role> can reach it, and the ordering rules hold in all three densities. `rootCss` is the
 * built caustic.css and `themeCss` the built theme.css.
 */
export function spaceRoleProblems(rootCss: string, themeCss: string): string[] {
  const problems: string[] = [];
  const roles = Object.entries(T.spaceRoles);
  const seen = new Set<string>();
  for (const [role, spec] of roles) {
    if (seen.has(role)) problems.push(`space role ${role}: listed twice`);
    seen.add(role);
    if (declarations(rootCss, `--cs-space-${role}`) !== 1)
      problems.push(`space role ${role}: --cs-space-${role} must be defined exactly once`);
    const spacing = `--spacing-${role}`;
    const target = spec.pad ? `var(--cs-${spec.pad})` : `var(--cs-space-${role})`;
    if (declarations(themeCss, spacing) !== 1)
      problems.push(`space role ${role}: ${spacing} collides with another spacing name`);
    else if (!themeCss.includes(`${spacing}: ${target};`))
      problems.push(`space role ${role}: ${spacing} must point at ${target}`);
    if (spec.pad && T.spaceSemantic[spec.pad] !== spec.default)
      problems.push(`space role ${role}: default must keep the ${spec.pad} value`);
  }
  for (const density of SPACE_DENSITIES) {
    for (const { a, b, factor, strict } of SPACE_ROLE_ORDER) {
      const left = T.spaceRoles[a]?.[density];
      const right = T.spaceRoles[b]?.[density];
      if (left === undefined || right === undefined) {
        problems.push(`space role order: ${a} or ${b} is not a role`);
        continue;
      }
      const ok = strict ? left > factor * right : left >= factor * right;
      if (!ok)
        problems.push(
          `space role order (${density}): ${a} ${left} must be ${strict ? '>' : '>='} ${factor === 1 ? '' : `${factor} x `}${b} ${right}`,
        );
    }
  }
  return problems;
}

function buildTokenScalesData(): {
  tsText: string;
  json: TokenScalesBundleJson;
} {
  const canonical: number[] = [...T.spaceCanonical];
  const canonicalSet = new Set<number>(canonical);
  const offPolar = Object.values(T.space)
    .filter((n) => !canonicalSet.has(n) && n > 2 && n <= 20)
    .toSorted(byNumber);

  const spacePxEntries: [string, number][] = Object.entries(T.space).map(([k, v]) => [k, v]);
  const gapEntries = Object.entries(T.spaceSemantic).filter(([k]) => k.startsWith('gap-'));
  const padEntries = Object.entries(T.spaceSemantic).filter(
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
    ...Object.entries(T.spaceSemantic).filter(
      ([k]) => k === 'pad-control-x' || k === 'pad-control-y',
    ),
  ];
  const typeRoles = Object.keys(T.type);
  const typeRolePxEntries: [string, number][] = Object.entries(T.type).map(([k, spec]) => [
    `text-${k}`,
    spec[1],
  ]);

  const gapSteps = [
    ...(Object.hasOwn(T.space, '2') && !canonicalSet.has(2) ? [2] : []),
    ...canonical,
  ].toSorted(byNumber);
  const canonicalGapTokens = gapSteps.map((n) => `gap-${n}`);
  const canonicalGapPxEntries: [string, number][] = gapSteps.map((n) => [`gap-${n}`, n]);

  const numericContainerPads = canonical.filter((n) => n > 0 && n <= 32);
  const containerPadTokens = [
    'none',
    ...numericContainerPads.map((n) => `p-${n}`),
    ...semanticPadEntries.map(([k]) => k),
  ];
  const containerPadPxEntries: [string, number][] = [
    ['none', 0],
    ...numericContainerPads.map((n): [string, number] => [`p-${n}`, n]),
    ...semanticPadEntries,
  ];

  const pageWidthTokens = [...Object.keys(T.pageWidth).map((k) => `page-${k}`), 'full'];
  const pageWidthPxEntries: [string, number][] = Object.entries(T.pageWidth).map(([k, v]) => [
    `page-${k}`,
    remOrPxToPx(v),
  ]);
  const measureTokens = [...Object.keys(T.measure).map((k) => `measure-${k}`), 'none'];
  const measureChEntries: [string, string][] = Object.entries(T.measure).map(([k, v]) => [
    `measure-${k}`,
    v,
  ]);
  const radiusTokens = Object.keys(T.radius);
  const radiusPxEntries: [string, number][] = Object.entries(T.radius);

  const sizeUnion = new Set([...Object.keys(T.size.control), ...Object.keys(T.size.row)]);
  const sizeScaleOrder = [
    ...CANONICAL_SIZE_ORDER.filter((k) => sizeUnion.has(k)),
    ...[...sizeUnion].filter((k) => !CANONICAL_SIZE_ORDER.some((c) => c === k)),
  ];
  const semanticSpaceStepEntries: [string, number][] = gapEntries.map(([k, v]) => [
    k.replace(/^gap-/, ''),
    v,
  ]);
  const hairlineLengths = Object.values(T.stroke)
    .toSorted(byNumber)
    .map((n) => `${n}px`);
  const canonicalElevationKeys = (['edge', 'edge-strong', 'sm', 'md', 'lg'] as const).filter(
    (k) => k in T.elevation.light,
  );
  const fontSetup = {
    uiStack: T.font.ui ?? '',
    monoStack: T.font.mono ?? '',
    fontHref: T.fontHref,
    suitVersion: T.suitVersion,
    suitFontHref: T.suitFontHref,
    suitWoff2Url: T.suitWoff2Url,
    suitLicenseUrl: T.suitLicenseUrl,
    suitWoff2Sha256: T.suitWoff2Sha256,
    hangulUnicodeRange: T.hangulUnicodeRange,
  };

  const themeTokens = themeTokenEntries();
  const compactTokens: [string, string][] = [
    ...group('control', T.size['control-compact']),
    ...group('field', T.size['field-compact']),
    ...group('row', T.size['row-compact']),
  ];
  const typeStepDown: [string, string][] = Object.entries(T.typeCompact).map(([from, to]) => [
    `text-${from}`,
    `text-${to}`,
  ]);
  const tsText = [
    '// Generated from @caustic-ui/ir foundation tokens. Do not edit by hand.',
    '',
    `export const SPACE_CANONICAL_PX: readonly number[] = [${canonical.join(', ')}];`,
    '',
    'export const SPACE_PX: Readonly<Record<string, number>> = {',
    fmtRecord(spacePxEntries),
    '};',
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
    'export const RADIUS_PX: Readonly<Record<RadiusTokenId, number>> = {',
    fmtRecord(radiusPxEntries),
    '};',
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
    'export const CONTAINER_PAD_PX: Readonly<Record<ContainerPadToken, number>> = {',
    fmtRecord(containerPadPxEntries),
    '};',
    '',
    'export const PAGE_WIDTH_TOKENS = [',
    fmtStringTuple(pageWidthTokens),
    '] as const;',
    'export type PageWidthToken = (typeof PAGE_WIDTH_TOKENS)[number];',
    '',
    "export const PAGE_WIDTH_PX: Readonly<Record<Exclude<PageWidthToken, 'full'>, number>> = {",
    fmtRecord(pageWidthPxEntries),
    '};',
    '',
    'export const MEASURE_TOKENS = [',
    fmtStringTuple(measureTokens),
    '] as const;',
    'export type MeasureToken = (typeof MEASURE_TOKENS)[number];',
    '',
    "export const MEASURE_CH: Readonly<Record<Exclude<MeasureToken, 'none'>, string>> = {",
    fmtStringRecord(measureChEntries),
    '};',
    '',
    'export const SEMANTIC_SPACE_STEP_PX: Readonly<Record<string, number>> = {',
    fmtRecord(semanticSpaceStepEntries),
    '};',
    '',
    'export const HAIRLINE_LENGTHS_LIST: readonly string[] = [',
    fmtStringTuple(hairlineLengths),
    '];',
    '',
    'export const CANONICAL_ELEVATION_KEYS: readonly string[] = [',
    fmtStringTuple(canonicalElevationKeys),
    '];',
    '',
    'export const FONT_SETUP: {',
    '  readonly uiStack: string;',
    '  readonly monoStack: string;',
    '  readonly fontHref: string;',
    '  readonly suitVersion: string;',
    '  readonly suitFontHref: string;',
    '  readonly suitWoff2Url: string;',
    '  readonly suitLicenseUrl: string;',
    '  readonly suitWoff2Sha256: string;',
    '  readonly hangulUnicodeRange: string;',
    '} = {',
    `  uiStack: ${JSON.stringify(fontSetup.uiStack)},`,
    `  monoStack: ${JSON.stringify(fontSetup.monoStack)},`,
    `  fontHref: ${JSON.stringify(fontSetup.fontHref)},`,
    `  suitVersion: ${JSON.stringify(fontSetup.suitVersion)},`,
    `  suitFontHref: ${JSON.stringify(fontSetup.suitFontHref)},`,
    `  suitWoff2Url: ${JSON.stringify(fontSetup.suitWoff2Url)},`,
    `  suitLicenseUrl: ${JSON.stringify(fontSetup.suitLicenseUrl)},`,
    `  suitWoff2Sha256: ${JSON.stringify(fontSetup.suitWoff2Sha256)},`,
    `  hangulUnicodeRange: ${JSON.stringify(fontSetup.hangulUnicodeRange)},`,
    '};',
    '',
    '/** Theme tokens the grammar may name: the CSS variable without `--cs-`. Theme input can change their values. */',
    'export const THEME_TOKENS = [',
    fmtStringTuple(themeTokens.map(([k]) => k)),
    '] as const;',
    'export type ThemeToken = (typeof THEME_TOKENS)[number];',
    '',
    '/** Values in the default theme, only for showing "gap-xl (24px by default)". Never compute layout from these. */',
    'export const THEME_TOKEN_DEFAULT: Readonly<Record<ThemeToken, string>> = {',
    fmtStringRecord(themeTokens),
    '};',
    '',
    '/** Values under data-density="compact" in the default theme, for the tokens that density changes. Display only. */',
    'export const THEME_TOKEN_COMPACT: Readonly<Partial<Record<ThemeToken, string>>> = {',
    fmtStringRecord(compactTokens),
    '};',
    '',
    '/** Below the responsive type breakpoint each of these type roles takes the size of the role it names. */',
    'export const TYPE_STEP_DOWN: Readonly<Partial<Record<ThemeToken, ThemeToken>>> = {',
    fmtStringRecord(typeStepDown),
    '};',
    '',
    '/** Space roles: what a gap or an inset is for (gap-part, p-dialog). The CSS variable is `--cs-space-<role>`. */',
    'export const SPACE_ROLES = [',
    fmtStringTuple(Object.keys(T.spaceRoles)),
    '] as const;',
    'export type SpaceRole = (typeof SPACE_ROLES)[number];',
    '',
    'export const SPACE_DENSITIES = [' +
      SPACE_DENSITIES.map((d) => `'${d}'`).join(', ') +
      '] as const;',
    'export type SpaceDensity = (typeof SPACE_DENSITIES)[number];',
    '',
    'export interface SpaceRoleScale {',
    '  /** `inset` goes with p-*, px-*, py-*; `gap` goes with gap-*. */',
    "  readonly kind: 'inset' | 'gap';",
    '  readonly compact: number;',
    '  readonly default: number;',
    '  readonly spacious: number;',
    '}',
    '',
    '/** Pixels per density. Only `default` is emitted as CSS today; checkers and docs read the rest from here. */',
    'export const SPACE_ROLE_SCALE: Readonly<Record<SpaceRole, SpaceRoleScale>> = {',
    Object.entries(T.spaceRoles)
      .map(
        ([role, r]) =>
          `  ${fmtKey(role)}: { kind: '${r.kind}', compact: ${r.compact}, default: ${r.default}, spacious: ${r.spacious} },`,
      )
      .join('\n'),
    '};',
    '',
  ].join('\n');

  const json: TokenScalesBundleJson = {
    version: T.meta.version,
    spaceCanonicalPx: canonical,
    gapPx: Object.fromEntries(canonicalGapPxEntries),
    padPx: Object.fromEntries(containerPadPxEntries),
    radiusPx: Object.fromEntries(radiusPxEntries),
    pageWidthPx: Object.fromEntries(pageWidthPxEntries),
    measureCh: Object.fromEntries(measureChEntries),
    typeRolePx: Object.fromEntries(typeRolePxEntries),
    luminanceSunkenDelta: LUMINANCE_SUNKEN_DELTA,
    sizeLadders: {
      row: { ...T.size.row },
      rowCompact: { ...T.size['row-compact'] },
      field: { ...T.size.field },
      fieldCompact: { ...T.size['field-compact'] },
      control: { ...T.size.control },
      controlCompact: { ...T.size['control-compact'] },
      icon: { ...T.size.icon },
    },
    iconStrokeSpec: ICON_STROKE_SPEC,
    optionRowSizes: [...OPTION_ROW_SIZES],
    trackingEm: { ...T.tracking },
    blurPx: { ...T.blur },
    zIndex: { ...T.z },
    opacity: { ...T.opacity },
    breakpointPx: { ...T.breakpoint },
    strokePx: { ...T.stroke },
  };

  return { tsText, json };
}

function toPlainRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value));
}

function readVer(filePath: string): string {
  const raw: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
  const v = typeof raw === 'object' && raw !== null ? Reflect.get(raw, 'version') : undefined;
  return typeof v === 'string' ? v : '0.0.0';
}

function readPackageExportsManifest(repoRoot: string): Record<
  string,
  {
    readonly version: string;
    readonly exports: Record<string, unknown>;
    readonly publishExports: Record<string, unknown>;
  }
> {
  const pkgNames = ['tokens', 'icons', 'react', 'catalog', 'cli'] as const;
  const packages: Record<
    string,
    {
      readonly version: string;
      readonly exports: Record<string, unknown>;
      readonly publishExports: Record<string, unknown>;
    }
  > = {};

  for (const dirName of pkgNames) {
    const pkgJsonPath = join(repoRoot, 'packages', dirName, 'package.json');
    const parsed: unknown = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
    if (typeof parsed !== 'object' || parsed === null) continue;
    const name = Reflect.get(parsed, 'name');
    const version = Reflect.get(parsed, 'version');
    const exp = Reflect.get(parsed, 'exports');
    const pub = Reflect.get(parsed, 'publishConfig');
    const pubExp =
      typeof pub === 'object' && pub !== null ? Reflect.get(pub, 'exports') : undefined;
    if (typeof name === 'string' && typeof version === 'string') {
      packages[name] = {
        version,
        exports: toPlainRecord(exp),
        publishExports: toPlainRecord(pubExp),
      };
    }
  }
  return packages;
}

function buildArchetypeJsonSchema(version: string): Record<string, unknown> {
  const single = z.toJSONSchema(CompositionArchetype, { unrepresentable: 'any' });
  const list = z.toJSONSchema(CompositionArchetypesSchema, { unrepresentable: 'any' });
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'Caustic CompositionArchetype IR Schema',
    version,
    archetype: single,
    archetypeList: list,
  };
}

function collectIrTsFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir, { withFileTypes: true }).toSorted((a, b) =>
    a.name.localeCompare(b.name),
  );
  const out: string[] = [];
  for (const e of entries) {
    const abs = join(dir, e.name);
    if (e.isDirectory()) out.push(...collectIrTsFiles(abs));
    else if (e.isFile() && e.name.endsWith('.ts')) out.push(abs);
  }
  return out;
}

export function emitCatalogIr(options: {
  repoRoot: string;
  checkOnly: boolean;
}): CatalogIrEmitResult {
  const irSrc = join(options.repoRoot, 'packages/ir/src');
  const catalogGenSrc = join(options.repoRoot, 'packages/catalog/src/generated');
  const catalogBundles = join(options.repoRoot, 'packages/catalog/generated/bundles');

  const { tsText: tokenScalesTs, json: tokenScalesJson } = buildTokenScalesData();

  const desiredFiles = new Map<string, string>();
  const irTokenScalesAbs = join(irSrc, 'foundation/token-scales.generated.ts');
  desiredFiles.set(irTokenScalesAbs, tokenScalesTs);

  // Mirror Layer 0 runtime modules cleanly into packages/catalog/src/generated/ so packages/catalog
  // compiles with rootDir="src", isolatedDeclarations=true, and zero dependency on private @caustic-ui/ir.
  const irSubdirs = ['foundation', 'grammar', 'rules'] as const;
  for (const sub of irSubdirs) {
    for (const absSrc of collectIrTsFiles(join(irSrc, sub))) {
      const relFromIrSrc = relative(irSrc, absSrc);
      const targetAbs = join(catalogGenSrc, relFromIrSrc);
      const content =
        relFromIrSrc === 'foundation/token-scales.generated.ts'
          ? tokenScalesTs
          : `${GENERATED_HEADER}${readFileSync(absSrc, 'utf8')}`;
      desiredFiles.set(targetAbs, content);
    }
  }

  const catalogVer = readVer(join(options.repoRoot, 'packages/catalog/package.json'));
  const reactVer = readVer(join(options.repoRoot, 'packages/react/package.json'));
  const tokensVer = readVer(join(options.repoRoot, 'packages/tokens/package.json'));
  const generatedFrom = `@caustic-ui/react ${reactVer}, @caustic-ui/tokens ${tokensVer}`;

  const fingerprint = computeIrFingerprint({
    repoRoot: options.repoRoot,
    catalogVersion: catalogVer,
    generatedFrom,
  });

  const exportsManifest = {
    version: catalogVer,
    generatedFrom,
    packages: readPackageExportsManifest(options.repoRoot),
  };

  desiredFiles.set(
    join(catalogBundles, 'archetype.schema.json'),
    `${JSON.stringify(buildArchetypeJsonSchema(catalogVer), null, 2)}\n`,
  );
  desiredFiles.set(
    join(catalogBundles, 'token-scales.json'),
    `${JSON.stringify(tokenScalesJson, null, 2)}\n`,
  );
  desiredFiles.set(
    join(catalogBundles, 'exports-manifest.json'),
    `${JSON.stringify(exportsManifest, null, 2)}\n`,
  );
  desiredFiles.set(
    join(catalogBundles, 'ir-fingerprint.json'),
    `${JSON.stringify(fingerprint, null, 2)}\n`,
  );

  const stale: string[] = [];
  const removed: string[] = [];
  let wrote = 0;

  for (const [absPath, expected] of desiredFiles) {
    const current = existsSync(absPath) ? readFileSync(absPath, 'utf8') : undefined;
    if (current !== expected) {
      if (options.checkOnly) {
        stale.push(relative(options.repoRoot, absPath));
      } else {
        mkdirSync(dirname(absPath), { recursive: true });
        writeFileSync(absPath, expected);
        wrote += 1;
      }
    }
  }

  // Detect or clean orphan mirrored files inside packages/catalog/src/generated
  if (existsSync(catalogGenSrc)) {
    for (const existingAbs of collectIrTsFiles(catalogGenSrc)) {
      if (!desiredFiles.has(existingAbs)) {
        if (options.checkOnly) {
          stale.push(`${relative(options.repoRoot, existingAbs)} (orphan generated file)`);
        } else {
          rmSync(existingAbs);
          removed.push(relative(options.repoRoot, existingAbs));
        }
      }
    }
  }

  return {
    stale,
    wrote,
    removed,
    dsFingerprint: fingerprint.dsFingerprint,
  };
}

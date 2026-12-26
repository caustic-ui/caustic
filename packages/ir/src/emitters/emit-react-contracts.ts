import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as T from '../foundation/tokens.mjs';
import {
  CATEGORY_KINDS,
  COMPONENT_EMPHASIS,
  CONCENTRIC_INNER_RADIUS,
  CONTROL_SIZES,
  FIELD_SIZES,
  FIELD_VARIANTS,
  ICON_STROKE_SPEC,
  KIND_KEY_MAP,
  LIST_GAPS,
  MOTION_REACT_SPEC,
  OPTION_ROW_CLASS,
  OPTION_ROW_SIZES,
  SHADOWS,
  SURFACE_VARIANTS,
  TONES,
  VARIANTS,
  defaultVariantOf,
  nestedVariantOf,
} from '../foundation/style-vocab.ts';

export interface ReactContractsEmitResult {
  readonly files: string[];
  readonly stale: string[];
  readonly wrote: number;
}

const GENERATED_HEADER = '// Generated from @caustic-ui/ir — do not edit by hand.\n';

const quote = (v: string): string => `'${v}'`;
const stringArrayConst = (name: string, items: readonly string[]): string =>
  `export const ${name} = [${items.map(quote).join(', ')}] as const;`;

function renderIconStrokeSpecBlock(): string[] {
  return [
    'export const ICON_STROKE_SPEC = {',
    `  default: ${ICON_STROKE_SPEC.default},`,
    `  muted: ${ICON_STROKE_SPEC.muted},`,
    `  selected: ${ICON_STROKE_SPEC.selected},`,
    `  nonScaling: ${ICON_STROKE_SPEC.nonScaling},`,
    '} as const;',
  ];
}

function renderIconStrokeSpecGenerated(): string {
  return [GENERATED_HEADER.trimEnd(), '', ...renderIconStrokeSpecBlock(), ''].join('\n');
}

/** The px of `anchor-popup`. Radix takes the offset as a number, which cannot follow density, so the role must not either. */
function anchorPopupPx(): number {
  const role = T.spaceRoleScale['anchor-popup'];
  if (role === undefined || role.compact !== role.default || role.spacious !== role.default)
    throw new Error('space role anchor-popup must exist and have one size in every density');
  return role.default;
}

function renderCommonPropsGenerated(): string {
  const radii = Object.keys(T.radius);
  const blockRadii = radii.filter((r) => r !== 'full');

  const mapLines = (
    name: string,
    keyType: string,
    valType: string,
    entries: readonly (readonly [string, string])[],
  ): string[] => [
    `export const ${name}: Record<${keyType}, ${valType}> = {`,
    ...entries.map(([k, v]) => `  ${k}: ${quote(v)},`),
    '};',
  ];

  const semanticGapEntries: Array<[string, string]> = LIST_GAPS.map((g) => {
    if (g === 'auto') return [g, ''];
    if (g === 'none') return [g, 'gap-0'];
    return [g, `gap-${g}`];
  });

  const subtleEdgeEntries: Array<[string, string]> = TONES.map((tone) => [
    tone,
    tone === 'neutral' ? 'inset-ring inset-ring-border' : `inset-ring inset-ring-${tone}-edge`,
  ]);

  return [
    GENERATED_HEADER.trimEnd(),
    '',
    stringArrayConst('TONES', TONES),
    'export type Tone = (typeof TONES)[number];',
    '',
    stringArrayConst('RADII', radii),
    'export type Radius = (typeof RADII)[number];',
    '',
    "export type BlockRadius = Exclude<Radius, 'full'>;",
    `export const BLOCK_RADII: readonly [${blockRadii.map(quote).join(', ')}] = [${blockRadii.map(quote).join(', ')}] as const satisfies readonly BlockRadius[];`,
    '',
    stringArrayConst('SHADOWS', SHADOWS),
    'export type Shadow = (typeof SHADOWS)[number];',
    '',
    stringArrayConst('SIZES', CONTROL_SIZES),
    'export type Size = (typeof SIZES)[number];',
    '',
    stringArrayConst('GAPS', LIST_GAPS),
    'export type Gap = (typeof GAPS)[number];',
    '',
    stringArrayConst('VARIANTS', VARIANTS),
    'export type Variant = (typeof VARIANTS)[number];',
    '',
    stringArrayConst('FIELD_VARIANTS', FIELD_VARIANTS),
    'export type FieldVariant = (typeof FIELD_VARIANTS)[number];',
    '',
    stringArrayConst('FIELD_SIZES', FIELD_SIZES),
    'export type FieldSize = (typeof FIELD_SIZES)[number];',
    '',
    stringArrayConst('SURFACE_VARIANTS', SURFACE_VARIANTS),
    'export type SurfaceVariant = (typeof SURFACE_VARIANTS)[number];',
    '',
    `export type OptionRowSize = ${OPTION_ROW_SIZES.map(quote).join(' | ')};`,
    '',
    ...renderIconStrokeSpecBlock(),
    '',
    ...mapLines(
      'radiusClass',
      'Radius',
      'string',
      radii.map((r) => [r, `rounded-${r}`]),
    ),
    '',
    ...mapLines(
      'blockRadiusClass',
      'BlockRadius',
      'string',
      blockRadii.map((r) => [r, `rounded-${r}`]),
    ),
    '',
    ...mapLines(
      'concentricInnerRadius',
      'Radius',
      'Radius',
      radii.map((r) => [r, CONCENTRIC_INNER_RADIUS[r] ?? r]),
    ),
    '',
    ...mapLines(
      'concentricInnerRadiusClass',
      'Radius',
      'string',
      radii.map((r) => [r, `rounded-${CONCENTRIC_INNER_RADIUS[r] ?? r}`]),
    ),
    '',
    ...mapLines(
      'shadowClass',
      'Shadow',
      'string',
      SHADOWS.map((s) => [s, `shadow-${s}`]),
    ),
    '',
    ...mapLines(
      'shadowFlatClass',
      'Shadow',
      'string',
      SHADOWS.map((s) => [s, s === 'none' ? '' : `shadow-${s}`]),
    ),
    '',
    ...mapLines('gapClass', 'Gap', 'string', semanticGapEntries),
    '',
    `export const ANCHOR_GAP: number = ${anchorPopupPx()};`,
    '',
    ...mapLines(
      'sizeNoneClass',
      'Size',
      'string',
      CONTROL_SIZES.map((s) => [s, '']),
    ),
    '',
    ...mapLines('subtleEdgeClass', 'Tone', 'string', subtleEdgeEntries),
    '',
    ...mapLines(
      'optionRowSize',
      'OptionRowSize',
      'string',
      OPTION_ROW_SIZES.map((s) => [s, OPTION_ROW_CLASS[s]]),
    ),
    '',
  ].join('\n');
}

function renderCategoryGenerated(): string {
  const hues = [...T.categoryHues];
  const keys = [...hues, 'block'];
  const indexType = hues.map((_, idx) => String(idx + 1)).join(' | ');

  const keyRecord = (name: string, fn: (key: string) => string): string[] => [
    `export const ${name}: Record<CategoryKey, string> = {`,
    ...keys.map((k) => `  ${k}: ${quote(fn(k))},`),
    '};',
  ];

  return [
    GENERATED_HEADER.trimEnd(),
    '',
    stringArrayConst('CATEGORY_HUES', hues),
    'export type CategoryHue = (typeof CATEGORY_HUES)[number];',
    '',
    stringArrayConst('CATEGORY_KINDS', CATEGORY_KINDS),
    'export type CategoryKind = (typeof CATEGORY_KINDS)[number];',
    '',
    `export type CategoryIndex = ${indexType};`,
    'export type Category = CategoryIndex | CategoryKind;',
    "export type CategoryKey = CategoryHue | 'block';",
    '',
    'export const KIND_KEY: Record<CategoryKind, CategoryKey> = {',
    ...CATEGORY_KINDS.map((k) => `  ${k}: ${quote(KIND_KEY_MAP[k] ?? 'block')},`),
    '};',
    '',
    ...keyRecord('categoryFaceClass', (k) =>
      k === 'block' ? 'bg-surface-muted' : `bg-category-${k}-face`,
    ),
    '',
    ...keyRecord('categoryInkClass', (k) =>
      k === 'block' ? 'text-text-secondary' : `text-category-${k}-ink`,
    ),
    '',
    '/** A tag without a face: clear, with the text step of the theme. A selected row sets --cs-outline-*, and there it is filled. */',
    ...keyRecord('categoryClearClass', (k) =>
      k === 'block'
        ? 'bg-transparent text-text-secondary'
        : `bg-[var(--cs-outline-category-${k}-fill,transparent)] text-[color:var(--cs-outline-category-${k}-text,var(--color-category-${k}-text))]`,
    ),
    '',
    ...keyRecord('categoryMarkClass', (k) =>
      k === 'block' ? 'text-text-secondary' : `text-category-${k}`,
    ),
    '',
    ...keyRecord('categorySolidClass', (k) =>
      k === 'block' ? 'bg-surface-inverse' : `bg-category-${k}`,
    ),
    '',
    ...keyRecord('categoryEdgeClass', (k) =>
      k === 'block'
        ? 'inset-ring inset-ring-border'
        : `inset-ring inset-ring-[color:var(--cs-outline-edge,var(--color-category-${k}-edge))]`,
    ),
    '',
    ...keyRecord('categoryOnSolidClass', (k) =>
      k === 'block' ? 'text-text-inverse' : `text-category-${k}-ink`,
    ),
    '',
  ].join('\n');
}

function renderMotionGenerated(): string {
  const { ease, dur, shift, enterBlur } = MOTION_REACT_SPEC;
  return [
    GENERATED_HEADER.trimEnd(),
    '',
    'export type Bezier = readonly [number, number, number, number];',
    '',
    'export const EASE: {',
    '  readonly standard: Bezier;',
    '  readonly enter: Bezier;',
    '  readonly panel: Bezier;',
    '  readonly exit: Bezier;',
    '} = {',
    `  standard: [${ease.standard.join(', ')}],`,
    `  enter: [${ease.enter.join(', ')}],`,
    `  panel: [${ease.panel.join(', ')}],`,
    `  exit: [${ease.exit.join(', ')}],`,
    '};',
    '',
    'export const DUR: {',
    '  readonly micro: number;',
    '  readonly enter: number;',
    '  readonly layout: number;',
    '  readonly exit: number;',
    '  readonly exitLayout: number;',
    '} = {',
    `  micro: ${dur.micro},`,
    `  enter: ${dur.enter},`,
    `  layout: ${dur.layout},`,
    `  exit: ${dur.exit},`,
    `  exitLayout: ${dur.exitLayout},`,
    '};',
    '',
    'export const SHIFT: {',
    '  readonly block: number;',
    '  readonly screen: number;',
    '  readonly exit: number;',
    '} = {',
    `  block: ${shift.block},`,
    `  screen: ${shift.screen},`,
    `  exit: ${shift.exit},`,
    '};',
    '',
    `export const ENTER_BLUR: number = ${enterBlur};`,
    '',
  ].join('\n');
}

function renderEmphasisGenerated(): string {
  const entries = Object.entries(COMPONENT_EMPHASIS);
  return [
    GENERATED_HEADER.trimEnd(),
    '',
    '/** The variant each component takes when none is set: the rung of its role (style-vocab.ts, COMPONENT_EMPHASIS). */',
    'export const emphasisDefault = {',
    ...entries
      .filter(([, spec]) => !spec.forwards)
      .map(([name, spec]) => `  ${name}: ${quote(defaultVariantOf(spec))},`),
    '} as const;',
    '',
    '/** The variant a container takes inside another surface when none is set: the nested-container rung. */',
    'export const nestedEmphasis = {',
    ...entries.flatMap(([name, spec]) => {
      const nested = nestedVariantOf(spec);
      return nested === undefined ? [] : [`  ${name}: ${quote(nested)},`];
    }),
    '} as const;',
    '',
  ].join('\n');
}

export function emitReactContracts(options: {
  reactLibDir: string;
  checkOnly: boolean;
}): ReactContractsEmitResult {
  const outputs: ReadonlyArray<readonly [string, string]> = [
    ['common-props.generated.ts', renderCommonPropsGenerated()],
    ['category.generated.ts', renderCategoryGenerated()],
    ['emphasis.generated.ts', renderEmphasisGenerated()],
    ['motion.generated.ts', renderMotionGenerated()],
  ];

  const stale: string[] = [];
  let wrote = 0;

  for (const [relFile, content] of outputs) {
    const absPath = join(options.reactLibDir, relFile);
    const current = existsSync(absPath) ? readFileSync(absPath, 'utf8') : undefined;
    if (current !== content) {
      if (options.checkOnly) {
        stale.push(`packages/react/src/lib/${relFile}`);
      } else {
        mkdirSync(dirname(absPath), { recursive: true });
        writeFileSync(absPath, content);
        wrote += 1;
      }
    }
  }

  return {
    files: outputs.map(([rel]) => rel),
    stale,
    wrote,
  };
}

export function emitIconContracts(options: {
  iconsSrcDir: string;
  checkOnly: boolean;
}): ReactContractsEmitResult {
  const outputs: ReadonlyArray<readonly [string, string]> = [
    ['stroke-spec.generated.ts', renderIconStrokeSpecGenerated()],
  ];

  const stale: string[] = [];
  let wrote = 0;

  for (const [relFile, content] of outputs) {
    const absPath = join(options.iconsSrcDir, relFile);
    const current = existsSync(absPath) ? readFileSync(absPath, 'utf8') : undefined;
    if (current !== content) {
      if (options.checkOnly) {
        stale.push(`packages/icons/src/${relFile}`);
      } else {
        mkdirSync(dirname(absPath), { recursive: true });
        writeFileSync(absPath, content);
        wrote += 1;
      }
    }
  }

  return {
    files: outputs.map(([rel]) => rel),
    stale,
    wrote,
  };
}

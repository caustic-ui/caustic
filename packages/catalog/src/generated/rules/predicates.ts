// Generated from @caustic-ui/ir — do not edit by hand.
// Shared deterministic design-rule constants and pure token predicates used by both @caustic-ui/cli
// (`npx @caustic-ui/cli check`) and internal `packages/gateway` checks. Numeric scales derive from @caustic-ui/tokens
// via ./token-scales.generated.ts so tokens, grammar, and static checks share one SSOT.
import {
  DENSITY_STEP_SCALE,
  HAIRLINE_LENGTHS_LIST,
  OFF_POLAR_STEPS_PX,
  SEMANTIC_GAP_PX,
  SEMANTIC_PAD_PX,
  SEMANTIC_SPACE_STEP_PX,
  SPACE_CANONICAL_PX,
  SPACE_DENSITIES,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  SURFACE_INSET_SCALE,
  SURFACE_RATIO_INSET,
  SURFACE_RATIOS,
  surfaceRatioSpace,
  TYPE_ROLE_NAMES,
  type SpaceDensity,
  type SpaceDensityValues,
} from '../foundation/token-scales.generated.ts';

export { SEMANTIC_GAP_PX, SEMANTIC_PAD_PX, SEMANTIC_SPACE_STEP_PX };

export const POLAR_CANONICAL_STEPS_PX: readonly number[] = SPACE_CANONICAL_PX;

/** Off-Polar intermediate spacing steps banned on gap/p/px/py. */
export const OFF_POLAR_SPACING_RE: RegExp = new RegExp(
  `^(?:gap(?:-[xy])?|p[xy]?)-(${OFF_POLAR_STEPS_PX.join('|')})$`,
);

/**
 * Off-Polar intermediate steps on the single-side paddings (`pt`, `pb`, `ps`, `pe`, `pl`, `pr`) and on every margin
 * (`m`, `mx`, `my`, `mt` …, negative or not). `caustic check` reports these with `layout-polar-ladder`; the gateway's space.polar-ladder
 * keeps to `OFF_POLAR_SPACING_RE`.
 */
export const OFF_POLAR_SIDE_SPACING_RE: RegExp = new RegExp(
  `^-?(?:p[trblse]|m[xytrblse]?)-(${OFF_POLAR_STEPS_PX.join('|')})$`,
);

/** Removed v1 doubled/legacy spacing shims (`gap-gap-*`, `p-pad-*`, `p-inset-compact-*`). */
export const LEGACY_SPACE_RE: RegExp =
  /^(?:gap(?:-[xy])?-gap-|p(?:[xytrblse])?-(?:pad-|inset-compact-))/;

/** Removed v1 named elevation shadow suffixes pruned in 2.0.0-alpha.0. */
export const LEGACY_SHADOW_NAMES: ReadonlySet<string> = new Set([
  'card',
  'lift',
  'well',
  'artboard',
  'agent',
]);

/** Canonical literal colour regex shared across CLI JSX/CSS checks and Gateway checks. */
export const LITERAL_COLOR_RE: RegExp =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/;

const SEMANTIC_STEP_PATTERN = [...Object.keys(SEMANTIC_SPACE_STEP_PX), ...SPACE_ROLES]
  .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|');

/** Default-density pixels of a space role name (`header-body`, `card`), or null when the name is not a role. */
function spaceRolePx(name: string): number | null {
  for (const role of SPACE_ROLES) if (role === name) return SPACE_ROLE_SCALE[role].default;
  return null;
}
const TOP_PADDING_RE = new RegExp(
  `^(?:pt|py|p)-(?:\\d+|card|card-sm|panel|section|section-lg|page|inset|surface|step-\\d+|${SEMANTIC_STEP_PATTERN}|\\[|\\()`,
);

const isRatioRole = (role: string): role is keyof typeof SURFACE_RATIOS =>
  Object.hasOwn(SURFACE_RATIOS, role);

/** The inset a class list states with `surface-inset-<px>` (the last one wins), or undefined. */
export function surfaceInsetPx(utils: readonly string[]): number | undefined {
  const inset = utils.findLast((u) => /^surface-inset-\d+$/.test(u));
  return inset === undefined ? undefined : Number(inset.slice('surface-inset-'.length));
}

/**
 * Pixels of a gap utility. Inside a surface that states its inset, the ratio roles (`header-body`, `blocks`, `body-footer`)
 * are the share of that inset, as `surface-inset-<px>` sets them.
 */
export function gapPx(util: string, surfaceInset?: number): number | null {
  const ratioRole = util.match(/^gap(?:-[xy])?-(.+)$/)?.[1];
  if (surfaceInset !== undefined && ratioRole !== undefined && isRatioRole(ratioRole))
    return surfaceRatioSpace(ratioRole, surfaceInset);
  if (util in SEMANTIC_GAP_PX) return SEMANTIC_GAP_PX[util] ?? null;
  const sem = util.match(/^gap(?:-[xy])?-(.+)$/);
  if (sem?.[1] && sem[1] in SEMANTIC_SPACE_STEP_PX) {
    return SEMANTIC_SPACE_STEP_PX[sem[1]] ?? null;
  }
  const role = sem?.[1] === undefined ? null : spaceRolePx(sem[1]);
  if (role !== null) return role;
  const m = util.match(/^gap(?:-[xy])?-(\d+)$/);
  return m ? Number(m[1]) : null;
}

const perDensity = (at: (density: SpaceDensity) => number): SpaceDensityValues => ({
  compact: at('compact'),
  default: at('default'),
  spacious: at('spacious'),
});
/**
 * Pixels of a gap or padding utility in each density, or null when it is neither. A raw step is the same in all three, a
 * role and a density step follow their table, and `p-surface` and the ratio roles follow the inset the surface states.
 */
export function spacePxByDensity(util: string, surfaceInset?: number): SpaceDensityValues | null {
  const m = /^(gap(?:-[xy])?|p[xytrblse]?)-(.+)$/.exec(util);
  const prefix = m?.[1];
  const step = m?.[2];
  if (prefix === undefined || step === undefined) return null;
  const inset = SURFACE_INSET_SCALE[String(surfaceInset)] ?? SPACE_ROLE_SCALE[SURFACE_RATIO_INSET];
  const read = (name: string, block: boolean): SpaceDensityValues | null => {
    if (/^\d+$/.test(name)) return perDensity(() => Number(name));
    if (name === 'surface') return inset;
    if (isRatioRole(name)) return perDensity((d) => surfaceRatioSpace(name, inset[d]));
    const densityStep = DENSITY_STEP_SCALE[/^step-(\d+)$/.exec(name)?.[1] ?? ''];
    if (densityStep !== undefined) return densityStep;
    const role = SPACE_ROLES.find((r) => r === name);
    if (role !== undefined) {
      const scale = SPACE_ROLE_SCALE[role];
      return block && scale.y !== undefined ? scale.y : scale;
    }
    const size = SEMANTIC_SPACE_STEP_PX[name];
    return size === undefined ? null : perDensity(() => size);
  };
  return read(step, /^p[ytb]$/.test(prefix));
}

/** A uniform padding that does not have the size of the inset its surface states. */
export interface SurfacePadMismatch {
  readonly inset: number;
  readonly pad: string;
  /** The densities they disagree in, with both sizes. */
  readonly at: readonly { density: SpaceDensity; insetPx: number; padPx: number }[];
}

/**
 * `surface-inset-<px>` beside a uniform padding of another size in some density: the ratio roles inside would be the share
 * of an inset the surface does not have. A raw step (`p-24`) differs in compact, because the stated inset follows density.
 * No padding, `p-0` and `p-px` pass: the parts of that surface pad themselves.
 */
export function surfacePadMismatch(utils: readonly string[]): SurfacePadMismatch | undefined {
  const inset = surfaceInsetPx(utils);
  const pad = utils.findLast((u) => u.startsWith('p-'));
  const wanted = SURFACE_INSET_SCALE[String(inset)];
  if (inset === undefined || pad === undefined || wanted === undefined) return undefined;
  const got = spacePxByDensity(pad, inset);
  if (got === null || got.default === 0) return undefined;
  const at = SPACE_DENSITIES.filter((d) => got[d] !== wanted[d]).map((density) => ({
    density,
    insetPx: wanted[density],
    padPx: got[density],
  }));
  return at.length === 0 ? undefined : { inset, pad, at };
}

export function uniformPadPx(util: string, surfaceInset?: number): number | null {
  if (util === 'p-surface') return spacePxByDensity(util, surfaceInset)?.default ?? null;
  if (util in SEMANTIC_PAD_PX) return SEMANTIC_PAD_PX[util] ?? null;
  const sem = util.match(/^p-(.+)$/);
  if (sem?.[1] && sem[1] in SEMANTIC_SPACE_STEP_PX) {
    return SEMANTIC_SPACE_STEP_PX[sem[1]] ?? null;
  }
  // A two-axis role (p-cell) has different block and inline padding, so it is not uniform.
  const twoAxis = SPACE_ROLES.some((r) => r === sem?.[1] && SPACE_ROLE_SCALE[r].y !== undefined);
  const role = sem?.[1] === undefined || twoAxis ? null : spaceRolePx(sem[1]);
  if (role !== null) return role;
  const m = util.match(/^p-(\d+)$/);
  return m ? Number(m[1]) : null;
}

export function hasTopPadding(util: string): boolean {
  if (/^(?:pt|py|p)-0$/.test(util) || util === 'p-px') return false;
  return TOP_PADDING_RE.test(util);
}

export const CONTAINER_FULL_RADIUS_TAGS: ReadonlySet<string> = new Set([
  'ul',
  'ol',
  'nav',
  'section',
  'article',
  'aside',
  'main',
  'form',
  'table',
]);

export const DATA_SLOT_VARIANT_RE: RegExp = /^\[&_\[data-slot=[^\]]+\]\]$/;
export const DATA_SLOT_STATE_RE: RegExp = /disabled|hover|focus|selected|checked/;

export const HEADING_ROLE_RE: RegExp = /^text-(?:title(?:-sm|-lg)?|display(?:-lg)?)$/;
export const HEADING_BALANCE_UTILS: ReadonlySet<string> = new Set([
  'text-balance',
  'truncate',
  'whitespace-nowrap',
  'tabular-nums',
  'cs-display',
  'cs-title-1',
  'cs-title-2',
  'cs-title-3',
]);

export const KICKER_TRACKING_UTILS: ReadonlySet<string> = new Set([
  'tracking-kicker',
  'cs-caption',
  'tracking-[var(--cs-tracking-kicker)]',
]);

export const STAT_TABULAR_UTILS: ReadonlySet<string> = new Set(['tabular-nums', 'cs-num']);

/** Font weights outside normal (400) and medium (500) disallowed by TL2 weight governance. */
export const BANNED_WEIGHT_UTILS: ReadonlySet<string> = new Set([
  'font-thin',
  'font-extralight',
  'font-light',
  'font-semibold',
  'font-bold',
  'font-extrabold',
  'font-black',
]);

export function isBannedWeightClass(util: string): boolean {
  return BANNED_WEIGHT_UTILS.has(util);
}

/** The weight of emphasis inside body text (TL5). Headings, labels and controls stay on 400 and 500. */
export const EMPHASIS_WEIGHT_UTIL = 'font-emphasis';

/** Elements whose text is a heading or a label, so the emphasis weight does not belong on them. */
export const EMPHASIS_HEADING_TAGS: ReadonlySet<string> = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'button',
  'label',
  'legend',
  'th',
]);

/** Permitted hairline lengths in arbitrary token utilities, derived from IR stroke tokens. */
export const HAIRLINE_LENGTHS: ReadonlySet<string> = new Set(HAIRLINE_LENGTHS_LIST);

/** Raw character-width arbitrary measures disallowed in favor of max-w-measure-*. */
export const RAW_MEASURE_RE: RegExp = /^max-w-\[\d+(?:\.\d+)?ch\]$/;

/** Resting hairline edge utilities (`inset-ring-0` is excluded because it clears an inset ring). */
export const RESTING_EDGE_RE: RegExp = /^(?:shadow-edge(?:-strong)?|inset-ring(?:-(?!0$).+)?)$/;

/** Floating elevation shadow utilities (canonical sm/md/lg). */
export const FLOATING_SHADOW_RE: RegExp = /^shadow-(?:sm|md|lg)$/;

const SURFACE_OR_WASH_BG_RE =
  /^bg-(?:surface(?:-(?:muted|raised))?|(?:bg-)?sunken|[a-z0-9-]+-wash)$/;

/** Whether a class utility applies a matte surface or semantic wash background fill. */
export function isSurfaceOrWashBgClass(util: string): boolean {
  const base = util.replace(/\/[\w.[\]()-]+$/, '');
  return SURFACE_OR_WASH_BG_RE.test(base);
}

/** Whether a class utility sets a non-zero 4-side border (excludes border-0, border-none, and single-edge hairlines). */
export function isFourSideBorderClass(util: string): boolean {
  if (util === 'border') return true;
  const numMatch = util.match(/^border-(\d+(?:\.\d+)?|\.\d+)$/);
  if (numMatch) return Number(numMatch[1]) > 0;
  if (util.startsWith('border-[') && util.endsWith(']')) {
    const inner = util.slice('border-['.length, -1).trim();
    if (!inner || inner === 'none' || /^0(?:[a-z%]+)?$/i.test(inner)) return false;
    if (/^(?:color:|#|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|hwb\()/i.test(inner))
      return false;
    return true;
  }
  return false;
}

/** Status tones forbidden on general CTA buttons (ink-first hierarchy). */
export const DECORATIVE_BUTTON_TONES: ReadonlySet<string> = new Set(['info', 'success', 'warning']);

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const TEXT_NON_COLOR_RE: RegExp = new RegExp(
  `^text-(?:${TYPE_ROLE_NAMES.map(escapeRegex).join('|')}|left|center|right|start|end|justify|balance|pretty|wrap|nowrap|ellipsis|clip)$`,
);

export function isDisabledOpacityClass(util: string, variants: readonly string[]): boolean {
  const op = util.match(/^opacity-(\d+)$/);
  if (!op || Number(op[1]) >= 100) return false;
  return variants.some((v) => /disabled/.test(v));
}

export function isSlotOverrideClass(util: string, variants: readonly string[]): boolean {
  return (
    util === 'text-text' &&
    variants.some((v) => DATA_SLOT_VARIANT_RE.test(v)) &&
    !variants.some((v) => DATA_SLOT_STATE_RE.test(v))
  );
}

const PLACEHOLDER_VALID_TEXT_UTILS: ReadonlySet<string> = new Set([
  'text-text-placeholder',
  'text-text-disabled',
]);

export function splitClassVariants(cls: string): { variants: string[]; util: string } {
  const rest = cls.startsWith('!') ? cls.slice(1) : cls;
  const variants: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < rest.length; i++) {
    const ch = rest[i];
    if (ch === '[' || ch === '(') depth++;
    else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ':' && depth === 0) {
      variants.push(rest.slice(start, i));
      start = i + 1;
    }
  }
  const util = rest.slice(start).replace(/^!|!$/g, '');
  return { variants, util };
}

export function isPlaceholderNonTokenClass(cls: string): boolean {
  const { variants, util } = splitClassVariants(cls);
  return (
    variants.includes('placeholder') &&
    util.startsWith('text-') &&
    !TEXT_NON_COLOR_RE.test(util) &&
    !PLACEHOLDER_VALID_TEXT_UTILS.has(util)
  );
}

export type GrammarRuleMapping = {
  readonly grammarId: string;
  readonly gatewayRule: string;
  readonly cliRule: string;
  readonly summary: string;
};

/** Canonical mapping between Design Grammar v2 IDs, Gateway author rules, and CLI consumer rules. */
export const GRAMMAR_RULE_MAP: readonly GrammarRuleMapping[] = [
  {
    grammarId: 'BL1-BL2',
    gatewayRule: '-',
    cliRule: 'layout-card-in-card / layout-card-soup / geometry-boundary-double',
    summary: 'Boundary escalation (Space -> Surface -> Hairline) and M1/M2/M3 surface discipline',
  },
  {
    grammarId: 'SL1',
    gatewayRule: 'space.sibling-margin',
    cliRule: 'layout-sibling-margin',
    summary: 'Space siblings with parent gap-*, never positive flow margins or space-x/y',
  },
  {
    grammarId: 'AL1',
    gatewayRule: '-',
    cliRule: 'ghost-negative-margin',
    summary:
      'A ghost control reaches past the edge by its own padding (inset), never by a raw margin',
  },
  {
    grammarId: 'SL4',
    gatewayRule: 'space.polar-ladder',
    cliRule: 'layout-polar-ladder',
    summary: `Stay on the Polar canonical spacing ladder (${SPACE_CANONICAL_PX.join(', ')})`,
  },
  {
    grammarId: 'SL2',
    gatewayRule: 'space.proximity',
    cliRule: 'layout-proximity',
    summary: 'Inner container gap must not exceed container padding (Law of Proximity)',
  },
  {
    grammarId: 'SL3',
    gatewayRule: 'space.surface-inset',
    cliRule: 'space-surface-inset',
    summary: 'A stated surface inset must have the size of the padding beside it in every density',
  },
  {
    grammarId: 'BL3',
    gatewayRule: 'space.hairline-rule',
    cliRule: 'layout-hairline-padding',
    summary: 'Pair border-t dividers with top/vertical/all padding',
  },
  {
    grammarId: 'TL2',
    gatewayRule: 'type.no-semibold-arbitrary',
    cliRule: 'typo-semibold-banned',
    summary:
      'Use font-normal (400) and font-medium (500); font-emphasis only for emphasis inside body text',
  },
  {
    grammarId: 'TL5',
    gatewayRule: 'type.emphasis-heading',
    cliRule: 'typo-semibold-banned',
    summary: 'Keep font-emphasis off headings, labels and buttons unless a reason is recorded',
  },
  {
    grammarId: 'TL2',
    gatewayRule: 'type.placeholder-token',
    cliRule: 'typo-placeholder-token',
    summary:
      'Use placeholder:text-text-placeholder (or placeholder:text-text-disabled) for placeholder text color',
  },
  {
    grammarId: 'TL4',
    gatewayRule:
      'type.heading-balance / type.semantic-measure / type.kicker-tracking / type.stat-tabular-nums',
    cliRule: 'typo-heading-balance / typo-raw-measure / typo-kicker-tracking / typo-stat-tabular',
    summary:
      'Heading balance, semantic measures, uppercase tracking-kicker, and tabular-nums on stats',
  },
  {
    grammarId: 'GL1 / GL3',
    gatewayRule:
      'geometry.single-depth-cue / geometry.container-no-full-radius / geometry.no-box-content-specificity',
    cliRule:
      'geometry-depth-double / geometry-boundary-double / geometry-container-full-radius / geometry-slot-override',
    summary:
      'Single depth cue per state; avoid stacking matte surface/wash fills with 4-side borders; reserve rounded-full for single-piece controls; keep border-box and avoid ancestor data-slot ink overrides',
  },
  {
    grammarId: 'CG1 / Ink-first',
    gatewayRule: 'color.disabled-colour / tone',
    cliRule:
      'color-disabled-opacity / compose-multi-primary / multi-primary-competition / compose-decorative-button-tone',
    summary:
      'Disabled uses disabled color tokens; one neutral solid CTA per band and render scope; no decorative status tones',
  },
];

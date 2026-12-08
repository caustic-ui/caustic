// Generated from @caustic-ui/ir — do not edit by hand.
// Shared deterministic design-rule constants and pure token predicates used by both @caustic-ui/cli
// (`npx @caustic-ui/cli check`) and internal `packages/gateway` checks. Numeric scales derive from @caustic-ui/tokens
// via ./token-scales.generated.ts so tokens, grammar, and static checks share one SSOT.
import {
  OFF_POLAR_STEPS_PX,
  SEMANTIC_GAP_PX,
  SEMANTIC_PAD_PX,
  SPACE_CANONICAL_PX,
  TYPE_ROLE_NAMES,
} from '../foundation/token-scales.generated.ts';

export { SEMANTIC_GAP_PX, SEMANTIC_PAD_PX };

export const POLAR_CANONICAL_STEPS_PX: readonly number[] = SPACE_CANONICAL_PX;

/** Off-Polar intermediate spacing steps banned on gap/p/px/py. */
export const OFF_POLAR_SPACING_RE: RegExp = new RegExp(
  `^(?:gap(?:-[xy])?|p[xy]?)-(${OFF_POLAR_STEPS_PX.join('|')})$`,
);

export function gapPx(util: string): number | null {
  if (util in SEMANTIC_GAP_PX) return SEMANTIC_GAP_PX[util] ?? null;
  const m = util.match(/^gap(?:-[xy])?-(\d+)$/);
  return m ? Number(m[1]) : null;
}

export function uniformPadPx(util: string): number | null {
  if (util in SEMANTIC_PAD_PX) return SEMANTIC_PAD_PX[util] ?? null;
  const m = util.match(/^p-(\d+)$/);
  return m ? Number(m[1]) : null;
}

export function hasTopPadding(util: string): boolean {
  if (/^(?:pt|py|p)-0$/.test(util) || util === 'p-px') return false;
  return /^(?:pt|py|p)-(?:\d+|card|card-sm|panel|section|section-lg|page|inset|\[|\()/.test(util);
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

/** Font weights above medium (500) disallowed by TL2 weight governance. */
export const BANNED_WEIGHT_UTILS: ReadonlySet<string> = new Set([
  'font-semibold',
  'font-bold',
  'font-extrabold',
  'font-black',
]);

export function isBannedWeightClass(util: string): boolean {
  return BANNED_WEIGHT_UTILS.has(util);
}

/** Permitted hairline lengths in arbitrary token utilities. */
export const HAIRLINE_LENGTHS: ReadonlySet<string> = new Set(['0.5px', '1px', '1.5px', '2px']);

/** Raw character-width arbitrary measures disallowed in favor of max-w-measure-*. */
export const RAW_MEASURE_RE: RegExp = /^max-w-\[\d+(?:\.\d+)?ch\]$/;

/** Resting hairline edge utilities (`inset-ring-0` is excluded because it clears an inset ring). */
export const RESTING_EDGE_RE: RegExp = /^(?:shadow-edge(?:-strong)?|inset-ring(?:-(?!0$).+)?)$/;

/** Floating elevation shadow utilities (canonical sm/md/lg plus legacy shadow-1..5, card, lift). */
export const FLOATING_SHADOW_RE: RegExp = /^shadow-(?:sm|md|lg|[1-5]|card|lift)$/;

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

function splitClassVariants(cls: string): { variants: string[]; util: string } {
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
    cliRule: 'layout-card-in-card / layout-card-soup',
    summary: 'Boundary escalation (Space -> Surface -> Hairline) and M1/M2/M3 surface discipline',
  },
  {
    grammarId: 'SL1',
    gatewayRule: 'SL1 sibling-margin',
    cliRule: 'layout-sibling-margin',
    summary: 'Space siblings with parent gap-*, never positive flow margins or space-x/y',
  },
  {
    grammarId: 'SL4',
    gatewayRule: 'SL3 polar-space-ladder',
    cliRule: 'layout-polar-ladder',
    summary:
      'Stay on the 10-step Polar canonical spacing ladder (0, 4, 8, 12, 16, 24, 32, 48, 64, 96)',
  },
  {
    grammarId: 'SL2',
    gatewayRule: 'SL4 proximity-containment',
    cliRule: 'layout-proximity',
    summary: 'Inner container gap must not exceed container padding (Law of Proximity)',
  },
  {
    grammarId: 'BL3',
    gatewayRule: 'SL5 hairline-rule',
    cliRule: 'layout-hairline-padding',
    summary: 'Pair border-t dividers with top/vertical/all padding',
  },
  {
    grammarId: 'TL2',
    gatewayRule: 'TL1 / CL1',
    cliRule: 'typo-semibold-banned / geometry-slot-override',
    summary:
      'Use font-normal (400) and font-medium (500) only; avoid ancestor data-slot ink overrides',
  },
  {
    grammarId: 'TL2',
    gatewayRule: 'TL6',
    cliRule: 'typo-placeholder-token',
    summary:
      'Use placeholder:text-text-placeholder (or placeholder:text-text-disabled) for placeholder text color',
  },
  {
    grammarId: 'TL4',
    gatewayRule: 'TL2 / TL3 / TL4 / TL5',
    cliRule: 'typo-heading-balance / typo-raw-measure / typo-kicker-tracking / typo-stat-tabular',
    summary:
      'Heading balance, semantic measures, uppercase tracking-kicker, and tabular-nums on stats',
  },
  {
    grammarId: 'GL1 / GL3',
    gatewayRule: 'GL1 / GL2',
    cliRule: 'geometry-depth-double / geometry-container-full-radius',
    summary: 'Single depth cue per state; reserve rounded-full for single-piece controls',
  },
  {
    grammarId: 'CG1 / Ink-first',
    gatewayRule: 'CL2 / tone',
    cliRule: 'color-disabled-opacity / compose-multi-primary / compose-decorative-button-tone',
    summary:
      'Disabled uses disabled color tokens; one neutral solid CTA per band; no decorative status tones',
  },
];

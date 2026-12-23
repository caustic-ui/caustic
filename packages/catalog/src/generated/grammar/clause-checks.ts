// Generated from @caustic-ui/ir — do not edit by hand.
// Which check enforces each grammar clause. One entry per clause: `caustic check` rules (consumer apps), gateway rules
// (this repository's components), or a reason the clause is reviewed by eye. The grammar output prints this next to every
// clause with the live rule severity, and `pnpm ir:check` fails when a clause has no entry or an entry names a rule that
// does not exist (clauseCheckProblems).
import { CHECK_RULES, CHECK_RULE_IDS, type CheckRuleId } from '../rules/check-rules.ts';
import type { DesignGrammar } from './grammar.ts';

type ClauseCode = 'BL' | 'SL' | 'SZ' | 'TL' | 'GL' | 'PL' | 'EL' | 'AL' | 'IL';
export type ClauseId = `${ClauseCode}${number}` | `mood:${string}` | `anti:${string}`;

export type ClauseCheck =
  | {
      /** `caustic check` rules that catch a breach in app code. */
      readonly rules: readonly CheckRuleId[];
      /** Gateway rules (`pnpm check:static`) that catch a breach in Caustic component source. */
      readonly gates?: readonly string[];
      /** What the rules above do not catch, reviewed by eye. */
      readonly gap?: string;
    }
  | {
      /** Why no static rule checks this clause, and how it is reviewed instead. */
      readonly review: string;
    };

export const CLAUSE_CHECKS: Readonly<Record<ClauseId, ClauseCheck>> = {
  BL1: {
    rules: ['geometry-boundary-double', 'layout-card-in-card', 'enclosure-depth', 'nested-outline'],
    gap: 'Choosing space before surface before hairline for a new grouping.',
  },
  BL2: {
    rules: ['layout-section-gap'],
    gap: 'Which surface mode a group takes and its gap tier; the rule only finds sibling surfaces with no gap.',
  },
  BL3: {
    rules: ['layout-hairline-padding'],
    gates: ['space.hairline-rule'],
    gap: 'Equal space on both sides of the rule.',
  },
  SL1: {
    rules: ['layout-sibling-margin', 'ghost-negative-margin'],
    gates: ['space.sibling-margin'],
    gap: 'A negative margin on another element that differs from the padding of that element.',
  },
  SL2: {
    rules: ['layout-proximity'],
    gates: ['space.proximity'],
    gap: 'The 2x jump between nested tiers outside archetype rhythm.',
  },
  SL3: {
    rules: ['space-raw-step', 'space-surface-inset'],
    gates: ['space.surface-inset', 'space.size-ladder'],
    gap: 'Which relationship row a space belongs to; the rule only points at raw steps that name no relationship, and its candidates are guesses by size.',
  },
  SL4: {
    rules: ['layout-polar-ladder', 'token-literal', 'space-role-misuse', 'space-raw-step'],
    gates: ['space.polar-ladder', 'space.legacy-space'],
  },
  SZ1: {
    rules: [],
    gates: ['geometry.size-family-coupling'],
    gap: 'Mixed control sizes on one line in app code.',
  },
  SZ2: {
    review:
      'Icon boxes, stroke scaling, multi-line alignment, the hit target floor and box sizing depend on the rendered layout, so no static rule checks them in app code; they are reviewed by eye. In Caustic components the browser geometry suite of the Caustic repository measures the hit target floor and border-box sizing.',
  },
  SZ3: {
    rules: ['icon-role-mismatch'],
    gap: 'Icons whose size or text role is set in another file, icon-only buttons drawn by hand, tiles behind glyphs, and one icon per kind of object.',
  },
  TL1: {
    rules: ['token-unknown-class', 'token-literal'],
    gates: ['type.no-semibold-arbitrary'],
  },
  TL2: {
    rules: ['typo-semibold-banned', 'typo-placeholder-token', 'geometry-slot-override'],
    gates: [
      'type.no-semibold-arbitrary',
      'type.placeholder-token',
      'geometry.no-box-content-specificity',
    ],
    gap: 'Picking the right ink tier for a role.',
  },
  TL3: {
    review:
      'Which pairing a block uses is a composition choice no static rule can judge, so it is reviewed by eye. The type roles and inks inside each pairing are checked by the TL1 and TL2 rules.',
  },
  TL4: {
    rules: [
      'typo-heading-balance',
      'typo-kicker-tracking',
      'typo-stat-tabular',
      'typo-raw-measure',
    ],
    gates: [
      'type.heading-balance',
      'type.kicker-tracking',
      'type.stat-tabular-nums',
      'type.semantic-measure',
    ],
  },
  TL5: {
    rules: ['typo-semibold-banned', 'layout-sibling-margin'],
    gates: ['type.emphasis-heading'],
    gap: 'The size of the paragraph gap, primary ink on emphasised words, one signal per kind of content, and indent before a vertical rule.',
  },
  GL1: {
    rules: ['geometry-container-full-radius', 'token-literal', 'token-unknown-class'],
    gates: ['geometry.container-no-full-radius'],
  },
  GL2: {
    review:
      'Inner radii resolve only in the rendered layout, so no static rule checks them in app code; they are reviewed by eye. In Caustic components the browser geometry suite of the Caustic repository measures that a nested radius never exceeds its parent radius.',
  },
  GL3: { rules: ['geometry-depth-double'], gates: ['geometry.single-depth-cue'] },
  PL1: {
    rules: ['token-literal', 'typo-raw-measure'],
    gap: 'Picking the width tier for the page.',
  },
  PL2: {
    review:
      'AppShell, AppShellAside and SplitLayout take their chrome sizes from the shell tokens. No static rule checks custom shell chrome in app code, so it is reviewed by eye.',
  },
  PL3: {
    rules: ['css-custom-layout'],
    gap: 'Collapse order of shell regions at each breakpoint.',
  },
  PL4: {
    review:
      'Nested scroll owners and sticky offsets show only in the rendered layout, so no static rule checks them; they are reviewed by eye.',
  },
  PL5: {
    rules: ['compose-reinvented'],
    gap: 'Whether a product shell belongs in the core library.',
  },
  PL6: { rules: ['css-custom-layout', 'token-literal'] },
  EL1: {
    rules: ['variant-role-mismatch', 'nested-outline', 'geometry-boundary-double'],
    gap: 'Whether an outline sits on a surface of the same lightness.',
  },
  EL2: {
    rules: ['variant-role-mismatch'],
    gates: ['emphasis.role-default'],
    gap: 'Which role an action plays; the rule accepts every rung a Button has a role for.',
  },
  EL3: {
    rules: ['variant-drift'],
    gap: 'The same role drawn differently on two screens; the rule compares variants inside one band.',
  },
  'mood:monochrome-ink-first': {
    rules: ['compose-decorative-button-tone', 'token-unknown-class'],
    gates: ['color.slot-only', 'color.literal-color'],
  },
  'mood:emphasis-budget': { rules: ['compose-multi-primary', 'multi-primary-competition'] },
  'mood:opaque-matte-surfaces': {
    rules: ['token-unknown-class'],
    gap: 'Translucent fills built from allowed tokens.',
  },
  'mood:hairline-diagram-language': {
    review:
      'Diagram strokes, dotted guides and junction nodes are drawn by hand in SVG, so no static rule checks them; they are reviewed by eye.',
  },
  'mood:calm-typography': {
    rules: ['typo-semibold-banned'],
    gates: ['type.no-semibold-arbitrary'],
  },
  'anti:card-soup': { rules: ['layout-card-soup', 'layout-card-in-card'] },
  'anti:double-depth': { rules: ['geometry-depth-double'], gates: ['geometry.single-depth-cue'] },
  'anti:proximity-inversion': { rules: ['layout-proximity'], gates: ['space.proximity'] },
  'anti:margin-drift': { rules: ['layout-sibling-margin'], gates: ['space.sibling-margin'] },
  'anti:flat-size-scaling': { rules: [], gates: ['geometry.size-family-coupling'] },
  'anti:multi-line-centering': {
    review:
      'Whether text can wrap depends on the content and the container width, so no static rule can tell; it is reviewed by eye.',
  },
  'anti:multi-primary-competition': {
    rules: ['compose-multi-primary', 'multi-primary-competition'],
  },
  'anti:raised-active-nav-row': {
    review:
      'Which row is selected or active is set by state at runtime, so no static rule sees the highlighted row; it is reviewed by eye.',
  },
  'anti:stroke-escalation': { rules: ['variant-role-mismatch', 'geometry-boundary-double'] },
  'anti:nested-outline': { rules: ['nested-outline'] },
  'anti:variant-drift': {
    rules: ['variant-drift'],
    gap: 'The same role drawn differently on two screens.',
  },
  'anti:decorative-chromaticity': { rules: ['compose-decorative-button-tone'] },
  AL1: {
    rules: ['ghost-negative-margin'],
    gap: 'A ghost control left on the edge with its box, and text or icons that start beside the edge. In Caustic components the browser geometry suite of the Caustic repository measures that the label or glyph of an inset control sits on the edge.',
  },
  AL2: {
    review:
      'Where the title text starts depends on the rendered slot and gap, so no static rule checks the column below it; it is reviewed by eye.',
  },
  AL3: {
    review:
      'Widths, row heights and centre lines resolve only in the rendered layout, so no static rule checks them in app code; they are reviewed by eye. In Caustic components the browser geometry suite of the Caustic repository measures the row height and side padding of a list and that a resize handle is centred on its line.',
  },
  IL1: {
    review:
      'Whether a region overflows and what it holds is known only at run time, so no static rule checks it in app code; move through the screen with Tab and look for a ring around a region. In Caustic components the browser suites of the Caustic repository check the tab stop of a scroll region, the size of the focus ring, and that focus shows one line: no gap, no second line in another colour and no parent that cuts it.',
  },
  'anti:ghost-offset': {
    rules: ['ghost-negative-margin'],
    gap: 'A ghost control on the edge with neither a margin nor inset.',
  },
  'anti:axis-drift': {
    review:
      'Different widths, centre lines and row heights show only in the rendered layout, so no static rule sees them; they are reviewed by eye.',
  },
  'anti:region-focus': {
    review:
      'A ring around a region shows only with the keyboard on the rendered screen, so no static rule sees it; it is reviewed by eye.',
  },
  'anti:weight-only-emphasis': {
    review:
      'Whether the text around a phrase is secondary ink depends on what it inherits when rendered, so no static rule can tell; it is reviewed by eye. Weights outside the scale are caught by the TL2 rules.',
  },
  'anti:tiled-glyph': {
    review:
      'A tile is right when the icon is the face of an object and wrong when it decorates a label, and only the meaning of the row tells them apart, so it is reviewed by eye.',
  },
  'anti:railed-nesting': {
    review:
      'A vertical line can also be a divider, a quote mark or a tree guide, so no static rule can tell it from a nesting rail; it is reviewed by eye.',
  },
};

const CLAUSE_KEY = /^(?:BL|SL|SZ|TL|GL|EL|AL|IL)\d+$/;

/** Every clause id the grammar defines, in output order. */
export function grammarClauseIds(g: DesignGrammar): ClauseId[] {
  const ids: ClauseId[] = [];
  for (const section of Object.values(g.domains)) {
    for (const key of Object.keys(section)) if (CLAUSE_KEY.test(key)) ids.push(clauseId(key));
  }
  for (const p of g.pagePolicies.policies) ids.push(clauseId(p.id));
  for (const m of g.domains.composition.moodInvariants) ids.push(`mood:${m.id}`);
  for (const a of g.domains.composition.antiPatterns) ids.push(`anti:${a.id}`);
  return ids;
}

function clauseId(key: string): ClauseId {
  const m = /^(BL|SL|SZ|TL|GL|PL|EL|AL|IL)(\d+)$/.exec(key);
  if (!m) throw new Error(`"${key}" is not a grammar clause id`);
  const [, code, n] = m;
  switch (code) {
    case 'BL':
      return `BL${Number(n)}`;
    case 'SL':
      return `SL${Number(n)}`;
    case 'SZ':
      return `SZ${Number(n)}`;
    case 'TL':
      return `TL${Number(n)}`;
    case 'GL':
      return `GL${Number(n)}`;
    case 'EL':
      return `EL${Number(n)}`;
    case 'AL':
      return `AL${Number(n)}`;
    case 'IL':
      return `IL${Number(n)}`;
    default:
      return `PL${Number(n)}`;
  }
}

/** Problems that fail `pnpm ir:check`: clauses without an entry, entries without a clause, unknown or empty rules. */
export function clauseCheckProblems(g: DesignGrammar): string[] {
  const problems: string[] = [];
  const ids = grammarClauseIds(g);
  const known = new Set<string>(ids);
  const ruleIds = new Set<string>(CHECK_RULE_IDS);
  for (const id of ids)
    if (!(id in CLAUSE_CHECKS)) problems.push(`${id}: no entry in CLAUSE_CHECKS`);
  for (const [id, check] of Object.entries(CLAUSE_CHECKS)) {
    if (!known.has(id)) problems.push(`${id}: the grammar has no such clause`);
    if ('review' in check) {
      if (check.review.trim() === '') problems.push(`${id}: empty review reason`);
      continue;
    }
    if (check.rules.length === 0 && (check.gates ?? []).length === 0)
      problems.push(`${id}: names no rule and no gate; use review instead`);
    for (const r of check.rules)
      if (!ruleIds.has(r)) problems.push(`${id}: unknown check rule "${r}"`);
  }
  return problems;
}

/** "clauses 36: checked 27, reviewed 9 (75%)" for the ir:check report. */
export function clauseCoverageLine(g: DesignGrammar): string {
  const ids = grammarClauseIds(g);
  const reviewed = ids.filter((id) => {
    const c = CLAUSE_CHECKS[id];
    return c !== undefined && 'review' in c;
  }).length;
  const checked = ids.length - reviewed;
  return `clauses ${ids.length}: checked ${checked}, reviewed ${reviewed} (${Math.round((checked / ids.length) * 100)}%)`;
}

/** The whole check entry of a clause for the grammar Markdown: the `caustic check` rules with their live severity, the
 *  gateway rules that hold Caustic component source to the clause, and what no rule catches; or the review reason. */
export function clauseChecksText(id: ClauseId): string {
  const check = CLAUSE_CHECKS[id];
  if (check === undefined) return '';
  if ('review' in check) return `Review: ${check.review}`;
  const severity = new Map<string, string>(CHECK_RULES.map((r) => [r.id, r.severity]));
  const rules = check.rules.map((r) => `\`${r}\` ${severity.get(r) ?? 'unknown'}`).join(', ');
  const gates = (check.gates ?? []).map((g) => `\`${g}\``).join(', ');
  return [
    rules === '' ? 'Checks: no app-code rule in `npx @caustic-ui/cli check`.' : `Checks: ${rules}.`,
    gates === '' ? '' : `Component gates (Caustic source): ${gates}.`,
    check.gap === undefined ? '' : `Not caught, review by eye: ${check.gap}`,
  ]
    .filter((part) => part !== '')
    .join(' ');
}

/** CLAUSE_CHECKS with each rule's live severity, written into grammar.json as `clauseChecks`. */
export function resolvedClauseChecks(): Record<
  string,
  | { rules: { id: string; severity: string }[]; gates: readonly string[]; gap?: string }
  | { review: string }
> {
  const severity = new Map<string, string>(CHECK_RULES.map((r) => [r.id, r.severity]));
  const out: Record<
    string,
    | { rules: { id: string; severity: string }[]; gates: readonly string[]; gap?: string }
    | { review: string }
  > = {};
  for (const [id, check] of Object.entries(CLAUSE_CHECKS)) {
    if ('review' in check) {
      out[id] = { review: check.review };
      continue;
    }
    out[id] = {
      rules: check.rules.map((r) => ({ id: r, severity: severity.get(r) ?? 'unknown' })),
      gates: check.gates ?? [],
      ...(check.gap ? { gap: check.gap } : {}),
    };
  }
  return out;
}

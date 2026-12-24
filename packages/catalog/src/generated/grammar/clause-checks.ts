// Generated from @caustic-ui/ir — do not edit by hand.
// Which check enforces each grammar clause. One entry per clause: `caustic check` rules (consumer code), `caustic audit`
// rules (a running consumer app), gateway rules (this repository's components), or a reason the clause is reviewed by eye. The grammar output prints this next to every
// clause with the live rule severity, and `pnpm ir:check` fails when a clause has no entry or an entry names a rule that
// does not exist (clauseCheckProblems).
import { CHECK_RULES, CHECK_RULE_IDS, type CheckRuleId } from '../rules/check-rules.ts';
import { AUDIT_RULES, AUDIT_RULE_IDS, type AuditRuleId } from '../rules/audit-rules.ts';
import type { DesignGrammar } from './grammar.ts';

type ClauseCode = 'BL' | 'SL' | 'SZ' | 'TL' | 'GL' | 'PL' | 'EL' | 'AL' | 'IL' | 'DL';
export type ClauseId = `${ClauseCode}${number}` | `mood:${string}` | `anti:${string}`;

export type ClauseCheck =
  | {
      /** `caustic check` rules that catch a breach in app code. */
      readonly rules: readonly CheckRuleId[];
      /** `caustic audit` rules that measure a breach on the running app. */
      readonly audits?: readonly AuditRuleId[];
      /** Gateway rules (`pnpm check:static`) that catch a breach in Caustic component source. */
      readonly gates?: readonly string[];
      /** What the rules above do not catch, reviewed by eye. */
      readonly gap?: string;
    }
  | {
      /** Why no rule checks this clause, in code or on the running app, and how it is reviewed instead. */
      readonly review: string;
    };

export const CLAUSE_CHECKS: Readonly<Record<ClauseId, ClauseCheck>> = {
  BL1: {
    rules: [
      'geometry-boundary-double',
      'layout-card-in-card',
      'enclosure-depth',
      'nested-outline',
      'raised-active-row',
    ],
    gap: 'Choosing space before surface before hairline for a new grouping.',
  },
  BL2: {
    rules: ['layout-section-gap'],
    gap: 'Which surface mode a group takes and its gap tier; the rule only finds sibling surfaces with no gap.',
  },
  BL3: {
    rules: ['layout-hairline-padding', 'hairline-asymmetry'],
    gates: ['space.hairline-rule'],
    gap: 'A rule whose parent gap or surface inset is set in another file, card borders and table headers.',
  },
  SL1: {
    rules: ['layout-sibling-margin', 'ghost-negative-margin'],
    gates: ['space.sibling-margin'],
    gap: 'A negative margin on another element that differs from the padding of that element.',
  },
  SL2: {
    rules: ['layout-proximity', 'layout-tier-jump'],
    gates: ['space.proximity'],
    gap: 'The jump between two space roles, and between tiers that sit in different files.',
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
    rules: ['control-size-mixed'],
    gates: ['geometry.size-family-coupling'],
    gap: 'Controls on one line that sit in different wrappers or take their size at run time, and two buttons of different sizes.',
  },
  SZ2: {
    rules: ['typo-multiline-centered'],
    gap: 'Icon boxes, stroke scaling, the hit target floor and box sizing, and a text that wraps without a class that says so. In Caustic components the browser geometry suite of the Caustic repository measures the hit target floor and border-box sizing.',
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
    rules: ['type-role-count'],
    gap: 'Which pairing a block uses, and the roles that components inside a region bring along. The type roles and inks inside each pairing are checked by the TL1 and TL2 rules.',
  },
  TL4: {
    rules: [
      'typo-heading-balance',
      'typo-kicker-tracking',
      'typo-stat-tabular',
      'typo-raw-measure',
      'typo-mono-prose',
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
    rules: ['geometry-nested-radius'],
    gap: 'A radius set by a component or in another file, and layers more than one step apart. In Caustic components the browser geometry suite of the Caustic repository measures that a nested radius never exceeds its parent radius.',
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
    audits: ['audit-hidden-nav'],
    gap: 'Collapse order of shell regions at each breakpoint.',
  },
  PL4: {
    rules: ['layout-nested-scroll'],
    gap: 'Scroll owners in different files, and the offset of sticky headers and rails.',
  },
  PL5: {
    rules: ['compose-reinvented'],
    gap: 'Whether a product shell belongs in the core library.',
  },
  PL6: { rules: ['css-custom-layout', 'token-literal'] },
  PL7: {
    review:
      'A gap between two columns is right for page content and wrong between panes, and nothing in the code says which of the two a column is, so it is reviewed by eye.',
  },
  PL8: {
    review:
      'The height of a pane header is set by its content and by the pane component, often in another file, so no static rule compares it with the application header; it is reviewed by eye. AppShellHeader and AppShellSidebarHeader take their height from the shell token.',
  },
  PL9: {
    review:
      'What a button opens is decided in its handler, so no rule can count the entries of a pane; it is reviewed by eye.',
  },
  EL1: {
    rules: ['variant-role-mismatch', 'nested-outline', 'geometry-boundary-double'],
    audits: ['audit-nested-outline'],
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
    audits: ['audit-chroma-area'],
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
    rules: ['typo-multiline-centered'],
    gap: 'A text that wraps without a class that says so.',
  },
  'anti:multi-primary-competition': {
    rules: ['compose-multi-primary', 'multi-primary-competition'],
  },
  'anti:raised-active-nav-row': {
    rules: ['raised-active-row'],
    gap: 'A row whose selected class is built in another file.',
  },
  'anti:stroke-escalation': { rules: ['variant-role-mismatch', 'geometry-boundary-double'] },
  'anti:nested-outline': { rules: ['nested-outline'], audits: ['audit-nested-outline'] },
  'anti:variant-drift': {
    rules: ['variant-drift'],
    gap: 'The same role drawn differently on two screens.',
  },
  'anti:decorative-chromaticity': {
    rules: ['compose-decorative-button-tone'],
    audits: ['audit-chroma-area'],
    gap: 'A small decorative area of colour; the audit measures only the share of the first screen.',
  },
  AL1: {
    rules: ['ghost-negative-margin'],
    gap: 'A ghost control left on the edge with its box, and text or icons that start beside the edge. In Caustic components the browser geometry suite of the Caustic repository measures that the label or glyph of an inset control sits on the edge.',
  },
  AL2: {
    review:
      'Where the title text starts depends on the rendered slot and gap, so no static rule checks the column below it; it is reviewed by eye.',
  },
  AL3: {
    rules: [],
    audits: ['audit-axis-drift', 'audit-handle-offset'],
    gap: 'The width and centre line of stacked regions, a list with fewer than four rows, and controls from different owners on one line. In Caustic components the browser geometry suite of the Caustic repository measures the row height and side padding of a list and that a resize handle is centred on its line.',
  },
  IL1: {
    rules: [],
    audits: ['audit-region-focus'],
    gap: 'A small container that takes focus, and the look of the focus mark. In Caustic components the browser suites of the Caustic repository check the tab stop of a scroll region and fail on a gap, a second line or a focus mark that a parent cuts.',
  },
  'anti:ghost-offset': {
    rules: ['ghost-negative-margin'],
    gap: 'A ghost control on the edge with neither a margin nor inset.',
  },
  'anti:axis-drift': {
    rules: [],
    audits: ['audit-axis-drift'],
    gap: 'Stacked regions with different widths or centre lines.',
  },
  'anti:region-focus': {
    rules: [],
    audits: ['audit-region-focus'],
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
  'mood:identity-hues': {
    review:
      'Which object a hue belongs to, and whether it is the same object on another screen, is known only from the data, so no rule can tell; compare the same object on two screens and with a filter on.',
  },
  DL1: {
    rules: ['fold-threshold'],
    gap: 'Folded content that comes from data or from another component, and whether a long text is worth folding.',
  },
  DL2: {
    review:
      'Whether a fold closes by itself shows only while the status changes on the running screen, so no static rule checks it; watch one item go from waiting to done and see that nothing opens, closes or moves. In Caustic components the behaviour scenarios of the Caustic repository check the open state and the place of an element from running to done.',
  },
  DL3: {
    rules: ['signal-budget'],
    gap: 'Two signals in one group, signals drawn from a list, sentences in chrome, and regions without a job.',
  },
  'anti:hollow-accordion': { rules: ['fold-threshold'] },
  'anti:auto-collapse-flicker': {
    review:
      'A fold that closes by itself shows only while the status changes on the running screen, so no static rule sees it; it is reviewed by eye.',
  },
  'anti:signal-noise': { rules: ['signal-budget'] },
  'anti:narrated-chrome': {
    review:
      'Whether a text in a header is a title or a sentence about its state is a matter of meaning, so no rule can tell; it is reviewed by eye.',
  },
  'anti:hidden-navigation': { rules: [], audits: ['audit-hidden-nav'] },
  'anti:floating-columns': {
    review:
      'A gap between two columns is right for page content and wrong between panes, and nothing in the code says which of the two a column is, so it is reviewed by eye.',
  },
  'anti:duplicate-entry': {
    review:
      'What a button opens is decided in its handler, so no rule can count the entries of a pane; it is reviewed by eye.',
  },
};

const CLAUSE_KEY = /^(?:BL|SL|SZ|TL|GL|EL|AL|IL|DL)\d+$/;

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
  const m = /^(BL|SL|SZ|TL|GL|PL|EL|AL|IL|DL)(\d+)$/.exec(key);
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
    case 'DL':
      return `DL${Number(n)}`;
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
  const auditIds = new Set<string>(AUDIT_RULE_IDS);
  const linkedAudits = new Set<string>();
  for (const id of ids)
    if (!(id in CLAUSE_CHECKS)) problems.push(`${id}: no entry in CLAUSE_CHECKS`);
  for (const [id, check] of Object.entries(CLAUSE_CHECKS)) {
    if (!known.has(id)) problems.push(`${id}: the grammar has no such clause`);
    if ('review' in check) {
      if (check.review.trim() === '') problems.push(`${id}: empty review reason`);
      continue;
    }
    const audits = check.audits ?? [];
    if (check.rules.length === 0 && audits.length === 0 && (check.gates ?? []).length === 0)
      problems.push(`${id}: names no rule, no audit and no gate; use review instead`);
    for (const r of check.rules)
      if (!ruleIds.has(r)) problems.push(`${id}: unknown check rule "${r}"`);
    for (const a of audits) {
      if (!auditIds.has(a)) problems.push(`${id}: unknown audit rule "${a}"`);
      linkedAudits.add(a);
    }
  }
  for (const a of AUDIT_RULE_IDS)
    if (!linkedAudits.has(a)) problems.push(`${a}: no clause names this audit rule`);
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

/** The whole check entry of a clause for the grammar Markdown: the `caustic check` and `caustic audit` rules with their
 *  live severity, the gateway rules that hold Caustic component source to the clause, and what no rule catches; or the review reason. */
export function clauseChecksText(id: ClauseId): string {
  const check = CLAUSE_CHECKS[id];
  if (check === undefined) return '';
  if ('review' in check) return `Review: ${check.review}`;
  const severity = new Map<string, string>(CHECK_RULES.map((r) => [r.id, r.severity]));
  const rules = check.rules.map((r) => `\`${r}\` ${severity.get(r) ?? 'unknown'}`).join(', ');
  const auditSeverity = new Map<string, string>(AUDIT_RULES.map((r) => [r.id, r.severity]));
  const audits = (check.audits ?? [])
    .map((a) => `\`${a}\` ${auditSeverity.get(a) ?? 'unknown'}`)
    .join(', ');
  const gates = (check.gates ?? []).map((g) => `\`${g}\``).join(', ');
  return [
    rules === '' ? 'Checks: no app-code rule in `npx @caustic-ui/cli check`.' : `Checks: ${rules}.`,
    audits === '' ? '' : `On the running app (\`npx @caustic-ui/cli audit <url>\`): ${audits}.`,
    gates === '' ? '' : `Component gates (Caustic source): ${gates}.`,
    check.gap === undefined ? '' : `Not caught, review by eye: ${check.gap}`,
  ]
    .filter((part) => part !== '')
    .join(' ');
}

type ResolvedRule = { id: string; severity: string };
type ResolvedClauseCheck =
  | { rules: ResolvedRule[]; audits: ResolvedRule[]; gates: readonly string[]; gap?: string }
  | { review: string };

/** CLAUSE_CHECKS with each rule's live severity, written into grammar.json as `clauseChecks`. */
export function resolvedClauseChecks(): Record<string, ResolvedClauseCheck> {
  const severity = new Map<string, string>(
    [...CHECK_RULES, ...AUDIT_RULES].map((r) => [r.id, r.severity]),
  );
  const resolve = (ids: readonly string[]): ResolvedRule[] =>
    ids.map((id) => ({ id, severity: severity.get(id) ?? 'unknown' }));
  const out: Record<string, ResolvedClauseCheck> = {};
  for (const [id, check] of Object.entries(CLAUSE_CHECKS)) {
    if ('review' in check) {
      out[id] = { review: check.review };
      continue;
    }
    out[id] = {
      rules: resolve(check.rules),
      audits: resolve(check.audits ?? []),
      gates: check.gates ?? [],
      ...(check.gap ? { gap: check.gap } : {}),
    };
  }
  return out;
}

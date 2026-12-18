// Renders generated/contexts/grammar.md from the typed DesignGrammar single source of truth (specs/grammar.ts).
// Pure function so build.ts, CLI tools, and docs produce identical Markdown.
// Values are names (theme tokens, space roles); the default-theme value follows in brackets only so a reader can picture
// it: `part` (24px by default). Invariants print their value, since no theme changes it.
import {
  SPACE_ROLE_SCALE,
  THEME_TOKEN_DEFAULT,
  type ThemeToken,
} from '../../generated/foundation/token-scales.generated.ts';
import { clauseChecksText, type ClauseId } from '../../generated/grammar/clause-checks.ts';
import type { DesignGrammar } from '../../generated/grammar/grammar.ts';
import type { InvariantGrammar, SpaceRoleOrNone } from '../../generated/grammar/grammar-values.ts';

const code = (s: string) => `\`${s}\``;
const esc = (s: string) => s.replace(/\|/g, '\\|');
/** `part` (24px by default), or `none`. */
const role = (r: SpaceRoleOrNone | null): string =>
  r === null || r === 'none' ? 'none' : `${code(r)} (${SPACE_ROLE_SCALE[r].default}px by default)`;
/** `field-md` (36px by default). */
const token = (t: ThemeToken): string => `${code(t)} (${THEME_TOKEN_DEFAULT[t]} by default)`;
/** `icon-xs` to `icon-xl` (12px to 24px by default). */
const tokenRange = (tokens: readonly ThemeToken[]): string => {
  const first = tokens[0];
  const last = tokens.at(-1);
  if (first === undefined || last === undefined) return 'none';
  return `${code(first)} to ${code(last)} (${THEME_TOKEN_DEFAULT[first]} to ${THEME_TOKEN_DEFAULT[last]} by default)`;
};
/** 24px, 5 count. */
const invariant = (i: InvariantGrammar): string =>
  i.unit === 'px' ? `${i.value}px` : `${i.value} ${i.unit}`;
/** Family heights: a token range, or fixed invariants with their reason. */
const formatHeights = (heights: Record<string, ThemeToken | InvariantGrammar>): string => {
  const values = Object.values(heights);
  const tokens = values.filter((v): v is ThemeToken => typeof v === 'string');
  if (tokens.length === values.length) return tokenRange(tokens);
  const fixed = Object.entries(heights).map(([k, v]) =>
    typeof v === 'string' ? `${code(k)} ${code(v)}` : `${code(k)} ${invariant(v)}`,
  );
  const reason = values.find((v): v is InvariantGrammar => typeof v !== 'string')?.reason;
  return `${fixed.join(', ')}, fixed${reason === undefined ? '' : `: ${reason}`}`;
};

export function renderGrammarMarkdown(g: DesignGrammar): string {
  const { boundary, spatial, sizing, typography, geometry, composition } = g.domains;
  const { pagePolicies } = g;

  const L: string[] = [
    `# ${g.title} (v${g.version})`,
    '',
    `> ${g.summary}`,
    '',
    'This file is generated from `@caustic-ui/catalog` (`generated/bundles/grammar.json`). Run `npx @caustic-ui/cli tokens --values` for semantic color, elevation, and motion values.',
    '',
    // ---- Domain A ----
    `## Domain A: ${boundary.title}`,
    '',
    `### BL1: ${boundary.BL1.title}`,
    '',
    `- **Escalation order:** ${boundary.BL1.escalationOrder.map(code).join(' -> ')}`,
    `- **Hairline:** ${invariant(boundary.BL1.hairline)}. ${boundary.BL1.hairline.reason}`,
    `- **Rule:** ${boundary.BL1.rule}`,
    ...boundary.BL1.neverDuplicate.map((line) => `- ${line}`),
    '',
    `### BL2: ${boundary.BL2.title}`,
    '',
    boundary.BL2.rule,
    '',
    '| Mode | Surfaces | Outer Bezel | Gap | Inner Pad | Concentric |',
    '|---|---|---|---|---|---|',
    ...boundary.BL2.modes.map(
      (m) =>
        `| **${m.code} ${m.name}** | ${esc(m.surfaces)} | ${role(m.outerBezel)} | ${Object.entries(
          m.gap,
        )
          .map(([k, r]) => `${role(r)} ${k}`)
          .join(', ')} | ${role(m.innerPad)} | ${esc(m.concentricRule)} |`,
    ),
    '',
    `### BL3: ${boundary.BL3.title}`,
    '',
    `- **Symmetric band divider:** ${boundary.BL3.symmetricBandRule.rule} Role ${role(boundary.BL3.symmetricBandRule.role)}: ${code(boundary.BL3.symmetricBandRule.classes)}.`,
    `- **Resting card borders:** ${boundary.BL3.cardBorderRule}`,
    `- **Table headers:** ${boundary.BL3.tableHeaderRule}`,
    '',

    // ---- Domain B ----
    `## Domain B: ${spatial.title}`,
    '',
    `### SL1: ${spatial.SL1.title}`,
    '',
    spatial.SL1.rule,
    '',
    `- **Forbidden sibling utilities:** ${spatial.SL1.forbiddenSiblingUtilities.map(code).join(', ')}`,
    '- **Four legal margin exemptions:**',
    ...spatial.SL1.legalMarginExemptions.map(
      (ex) => `  - **${ex.id}** (${code(ex.pattern)}): ${ex.purpose}`,
    ),
    '',
    `### SL2: ${spatial.SL2.title}`,
    '',
    `- **Minimum tier jump:** >= ${spatial.SL2.minTierJumpRatio}x across adjacent hierarchy tiers.`,
    `- **Lockup-to-control jump:** ${spatial.SL2.lockupToControlJumpRatio}x (${spatial.SL2.lockupToControlExample}).`,
    `- **Rule:** ${spatial.SL2.rule}`,
    '',
    `### SL3: ${spatial.SL3.title}`,
    '',
    spatial.SL3.rule,
    '',
    '| Relationship | Tier | Role |',
    '|---|---|---|',
    ...spatial.SL3.matrix.map(
      (row) => `| ${esc(row.relationship)} | ${code(row.tier)} | ${role(row.role)} |`,
    ),
    '',
    `### SL4: ${spatial.SL4.title}`,
    '',
    spatial.SL4.rule,
    '',
    `- **Inset roles (${code('p-*')}, ${code('px-*')}, ${code('py-*')}):** ${spatial.SL4.insetRoles.map(code).join(', ')}`,
    `- **Gap roles (${code('gap-*')}):** ${spatial.SL4.gapRoles.map(code).join(', ')}`,
    `- **Size steps:** ${tokenRange(spatial.SL4.steps)}`,
    '',

    // ---- Domain C ----
    `## Domain C: ${sizing.title}`,
    '',
    `### SZ1: ${sizing.SZ1.title}`,
    '',
    sizing.SZ1.rule,
    '',
    '| Family | Scale | Default | Compact | Notes |',
    '|---|---|---|---|---|',
    ...sizing.SZ1.families.map(
      (f) =>
        `| **${esc(f.name)}** | ${esc(formatHeights(f.heights))} | ${f.defaultSize ? code(f.defaultSize) : 'n/a'} | ${esc(f.compact ?? 'n/a')} | ${esc(f.notes)} |`,
    ),
    '',
    `### SZ2: ${sizing.SZ2.title}`,
    '',
    `- **Icon scale:** ${tokenRange(Object.values(sizing.SZ2.iconScale))}`,
    `- **Icon box:** ${sizing.SZ2.iconBoxRule}`,
    `- **Multi-line alignment:** ${sizing.SZ2.multiLineAlignment}`,
    `- **Hit target floor:** >= ${invariant(sizing.SZ2.hitTargetFloor)}. ${sizing.SZ2.hitTargetFloor.reason}`,
    `- **Box sizing:** ${code(`box-sizing: ${sizing.SZ2.boxSizingInvariant}`)}`,
    '',

    // ---- Domain D ----
    `## Domain D: ${typography.title}`,
    '',
    `### TL1: ${typography.TL1.title}`,
    '',
    `Minimum size floor: ${invariant(typography.TL1.minFloor)}. ${typography.TL1.minFloor.reason} ${typography.TL1.responsiveRule} Responsive breakpoint: ${invariant(typography.TL1.responsiveBreakpoint)}.`,
    '',
    '| Role (size/line-height) | Weight | Tracking |',
    '|---|---|---|',
    ...[...typography.TL1.uiScale, ...typography.TL1.codeScale].map(
      (step) => `| ${token(step.token)} | ${step.weight} | ${step.trackingEm}em |`,
    ),
    '',
    `### TL2: ${typography.TL2.title}`,
    '',
    `- **Regular (${typography.TL2.weights.regular.value}, ${code(typography.TL2.weights.regular.utility)}):** ${typography.TL2.weights.regular.uses}`,
    `- **Medium (${typography.TL2.weights.medium.value}, ${code(typography.TL2.weights.medium.utility)}):** ${typography.TL2.weights.medium.uses}`,
    `- **Banned weights:** ${typography.TL2.weights.banned.map(code).join(', ')}`,
    `- **Ink hierarchy:** ${typography.TL2.inkHierarchy.map((i) => `${code(i.token)} (${i.role})`).join(' -> ')}`,
    `- **Slot color ownership:** ${typography.TL2.slotSpecificityRule}`,
    '',
    `### TL3: ${typography.TL3.title}`,
    '',
    typography.TL3.rule,
    '',
    '| Code | Pairing | Primary Slot | Secondary / Supporting | Gap Rule |',
    '|---|---|---|---|---|',
    ...typography.TL3.pairings.map(
      (p) =>
        `| ${code(p.code)} | **${esc(p.name)}** | ${esc(p.primarySlot)} | ${esc(p.tertiarySlot ? `${p.secondarySlot}; ${p.tertiarySlot}` : p.secondarySlot)} | ${esc(p.gapRule)} |`,
    ),
    '',
    `### TL4: ${typography.TL4.title}`,
    '',
    `- **Headings:** ${typography.TL4.headingWrap}`,
    `- **Ligature suppression (${code(typography.TL4.ligatureSuppression.fromToken)} and up):** ${typography.TL4.ligatureSuppression.roles.map(code).join(', ')} apply ${code(typography.TL4.ligatureSuppression.cssRule)}`,
    `- **Descriptions:** ${typography.TL4.descriptionWrap}`,
    `- **Measure tokens:** ${Object.entries(typography.TL4.measureTokens)
      .map(([k, v]) => `${code(`max-w-measure-${k}`)} (${v})`)
      .join(', ')}`,
    `- **Kicker tracking:** ${code(typography.TL4.kickerTracking.token)} (${typography.TL4.kickerTracking.latinEm}em Latin, ${typography.TL4.kickerTracking.koreanEm}em Korean)`,
    `- **Tabular numerals:** ${typography.TL4.tabularNumeralsRule}`,
    `- **Monospace:** ${typography.TL4.monospaceRule}`,
    `- **Hangul:** ${typography.TL4.hangulRule}`,
    `- **Font setup:** ${typography.TL4.fontSetup.policy} Run ${code(typography.TL4.fontSetup.command)}.`,
    `  - ${code('cdn')}: ${typography.TL4.fontSetup.modes.cdn}`,
    `  - ${code('next')}: ${typography.TL4.fontSetup.modes.next}`,
    `  - ${code('local')}: ${typography.TL4.fontSetup.modes.local}`,
    `  - ${code('system')}: ${typography.TL4.fontSetup.modes.system}`,
    '',

    // ---- Domain E ----
    `## Domain E: ${geometry.title}`,
    '',
    `### GL1: ${geometry.GL1.title}`,
    '',
    `- **Squircle scaling:** ${geometry.GL1.squircleMultiplier}x under ${code('corner-shape: squircle')}, ${geometry.GL1.fallbackScale}x circular fallback.`,
    `- **Base radii:** ${geometry.GL1.radii.map(code).join(', ')} (${geometry.GL1.radii.map((t) => THEME_TOKEN_DEFAULT[t]).join(', ')} by default)`,
    `- **Full pill rule:** ${geometry.GL1.fullRadiusRule}`,
    '',
    `### GL2: ${geometry.GL2.title}`,
    '',
    `- **Formula:** ${geometry.GL2.formula}`,
    `- **Concentric inner radius map:** ${Object.entries(geometry.GL2.concentricInnerRadius)
      .map(([outer, inner]) => `${code(outer)} -> ${code(inner)}`)
      .join(', ')}`,
    `- **Nesting rule:** ${geometry.GL2.nestingRule}`,
    '',
    `### GL3: ${geometry.GL3.title}`,
    '',
    `- **Rule:** ${geometry.GL3.rule}`,
    `- **Resting cue:** ${geometry.GL3.restingCue}`,
    `- **Floating cues:** ${geometry.GL3.floatingCues.map(code).join(', ')}`,
    '',

    // ---- Domain F ----
    `## Domain F: ${composition.title}`,
    '',
    `### Mood Invariants (${composition.moodInvariants.length})`,
    '',
    ...composition.moodInvariants.map(
      (m, i) => `${i + 1}. **${m.title}.** ${m.rule} ${clauseChecksText(`mood:${m.id}`)}`,
    ),
    '',
    `### Generative Composition Archetypes (${composition.archetypes.length})`,
    '',
    `This catalog defines **${composition.archetypes.length}** Composition Archetypes across 4 tiers and 14 families. Navigate progressively via the 3-Hop Archetype Knowledge Graph instead of loading the full roster inline:`,
    '',
    `- **Hop 0 (Super-Graph):** ${code('npx @caustic-ui/cli discover')} / MCP ${code('discover_components')}`,
    `- **Hop 1 (Filter & Graph Walk):** ${code('npx @caustic-ui/cli archetypes --family <f> [--tier t] [--inside id --slot s] [--q terms]')} / MCP ${code('list_archetypes')}`,
    `- **Hop 2 (Compose & Slot Tree):** ${code('npx @caustic-ui/cli compose <id1> <id2…> [--slot s=id]')} / MCP ${code('compose_archetypes')}`,
    '',
    '| Family | Count | Primary Tiers | Archetype IDs (sample) |',
    '|---|---:|---|---|',
    ...[...new Set(composition.archetypes.map((a) => a.family))].toSorted().map((fam) => {
      const items = composition.archetypes.filter((a) => a.family === fam);
      const tiers = [...new Set(items.map((a) => a.tier))].join(', ');
      const sample = items
        .slice(0, 4)
        .map((a) => code(a.id))
        .join(', ');
      return `| ${code(fam)} | ${items.length} | ${tiers} | ${sample}${items.length > 4 ? `, +${items.length - 4}` : ''} |`;
    }),
    '',
    `### Creative Anti-Patterns (${composition.antiPatterns.length})`,
    '',
    '| Anti-Pattern | Violates | Symptom | Remedy | Checks |',
    '|---|---|---|---|---|',
    ...composition.antiPatterns.map(
      (ap) =>
        `| **${esc(ap.name)}** (${code(ap.id)}) | ${code(ap.violates)} | ${esc(ap.symptom)} | ${esc(ap.remedy)} | ${esc(clauseChecksText(`anti:${ap.id}`))} |`,
    ),
    '',

    // ---- Domain G ----
    `## ${pagePolicies.title}`,
    '',
    pagePolicies.summary,
    '',
    '### Page Layout & Shell Policies (PL1-PL6)',
    '',
    ...pagePolicies.policies.map(
      (p) =>
        `- **${p.id} ${p.title}:** ${p.rule}${
          p.breakpoints
            ? ` Breakpoints: ${Object.entries(p.breakpoints)
                .map(([k, b]) => `${code(k)} ${invariant(b)}`)
                .join(', ')}.`
            : ''
        } ${clauseChecksText(asClauseId(p.id))}`,
    ),
    '',
    '### Page Width Tokens',
    '',
    '| Token | Use Case |',
    '|---|---|',
    ...pagePolicies.pageWidths.map(
      (w) =>
        `| ${w.token === 'full' ? `${code('full')} (100%)` : token(w.token)} | ${esc(w.useCase)} |`,
    ),
    '',
    '### Shell Chrome Dimensions',
    '',
    '| Token (`--cs-<token>`) | Role |',
    '|---|---|',
    ...pagePolicies.shellDimensions.map((d) => `| ${token(d.token)} | ${esc(d.role)} |`),
    '',
  ];

  return `${withClauseChecks(L).join('\n').trimEnd()}\n`;
}

const CLAUSE_HEADING = /^### ((?:BL|SL|SZ|TL|GL)\d+): /;

/** The ClauseId of a page policy id such as "PL4". */
function asClauseId(id: string): ClauseId {
  const n = /^PL(\d+)$/.exec(id)?.[1];
  if (n === undefined) throw new Error(`"${id}" is not a page policy id`);
  return `PL${Number(n)}`;
}

/** Puts a "Checked by …" line under every `### BL1: …` style clause heading. */
function withClauseChecks(lines: readonly string[]): string[] {
  const out: string[] = [];
  for (const line of lines) {
    out.push(line);
    const m = CLAUSE_HEADING.exec(line);
    const clause = m?.[1];
    if (clause === undefined) continue;
    const text = clauseChecksText(clauseHeadingId(clause));
    if (text !== '') out.push('', `> ${text}`);
  }
  return out;
}

function clauseHeadingId(clause: string): ClauseId {
  const m = /^(BL|SL|SZ|TL|GL)(\d+)$/.exec(clause);
  const n = Number(m?.[2]);
  switch (m?.[1]) {
    case 'BL':
      return `BL${n}`;
    case 'SL':
      return `SL${n}`;
    case 'SZ':
      return `SZ${n}`;
    case 'TL':
      return `TL${n}`;
    default:
      return `GL${n}`;
  }
}

// Renders generated/contexts/grammar.md from the typed DesignGrammar single source of truth (specs/grammar.ts).
// Pure function so build.ts, CLI tools, and docs produce identical Markdown.
// Values are names (theme tokens, space roles); the default-theme value follows in brackets only so a reader can picture
// it: `header-body` (20px by default). Invariants print their value, since no theme changes it.
// Completeness over size: every value the grammar data names is printed (grammar-compact.test.ts checks it).
import {
  PAGE_WIDTH_PX,
  SPACE_DENSITIES,
  SURFACE_RATIO_INSET,
  SURFACE_RATIOS,
  surfaceRatioSpace,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  THEME_TOKEN_COMPACT,
  THEME_TOKEN_DEFAULT,
  type SpaceRole,
  type SurfaceRatioRole,
  type ThemeToken,
} from '../../generated/foundation/token-scales.generated.ts';
import { clauseChecksText, type ClauseId } from '../../generated/grammar/clause-checks.ts';
import { GRAMMAR_DOMAIN_IDS, type DesignGrammar } from '../../generated/grammar/grammar.ts';
import type { InvariantGrammar, SpaceRoleOrNone } from '../../generated/grammar/grammar-values.ts';
import { UNITS, type Unit } from '../../generated/grammar/units/types.ts';

const code = (s: string) => `\`${s}\``;
const esc = (s: string) => s.replace(/\|/g, '\\|');
/** `header-body` (20px by default), or `none`. */
const role = (r: SpaceRoleOrNone | null): string =>
  r === null || r === 'none' ? 'none' : `${code(r)} (${SPACE_ROLE_SCALE[r].default}px by default)`;
/** `field-md` (36px by default), or `field-md` (36px by default, 32px compact) for a token compact density changes. */
const token = (t: ThemeToken): string => {
  const compact = THEME_TOKEN_COMPACT[t];
  return `${code(t)} (${THEME_TOKEN_DEFAULT[t]} by default${compact === undefined ? '' : `, ${compact} compact`})`;
};
/** `icon-xs` (12px by default), `icon-sm` (14px by default), … */
const tokenList = (tokens: readonly ThemeToken[]): string =>
  tokens.length === 0 ? 'none' : tokens.map(token).join(', ');
/** A role's size in each density as table cells: `2px | 4px | 4px`; `none` is no space at all. */
const densityCells = (r: SpaceRoleOrNone): string =>
  SPACE_DENSITIES.map((d) => (r === 'none' ? '0px' : `${SPACE_ROLE_SCALE[r][d]}px`)).join(' | ');
/** A ratio as the smallest fraction that gives it (5/6), or the number itself. */
const fraction = (r: number): string => {
  for (let d = 1; d <= 12; d += 1)
    if (Math.abs(r * d - Math.round(r * d)) < 1e-9) return `${Math.round(r * d)}/${d}`;
  return String(r);
};
/** What a role is beyond its kind: an alias, a share of the surface inset, or a second (block) axis. */
const roleShape = (r: SpaceRoleOrNone): string => {
  if (r === 'none') return 'none';
  const s = SPACE_ROLE_SCALE[r];
  if (s.alias !== undefined) return `${s.kind}, alias of ${code(s.alias)}`;
  if (s.ratio !== undefined)
    return `${s.kind}, ${fraction(s.ratio)} of the ${code(SURFACE_RATIO_INSET)} inset`;
  if (s.y !== undefined)
    return `${s.kind}, two-axis: the columns are ${code(`px-${r}`)}, ${code(`py-${r}`)} is ${SPACE_DENSITIES.map((d) => `${s.y?.[d] ?? 0}px`).join(' / ')}; ${code(`p-${r}`)} sets both`;
  return s.kind;
};
const isRatioRole = (r: string): r is SurfaceRatioRole => Object.hasOwn(SURFACE_RATIOS, r);
/** A ratio role at the surface insets the ratio table shows. */
const RATIO_INSETS = [12, 16, 24, 32] as const;
/** 24px, 5 count. */
const invariant = (i: InvariantGrammar): string =>
  i.unit === 'px' ? `${i.value}px` : `${i.value} ${i.unit}`;
/** Role sizes that fall off the canonical ladder: `title-desc` 2px compact. */
const offLadderRoles = (ladder: readonly number[]): string => {
  const onLadder = new Set(ladder);
  const items = SPACE_ROLES.flatMap((r: SpaceRole) => {
    const off = SPACE_DENSITIES.filter((d) => !onLadder.has(SPACE_ROLE_SCALE[r][d]));
    return off.length === 0
      ? []
      : [`${code(r)} ${off.map((d) => `${SPACE_ROLE_SCALE[r][d]}px ${d}`).join(', ')}`];
  });
  return items.length === 0 ? 'none' : items.join('; ');
};
/** Family heights: every token with its values, or fixed invariants with their reason. */
const formatHeights = (heights: Record<string, ThemeToken | InvariantGrammar>): string => {
  const values = Object.values(heights);
  const tokens = values.filter((v): v is ThemeToken => typeof v === 'string');
  if (tokens.length === values.length) return tokenList(tokens);
  const fixed = Object.entries(heights).map(([k, v]) =>
    typeof v === 'string' ? `${code(k)} ${code(v)}` : `${code(k)} ${invariant(v)}`,
  );
  const reason = values.find((v): v is InvariantGrammar => typeof v !== 'string')?.reason;
  return `${fixed.join(', ')}, fixed${reason === undefined ? '' : `: ${reason}`}`;
};

/** What each unit is, and the question that finds it. */
const UNIT_TEXT: Readonly<Record<Unit, { meaning: string; question: string }>> = {
  component: {
    meaning: 'React code that cannot be split further, or whose parts work as one body.',
    question: 'Can it not be split further, or do its parts work as one body?',
  },
  frame: {
    meaning: 'Gives the whole window its places and says what scrolls.',
    question: 'Does it divide the whole window into places?',
  },
  section: {
    meaning: 'Finishes one purpose of a screen, on the page, in a pane or in an overlay.',
    question: 'If you take it away, is a purpose of the screen gone?',
  },
  module: {
    meaning: 'One item made of components and text in a set arrangement.',
    question: 'If you take it away, is there only one item less?',
  },
};
/** The order to ask in: the first yes names the unit. */
const UNIT_QUESTION_ORDER: readonly Unit[] = ['component', 'frame', 'section', 'module'];

export function renderGrammarMarkdown(g: DesignGrammar): string {
  const { boundary, spatial, sizing, typography, geometry, composition } = g.domains;
  const { emphasis, alignment, focus, disclosure } = g.domains;
  const { pagePolicies } = g;

  const L: string[] = [
    `# ${g.title} (v${g.version})`,
    '',
    `> ${g.summary}`,
    '',
    'This file is generated from `@caustic-ui/catalog` (`generated/bundles/grammar.json`). Run `npx @caustic-ui/cli tokens --values` for semantic color, elevation, and motion values.',
    '',
    `One domain at a time: \`npx @caustic-ui/cli grammar <domain>\` or MCP \`grammar\` with \`domain\`, where the domain is ${GRAMMAR_DOMAIN_IDS.map(code).join(', ')}.`,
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
    ...boundary.BL2.modes.map((m) => `- **${m.code} ${m.name}** (${code(m.id)}): ${m.guidance}`),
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
    `- **Lockup-to-control jump:** ${spatial.SL2.lockupToControlJumpRatio}x (${spatial.SL2.lockupToControlExample}; ${role(spatial.SL2.lockupRole)} -> ${role(spatial.SL2.controlRole)}).`,
    `- **Rule:** ${spatial.SL2.rule}`,
    '',
    `### SL3: ${spatial.SL3.title}`,
    '',
    spatial.SL3.rule,
    '',
    `**Naming:** ${spatial.SL3.namingRule}`,
    '',
    '| Relationship | Tier | Role | Compact | Default | Spacious |',
    '|---|---|---|---|---|---|',
    ...spatial.SL3.matrix.map(
      (row) =>
        `| ${esc(row.relationship)} | ${code(row.tier)} | ${row.role === 'none' ? 'none' : code(row.role)} | ${densityCells(row.role)} |`,
    ),
    '',
    spatial.SL3.densityNote,
    '',
    `**Surface ratios:** ${spatial.SL3.ratioRule}`,
    '',
    `| Role | Share of the inset | ${RATIO_INSETS.map((i) => `Inset ${i}px`).join(' | ')} |`,
    `|---|---|${RATIO_INSETS.map(() => '---').join('|')}|`,
    ...spatial.SL3.surfaceRatios.map(({ role: r, insetRatio }) => {
      const cells = RATIO_INSETS.map((i) =>
        isRatioRole(r) ? `${surfaceRatioSpace(r, i)}px` : 'none',
      );
      return `| ${code(r)} | ${fraction(insetRatio)} (${String(insetRatio)}) | ${cells.join(' | ')} |`;
    }),
    '',
    `### SL4: ${spatial.SL4.title}`,
    '',
    spatial.SL4.rule,
    '',
    `- **Canonical ${spatial.SL4.ladder.steps.length}-step ladder (raw steps, ${spatial.SL4.ladder.unit}):** ${spatial.SL4.ladder.steps.map((n) => code(String(n))).join(', ')}. ${spatial.SL4.ladder.reason}`,
    `- **Off-ladder raw steps (${spatial.SL4.ladder.unit}, audited micro-geometry inside primitives only):** ${spatial.SL4.ladder.offLadder.map((n) => code(String(n))).join(', ')}`,
    `- **Role sizes off the canonical ladder:** ${offLadderRoles(spatial.SL4.ladder.steps)}`,
    `- **Size steps (${code('gap-*')}):** ${tokenList(spatial.SL4.steps)}`,
    `- **Padding steps (${code('pad-*')}):** ${tokenList(spatial.SL4.padSteps)}`,
    '',
    `Inset roles go with ${code('p-*')}, ${code('px-*')}, ${code('py-*')}; gap roles go with ${code('gap-*')}; ${code('both')} goes with either. Density columns as in SL3.`,
    '',
    '| Role | Kind | Compact | Default | Spacious |',
    '|---|---|---|---|---|',
    ...[...new Set([...spatial.SL4.insetRoles, ...spatial.SL4.gapRoles])].map(
      (r) => `| ${code(r)} | ${roleShape(r)} | ${densityCells(r)} |`,
    ),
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
    `- **Icon scale:** ${tokenList(Object.values(sizing.SZ2.iconScale))}`,
    `- **Icon box:** ${sizing.SZ2.iconBoxRule}`,
    `- **Multi-line alignment:** ${sizing.SZ2.multiLineAlignment}`,
    `- **Hit target floor:** >= ${invariant(sizing.SZ2.hitTargetFloor)}. ${sizing.SZ2.hitTargetFloor.reason}`,
    `- **Box sizing:** ${code(`box-sizing: ${sizing.SZ2.boxSizingInvariant}`)}`,
    '',
    `### SZ3: ${sizing.SZ3.title}`,
    '',
    `${sizing.SZ3.rule} Ratio: ${sizing.SZ3.iconTextRatio}.`,
    '',
    '| Icon | Beside text | Icon-only button |',
    '|---|---|---|',
    ...sizing.SZ3.pairs.map(
      (p) =>
        `| ${token(p.icon)} | ${token(p.text)} | ${p.iconOnly === undefined ? 'same (the scale ends here)' : token(p.iconOnly)} |`,
    ),
    '',
    `- **Label:** ${sizing.SZ3.labelRule}`,
    `- **No label:** ${sizing.SZ3.iconOnlyRule}`,
    `- **No background:** ${sizing.SZ3.bareRule}`,
    `- **Emphasis:** ${sizing.SZ3.emphasisRule}`,
    `- **Own box:** ${sizing.SZ3.ownBoxRule}`,
    '',

    // ---- Domain D ----
    `## Domain D: ${typography.title}`,
    '',
    `### TL1: ${typography.TL1.title}`,
    '',
    `Minimum size floor: ${invariant(typography.TL1.minFloor)}. ${typography.TL1.minFloor.reason} ${typography.TL1.responsiveRule} Responsive breakpoint: ${invariant(typography.TL1.responsiveBreakpoint)}. ${typography.TL1.responsiveBreakpoint.reason}`,
    '',
    `| Role (size/line-height) | Family | Weight | Tracking | Below ${invariant(typography.TL1.responsiveBreakpoint)} |`,
    '|---|---|---|---|---|',
    ...[...typography.TL1.uiScale, ...typography.TL1.codeScale].map(
      (step) =>
        `| ${token(step.token)} | ${code(step.family)} | ${step.weight} | ${step.trackingEm}em | ${step.stepsDownTo === undefined ? 'same' : `steps down to ${token(step.stepsDownTo)}`} |`,
    ),
    '',
    `### TL2: ${typography.TL2.title}`,
    '',
    `- **Regular (${typography.TL2.weights.regular.value}, ${code(typography.TL2.weights.regular.utility)}):** ${typography.TL2.weights.regular.uses}`,
    `- **Medium (${typography.TL2.weights.medium.value}, ${code(typography.TL2.weights.medium.utility)}):** ${typography.TL2.weights.medium.uses}`,
    `- **Emphasis (${token(typography.TL2.weights.emphasis.token)}, ${code(typography.TL2.weights.emphasis.utility)}):** ${typography.TL2.weights.emphasis.uses}`,
    `- **Banned weights:** ${typography.TL2.weights.banned.map(code).join(', ')}`,
    `- **Ink hierarchy:** ${typography.TL2.inkHierarchy.map((i) => `${code(i.token)} (${i.role})`).join(' -> ')}`,
    `- **Slot color ownership:** ${typography.TL2.slotSpecificityRule}`,
    '',
    `### TL3: ${typography.TL3.title}`,
    '',
    typography.TL3.rule,
    '',
    `**Text roles in one region:** at most ${invariant(typography.TL3.maxRolesPerRegion)}. ${typography.TL3.maxRolesPerRegion.reason}`,
    '',
    '| Code | Pairing | Primary Slot | Secondary / Supporting | Gap Rule | Notes |',
    '|---|---|---|---|---|---|',
    ...typography.TL3.pairings.map(
      (p) =>
        `| ${code(p.code)} | **${esc(p.name)}** | ${esc(p.primarySlot)} | ${esc(p.tertiarySlot ? `${p.secondarySlot}; ${p.tertiarySlot}` : p.secondarySlot)} | ${esc(p.gapRule)} | ${esc(p.notes)} |`,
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
    `  - URLs: Geist and Geist Mono ${code(typography.TL4.fontSetup.urls.geist)}; SUIT Variable stylesheet ${code(typography.TL4.fontSetup.urls.suit)}; SUIT Variable font file ${code(typography.TL4.fontSetup.urls.suitWoff2)}`,
    `  - Hangul unicode-range: ${code(typography.TL4.fontSetup.hangulUnicodeRange)}`,
    '',
    `### TL5: ${typography.TL5.title}`,
    '',
    `- **Paragraphs:** ${typography.TL5.paragraphRule} Gap between paragraphs >= ${typography.TL5.paragraphGapRatio} x (line height - font size).`,
    `- **Emphasis:** ${typography.TL5.emphasisRule}`,
    `- **Headings:** ${typography.TL5.headingRule}`,
    `- **One signal per kind of content:** ${typography.TL5.voiceRule}`,
    `- **Nesting:** ${typography.TL5.nestingRule}`,
    '',

    // ---- Domain E ----
    `## Domain E: ${geometry.title}`,
    '',
    `### GL1: ${geometry.GL1.title}`,
    '',
    `- **Squircle scaling:** ${geometry.GL1.squircleMultiplier}x under ${code('corner-shape: squircle')}, ${geometry.GL1.fallbackScale}x circular fallback.`,
    `- **Base radii:** ${tokenList(geometry.GL1.radii)}`,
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
      (m, i) =>
        `${i + 1}. **${m.title}** (${code(m.id)}). ${m.rule} ${clauseChecksText(`mood:${m.id}`)}`,
    ),
    '',
    `### Archetypes (${composition.archetypes.length})`,
    '',
    `An archetype is a frame, a section or a module, described without components: a nested layout, what each of its slots takes, how many, and what stays when it is empty. The ${composition.archetypes.length} archetypes are not printed here. Look them up:`,
    '',
    `- **From a requirement:** ${code('npx @caustic-ui/cli plan "<requirement>"')} / MCP ${code('plan')} picks a frame when the request needs one, the sections for it, and a component or module for every slot. When its words pick nothing, it lists what each archetype is best for: choose by meaning and give the ids to ${code('--use')} (MCP ${code('use')}).`,
    `- **By what you need:** ${code('npx @caustic-ui/cli archetypes [--unit frame|section|module] [--place page|pane|overlay] [--family <f>] [--inside <id> --slot <s>]')} / MCP ${code('list_archetypes')}`,
    `- **One in full:** ${code('npx @caustic-ui/cli show <id>')} / MCP ${code('component_info')} prints the layout, the picks for each slot, why it has this shape, what to keep, what may vary and the five content cases.`,
    `- **Your own choice:** ${code('npx @caustic-ui/cli compose <id…> [--slot <slot>=<archetype or component id>]')} / MCP ${code('compose_archetypes')} puts them together and says what does not fit.`,
    '',
    '| Family | Frames | Sections | Modules |',
    '|---|---|---|---|',
    ...[...new Set(composition.archetypes.map((a) => a.family))].toSorted().map((fam) => {
      const ids = (unit: 'frame' | 'section' | 'module') =>
        composition.archetypes
          .filter((a) => a.family === fam && a.unit === unit)
          .map((a) => code(a.id))
          .join(', ') || '-';
      return `| ${code(fam)} | ${ids('frame')} | ${ids('section')} | ${ids('module')} |`;
    }),
    '',
    `**Units:** a screen is built from ${UNITS.length} units. Ask in this order; the first yes names the unit.`,
    '',
    ...UNIT_QUESTION_ORDER.map(
      (u, i) => `${i + 1}. ${UNIT_TEXT[u].question} **${u}**: ${UNIT_TEXT[u].meaning}`,
    ),
    '',
    `A slot names the job a component does there, never the component. ${code('npx @caustic-ui/cli show <component>')} prints the jobs a component can do.`,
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
    `## Domain G: ${emphasis.title}`,
    '',
    `### EL1: ${emphasis.EL1.title}`,
    '',
    `- **Ladder:** ${emphasis.EL1.ladder.map(code).join(' -> ')}`,
    `- **Rule:** ${emphasis.EL1.rule}`,
    `- **outline:** ${emphasis.EL1.outlineRule}`,
    ...emphasis.EL1.neverDuplicate.map((line) => `- ${line}`),
    ...(emphasis.EL1.expression
      ? [
          `- **Light:** ${emphasis.EL1.expression.light}`,
          `- **Dark:** ${emphasis.EL1.expression.dark}`,
        ]
      : []),
    '',
    `### EL2: ${emphasis.EL2.title}`,
    '',
    emphasis.EL2.rule,
    '',
    '| Role | Rung | Use | Default of |',
    '|---|---|---|---|',
    ...emphasis.EL2.roles.map(
      (r) =>
        `| ${code(r.id)} | ${code(r.rung)} | ${esc(r.use)} | ${r.components.join(', ') || 'none'} |`,
    ),
    '',
    `**Nesting:** ${emphasis.EL2.nestingRule}`,
    '',
    `### EL3: ${emphasis.EL3.title}`,
    '',
    `- **Rule:** ${emphasis.EL3.rule}`,
    `- **Most variants of one component in a band:** ${invariant(emphasis.EL3.maxVariantsPerBand)}. ${emphasis.EL3.maxVariantsPerBand.reason}`,
    '',

    // ---- Domain H ----
    `## Domain H: ${alignment.title}`,
    '',
    `### AL1: ${alignment.AL1.title}`,
    '',
    `- **Rule:** ${alignment.AL1.rule}`,
    `- **Controls without a face:** ${alignment.AL1.facelessRule}`,
    `- **Outward distance:** ${alignment.AL1.formula}`,
    `- **How:** ${alignment.AL1.applyRule}`,
    `- **Clipping parents:** ${alignment.AL1.clipRule}`,
    '',
    `### AL2: ${alignment.AL2.title}`,
    '',
    `- **Rule:** ${alignment.AL2.rule}`,
    `- **Column:** ${alignment.AL2.formula}`,
    `- **Source:** ${alignment.AL2.sourceRule}`,
    '',
    `### AL3: ${alignment.AL3.title}`,
    '',
    `- **Stacked regions:** ${alignment.AL3.stackRule}`,
    `- **List rows:** ${alignment.AL3.rowRule}`,
    `- **Controls from different owners:** ${alignment.AL3.controlRule}`,
    `- **Handles:** ${alignment.AL3.handleRule}`,
    '',

    // ---- Domain I ----
    `## Domain I: ${focus.title}`,
    '',
    `### IL1: ${focus.IL1.title}`,
    '',
    `- **Rule:** ${focus.IL1.rule}`,
    `- **Containers:** ${focus.IL1.containerRule}`,
    `- **Focus ring:** ${focus.IL1.ringRule}`,
    '',

    // ---- Domain J ----
    `## Domain J: ${disclosure.title}`,
    '',
    `### DL1: ${disclosure.DL1.title}`,
    '',
    `- **Rule:** ${disclosure.DL1.rule}`,
    `- **Items that stay open:** up to ${invariant(disclosure.DL1.openItems)}. ${disclosure.DL1.openItems.reason}`,
    `- **Lines that stay open:** up to ${invariant(disclosure.DL1.openLines)}. ${disclosure.DL1.openLines.reason}`,
    '',
    `### DL2: ${disclosure.DL2.title}`,
    '',
    `- **Rule:** ${disclosure.DL2.rule}`,
    `- **When the system opens:** ${disclosure.DL2.openRule}`,
    `- **Ownership:** ${disclosure.DL2.ownerRule}`,
    `- **Status:** ${disclosure.DL2.statusRule}`,
    `- **Place and height:** ${disclosure.DL2.placeRule}`,
    `- **How:** ${disclosure.DL2.applyRule}`,
    '',
    `### DL3: ${disclosure.DL3.title}`,
    '',
    `- **Rule:** ${disclosure.DL3.rule}`,
    `- **Signals in one group:** ${invariant(disclosure.DL3.signalsPerGroup)}. ${disclosure.DL3.signalsPerGroup.reason}`,
    `- **Chrome:** ${disclosure.DL3.chromeRule}`,
    `- **Purpose:** ${disclosure.DL3.purposeRule}`,
    `- **Choices:** ${disclosure.DL3.choiceRule}`,
    '',

    // ---- Domain K ----
    `## ${pagePolicies.title}`,
    '',
    pagePolicies.summary,
    '',
    '### Page Layout & Shell Policies (PL1-PL9)',
    '',
    ...pagePolicies.policies.map(
      (p) =>
        `- **${p.id} ${p.title}:** ${p.rule}${
          p.breakpoints
            ? ` Breakpoints: ${Object.entries(p.breakpoints)
                .map(([k, b]) => `${code(k)} ${invariant(b)}`)
                .join(
                  ', ',
                )}. ${[...new Set(Object.values(p.breakpoints).map((b) => b.reason))].join(' ')}`
            : ''
        }${
          p.gutters
            ? ` Gutters: ${Object.entries(p.gutters)
                .map(([view, [from, to]]) => `${view} ${gutter(from)} to ${gutter(to)}`)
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
        `| ${w.token === 'full' ? `${code('full')} (100%)` : `${code(w.token)} (${THEME_TOKEN_DEFAULT[w.token]} = ${PAGE_WIDTH_PX[w.token]}px by default)`} | ${esc(w.useCase)} |`,
    ),
    '',
    '### Shell Chrome Dimensions',
    '',
    '| Token | CSS Variable | Role |',
    '|---|---|---|',
    ...pagePolicies.shellDimensions.map(
      (d) => `| ${token(d.token)} | ${code(d.cssVar)} | ${esc(d.role)} |`,
    ),
    '',
  ];

  return `${withClauseChecks(L).join('\n').trimEnd()}\n`;
}

/** A gutter step as its padding utility: `gap-lg` is `px-lg` (16px by default). */
const gutter = (t: ThemeToken): string =>
  `${code(t.replace(/^gap-/, 'px-'))} (${THEME_TOKEN_DEFAULT[t]} by default)`;

const CLAUSE_HEADING = /^### ((?:BL|SL|SZ|TL|GL|EL|AL|IL|DL)\d+): /;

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
  const m = /^(BL|SL|SZ|TL|GL|EL|AL|IL|DL)(\d+)$/.exec(clause);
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
    case 'EL':
      return `EL${n}`;
    case 'AL':
      return `AL${n}`;
    case 'IL':
      return `IL${n}`;
    case 'DL':
      return `DL${n}`;
    default:
      return `GL${n}`;
  }
}

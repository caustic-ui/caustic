// Renders generated/contexts/grammar.md from the typed DesignGrammar single source of truth (specs/grammar.ts).
// Pure function so build.ts, CLI tools, and docs produce identical Markdown.
import type { DesignGrammar } from '../../generated/grammar/grammar.ts';

const code = (s: string) => `\`${s}\``;
const esc = (s: string) => s.replace(/\|/g, '\\|');
const formatHeights = (heights: Record<string, number>): string =>
  Object.entries(heights)
    .map(([k, v]) => `${code(k)} ${v}px`)
    .join(', ');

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
        `| **${m.code} ${m.name}** | ${esc(m.surfaces)} | ${m.outerBezelToken ? `${m.outerBezelPx}px (${code(m.outerBezelToken)})` : 'none'} | ${esc(m.gapTokens)} | ${m.innerPadToken ? `${m.innerPadPx}px (${code(m.innerPadToken)})` : 'none'} | ${esc(m.concentricRule)} |`,
    ),
    '',
    `### BL3: ${boundary.BL3.title}`,
    '',
    `- **Symmetric band divider:** ${boundary.BL3.symmetricBandRule.rule} (${code(boundary.BL3.symmetricBandRule.classes)}).`,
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
    '| Relationship | Tier | Product Default | Spacious | Compact |',
    '|---|---|---|---|---|',
    ...spatial.SL3.matrix.map(
      (row) =>
        `| ${esc(row.relationship)} | ${code(row.tier)} | ${esc(row.productDefault)} | ${esc(row.spacious)} | ${esc(row.compact)} |`,
    ),
    '',
    `### SL4: ${spatial.SL4.title}`,
    '',
    spatial.SL4.rule,
    '',
    `- **Canonical 10-step ladder (px):** ${spatial.SL4.canonicalLadderPx.map((n) => code(String(n))).join(', ')}`,
    `- **Semantic gap aliases:** ${Object.entries(spatial.SL4.semanticGapAliases)
      .map(([k, v]) => `${code(k)} ${v}px`)
      .join(', ')}`,
    `- **Unified surface paddings:** ${Object.entries(spatial.SL4.surfacePaddingsPx)
      .map(([k, v]) => `${code(k)} ${v}px`)
      .join(', ')}`,
    '',

    // ---- Domain C ----
    `## Domain C: ${sizing.title}`,
    '',
    `### SZ1: ${sizing.SZ1.title}`,
    '',
    sizing.SZ1.rule,
    '',
    '| Family | Scale | Default | Compact Delta | Notes |',
    '|---|---|---|---|---|',
    ...sizing.SZ1.families.map(
      (f) =>
        `| **${esc(f.name)}** | ${formatHeights(f.heightsPx)} | ${f.defaultSize ? code(f.defaultSize) : 'n/a'} | ${f.compactDeltaPx !== null ? `${f.compactDeltaPx}px` : 'n/a'} | ${esc(f.notes)} |`,
    ),
    '',
    `### SZ2: ${sizing.SZ2.title}`,
    '',
    `- **Icon scale:** ${formatHeights(sizing.SZ2.iconScalePx)}`,
    `- **Icon box:** ${sizing.SZ2.iconBoxRule}`,
    `- **Multi-line alignment:** ${sizing.SZ2.multiLineAlignment}`,
    `- **Hit target floor:** >= ${sizing.SZ2.hitTargetFloorPx}px`,
    `- **Box sizing:** ${code(`box-sizing: ${sizing.SZ2.boxSizingInvariant}`)}`,
    '',

    // ---- Domain D ----
    `## Domain D: ${typography.title}`,
    '',
    `### TL1: ${typography.TL1.title}`,
    '',
    `Minimum size floor: ${typography.TL1.minFloorPx}px. ${typography.TL1.responsiveRule}`,
    '',
    '| Role | Family | Size / Line-Height | Weight | Tracking | Below 720px |',
    '|---|---|---|---|---|---|',
    ...[...typography.TL1.uiScale, ...typography.TL1.codeScale].map(
      (step) =>
        `| ${code(step.role)} | ${step.family} | ${step.sizePx}/${step.lineHeightPx}px | ${step.weight} | ${step.trackingEm}em | ${step.compactBelow720Px ? `${step.compactBelow720Px.sizePx}/${step.compactBelow720Px.lineHeightPx}px` : 'same'} |`,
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
    `- **Ligature suppression (>= ${typography.TL4.ligatureSuppression.fromSizePx}px):** ${typography.TL4.ligatureSuppression.roles.map(code).join(', ')} apply ${code(typography.TL4.ligatureSuppression.cssRule)}`,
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
    `- **Base radii:** ${Object.entries(geometry.GL1.baseRadiiPx)
      .map(([k, v]) => `${code(k)} ${v === 999 ? 'full pill' : `${v}px`}`)
      .join(', ')}`,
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
    ...composition.moodInvariants.map((m, i) => `${i + 1}. **${m.title}.** ${m.rule}`),
    '',
    `### Generative Composition Archetypes (${composition.archetypes.length})`,
    '',
    ...(composition.archetypes.length <= 20
      ? [
          '| Archetype | Tier | Family | Mode | Width | Topology | Pairings |',
          '|---|---|---|---|---|---|---|',
          ...composition.archetypes.map(
            (a) =>
              `| ${code(a.id)} (**${esc(a.name)}**) | ${code(a.tier)} | ${code(a.family)} | ${code(a.surfaceMode)} | ${code(a.pageWidth)} | ${code(a.topology.kind)} | ${a.typographyPairings.map(code).join(', ')} |`,
          ),
          '',
          ...composition.archetypes.flatMap((a) => [
            `#### ${a.name} (${code(a.id)}, ${code(a.tier)}/${code(a.family)}, ${code(a.surfaceMode)})`,
            '',
            a.summary,
            `- **Best for:** ${a.bestFor}`,
            `- **Classification:** tier ${code(a.tier)}${a.alsoFitsTiers?.length ? ` (also fits ${a.alsoFitsTiers.map(code).join(', ')})` : ''}, family ${code(a.family)}${a.secondaryFamilies?.length ? ` (secondary ${a.secondaryFamilies.map(code).join(', ')})` : ''}${a.flowAxis ? `, flow ${code(a.flowAxis)}` : ''}`,
            `- **Page & scroll:** ${code(a.pageWidth)}, density ${code(a.density)}, measure ${code(a.measure)}, scroll ${code(a.scrollModel)}`,
            `- **Topology:** ${code(a.topology.kind)} (${code(a.topology.tracks)}), ${code(a.topology.gap)}, ${code(a.topology.align)}${a.topology.collapseBelow ? `, collapse below ${code(a.topology.collapseBelow)}` : ''}${a.topology.stickyOffset ? `, stickyOffset ${code(a.topology.stickyOffset)}` : ''}`,
            `- **Rhythm:** section ${code(a.rhythm.sectionGap)}, block ${code(a.rhythm.blockGap)}, lockup ${code(a.rhythm.lockupGap)}, pad ${code(a.rhythm.containerPad)}, divider ${code(a.rhythm.dividerRule)}`,
            `- **Typography pairings:** ${a.typographyPairings.map(code).join(', ')}`,
            `- **Spatial signature:** ${a.spatialSignature}`,
            '- **Zones:**',
            ...a.zones.map(
              (z) =>
                `  - ${code(z.slot)} (${code(z.surface)}, ${z.emphasis}, pad ${code(z.pad)}${z.measure ? `, ${code(z.measure)}` : ''}${z.typography ? `, ${code(z.typography)}` : ''}${z.accepts ? `, accepts ${[...(z.accepts.tiers ?? []).map(code), ...(z.accepts.families ?? []).map(code)].join('/')}` : ''}): ${z.role}`,
            ),
            `- **Mixes:** ${a.mixes.map((m) => `${code(m.with ?? `family:${m.withFamily ?? ''}`)} [${m.relation}, ${m.boundary}${m.gap ? `, ${m.gap}` : ''}${m.slot ? `, slot:${m.slot}` : ''}]: ${m.note}`).join('; ')}`,
            `- **Avoid:** ${a.avoid.join('; ')}`,
            '',
          ]),
        ]
      : [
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
        ]),
    `### Creative Anti-Patterns (${composition.antiPatterns.length})`,
    '',
    '| Anti-Pattern | Violates | Symptom | Remedy |',
    '|---|---|---|---|',
    ...composition.antiPatterns.map(
      (ap) =>
        `| **${esc(ap.name)}** (${code(ap.id)}) | ${code(ap.violates)} | ${esc(ap.symptom)} | ${esc(ap.remedy)} |`,
    ),
    '',

    // ---- Domain G ----
    `## ${pagePolicies.title}`,
    '',
    pagePolicies.summary,
    '',
    '### Page Layout & Shell Policies (PL1-PL6)',
    '',
    ...pagePolicies.policies.map((p) => `- **${p.id} ${p.title}:** ${p.rule}`),
    '',
    '### Page Width Tokens',
    '',
    '| Token | Size (rem) | Size (px) | Use Case |',
    '|---|---|---|---|',
    ...pagePolicies.pageWidths.map(
      (w) => `| ${code(w.token)} | ${code(w.rem)} | ${code(w.px)} | ${esc(w.useCase)} |`,
    ),
    '',
    '### Shell Chrome Dimensions',
    '',
    '| Token | CSS Variable | Size (px) | Role |',
    '|---|---|---|---|',
    ...pagePolicies.shellDimensions.map(
      (d) => `| ${code(d.token)} | ${code(d.cssVar)} | ${d.px}px | ${esc(d.role)} |`,
    ),
    '',
  ];

  return `${L.join('\n').trimEnd()}\n`;
}

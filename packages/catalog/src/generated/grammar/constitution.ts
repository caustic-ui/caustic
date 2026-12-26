// Generated from @caustic-ui/ir — do not edit by hand.
// Single source of truth for the Caustic Design Constitution.
// Injected into CLAUDE.md / AGENTS.md / MCP instructions / AGENT_HEADER / component prompts.
// Rendered from the grammar, so spacing is named by role utilities and sizes by theme tokens, never by pixels.
import {
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  type SpaceRole,
} from '../foundation/token-scales.generated.ts';
import { FLOATING_SPACE_ROLES } from '../foundation/space-role-grammar.ts';
import type { SpaceRoleOrNone } from './grammar-values.ts';
import { designGrammar, type DesignGrammar } from './grammar.ts';

const code = (s: string): string => `\`${s}\``;
const capitalize = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];
const asRole = (name: SpaceRoleOrNone | null | undefined): SpaceRole | undefined =>
  SPACE_ROLES.find((r) => r === name);
// divider (kind `both`) spaces both sides of a rule; it is listed with the gaps.
const isGapRole = (role: SpaceRole): boolean => SPACE_ROLE_SCALE[role].kind !== 'inset';
const roleUtility = (role: SpaceRole): string => `${isGapRole(role) ? 'gap' : 'p'}-${role}`;

/** The first match of `pattern` in `text`, or a thrown error naming the grammar field that lost the wording. */
function pick(text: string, pattern: RegExp, field: string): string {
  const hit = pattern.exec(text)?.[1];
  if (hit === undefined) throw new Error(`constitution: ${field} no longer matches ${pattern}`);
  return hit;
}

function surfaceRule(g: DesignGrammar): string {
  const { BL1, BL2 } = g.domains.boundary;
  const ladder = BL1.escalationOrder.map(capitalize);
  const hairline = `${BL1.hairline.value}${BL1.hairline.unit} ${ladder.at(-1) ?? ''}`;
  const escalation = [...ladder.slice(0, -1), hairline].join(' -> ');
  const mode = (c: 'M1' | 'M2' | 'M3') => {
    const m = BL2.modes.find((x) => x.code === c);
    if (!m) throw new Error(`constitution: BL2 lost mode ${c}`);
    const gaps = unique(Object.values(m.gap).map(asRole)).filter((r) => r !== undefined);
    return {
      name: m.name,
      surface: m.surfaces.split(' ')[0] ?? m.surfaces,
      gaps: gaps.map((r) => code(roleUtility(r))).join('/'),
      pad: [asRole(m.outerBezel), asRole(m.innerPad)].find((r) => r !== undefined),
    };
  };
  const m1 = mode('M1');
  const m2 = mode('M2');
  const m3 = mode('M3');
  const padOf = (pad: SpaceRole | undefined) => (pad ? ` ${code(roleUtility(pad))}` : '');
  const soup =
    g.domains.composition.antiPatterns.find((a) => a.id === 'card-soup')?.name ?? 'Card Soup';
  return `Surface discipline (M1/M2/M3): Escalate ${escalation}. Use M1 ${m1.name} (${code(m1.surface)} + ${code('SectionHeader')} + ${m1.gaps}) by default; use M2 (${code('Card')} ${code(m2.surface)}${padOf(m2.pad)}, ${m2.gaps}) or M3 (${code('BentoGrid')} / ${code(m3.surface)}${padOf(m3.pad)} ${m3.gaps}) only when grouping items. Never nest ${code('<Card>')} inside ${code('<Card>')} and avoid wrapping every section in cards (${soup}).`;
}

function emphasisRule(g: DesignGrammar): string {
  const moods = g.domains.composition.moodInvariants;
  const moodRule = (id: string) => {
    const m = moods.find((x) => x.id === id);
    if (!m) throw new Error(`constitution: mood invariant ${id} is missing`);
    return m.rule;
  };
  const budget = moodRule('emphasis-budget');
  const perBand = pick(
    budget,
    /^At most one \w+ solid ink action per (?:viewport )?(\w+)/,
    'emphasis-budget',
  );
  const solidOwners = pick(budget, /Reserve variant="solid" for ([^;]+);/, 'emphasis-budget')
    .replace(/\b[A-Z][a-z]\w*\b/g, (name) => code(name))
    .replace(/ surface\b/g, '')
    .replace(/ popup$/, ' popups');
  const selected = pick(
    moodRule('opaque-matte-surfaces'),
    /rows use the muted (bg-[\w-]+)/,
    'opaque-matte-surfaces',
  );
  const { EL2 } = g.domains.emphasis;
  const rung = (r: string) =>
    EL2.roles
      .filter((role) => role.rung === r)
      .map((role) => role.id)
      .join(', ');
  return `Ink-first hierarchy: Pick ${code('variant')} by role from the role table (${code('caustic grammar emphasis')}, EL2), the same in light and dark: ${code('solid')} for ${rung('solid')} (neutral ${code('<Button>')}, at most one per ${perBand} and one more in each open floating layer), ${code('soft')} for ${rung('soft')}, ${code('ghost')} for ${rung('ghost')}. The defaults follow the table, so leave ${code('variant')} unset unless the role differs; ${code('outline')} is not a step but the exception for a boundary on a surface of the same lightness, and two containers one level apart never both have a line. Reserve ${code('variant="solid"')} for ${solidOwners}; active sidebar/nav rows use ${code(selected)} (never ${code('bg-surface')}/${code('bg-surface-raised')}); field controls support ${code('sm | md | lg')} (no ${code('xs')}). Never use ${code('tone="info|success|warning"')} on general CTA buttons; reserve ${code('tone="danger"')} for destructive actions.`;
}

function spacingRule(g: DesignGrammar): string {
  const { SL1, SL3, SL4 } = g.domains.spatial;
  // Roles grouped by the tier SL3 gives their relationship, with the roles named in its parentheses.
  const tiers = new Map<string, SpaceRole[]>();
  for (const row of SL3.matrix) {
    const named = [
      row.role,
      ...[...row.relationship.matchAll(/: ([a-z-]+)[;)]/g)].map((m) => m[1]),
    ];
    const roles = named.map((n) => SPACE_ROLES.find((r) => r === n)).filter((r) => r !== undefined);
    tiers.set(row.tier, unique([...(tiers.get(row.tier) ?? []), ...roles]));
  }
  const ordered = [...tiers].toSorted(([a], [b]) => a.localeCompare(b));
  const gapTiers = ordered
    .map(([tier, roles]): [string, SpaceRole[]] => [
      tier,
      roles.filter((r) => isGapRole(r) && !FLOATING_SPACE_ROLES.includes(r)),
    ])
    .filter(([, roles]) => roles.length > 0)
    .map(([tier, roles]) => `${tier} ${roles.map((r) => code(roleUtility(r))).join(', ')}`);
  const surfaceInsets = g.domains.boundary.BL2.modes.flatMap((m) => [
    asRole(m.innerPad),
    asRole(m.outerBezel),
  ]);
  const insets = unique([...ordered.flatMap(([, roles]) => roles), ...surfaceInsets])
    .filter((r) => r !== undefined)
    .filter((r) => SPACE_ROLE_SCALE[r].kind === 'inset')
    .map((r) => code(roleUtility(r)));
  const forbidden = SL1.forbiddenSiblingUtilities.map(code).join('/');
  const byRelationship = pick(
    SL3.namingRule,
    /(Choose the role whose relationship matches[^.]*\.)/,
    'SL3.namingRule',
  );
  return `Spacing by role (SL1/SL4): ${SL4.rule} ${byRelationship} Gaps by relationship tier (SL3): ${gapTiers.join('; ')}. Insets: ${insets.join(', ')}. ${code('caustic grammar')} lists all ${SL4.gapRoles.length} gap and ${SL4.insetRoles.length} inset roles. Space siblings with parent flex/grid ${code('gap-*')}, never ${forbidden}.`;
}

function typographyRule(g: DesignGrammar): string {
  const { regular, medium, emphasis, banned } = g.domains.typography.TL2.weights;
  const { GL1, GL3 } = g.domains.geometry;
  const radius = pick(GL1.fullRadiusRule, /default to (radius="\w+")/, 'GL1.fullRadiusRule');
  const resting = pick(GL3.restingCue, /^([\w-]+)/, 'GL3.restingCue');
  const floor = (GL3.floatingCues[0] ?? 'shadow-sm').replace(/^shadow-/, '');
  return `Typography & single depth cue: Use ${code(regular.utility)} (${regular.value}) and ${code(medium.utility)} (${medium.value}) for headings, labels and buttons, and ${code(emphasis.utility)} with ${code('text-text')} only for emphasised words inside body text — never ${banned.map(code).join('/')}. Interactive controls default to ${code(radius)}; resting surfaces carry no drop shadow (${code(resting)} or borderless), and default ${code(`shadow >= ${floor}`)} is reserved for overlay/floating layers — never combine resting edge and floating shadow.`;
}

/** The six constitution rules, read from the grammar so they never drift from it. */
export function renderConstitution(g: DesignGrammar): readonly string[] {
  return [
    surfaceRule(g),
    emphasisRule(g),
    spacingRule(g),
    typographyRule(g),
    'Layout primitives (prefer Caustic primitives and `@container` queries over custom `.grid-cols-*` or `md:` viewport breakpoints; reserve hand-written grids for fixed-track UI or PL6 bespoke compositions): `AppShell`, `PageContainer`, `SplitLayout`, `ResizableSplit`, `AutoGrid`, `BentoGrid`, `MasonryGrid`, `Switcher`, `Cover`, `AspectFrame`, `ScrollRail`, `OverflowCluster`.',
    'Workflow (Progressive Disclosure): Plan the screen (`plan`: a frame when it needs one, its sections, a pick for every slot), or look around (`discover`, `archetypes`, `find`) -> change a pick and see what does not fit (`compose`) -> read an archetype in full or the Root + Sub-part props of a component (`show`) -> consult Grammar details (`grammar`) -> verify the code (`check`) and the running screen (`audit`).',
  ];
}

export const CORE_DESIGN_CONSTITUTION: readonly string[] = renderConstitution(designGrammar);

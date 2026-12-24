// @caustic-ui/catalog: the Agent Context & Governance Hub for Caustic (Layer 2).
// Layer 0 IR definitions are projected into ./generated/** via `pnpm ir`;
// loadAgentIndex(), loadCatalog(), and loadDocsCatalog() read generated/bundles/*.json.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { AgentIndex, Catalog, DocsCatalog } from './schema/catalog.schema.ts';
import type { ArchetypeGraph } from './generated/rules/archetype-graph-builder.ts';

export * from './schema/catalog.schema.ts';
export * from './generated/foundation/style-vocab.ts';
export * from './generated/foundation/space-role-grammar.ts';
export * from './generated/grammar/constitution.ts';
export * from './specs/catalog-scope.ts';
export { jobsByComponent } from './specs/component-jobs.ts';
export { toIndexArchetype } from './specs/agent-index.ts';
export {
  JOB_CHOICES,
  JOB_WITHOUT_COMPONENT,
  componentChoices,
  layoutComponent,
  type JobChoice,
} from './specs/component-choices.ts';
export * from './generated/rules/predicates.ts';
export * from './generated/rules/check-rules.ts';
export * from './generated/rules/audit-rules.ts';
export { componentNameProblems, wordingProblems } from './generated/rules/wording-linter.ts';
export {
  ROUTING_STOP_WORDS,
  canonicalSignature,
  scoreArchetypes,
  stemWord,
  tokenizeWords,
  archetypeSpaceRoleRules,
  validateArchetypeRungs,
  validateArchetypeSpaceRoles,
  zoneRung,
  validateSl2Rhythm,
  type ArchetypeSpaceInput,
  type CanonicalSignatureInput,
  type ScoredArchetypeEntry,
  type Sl2RhythmInput,
} from './generated/rules/archetype-routing.ts';
export {
  COMPONENT_JOBS,
  METHOD_CASES,
  UNIT_ARCHETYPES,
  SECTION_PLACES,
  UNITS,
  UnitArchetypeSchema,
  asksForArchetype,
  componentsFor,
  placementProblems,
  placesFor,
  slotCandidates,
  slotFits,
  slotPicks,
  slotsOf,
  unitProblems,
  type AnyFill,
  type ComponentJob,
  type FrameArchetype,
  type JobsByComponent,
  type ModuleArchetype,
  type PlacementStep,
  type SectionArchetype,
  type SectionPlace,
  type SlotCount,
  type Unit,
  type UnitArchetype,
  type UnitLayout,
  type UnitLibrary,
  type UnitSlot,
} from './generated/grammar/units/index.ts';
export {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_DIVIDER_RULES,
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  CompositionArchetype,
  CompositionArchetypesSchema,
  FLOW_AXES,
  MIX_BOUNDARIES,
  MIX_RELATIONS,
  SCROLL_MODELS,
  SURFACE_MODES,
  TOPOLOGY_KINDS,
  ZONE_ALIGNS,
  ZONE_BORDERS,
  ZONE_EMPHASES,
  ZONE_SURFACES,
  defineArchetype,
  type ArchetypeDensity,
  type ArchetypeDividerRule,
  type ArchetypeFamily,
  type ArchetypeFlowAxis,
  type ArchetypeId,
  type ArchetypeMixRule,
  type ArchetypeRhythm,
  type ArchetypeTier,
  type ArchetypeTopology,
  type ArchetypeZone,
  type ArchetypeZoneAccepts,
  type CompositionArchetypeGrammar,
  type MixBoundary,
  type MixRelation,
  type ScrollModel,
  type SurfaceMode,
  type TopologyKind,
  type TypographyPairingCode,
  type ZoneAlign,
  type ZoneBorder,
  type ZoneEmphasis,
  type ZoneSurface,
} from './generated/grammar/archetypes/index.ts';
export {
  bestSlot,
  composeArchetypes,
  getMacroMap,
  queryArchetypes,
  type ArchetypeMacroMap,
  type ArchetypeQueryHit,
  type ArchetypeQueryOptions,
  type ArchetypeQueryResult,
  type ComposeDiagnostic,
  type ComposeInput,
  type ComposePlacement,
  type ComposeResult,
  type ComposeTransition,
} from './generated/rules/archetype-graph.ts';
export {
  buildArchetypeGraph,
  type ArchetypeDuplicateGroup,
  type ArchetypeFamilyNode,
  type ArchetypeGraph,
  type ArchetypeGraphEdge,
  type ArchetypeGraphNode,
  type ArchetypeSlotEntry,
  type ArchetypeSlotFit,
  type ArchetypeUnit,
} from './generated/rules/archetype-graph-builder.ts';
export {
  DesignGrammar,
  GRAMMAR_DOMAIN_IDS,
  designGrammar,
  grammarDomainsLine,
  type DesignGrammar as DesignGrammarData,
} from './generated/grammar/grammar.ts';
export {
  CLAUSE_CHECKS,
  clauseCheckProblems,
  clauseChecksText,
  grammarClauseIds,
  type ClauseCheck,
  type ClauseId,
} from './generated/grammar/clause-checks.ts';
export {
  CANONICAL_ELEVATION_KEYS,
  CANONICAL_GAP_TOKENS,
  CONTAINER_PAD_PX,
  CONTAINER_PAD_TOKENS,
  FONT_SETUP,
  GRAMMAR_GAP_ALIASES,
  HAIRLINE_LENGTHS_LIST,
  MEASURE_CH,
  MEASURE_TOKENS,
  OFF_POLAR_STEPS_PX,
  PAGE_WIDTH_PX,
  PAGE_WIDTH_TOKENS,
  RADIUS_PX,
  RADIUS_TOKENS,
  SIZE_SCALE_ORDER,
  SPACE_CANONICAL_PX,
  SPACE_PX,
  SPACE_DENSITIES,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  SURFACE_INSET_SCALE,
  SURFACE_PADDINGS_PX,
  SURFACE_RATIO_INSET,
  SURFACE_RATIOS,
  surfaceRatioSpace,
  type SurfaceRatioRole,
  TEXT_ICON_PAIR,
  THEME_TOKEN_COMPACT,
  THEME_TOKEN_DEFAULT,
  THEME_TOKENS,
  TYPE_ROLE_NAMES,
  TYPE_ROLE_PX,
  type RadiusTokenId,
  type ThemeToken,
  type SpaceDensityValues,
  type SpaceRole,
  type SizeScaleStep,
  type GapToken,
  type ContainerPadToken,
  type PageWidthToken,
  type MeasureToken,
} from './generated/foundation/token-scales.generated.ts';

export interface IrFingerprintBundle {
  readonly version: string;
  readonly generatedFrom: string;
  readonly dsFingerprint: string;
  readonly inputs: Readonly<Record<string, string>>;
}

export interface TokenScalesBundle {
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
  readonly iconStrokeSpec: {
    readonly default: number;
    readonly muted: number;
    readonly selected: number;
    readonly nonScaling: boolean;
  };
  readonly optionRowSizes: readonly string[];
  readonly trackingEm: Readonly<Record<string, number>>;
  readonly blurPx: Readonly<Record<string, number>>;
  readonly zIndex: Readonly<Record<string, number>>;
  readonly opacity: Readonly<Record<string, number>>;
  readonly breakpointPx: Readonly<Record<string, number>>;
  readonly strokePx: Readonly<Record<string, number>>;
}

export interface IconMetaEntry {
  readonly name: string;
  readonly kebab: string;
  readonly category: string;
  readonly domain: string;
  readonly tags: readonly string[];
  readonly hasSolid: boolean;
}

export interface IconsBundle {
  readonly count: number;
  readonly importPath: string;
  readonly categories: readonly string[];
  readonly domains: readonly string[];
  readonly icons: readonly IconMetaEntry[];
}

export interface ExportsManifestBundle {
  readonly version: string;
  readonly generatedFrom: string;
  readonly packages: Readonly<
    Record<
      string,
      {
        readonly version: string;
        readonly exports: Record<string, unknown>;
        readonly publishExports: Record<string, unknown>;
      }
    >
  >;
}

const req = createRequire(import.meta.url);

export function agentIndexPath(): string {
  return req.resolve('@caustic-ui/catalog/agent-index.json');
}

export function archetypeGraphPath(): string {
  return req.resolve('@caustic-ui/catalog/archetype-graph.json');
}

export function archetypeSchemaPath(): string {
  return req.resolve('@caustic-ui/catalog/archetype.schema.json');
}

export function catalogPath(): string {
  return req.resolve('@caustic-ui/catalog/catalog.json');
}

export function docsCatalogPath(): string {
  return req.resolve('@caustic-ui/catalog/docs-catalog.json');
}

export function exportsManifestPath(): string {
  return req.resolve('@caustic-ui/catalog/exports-manifest.json');
}

export function grammarPath(): string {
  return req.resolve('@caustic-ui/catalog/grammar.json');
}

export function iconsPath(): string {
  return req.resolve('@caustic-ui/catalog/icons.json');
}

export function irFingerprintPath(): string {
  return req.resolve('@caustic-ui/catalog/ir-fingerprint.json');
}

export function tokenScalesPath(): string {
  return req.resolve('@caustic-ui/catalog/token-scales.json');
}

export function bundlesDir(): string {
  return dirname(catalogPath());
}

export function contextsDir(): string {
  return dirname(req.resolve('@caustic-ui/catalog/guide.md'));
}

export function skillsDir(): string {
  return join(dirname(dirname(contextsDir())), 'skills');
}

const agentIndexKeys = ['version', 'generatedFrom', 'archetypes', 'components'] as const;
const archetypeGraphKeys = [
  'version',
  'generatedFrom',
  'totalArchetypes',
  'nodes',
  'adj',
  'slots',
  'standsIn',
  'families',
] as const;

const catalogKeys = [
  'version',
  'generatedFrom',
  'archetypes',
  'components',
  'tokens',
  'semantic',
  'guide',
] as const;

function hasKeys(value: unknown, keys: readonly string[]): boolean {
  if (typeof value !== 'object' || value === null) return false;
  for (const key of keys) if (!Object.hasOwn(value, key)) return false;
  return true;
}

function isAgentIndex(value: unknown): value is AgentIndex {
  return hasKeys(value, agentIndexKeys);
}

function isArchetypeGraph(value: unknown): value is ArchetypeGraph {
  return hasKeys(value, archetypeGraphKeys);
}

function isCatalog(value: unknown): value is Catalog {
  return hasKeys(value, catalogKeys);
}

function isDocsCatalog(value: unknown): value is DocsCatalog {
  return hasKeys(value, catalogKeys);
}

export function loadAgentIndex(path: string = agentIndexPath()): AgentIndex {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isAgentIndex(parsed))
    throw new Error(`${path} is not an agent index: a top-level key is missing`);
  return parsed;
}

export function loadArchetypeGraph(path: string = archetypeGraphPath()): ArchetypeGraph {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isArchetypeGraph(parsed))
    throw new Error(`${path} is not an archetype graph: a top-level key is missing`);
  return parsed;
}

/** The generated L2 agent catalog. Throws when generated/bundles/catalog.json is missing, is not valid JSON, or lacks a top-level key. */
export function loadCatalog(path: string = catalogPath()): Catalog {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isCatalog(parsed)) throw new Error(`${path} is not a catalog: a top-level key is missing`);
  return parsed;
}

export function loadDocsCatalog(path: string = docsCatalogPath()): DocsCatalog {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isDocsCatalog(parsed))
    throw new Error(`${path} is not a docs catalog: a top-level key is missing`);
  return parsed;
}

function isIrFingerprintBundle(value: unknown): value is IrFingerprintBundle {
  return hasKeys(value, ['version', 'generatedFrom', 'dsFingerprint', 'inputs']);
}

function isExportsManifestBundle(value: unknown): value is ExportsManifestBundle {
  return hasKeys(value, ['version', 'generatedFrom', 'packages']);
}

function isTokenScalesBundle(value: unknown): value is TokenScalesBundle {
  return hasKeys(value, [
    'version',
    'spaceCanonicalPx',
    'gapPx',
    'padPx',
    'radiusPx',
    'pageWidthPx',
    'measureCh',
    'typeRolePx',
    'luminanceSunkenDelta',
    'sizeLadders',
    'iconStrokeSpec',
    'optionRowSizes',
  ]);
}

function isIconMetaEntry(value: unknown): value is IconMetaEntry {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const tags = Reflect.get(value, 'tags');
  return (
    hasKeys(value, ['name', 'kebab', 'category', 'domain', 'tags', 'hasSolid']) &&
    typeof Reflect.get(value, 'name') === 'string' &&
    typeof Reflect.get(value, 'kebab') === 'string' &&
    typeof Reflect.get(value, 'category') === 'string' &&
    typeof Reflect.get(value, 'domain') === 'string' &&
    Array.isArray(tags) &&
    tags.every((t) => typeof t === 'string') &&
    typeof Reflect.get(value, 'hasSolid') === 'boolean'
  );
}

function isIconsBundle(value: unknown): value is IconsBundle {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  if (!hasKeys(value, ['count', 'importPath', 'categories', 'domains', 'icons'])) return false;
  const count = Reflect.get(value, 'count');
  const importPath = Reflect.get(value, 'importPath');
  const categories = Reflect.get(value, 'categories');
  const domains = Reflect.get(value, 'domains');
  const icons = Reflect.get(value, 'icons');
  return (
    typeof count === 'number' &&
    typeof importPath === 'string' &&
    Array.isArray(categories) &&
    categories.every((c) => typeof c === 'string') &&
    Array.isArray(domains) &&
    domains.every((d) => typeof d === 'string') &&
    Array.isArray(icons) &&
    icons.every(isIconMetaEntry)
  );
}

export function loadIrFingerprint(path: string = irFingerprintPath()): IrFingerprintBundle {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isIrFingerprintBundle(parsed))
    throw new Error(`${path} is not a valid ir-fingerprint bundle`);
  return parsed;
}

export function loadExportsManifest(path: string = exportsManifestPath()): ExportsManifestBundle {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isExportsManifestBundle(parsed))
    throw new Error(`${path} is not a valid exports-manifest bundle`);
  return parsed;
}

export function loadTokenScales(path: string = tokenScalesPath()): TokenScalesBundle {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isTokenScalesBundle(parsed)) throw new Error(`${path} is not a valid token-scales bundle`);
  return parsed;
}

export function loadIcons(path: string = iconsPath()): IconsBundle {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isIconsBundle(parsed)) throw new Error(`${path} is not a valid icons bundle`);
  return parsed;
}

export {
  promptFor,
  componentPrompt,
  type Prompt,
  type PromptOptions,
  type SourceFile,
} from './pipeline/emitters/component-to-prompt.emitter.ts';
export {
  guideMd,
  markdownFiles,
  renderComponentApi,
  componentChecks,
  AGENT_HEADER,
} from './pipeline/emitters/catalog-to-context.emitter.ts';

// @caustic-ui/catalog: the Agent Context & Governance Hub for Caustic.
// loadAgentIndex() reads generated/bundles/agent-index.json (L1);
// loadCatalog() reads generated/bundles/catalog.json (L2);
// loadDocsCatalog() reads generated/bundles/docs-catalog.json (Human Docs).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { AgentIndex, Catalog, DocsCatalog } from './schema/catalog.schema.ts';
import type { ArchetypeGraph } from './pipeline/emitters/archetype-graph.emitter.ts';

export * from './schema/catalog.schema.ts';
export * from './specs/constitution.ts';
export * from './specs/catalog-scope.ts';
export * from './rules/predicates.ts';
export * from './rules/check-rules.ts';
export { wordingProblems } from './rules/wording-linter.ts';
export {
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  CompositionArchetype,
  CompositionArchetypesSchema,
  FLOW_AXES,
  TOPOLOGY_KINDS,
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
  type ZoneBorder,
  type ZoneEmphasis,
  type ZoneSurface,
} from './specs/archetypes/index.ts';
export {
  getMacroMap,
  queryArchetypes,
  composeArchetypes,
  type ArchetypeMacroMap,
  type ArchetypeQueryHit,
  type ArchetypeQueryOptions,
  type ArchetypeQueryResult,
  type ComposeDiagnostic,
  type ComposeInput,
  type ComposeResult,
  type ComposeSlotPlacement,
  type ComposeTransition,
} from './rules/archetype-graph.ts';
export {
  buildArchetypeGraph,
  type ArchetypeDuplicateGroup,
  type ArchetypeGraph,
  type ArchetypeGraphEdge,
  type ArchetypeGraphNode,
  type ArchetypeSlotCompat,
} from './pipeline/emitters/archetype-graph.emitter.ts';
export {
  DesignGrammar,
  designGrammar,
  type DesignGrammar as DesignGrammarData,
} from './specs/grammar.ts';
export {
  CANONICAL_GAP_TOKENS,
  CONTAINER_PAD_TOKENS,
  MEASURE_TOKENS,
  PAGE_WIDTH_TOKENS,
  SPACE_CANONICAL_PX,
  SURFACE_PADDINGS_PX,
  TYPE_ROLE_PX,
  RADIUS_TOKENS,
  SIZE_SCALE_ORDER,
  type RadiusTokenId,
  type SizeScaleStep,
  type GapToken,
  type ContainerPadToken,
  type PageWidthToken,
  type MeasureToken,
} from './rules/token-scales.generated.ts';

const req = createRequire(import.meta.url);

export function agentIndexPath(): string {
  return req.resolve('@caustic-ui/catalog/agent-index.json');
}

export function archetypeGraphPath(): string {
  return req.resolve('@caustic-ui/catalog/archetype-graph.json');
}

export function catalogPath(): string {
  return req.resolve('@caustic-ui/catalog/catalog.json');
}

export function docsCatalogPath(): string {
  return req.resolve('@caustic-ui/catalog/docs-catalog.json');
}

export function grammarPath(): string {
  return req.resolve('@caustic-ui/catalog/grammar.json');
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
  'facets',
  'superGraph',
  'adj',
  'slotCompat',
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

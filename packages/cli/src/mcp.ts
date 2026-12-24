// `caustic mcp`: a thin MCP server on stdio over the functions the commands already use. It adds no data of its own: every
// tool reads the catalog (list, find, info, tokens, plan), the project (prompt source) or the code (check) the way the CLI
// does. Nothing is written to stdout except protocol messages.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  AUDIT_RULES,
  AUDIT_RULE_IDS,
  CHECK_RULES,
  CHECK_RULE_IDS,
  CORE_DESIGN_CONSTITUTION,
  SCROLL_MODELS,
  SURFACE_MODES,
  TOPOLOGY_KINDS,
  checkRuleDocsFor,
  GRAMMAR_DOMAIN_IDS,
  grammarDomainsLine,
  promptFor,
  type Catalog,
} from '@caustic-ui/catalog';
import { grammarChanges, grammarForApp } from './app-theme/grammar.ts';
import { loadAppTheme } from './app-theme/index.ts';
import { closest, UsageError } from './args.ts';
import {
  ArchetypeOverlayError,
  archetypesData,
  composeData,
  loadOverlayForCli,
  queryOptionsFromArgs,
  runArchetypesQuery,
  runCompose,
  sanitizeNodeForMcp,
  type ArchetypeOverlay,
} from './archetypes.ts';
import { AUDIT_THEMES, AuditError, runAudit } from './audit/index.ts';
import { component, DEPTHS, showData, type Depth } from './show.ts';
import { InputError, run as runCheck } from './check/index.ts';
import { discover, SCOPES, type ScopeFilter } from './discover.ts';
import { find } from './find.ts';
import { detectFontMode, FONT_MODES, fontSetupGuidance, parseFontMode } from './fonts.ts';
import { IconsError, iconsBundleFacetEnums, queryIconsFromBundle } from './icons.ts';
import {
  TOKEN_USE,
  bundledSkill,
  bundleFile,
  catalogFile,
  collectInfo,
  compactGrammar,
  contextFile,
  grammarDomainMarkdown,
  grammarDomainNames,
  readGrammarJson,
  readGrammarMarkdown,
  resolveGrammarDomain,
} from './info.ts';
import { planFor } from './plan.ts';
import { readComponentSource } from './prompt.ts';
import { assertTheme, semanticValuesData } from './values.ts';

type Args = Record<string, unknown>;
type Tool = {
  name: string;
  description: string;
  inputSchema: { type: 'object'; properties: Record<string, unknown>; required?: string[] };
};

const id = {
  type: 'string',
  description: 'Component id (for example "button"); the name or an export name also works.',
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const GRAMMAR_DOMAIN_ENUM: string[] = [...GRAMMAR_DOMAIN_IDS];
const ICON_FACET_ENUMS = iconsBundleFacetEnums();

const DOC_NAMES = [
  'guide',
  'grammar',
  'check',
  'composition',
  'tokens',
  'critique',
  'routing',
] as const;

function assertAllowedKeys(args: Args, toolName: string, allowed: ReadonlySet<string>): void {
  for (const k of Object.keys(args)) {
    if (!allowed.has(k)) {
      throw new UsageError(`unknown ${toolName} parameter "${k}"`, closest(k, [...allowed]));
    }
  }
}

export const TOOLS: Tool[] = [
  {
    name: 'discover_components',
    description:
      'Ultra-compact directory of components grouped by category plus Hop 0 Archetype Super-Graph. Defaults to scope="core" (general SaaS/agent); pass scope="studio" or "all" for inspector tools.',
    inputSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: [...SCOPES] },
        category: { type: 'string' },
      },
    },
  },
  {
    name: 'list_archetypes',
    description:
      'Hop 1 faceted filter & graph traversal across Composition Archetypes (by tier, family, topology, surface, density, scroll, or graph edges after/before/inside/slot). Returns compact candidate summaries (excludes full zones/mixes/avoid).',
    inputSchema: {
      type: 'object',
      properties: {
        tier: { type: 'string', enum: [...ARCHETYPE_TIERS] },
        family: { type: 'string', enum: [...ARCHETYPE_FAMILIES] },
        topology: { type: 'string', enum: [...TOPOLOGY_KINDS] },
        surface: { type: 'string', enum: [...SURFACE_MODES] },
        density: { type: 'string', enum: [...ARCHETYPE_DENSITIES] },
        scroll: {
          type: 'string',
          enum: [...SCROLL_MODELS],
          description: 'Scroll model filter (preferred over alias scrollModel).',
        },
        scrollModel: {
          type: 'string',
          enum: [...SCROLL_MODELS],
          description: 'Alias for scroll (prefer scroll).',
        },
        after: { type: 'string', description: 'Upstream archetype id to follow.' },
        before: { type: 'string', description: 'Downstream archetype id to precede.' },
        inside: { type: 'string', description: 'Host archetype id to nest inside.' },
        slot: { type: 'string', description: 'Host slot name when nesting.' },
        q: { type: 'string', description: 'Optional keyword/term filter.' },
        limit: {
          type: 'integer',
          minimum: 1,
          description: 'Max candidates returned (default 20).',
        },
      },
    },
  },
  {
    name: 'compose_archetypes',
    description:
      'Hop 2 multi-band or nested slot-tree archetype assembler: returns full Zone Blueprints, transitions, structural/rhythm diagnostics, and derived layout primitives. Supports 2-level slots via "<archetypeId>.<slotName>".',
    inputSchema: {
      type: 'object',
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Ordered archetype ids (auto-nests sections under an app-frame first item when slots is omitted).',
        },
        root: { type: 'string', description: 'Explicit root frame archetype id.' },
        slots: {
          type: 'object',
          description:
            'Slot map: { "<slotName>": ["<archetypeId>", ...] } or nested { "<archetypeId>.<slotName>": ["<archetypeId>", ...] }.',
          additionalProperties: {
            oneOf: [{ type: 'array', items: { type: 'string' } }, { type: 'string' }],
          },
        },
        sequence: {
          type: 'array',
          items: { type: 'string' },
          description: 'Ordered sequence of section archetypes.',
        },
      },
    },
  },
  {
    name: 'list_components',
    description:
      'List components with id, name, scope, category and intent. Filter by scope or category.',
    inputSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: [...SCOPES] },
        category: { type: 'string' },
      },
    },
  },
  {
    name: 'find_components',
    description:
      'Route a need in plain words to ranked components. Describe the task, not a widget name.',
    inputSchema: {
      type: 'object',
      properties: {
        need: { type: 'string' },
        scope: { type: 'string', enum: [...SCOPES] },
        category: { type: 'string' },
        limit: { type: 'integer', minimum: 1 },
      },
      required: ['need'],
    },
  },
  {
    name: 'find_icons',
    description:
      'Search or summarize the 330 MIT icons exported from @caustic-ui/react/icons (Lucide-compatible props + Optical Solid emphasis; never hand-code inline <svg>). Omit query and filters for a category/domain summary; pass query/category/domain/solid for matched export names and a ready import line.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Optional search query across icon name, kebab slug, tags, category, and domain (supports multi-term queries like "logout copy"). Omit for a category/domain summary.',
        },
        category: {
          type: 'string',
          ...(ICON_FACET_ENUMS.categories.length ? { enum: ICON_FACET_ENUMS.categories } : {}),
          description: 'Optional icon category filter.',
        },
        domain: {
          type: 'string',
          ...(ICON_FACET_ENUMS.domains.length ? { enum: ICON_FACET_ENUMS.domains } : {}),
          description: 'Optional icon domain filter.',
        },
        solid: {
          type: 'boolean',
          description:
            'When true, return only icons supporting Optical Solid emphasis (hasSolid: true).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          description: 'Max matched icons to return (default 24).',
        },
      },
    },
  },
  {
    name: 'component_info',
    description:
      'Root and Compound Sub-part props, guidance, and alternatives for a component. depth: brief, api (default) or full.',
    inputSchema: {
      type: 'object',
      properties: { id, depth: { type: 'string', enum: [...DEPTHS] } },
      required: ['id'],
    },
  },
  {
    name: 'prompt',
    description:
      'One prompt that installs and fits a component, with the rules, checks and optional source.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Component id.' },
        source: { type: 'boolean', description: 'Include the component source (default true).' },
        registry: {
          type: 'string',
          description:
            'Optional local registry directory or file: URL to read component source from.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'tokens',
    description:
      'Token utility names by group (with font setup guidance on group="font" and a hint when unfiltered), or with values=true the semantic color, elevation (shadow), motion (UI durations, springs, CSS-only loops), and numeric IR scales (group="scales").',
    inputSchema: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          description:
            'When values is false: utility group (color, size, spacing, radius, shadow, text, font, motion, tracking, blur, breakpoint, z, opacity, material). When values is true: semantic color group, token name/prefix, shadow, elevation, motion, or scales.',
        },
        values: { type: 'boolean' },
        theme: { type: 'string', enum: ['light', 'dark'] },
      },
    },
  },
  {
    name: 'fonts',
    description:
      'Detect the project runtime (Electron/local, Next.js, or web CDN) and return zero-redistribution Geist, Geist Mono, and SUIT Variable font setup instructions.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: [...FONT_MODES],
          description:
            'Optional mode filter (cdn, local, next, system); omit for auto-detection + all modes.',
        },
      },
    },
  },
  {
    name: 'check',
    description:
      'Check files or folders of the project against Caustic tokens, component APIs, layout/typography/geometry rules, and CSS; or pass listRules=true to inspect all check rules.',
    inputSchema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string' } },
        rules: { type: 'array', items: { type: 'string', enum: [...CHECK_RULE_IDS] } },
        advisory: { type: 'boolean', description: 'Include advisory findings (default false).' },
        listRules: {
          type: 'boolean',
          description: 'Return the full list of check rules instead of checking files.',
        },
      },
    },
  },
  {
    name: 'audit',
    description:
      'Open a running app in a browser and measure what code does not show: list rows off their shared start or height, resize handles beside their line, focus rings around regions, outlines inside outlines, navigation hidden on desktop, and colour area. Only reads: it clicks and types nothing and moves focus with Tab. Needs playwright in the project. Pass listRules=true to see the rules.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Address of the running app, for example http://localhost:5173.',
        },
        routes: {
          type: 'array',
          items: { type: 'string' },
          description: 'Paths on that address to audit instead of the address itself.',
        },
        theme: { type: 'string', enum: [...AUDIT_THEMES], description: 'Default both.' },
        rules: { type: 'array', items: { type: 'string', enum: [...AUDIT_RULE_IDS] } },
        advisory: { type: 'boolean', description: 'Include advisory findings (default false).' },
        listRules: {
          type: 'boolean',
          description: 'Return the audit rules instead of opening a page.',
        },
      },
    },
  },
  {
    name: 'plan',
    description:
      'Compositional screen planner: matches primary/complementary Grammar Archetypes and category-grouped components for a requirement, plus install commands and prompts. When no archetype covers the requirement, archetypes is empty and near lists up to three that only share words with it.',
    inputSchema: {
      type: 'object',
      properties: { requirement: { type: 'string' } },
      required: ['requirement'],
    },
  },
  {
    name: 'grammar',
    description: `Caustic ${grammarDomainsLine()}. Returns typed JSON by default, or markdown when format="markdown".`,
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: GRAMMAR_DOMAIN_ENUM,
          description: 'Optional domain to return; omit for the full grammar.',
        },
        format: {
          type: 'string',
          enum: ['json', 'markdown'],
          description: 'Output format: json (default) or markdown.',
        },
      },
    },
  },
  {
    name: 'info',
    description:
      'Inspect installed @caustic-ui packages, catalog version/digest, IR fingerprint, tokens, and skill sync status in the current workspace.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'docs',
    description:
      'Read a bundled Caustic doc (guide, grammar, or skill reference: check, composition, tokens, critique, routing) as plain text.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          enum: [...DOC_NAMES],
          description: 'Document name.',
        },
      },
      required: ['name'],
    },
  },
];

const ALLOWED_MCP_KEYS: Record<string, ReadonlySet<string>> = Object.fromEntries(
  TOOLS.map((t) => [t.name, new Set(Object.keys(t.inputSchema.properties))]),
);

type Resource = {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
};

const DOC_RESOURCE_FILES: Record<
  string,
  { file: string; mimeType: string; kind: 'bundle' | 'context' }
> = {
  'caustic://agent-index.json': {
    file: 'agent-index.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://archetype-graph.json': {
    file: 'archetype-graph.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://archetype.schema.json': {
    file: 'archetype.schema.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://exports-manifest.json': {
    file: 'exports-manifest.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://icons.json': {
    file: 'icons.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://ir-fingerprint.json': {
    file: 'ir-fingerprint.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://token-scales.json': {
    file: 'token-scales.json',
    mimeType: 'application/json',
    kind: 'bundle',
  },
  'caustic://guide.md': { file: 'guide.md', mimeType: 'text/markdown', kind: 'context' },
};

const DOC_TOOL_FILES: Record<string, { file: string; kind: 'context' | 'skill-ref' }> = {
  guide: { file: 'guide.md', kind: 'context' },
  grammar: { file: 'grammar.md', kind: 'context' },
  check: { file: 'check.md', kind: 'skill-ref' },
  composition: { file: 'composition.md', kind: 'skill-ref' },
  tokens: { file: 'tokens.md', kind: 'skill-ref' },
  critique: { file: 'critique.md', kind: 'skill-ref' },
  routing: { file: 'routing.md', kind: 'skill-ref' },
};

function readCatalogDoc(
  file: string,
  kind: 'bundle' | 'context' | 'skill-ref' = 'context',
): string {
  if (kind === 'skill-ref') {
    const skillDir = bundledSkill();
    const path = skillDir ? join(skillDir, 'reference', file) : undefined;
    if (!path || !existsSync(path)) {
      throw new UsageError(`${file} is missing from the installed @caustic-ui/catalog skills`);
    }
    return readFileSync(path, 'utf8');
  }
  const path = kind === 'bundle' ? bundleFile(file) : contextFile(file);
  if (!path) throw new UsageError(`${file} is missing from the installed @caustic-ui/catalog`);
  return readFileSync(path, 'utf8');
}

export const RESOURCES: Resource[] = [
  {
    uri: 'caustic://agent-index.json',
    name: 'Caustic Agent Index (L1 JSON)',
    description:
      'Ultra-lightweight routing index of Composition Archetypes and component summaries.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://archetype-graph.json',
    name: 'Caustic Archetype Knowledge Graph (JSON IR)',
    description:
      'Compiled facet index, family Super-Graph, normalized bidirectional adjacency lists, and slot compatibility map.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://archetype.schema.json',
    name: 'Caustic CompositionArchetype JSON Schema',
    description: 'JSON Schema Draft 2020-12 for CompositionArchetype definitions.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://exports-manifest.json',
    name: 'Caustic Package Exports Manifest (JSON IR)',
    description: 'Workspace and publishConfig subpath exports across @caustic-ui/* packages.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://icons.json',
    name: 'Caustic Icons Metadata (JSON)',
    description:
      'Metadata for all 330 MIT icons exported from @caustic-ui/react/icons (export names, kebab slugs, categories, domains, tags, Optical Solid support).',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://ir-fingerprint.json',
    name: 'Caustic IR Fingerprint (JSON IR)',
    description:
      'Layer 0 IR dsFingerprint and SHA-256 hashes of every foundation/grammar/rule input.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://token-scales.json',
    name: 'Caustic Numeric Token Scales (JSON IR)',
    description:
      'Canonical Polar spacing steps, container paddings, radii, size ladders (row/field/control/icon), icon stroke spec, type px, measure, z-index, blur, and breakpoints.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://grammar',
    name: 'Caustic Design Grammar (JSON)',
    description: `Typed generative ${grammarDomainsLine()}.`,
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://grammar.md',
    name: 'Caustic Design Grammar (Markdown)',
    description: 'Markdown reference for the Caustic design grammar.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'caustic://guide.md',
    name: 'Caustic Choosing & Checking Guide (guide.md)',
    description: 'How to choose, adapt, and check Caustic components.',
    mimeType: 'text/markdown',
  },
];

const optStr = (a: Args, key: string): string | undefined => {
  if (!(key in a) || a[key] === undefined) return undefined;
  if (typeof a[key] !== 'string') throw new UsageError(`${key} must be a string`);
  const v = a[key].trim();
  return v === '' ? undefined : v;
};
const optBool = (a: Args, key: string): boolean | undefined => {
  if (!(key in a) || a[key] === undefined) return undefined;
  if (typeof a[key] !== 'boolean') throw new UsageError(`${key} must be a boolean`);
  return a[key];
};
const need = (a: Args, key: string): string =>
  optStr(a, key) ??
  ((): never => {
    throw new UsageError(`${key} is required`);
  })();
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

function parseScopeArg(raw: string | undefined): ScopeFilter | undefined {
  if (!raw) return undefined;
  const hit = SCOPES.find((s) => s === raw);
  if (!hit) throw new UsageError(`unknown scope "${raw}"`, [...SCOPES]);
  return hit;
}

/** The archetypes the server answers from. Throws ArchetypeOverlayError when a pack could not be merged. */
type ReadOverlay = () => ArchetypeOverlay;

/** Reads the packs once. A pack that cannot be merged fails only the tools that answer from archetypes, as in the CLI. */
function overlayOnce(catalog: Catalog): { read: ReadOverlay; problem?: string } {
  try {
    const overlay = loadOverlayForCli(catalog);
    return { read: () => overlay };
  } catch (e) {
    if (!(e instanceof ArchetypeOverlayError)) throw e;
    return {
      read: () => {
        throw e;
      },
      problem: e.message,
    };
  }
}

/** Runs one tool and returns the data to send back. Throws UsageError or InputError for the caller to report. */
async function callTool(
  catalog: Catalog,
  readOverlay: ReadOverlay,
  name: string,
  a: Args,
  cwd: string,
): Promise<unknown> {
  const allowedKeys = ALLOWED_MCP_KEYS[name];
  if (allowedKeys) assertAllowedKeys(a, name, allowedKeys);
  switch (name) {
    case 'discover_components': {
      const scope = parseScopeArg(optStr(a, 'scope')) ?? 'core';
      const categories = [
        ...new Set(Object.values(catalog.components).map((c) => c.category)),
      ].toSorted();
      const category = optStr(a, 'category');
      if (category && !categories.includes(category))
        throw new UsageError(`unknown category "${category}"`, closest(category, categories));
      const { catalog: merged, graph, origin } = readOverlay();
      return discover(merged, { scope, ...(category ? { category } : {}) }, graph, origin);
    }
    case 'list_archetypes': {
      const { graph, origin } = readOverlay();
      const res = archetypesData(runArchetypesQuery(graph, queryOptionsFromArgs(a)), origin);
      return {
        ...res,
        matches: res.matches.map(({ node, origin: from, edge }) =>
          edge
            ? { node: sanitizeNodeForMcp(node), origin: from, edge }
            : { node: sanitizeNodeForMcp(node), origin: from },
        ),
      };
    }
    case 'compose_archetypes': {
      const parseIdList = (key: 'ids' | 'sequence'): string[] | undefined => {
        if (!(key in a) || a[key] === undefined) return undefined;
        const val = a[key];
        if (!Array.isArray(val) || !val.every((x) => typeof x === 'string' && x.trim())) {
          throw new UsageError(`${key} must be an array of non-empty archetype id strings`);
        }
        return val.map((x: string) => x.trim());
      };
      const ids = parseIdList('ids');
      const sequence = parseIdList('sequence');
      let root: string | undefined;
      if ('root' in a && a.root !== undefined) {
        if (typeof a.root !== 'string' || !a.root.trim()) {
          throw new UsageError('root must be a non-empty archetype id string');
        }
        root = a.root.trim();
      }
      let slots: Record<string, string[]> | undefined;
      if ('slots' in a && a.slots !== undefined) {
        if (typeof a.slots !== 'object' || a.slots === null || Array.isArray(a.slots)) {
          throw new UsageError('slots must be an object mapping slot names to archetype id arrays');
        }
        slots = {};
        for (const [k, v] of Object.entries(a.slots)) {
          const slotKey = k.trim();
          if (!slotKey) {
            throw new UsageError('slot key cannot be empty');
          }
          if (Object.hasOwn(slots, slotKey)) {
            throw new UsageError(`duplicate slot key "${slotKey}"`);
          }
          if (typeof v === 'string' && v.trim()) {
            slots[slotKey] = [v.trim()];
          } else if (Array.isArray(v) && v.every((x) => typeof x === 'string' && x.trim())) {
            if (v.length === 0) {
              throw new UsageError(`slots["${slotKey}"] cannot be empty`);
            }
            slots[slotKey] = v.map((x: string) => x.trim());
          } else {
            throw new UsageError(
              `slots["${slotKey}"] must be a non-empty string or array of archetype id strings`,
            );
          }
        }
      }
      const overlay = readOverlay();
      const composed = runCompose(overlay.catalog, overlay.graph, {
        ...(ids ? { ids } : {}),
        ...(root ? { root } : {}),
        ...(slots ? { slots } : {}),
        ...(sequence ? { sequence } : {}),
      });
      return composeData(composed, overlay.origin);
    }
    case 'list_components': {
      const scope = parseScopeArg(optStr(a, 'scope'));
      const allComponents = Object.values(catalog.components).toSorted((x, y) =>
        x.id.localeCompare(y.id),
      );
      const allCategories = [...new Set(allComponents.map((c) => c.category))].toSorted();
      const category = optStr(a, 'category');
      if (category && !allCategories.includes(category))
        throw new UsageError(`unknown category "${category}"`, closest(category, allCategories));
      const scoped =
        scope && scope !== 'all' ? allComponents.filter((c) => c.scope === scope) : allComponents;
      const comps = scoped.filter((c) => !category || c.category === category);
      return comps.map((c) => ({
        id: c.id,
        name: c.name,
        scope: c.scope,
        category: c.category,
        intent: c.intent,
      }));
    }
    case 'find_components': {
      const categories = [
        ...new Set(Object.values(catalog.components).map((c) => c.category)),
      ].toSorted();
      const category = optStr(a, 'category');
      if (category && !categories.includes(category))
        throw new UsageError(`unknown category "${category}"`, closest(category, categories));
      const scope = parseScopeArg(optStr(a, 'scope'));
      let limit = 8;
      if ('limit' in a && a.limit !== undefined) {
        if (typeof a.limit !== 'number' || !Number.isInteger(a.limit) || a.limit < 1) {
          throw new UsageError('limit must be a positive integer');
        }
        limit = a.limit;
      }
      return find(catalog, need(a, 'need'), {
        limit,
        ...(category ? { category } : {}),
        ...(scope ? { scope } : {}),
      });
    }
    case 'find_icons': {
      const query = optStr(a, 'query');
      const category = optStr(a, 'category');
      const domain = optStr(a, 'domain');
      const solid = optBool(a, 'solid');
      let limit: number | undefined;
      if ('limit' in a && a.limit !== undefined) {
        if (typeof a.limit !== 'number' || !Number.isInteger(a.limit) || a.limit < 1) {
          throw new UsageError('limit must be a positive integer');
        }
        limit = a.limit;
      }
      try {
        return queryIconsFromBundle({
          ...(query ? { query } : {}),
          ...(category ? { category } : {}),
          ...(domain ? { domain } : {}),
          ...(solid !== undefined ? { solid } : {}),
          ...(limit !== undefined ? { limit } : {}),
        });
      } catch (e) {
        if (e instanceof IconsError) throw new UsageError(e.message);
        throw e;
      }
    }
    case 'component_info': {
      const depth = optStr(a, 'depth') ?? 'api';
      const picked = DEPTHS.find((d): d is Depth => d === depth);
      if (!picked) throw new UsageError(`depth must be brief, api or full, got "${depth}"`);
      const targetId = need(a, 'id');
      try {
        return showData(component(catalog, targetId), picked);
      } catch (e) {
        if (e instanceof UsageError) {
          throw new UsageError(
            e.message.replace(
              /npx @caustic-ui\/cli find ("[^"]*")/,
              'find_components({ need: $1 })',
            ),
            e.suggestions,
          );
        }
        throw e;
      }
    }
    case 'prompt': {
      const rawTarget = need(a, 'id');
      const includeSource = optBool(a, 'source') !== false;
      const registry = optStr(a, 'registry');
      let target = rawTarget;
      try {
        target = component(catalog, rawTarget).id;
      } catch (e) {
        if (e instanceof UsageError) {
          throw new UsageError(
            e.message.replace(
              /npx @caustic-ui\/cli find ("[^"]*")/,
              'find_components({ need: $1 })',
            ),
            e.suggestions,
          );
        }
        throw e;
      }
      const source = includeSource ? readComponentSource(target, cwd, registry) : undefined;
      const prompt = promptFor(catalog, target, {
        mode: 'mcp',
        ...(source ? { source } : {}),
      });
      if (!prompt) throw new UsageError(`unknown component "${rawTarget}"`);
      return {
        kind: prompt.kind,
        id: prompt.id,
        sourceIncluded: Boolean(source),
        prompt: prompt.text,
      };
    }
    case 'fonts': {
      const rawMode = optStr(a, 'mode');
      const mode = rawMode ? parseFontMode(rawMode) : undefined;
      const detected = detectFontMode(cwd);
      const guidance = fontSetupGuidance();
      return {
        detected,
        selectedMode: mode ?? detected.mode,
        urls: guidance.urls,
        hangulUnicodeRange: guidance.hangulUnicodeRange,
        modes: mode ? { [mode]: guidance.modes[mode] } : guidance.modes,
      };
    }
    case 'tokens': {
      const group = optStr(a, 'group');
      const showValues = optBool(a, 'values') === true;
      const theme = optStr(a, 'theme');
      assertTheme(theme);
      if (showValues) {
        return semanticValuesData(catalog, group, theme, cwd);
      }
      if (theme !== undefined) {
        throw new UsageError('theme requires values: true');
      }
      if (!group)
        return Object.fromEntries(
          Object.entries(catalog.tokens).map(([g, names]) => [
            g,
            g === 'font'
              ? {
                  use: TOKEN_USE[g] ?? '',
                  count: names.length,
                  names,
                  fontSetupHint:
                    'Call tokens({ group: "font" }) for font CDN/Next.js/local/system setup guidance.',
                }
              : { use: TOKEN_USE[g] ?? '', count: names.length, names },
          ]),
        );
      const names = catalog.tokens[group];
      if (!names)
        throw new UsageError(
          `unknown token group "${group}"; groups: ${Object.keys(catalog.tokens).join(', ')}`,
        );
      return group === 'font'
        ? { group, use: TOKEN_USE[group] ?? '', names, setup: fontSetupGuidance() }
        : { group, use: TOKEN_USE[group] ?? '', names };
    }
    case 'check': {
      const listRules = optBool(a, 'listRules') === true;
      if (listRules) {
        return {
          count: CHECK_RULES.length,
          rules: CHECK_RULES.map((r) => ({
            id: r.id,
            severity: r.severity,
            scope: r.scope,
            description: r.description,
            docs: checkRuleDocsFor(r.id),
          })),
        };
      }
      if (!Array.isArray(a.files) || !a.files.every((x) => typeof x === 'string')) {
        throw new UsageError(
          'files must be an array of file or directory path strings (or pass listRules: true)',
        );
      }
      if (
        'rules' in a &&
        a.rules !== undefined &&
        (!Array.isArray(a.rules) ||
          !a.rules.every((x) => typeof x === 'string' && x.trim().length > 0))
      ) {
        throw new UsageError('rules must be an array of non-empty rule id strings');
      }
      const advisory = optBool(a, 'advisory') === true;
      const rules = strings(a.rules).map((r) => r.trim());
      const { findings, summary } = await runCheck(
        strings(a.files),
        {
          cwd,
          ...(rules.length ? { rules } : {}),
          ...(advisory ? { advisory: true } : {}),
        },
        catalog,
      );
      return { summary, findings };
    }
    case 'audit': {
      if (optBool(a, 'listRules') === true) {
        return {
          count: AUDIT_RULES.length,
          rules: AUDIT_RULES.map((r) => ({
            id: r.id,
            severity: r.severity,
            description: r.description,
            docs: checkRuleDocsFor(r.id),
          })),
        };
      }
      for (const key of ['routes', 'rules'])
        if (
          a[key] !== undefined &&
          (!Array.isArray(a[key]) || !a[key].every((x) => typeof x === 'string'))
        )
          throw new UsageError(`${key} must be an array of strings`);
      const themeArg = optStr(a, 'theme');
      const theme = AUDIT_THEMES.find((t) => t === themeArg);
      if (themeArg !== undefined && !theme)
        throw new UsageError(
          `theme must be light, dark or both, got "${themeArg}"`,
          closest(themeArg, AUDIT_THEMES),
        );
      const { findings, summary } = await runAudit(need(a, 'url'), {
        cwd,
        ...(theme ? { theme } : {}),
        routes: strings(a.routes),
        rules: strings(a.rules),
        advisory: optBool(a, 'advisory') === true,
      });
      return { summary, findings };
    }
    case 'plan': {
      const overlay = readOverlay();
      return planFor(overlay.catalog, need(a, 'requirement'), {
        mode: 'mcp',
        graph: overlay.graph,
        origin: overlay.origin,
      });
    }
    case 'grammar': {
      let rawGrammar;
      try {
        rawGrammar = readGrammarJson();
      } catch (e) {
        throw new UsageError(e instanceof Error ? e.message : String(e));
      }
      const compact = compactGrammar(rawGrammar, 'mcp');
      const domain = optStr(a, 'domain');
      const format = optStr(a, 'format') ?? 'json';
      if (format !== 'json' && format !== 'markdown')
        throw new UsageError(`format must be json or markdown, got "${format}"`);
      const app = loadAppTheme(cwd).theme;
      const appText = (md: string): string => (app ? grammarForApp(md, app) : md);
      const changes = app ? grammarChanges(app) : [];
      const appData =
        app && changes.length ? { appTheme: { files: app.files, values: changes } } : {};
      if (domain) {
        const domains = grammarDomainNames(compact);
        const resolved = resolveGrammarDomain(compact, domain);
        if (!resolved)
          throw new UsageError(
            `unknown grammar domain "${domain}"; domains: ${domains.join(', ')}`,
            closest(domain, domains),
          );
        if (format === 'markdown') {
          const title =
            typeof resolved.section.title === 'string' ? resolved.section.title : domain;
          try {
            return {
              format: 'markdown',
              domain: resolved.key,
              text: appText(grammarDomainMarkdown(readGrammarMarkdown(), title)),
            };
          } catch (e) {
            throw new UsageError(e instanceof Error ? e.message : String(e));
          }
        }
        return { ...resolved.section, ...appData };
      }
      if (format === 'markdown') {
        try {
          return { format: 'markdown', text: appText(readGrammarMarkdown()) };
        } catch (e) {
          throw new UsageError(e instanceof Error ? e.message : String(e));
        }
      }
      return { ...compact, ...appData };
    }
    case 'info': {
      const overlay = readOverlay();
      return collectInfo(overlay.catalog, catalogFile(), cwd, overlay.origin);
    }
    case 'docs': {
      const docName = need(a, 'name');
      const entry = DOC_TOOL_FILES[docName];
      if (!entry) {
        const names = Object.keys(DOC_TOOL_FILES);
        throw new UsageError(
          `unknown doc "${docName}"; use one of ${names.join(', ')}`,
          closest(docName, names),
        );
      }
      return { name: docName, file: entry.file, text: readCatalogDoc(entry.file, entry.kind) };
    }
    default:
      throw new UsageError(`unknown tool "${name}"`);
  }
}

const MCP_INSTRUCTIONS = [
  ...CORE_DESIGN_CONSTITUTION.map((line) =>
    line.startsWith('Workflow (Progressive Disclosure):')
      ? 'Workflow (Progressive Disclosure): Check workspace versions (`info`) -> discover families/categories (`discover_components`) -> traverse archetypes (`list_archetypes` / `compose_archetypes`) or `find_components`/`plan` -> inspect full Root + Sub-part props (`component_info`) & search 330 MIT icons (`find_icons` -> `@caustic-ui/react/icons`) -> consult Grammar/Tokens/Fonts (`grammar` / `tokens` / `fonts` / `docs` or `caustic://*` resources) -> verify the code (`check`) and the running screen (`audit`).'
      : line,
  ),
  'Icons (@caustic-ui/react/icons): 330 MIT icons are exported from `@caustic-ui/react/icons` (Lucide-compatible props + `emphasis`); search with `find_icons` and never hand-code inline `<svg>`.',
].join('\n');

function createServer(catalog: Catalog, readOverlay: ReadOverlay, cwd: string): Server {
  const server = new Server(
    { name: 'caustic', version: catalog.version },
    {
      capabilities: { tools: {}, resources: {} },
      instructions: MCP_INSTRUCTIONS,
    },
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({ resources: RESOURCES }));
  server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
    const uri = req.params.uri;
    try {
      if (uri === 'caustic://agent-index.json') {
        const raw: unknown = JSON.parse(readCatalogDoc('agent-index.json', 'bundle'));
        const archs = isRecord(raw) && Array.isArray(raw.archetypes) ? raw.archetypes : [];
        if (isRecord(raw) && archs.length > 20) {
          const compact = {
            ...raw,
            archetypeCount: archs.length,
            archetypes: archs.map((a: unknown) =>
              isRecord(a)
                ? {
                    id: a.id,
                    name: a.name,
                    tier: a.tier,
                    family: a.family,
                    topologyKind:
                      isRecord(a.topology) && typeof a.topology.kind === 'string'
                        ? a.topology.kind
                        : undefined,
                    surfaceMode: a.surfaceMode,
                    pageWidth: a.pageWidth,
                    zoneSlots: Array.isArray(a.zones)
                      ? a.zones
                          .map((z: unknown) => (isRecord(z) ? z.slot : undefined))
                          .filter(Boolean)
                      : [],
                    summary: a.summary,
                  }
                : a,
            ),
          };
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(compact, null, 2),
              },
            ],
          };
        }
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(raw, null, 2),
            },
          ],
        };
      }
      if (uri === 'caustic://grammar') {
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(compactGrammar(readGrammarJson(), 'mcp'), null, 2),
            },
          ],
        };
      }
      if (uri === 'caustic://grammar.md') {
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: readGrammarMarkdown(),
            },
          ],
        };
      }
      const docEntry = DOC_RESOURCE_FILES[uri];
      if (docEntry) {
        return {
          contents: [
            {
              uri,
              mimeType: docEntry.mimeType,
              text: readCatalogDoc(docEntry.file, docEntry.kind),
            },
          ],
        };
      }
      throw new McpError(ErrorCode.InvalidParams, `unknown resource "${uri}"`);
    } catch (e) {
      if (e instanceof McpError) throw e;
      if (e instanceof UsageError) {
        throw new McpError(ErrorCode.InvalidParams, e.message);
      }
      throw new McpError(ErrorCode.InternalError, e instanceof Error ? e.message : String(e));
    }
  });
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    try {
      const data = await callTool(
        catalog,
        readOverlay,
        req.params.name,
        req.params.arguments ?? {},
        cwd,
      );
      return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    } catch (e) {
      if (e instanceof UsageError || e instanceof InputError || e instanceof AuditError) {
        const hint =
          e instanceof UsageError && e.suggestions.length
            ? ` Closest: ${e.suggestions.join(', ')}.`
            : '';
        return {
          isError: true,
          content: [{ type: 'text', text: `${e.message}.${hint}`.replace(/\.\.$/, '.') }],
        };
      }
      if (e instanceof ArchetypeOverlayError)
        return { isError: true, content: [{ type: 'text', text: e.message }] };
      throw e;
    }
  });
  return server;
}

/** Starts serving on stdio. The process stays alive while stdin is open and exits when the client disconnects. */
export async function startMcp(catalog: Catalog, cwd: string): Promise<void> {
  const overlay = overlayOnce(catalog);
  if (overlay.problem) process.stderr.write(`caustic: ${overlay.problem}\n`);
  const server = createServer(catalog, overlay.read, cwd);
  await server.connect(new StdioServerTransport());
}

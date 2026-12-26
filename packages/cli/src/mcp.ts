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
  AUDIT_RULES,
  AUDIT_RULE_IDS,
  CHECK_RULES,
  CHECK_RULE_IDS,
  CORE_DESIGN_CONSTITUTION,
  SCROLL_MODELS,
  SECTION_PLACES,
  SURFACE_MODES,
  checkRuleDocsFor,
  GRAMMAR_DOMAIN_IDS,
  grammarDomainsLine,
  promptFor,
  toIndexArchetype,
  type Catalog,
} from '@caustic-ui/catalog';
import { grammarChanges, grammarForApp } from './app-theme/grammar.ts';
import { loadAppTheme } from './app-theme/index.ts';
import { closest, UsageError } from './args.ts';
import {
  ARCHETYPE_UNITS,
  ArchetypeOverlayError,
  GONE_FILTERS,
  archetypeData,
  archetypesData,
  loadArchetypesForCli,
  queryOptionsFromArgs,
  runArchetypesQuery,
  runCompose,
} from './archetypes.ts';
import type { ArchetypeSet } from './blueprint.ts';
import { CORE_ARCHETYPE_ORIGIN } from './origin.ts';
import { AUDIT_THEMES, AuditError, NO_ADDRESS, runAudit } from './audit/index.ts';
import { component, componentOrArchetype, DEPTHS, showData, type Depth } from './show.ts';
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
import { choicesOf, opensChoices } from './choose.ts';
import { planFor } from './plan.ts';
import { readComponentSource } from './prompt.ts';
import { assertTheme, semanticValuesData } from './values.ts';

type Args = Record<string, unknown>;
type Tool = {
  name: string;
  description: string;
  inputSchema: { type: 'object'; properties: Record<string, unknown>; required?: string[] };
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
      const instead = toolName === 'list_archetypes' ? GONE_FILTERS[k] : undefined;
      if (instead !== undefined) throw new UsageError(instead);
      throw new UsageError(`unknown ${toolName} parameter "${k}"`, closest(k, [...allowed]));
    }
  }
}

export const TOOLS: Tool[] = [
  {
    name: 'discover_components',
    description:
      'Every frame, section and module, and the components by category, one line each. Defaults to scope="core" (general SaaS/agent); pass scope="studio" or "all" for inspector tools.',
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
      'Find archetypes by unit (a frame divides the window, a section finishes one purpose, a module is one item), by the place a section may stand, by family or words, by what follows or precedes them, or by the slot they can stand in. Returns short entries; component_info gives one in full.',
    inputSchema: {
      type: 'object',
      properties: {
        unit: { type: 'string', enum: [...ARCHETYPE_UNITS] },
        place: {
          type: 'string',
          enum: [...SECTION_PLACES],
          description: 'Sections that may stand on a page, in a pane or in an overlay.',
        },
        family: { type: 'string', enum: [...ARCHETYPE_FAMILIES] },
        surface: { type: 'string', enum: [...SURFACE_MODES] },
        density: { type: 'string', enum: [...ARCHETYPE_DENSITIES] },
        scroll: {
          type: 'string',
          enum: [...SCROLL_MODELS],
          description: 'What scrolls in a frame.',
        },
        after: { type: 'string', description: 'Upstream archetype id to follow.' },
        before: { type: 'string', description: 'Downstream archetype id to precede.' },
        inside: {
          type: 'string',
          description: 'Archetype to stand in; each match says in which slots.',
        },
        slot: {
          type: 'string',
          description: 'One slot of it, or of any archetype without inside.',
        },
        q: { type: 'string', description: 'Optional keyword/term filter.' },
        limit: {
          type: 'integer',
          minimum: 1,
          description: 'Max candidates returned (default 20).',
        },
        brief: {
          type: 'boolean',
          description:
            'Only id and what each is best for, to choose by meaning. Goes with unit and family.',
        },
      },
    },
  },
  {
    name: 'compose_archetypes',
    description:
      'Put archetypes and components together. Returns the layout with a pick for every slot left open, how neighbours part, and diagnostics that say what does not fit and what to do. A slot takes sections, modules or components, as list_archetypes and component_info say.',
    inputSchema: {
      type: 'object',
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Archetype ids in reading order. When the first is a frame, the others go to the slots of it that take them.',
        },
        root: { type: 'string', description: 'The frame around everything.' },
        slots: {
          type: 'object',
          description:
            'What stands in which slot: { "<slot>": ["<archetype or component id>", ...] }, or "<archetype>.<slot>" when two archetypes have a slot of that name.',
          additionalProperties: {
            oneOf: [{ type: 'array', items: { type: 'string' } }, { type: 'string' }],
          },
        },
        sequence: {
          type: 'array',
          items: { type: 'string' },
          description: 'Sections in reading order; the same as ids.',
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
      'Search or summarize the 331 MIT icons exported from @caustic-ui/react/icons (Lucide-compatible props + Optical Solid emphasis; never hand-code inline <svg>). Omit query and filters for a category/domain summary; pass query/category/domain/solid for matched export names and a ready import line.',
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
      'A component: Root and Compound Sub-part props, guidance, and alternatives (depth: brief, api (default) or full). Or a frame, section or module: its layout, a pick for every slot, where it can stand, and its method (why, what to keep, what may vary, five content cases).',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description:
            'Component id (for example "button"; an export name also works) or archetype id (for example "choice-offer").',
        },
        depth: { type: 'string', enum: [...DEPTHS] },
      },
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
      'Open a running app in a browser and measure what code does not show: list rows off their shared start or height, resize handles beside their line, focus rings around regions, outlines inside outlines, navigation hidden on desktop, and colour area. Only reads: it clicks and types nothing and moves focus with Tab. With cdp it measures the page a running browser has open, for example one behind a sign-in, and leaves it as it was. rules in the answer says which rules ran on each page and size, and why one did not. Needs playwright in the project. Pass listRules=true to see the rules.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description:
            'Address of the running app, for example http://localhost:5173. With cdp: the open tab to measure, needed only when several are open.',
        },
        cdp: {
          type: 'string',
          description:
            'Address of a running browser started with --remote-debugging-port, for example http://127.0.0.1:9222. Measures its open page without reloading it. Not with theme or routes.',
        },
        viewports: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Window sizes as width x height, for example ["1440x900", "390x844"]. Default 1440x900, or the size of the open page with cdp.',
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
      'Start here for a screen or a part of one. Returns what to build: a frame when the request needs one, the sections, and for every slot the first pick with the reason, what else fits, how many, and what stays when it is empty; modules are laid out inside. Ask for a section or a module alone and only that comes back. The picks come from the words of the requirement: compare their bestFor with what is meant. When the words pick nothing, archetypes is empty and choices lists what each archetype is best for: choose by meaning and call again with use.',
    inputSchema: {
      type: 'object',
      properties: {
        requirement: { type: 'string' },
        use: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Archetype ids you chose, in reading order: a frame and sections, sections, or a module. Returns their layout and says what does not fit.',
        },
      },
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
      'One short entry per frame, section, module and component. Includes the archetype packs of this server.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://archetype-graph.json',
    name: 'Caustic Archetype Graph (JSON IR)',
    description:
      'What each slot takes and everything that fits it, every slot an archetype or component can stand in, and the pairs archetypes are made for. Includes the archetype packs of this server.',
    mimeType: 'application/json',
  },
  {
    uri: 'caustic://archetype.schema.json',
    name: 'Caustic Archetype JSON Schema',
    description:
      'JSON Schema Draft 2020-12 for one frame, section or module, for example in a pack.',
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
      'Metadata for all 331 MIT icons exported from @caustic-ui/react/icons (export names, kebab slugs, categories, domains, tags, Optical Solid support).',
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
type ReadArchetypes = () => ArchetypeSet;

/** Reads the packs once. A pack that cannot be merged fails only the tools that answer from archetypes, as in the CLI. */
function archetypesOnce(catalog: Catalog): { read: ReadArchetypes; problem?: string } {
  try {
    const set = loadArchetypesForCli(catalog);
    return { read: () => set };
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
  readArchetypes: ReadArchetypes,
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
      return discover(readArchetypes(), { scope, ...(category ? { category } : {}) });
    }
    case 'list_archetypes': {
      const set = readArchetypes();
      const { brief: _brief, ...filters } = a;
      const opts = queryOptionsFromArgs(filters);
      if (optBool(a, 'brief')) {
        if (!opensChoices(opts)) throw new UsageError('brief goes with unit and family only');
        return choicesOf(set, opts);
      }
      return archetypesData(runArchetypesQuery(set, opts), set.origin);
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
          throw new UsageError(
            'slots must be an object mapping slot names to arrays of archetype or component ids',
          );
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
              `slots["${slotKey}"] must be a non-empty string or array of archetype or component id strings`,
            );
          }
        }
      }
      return runCompose(readArchetypes(), {
        ...(ids ? { ids } : {}),
        ...(root ? { root } : {}),
        ...(slots ? { slots } : {}),
        ...(sequence ? { sequence } : {}),
      });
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
        const known = Object.hasOwn(catalog.components, targetId);
        if (known) return showData(component(catalog, targetId), picked);
        const set = readArchetypes();
        const found = componentOrArchetype(set.catalog, targetId);
        return 'archetype' in found
          ? archetypeData(set, found.archetype)
          : showData(found.component, picked);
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
      for (const key of ['routes', 'rules', 'viewports'])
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
      const url = optStr(a, 'url');
      const cdp = optStr(a, 'cdp');
      if (url === undefined && cdp === undefined) throw new UsageError(NO_ADDRESS);
      const { findings, summary, rules, notices } = await runAudit(url, {
        cwd,
        ...(theme ? { theme } : {}),
        ...(cdp === undefined ? {} : { cdp }),
        routes: strings(a.routes),
        rules: strings(a.rules),
        viewports: strings(a.viewports),
        advisory: optBool(a, 'advisory') === true,
      });
      return { summary, findings, rules, ...(notices ? { notices } : {}) };
    }
    case 'plan': {
      if (
        a.use !== undefined &&
        !(Array.isArray(a.use) && a.use.every((x) => typeof x === 'string'))
      )
        throw new UsageError('use must be an array of archetype id strings');
      return planFor(readArchetypes(), need(a, 'requirement'), {
        mode: 'mcp',
        use: a.use === undefined ? undefined : strings(a.use),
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
      const set = readArchetypes();
      return collectInfo(set.catalog, catalogFile(), cwd, set.origin);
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
      ? 'Workflow (Progressive Disclosure): Check workspace versions (`info`) -> plan the screen: frame, sections and a pick for every slot (`plan`), or look around (`discover_components`, `list_archetypes`, `find_components`) -> change a pick and see what does not fit (`compose_archetypes`) -> read an archetype in full or the Root + Sub-part props of a component (`component_info`) & search 331 MIT icons (`find_icons` -> `@caustic-ui/react/icons`) -> consult Grammar/Tokens/Fonts (`grammar` / `tokens` / `fonts` / `docs` or `caustic://*` resources) -> verify the code (`check`) and the running screen (`audit`).'
      : line,
  ),
  'Icons (@caustic-ui/react/icons): 331 MIT icons are exported from `@caustic-ui/react/icons` (Lucide-compatible props + `emphasis`); search with `find_icons` and never hand-code inline `<svg>`.',
].join('\n');

function createServer(catalog: Catalog, readArchetypes: ReadArchetypes, cwd: string): Server {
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
        const { graph, origin } = readArchetypes();
        const index = {
          ...(isRecord(raw) ? raw : {}),
          archetypes: Object.values(graph.nodes).flatMap((n) => [
            { ...toIndexArchetype(n), origin: origin[n.id] ?? CORE_ARCHETYPE_ORIGIN },
          ]),
        };
        return {
          contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(index, null, 2) }],
        };
      }
      if (uri === 'caustic://archetype-graph.json') {
        const { graph, origin } = readArchetypes();
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify({ ...graph, origin }, null, 2),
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
      if (e instanceof UsageError || e instanceof ArchetypeOverlayError) {
        throw new McpError(ErrorCode.InvalidParams, e.message);
      }
      throw new McpError(ErrorCode.InternalError, e instanceof Error ? e.message : String(e));
    }
  });
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    try {
      const data = await callTool(
        catalog,
        readArchetypes,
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
  const archetypes = archetypesOnce(catalog);
  if (archetypes.problem) process.stderr.write(`caustic: ${archetypes.problem}\n`);
  const server = createServer(catalog, archetypes.read, cwd);
  await server.connect(new StdioServerTransport());
}

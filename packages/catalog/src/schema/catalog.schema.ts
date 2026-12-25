// Catalog authoring contract and generated bundle schemas:
// - L0: CORE_DESIGN_CONSTITUTION injected into CLAUDE.md / MCP instructions
// - L1: agent-index.json (one short entry per component, frame, section and module)
// - L2: catalog.json (routing + guidance + full exportProps for Root and Compound Sub-parts + tokens + whole archetypes)
// - Docs: docs-catalog.json (full human documentation bundle: examples, slots, keyboard, pointer, a11y notes)
import { z } from 'zod';
import type { ArchetypeGraphNode } from '../generated/rules/archetype-graph-builder.ts';
import {
  COMPONENT_JOBS,
  type ComponentJob,
  type UnitArchetype,
} from '../generated/grammar/units/types.ts';

export const categories = [
  'primitive',
  'form',
  'overlay',
  'navigation',
  'data',
  'card',
  'list',
  'agent',
  'inspector',
  'structure',
] as const;

export type Category = (typeof categories)[number];

export const scopes = ['core', 'studio'] as const;
export type Scope = (typeof scopes)[number];

const sentence = z.string().min(8).max(160);

export interface EntryDocs {
  keyboard?: Record<string, string> | undefined;
  pointer?: string[] | undefined;
  a11yNotes?: string[] | undefined;
  detail?: string | undefined;
}

/** What the catalog holds for a component once an entry is parsed: every defaulted field is present. */
export interface CatalogEntry {
  id: string;
  scope: Scope;
  intent: string;
  keywords: string[];
  pairs: string[];
  consider: { id: string; when: string }[];
  guidance: string[];
  category: Category;
  /** What it can do at a place of an archetype, the main job first. Empty when no job fits. */
  jobs: ComponentJob[];
  labelRequired: boolean;
  parts: Record<string, string>;
  props: Record<string, string>;
  events: Record<string, string>;
  variants: Record<string, string>;
  docs?: EntryDocs | undefined;
}

/** What an entry file may write: the fields that have a default are optional. */
export interface CatalogEntryInput {
  id: string;
  scope?: Scope | undefined;
  intent: string;
  keywords?: string[] | undefined;
  pairs?: string[] | undefined;
  consider?: { id: string; when: string }[] | undefined;
  guidance?: string[] | undefined;
  category: Category;
  jobs?: ComponentJob[] | undefined;
  labelRequired?: boolean | undefined;
  parts?: Record<string, string> | undefined;
  props?: Record<string, string> | undefined;
  events?: Record<string, string> | undefined;
  variants?: Record<string, string> | undefined;
  docs?: EntryDocs | undefined;
}

const EntryDocsSchema: z.ZodType<EntryDocs, EntryDocs> = z.object({
  keyboard: z
    .record(z.string(), z.string())
    .optional()
    .describe('key or key combination -> what it does (Docs only)'),
  pointer: z
    .array(z.string())
    .optional()
    .describe('pointer and motion behaviour in one line each (Docs only)'),
  a11yNotes: z
    .array(z.string())
    .optional()
    .describe('screen-reader and landmark notes shown in Human Docs'),
  detail: z
    .string()
    .max(1500)
    .optional()
    .describe('optional long-form notes shown in Human Docs and --depth full'),
});

export const CatalogEntry: z.ZodType<CatalogEntry, CatalogEntryInput> = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  scope: z
    .enum(scopes)
    .default('core')
    .describe('core for general SaaS/agent products; studio for inspector or token audit tools'),
  intent: sentence.describe('one consumer-facing sentence: what it is for'),
  keywords: z
    .array(z.string().min(2).max(30))
    .max(10)
    .default([])
    .describe('search words people use for it that are not in its name or intent'),
  pairs: z
    .array(z.string())
    .max(6)
    .default([])
    .describe('component ids it is commonly placed with'),
  consider: z
    .array(z.object({ id: z.string(), when: sentence }))
    .max(4)
    .default([])
    .describe('a sibling that may fit better, and when'),
  guidance: z.array(sentence).max(3).default([]).describe('consumer notes the props do not show'),
  category: z.enum(categories).describe('grouping in the docs navigation and CLI discover'),
  jobs: z
    .array(z.enum(COMPONENT_JOBS))
    .refine((jobs) => new Set(jobs).size === jobs.length, 'a job is listed twice')
    .default([])
    .describe('what it can do at a place of an archetype, the main job first'),
  labelRequired: z
    .boolean()
    .default(false)
    .describe('true when accessible label props or wrapping Field are required'),
  parts: z
    .record(z.string(), sentence)
    .default({})
    .describe(
      'part export name -> what it is, for a part whose export has no TSDoc; the part must exist in the code',
    ),
  props: z
    .record(z.string(), z.string().max(800))
    .default({})
    .describe('prop name -> note; the prop must exist in the code'),
  events: z
    .record(z.string(), z.string().max(800))
    .default({})
    .describe('event prop name -> when it fires; the prop must exist in the code'),
  variants: z
    .record(z.string(), z.string().max(800))
    .default({})
    .describe('cva axis name -> note; the axis must exist in the code'),
  docs: EntryDocsSchema.optional().describe('Human Docs only fields excluded from agent bundles'),
});
export const defineEntry = (entry: CatalogEntryInput): CatalogEntryInput => entry;

// ---- Generated bundles (generated/bundles/agent-index.json, catalog.json, docs-catalog.json) ----

/** A frame, a section or a module, whole: its layout, what its slots take, its mixes and its method. */
export type CatalogArchetype = UnitArchetype;

/** An archetype in short. The whole of it is in catalog.json; `caustic show <id>` prints it. */
export type AgentIndexArchetype = Pick<
  ArchetypeGraphNode,
  'id' | 'name' | 'unit' | 'family' | 'places' | 'slots' | 'keywords' | 'summary' | 'bestFor'
>;

/** `values`: the string literals the type accepts; `deprecated`: the TSDoc has @deprecated or the entry note starts with
 *  "Deprecated"; `deprecatedValues`: literal values whose entry note or TSDoc says deprecated (optional). */
export type CatalogProp = {
  type: string;
  default?: unknown;
  required: boolean;
  description: string;
  values?: string[];
  deprecated?: boolean;
  deprecatedValues?: string[];
  /** Deprecated value -> the current form, as `prop-deprecated` prints it. */
  replacements?: Record<string, string>;
};
/** `el`: the slot's element ('any' when the part renders what it is given; '' for an export that matches no slot). */
export type CatalogPart = {
  name: string;
  slot: string;
  el: string;
  parent?: string;
  required: boolean;
  description: string;
};
/** `slot`: the part name ('root' or e.g. 'title'); `dataSlot`: the data-slot attribute value; `el`: the tag the element renders
 *  ('any' when it renders what it is given); `parent`: the nearest enclosing slot; `optional`: rendered conditionally. */
export type CatalogSlot = {
  slot: string;
  dataSlot: string;
  el: string;
  parent?: string;
  optional: boolean;
};

/** L1 component summary in generated/bundles/agent-index.json. */
export type AgentIndexComponent = {
  id: string;
  name: string;
  scope: Scope;
  category: string;
  /** What it can do at a place of an archetype, the main job first. */
  jobs: ComponentJob[];
  intent: string;
  keywords: string[];
  pairs: string[];
  consider: { id: string; when: string }[];
};

/** L1 discovery & routing bundle (generated/bundles/agent-index.json). */
export type AgentIndex = {
  version: string;
  generatedFrom: string;
  archetypes: AgentIndexArchetype[];
  components: Record<string, AgentIndexComponent>;
};

/** A static/namespace member on an imperative function export (e.g. `toast.dismiss`). */
export type CatalogFunctionMember = {
  signature: string;
  description: string;
};
/** An imperative function exported by a component module (e.g. `toast(options: ToastOptions): number`). */
export type CatalogFunction = {
  name: string;
  signature: string;
  description: string;
  optionsType?: string;
  options?: Record<string, CatalogProp>;
  members?: Record<string, CatalogFunctionMember>;
};
/** L2 slimmed agent API & static-check contract (generated/bundles/catalog.json). */
export type CatalogComponent = {
  id: string;
  name: string;
  scope: Scope;
  category: string;
  import: string;
  exports: string[];
  /** The root slot's element. */
  el: string;
  /** What it can do at a place of an archetype, the main job first. */
  jobs: ComponentJob[];
  intent: string;
  keywords: string[];
  pairs: string[];
  consider: { id: string; when: string }[];
  guidance: string[];
  labelRequired: boolean;
  flags: { agent: boolean; floating: boolean; field: boolean };
  parts: CatalogPart[];
  /** Every export's props (including events and documented HTML attributes), keyed by export name. */
  exportProps: Record<string, Record<string, CatalogProp>>;
  /** Imperative function APIs exported alongside the component (e.g. `toast`). */
  functions?: CatalogFunction[];
};

/** A semantic color in one theme: `hex` is sRGB, `alpha` 0 to 1, `css` the hex with the alpha channel when it is below 1. */
export type SemanticValue = { css: string; hex: string; alpha: number };
/** `group`: a key of `CatalogSemantic.groups`; `use`: where to use the token. */
export type SemanticToken = {
  group: string;
  use: string;
  light: SemanticValue;
  dark: SemanticValue;
};
/** Elevation shadows and inset edges for light and dark themes. */
export type SemanticElevation = {
  light: Record<string, string>;
  dark: Record<string, string>;
};
/** Computed spring curve & settle duration emitted by the IR token engine. */
export type SemanticSpring = {
  stiffness: number;
  damping: number;
  ms: number;
  easing: string;
};
/** Motion durations (ms), easing curves, springs, scale factors, enter shift, and stagger timings. */
export type SemanticMotion = {
  duration: Record<string, number>;
  uiDuration?: Record<string, number>;
  loopDuration?: Record<string, number>;
  springs?: Record<string, SemanticSpring>;
  easing: Record<string, string>;
  scale: Record<string, number>;
  shift: { enter: number };
  stagger: { step: number; max: number };
};
/** The semantic color, elevation, and motion tokens. `version` is the design-language version of the tokens. */
export type CatalogSemantic = {
  name: string;
  version: string;
  groups: Record<string, string>;
  tokens: Record<string, SemanticToken>;
  elevation: SemanticElevation;
  motion: SemanticMotion;
};
/** Authored guidance for agents, markdown: how to choose, adapt and check. */
export type CatalogGuide = { choosing: string; adapting: string; checking: string };

/** Slimmed agent catalog (generated/bundles/catalog.json). */
export type Catalog = {
  version: string;
  generatedFrom: string;
  archetypes: CatalogArchetype[];
  components: Record<string, CatalogComponent>;
  tokens: Record<string, string[]>;
  semantic: CatalogSemantic;
  guide: CatalogGuide;
};

/** Full Human Docs component contract (generated/bundles/docs-catalog.json). */
export type DocsCatalogComponent = CatalogComponent & {
  props: Record<string, CatalogProp>;
  variants: Record<
    string,
    { values: string[]; default?: string; description?: string; owner: string }
  >;
  sizes?: { values: string[]; default?: string };
  events: Record<string, { payload: string; when: string; owner: string }>;
  slots: CatalogSlot[];
  keyboard: Record<string, string>;
  pointer: string[];
  a11y: { labelRequired: boolean; notes: string[] };
  detail?: string;
  uses: string[];
  usedBy: string[];
  examples: { id: string; title: string; code?: string }[];
};

/** Full Human Docs bundle (generated/bundles/docs-catalog.json). */
export type DocsCatalog = Omit<Catalog, 'components'> & {
  components: Record<string, DocsCatalogComponent>;
};

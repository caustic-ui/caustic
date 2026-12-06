/// <reference types="vite/client" />
// Everything the docs read: the Human Docs catalog (packages/catalog/generated/bundles/docs-catalog.json), fixtures (lazy) and navigation.
import catalogJson from '../../../packages/catalog/generated/bundles/docs-catalog.json';
import type {
  DocsCatalog as Catalog,
  DocsCatalogComponent as CatalogComponent,
  CatalogProp,
  CatalogSlot,
} from '../../../packages/catalog/src/schema/catalog.schema.ts';
import type { SourceFile } from '../../../packages/catalog/src/pipeline/emitters/component-to-prompt.emitter.ts';
import type { Fixture } from '../../../packages/react/src/lib/fixture.ts';
import { isChunkLoadError, triggerChunkReload } from './chunk-recovery.ts';

export type { Catalog, CatalogComponent, CatalogProp, CatalogSlot };
type CatalogEvent = CatalogComponent['events'][string];
type CatalogExample = CatalogComponent['examples'][number];

// ───────────────────────── Shape check
// A light structural check of the fields the docs read. The catalog build (catalog:check) guarantees the rest.

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');
const isProp = (v: unknown): v is CatalogProp =>
  isRecord(v) &&
  typeof v.type === 'string' &&
  typeof v.required === 'boolean' &&
  typeof v.description === 'string' &&
  (v.values === undefined || isStrings(v.values)) &&
  (v.deprecated === undefined || typeof v.deprecated === 'boolean');
const isSlot = (v: unknown): v is CatalogSlot =>
  isRecord(v) &&
  typeof v.slot === 'string' &&
  typeof v.dataSlot === 'string' &&
  typeof v.el === 'string' &&
  typeof v.optional === 'boolean' &&
  (v.parent === undefined || typeof v.parent === 'string');
const isEvent = (v: unknown): v is CatalogEvent =>
  isRecord(v) &&
  typeof v.payload === 'string' &&
  typeof v.when === 'string' &&
  typeof v.owner === 'string';
const isExample = (v: unknown): v is CatalogExample =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.title === 'string' &&
  (v.code === undefined || typeof v.code === 'string');
const isEntry = (v: unknown): v is CatalogComponent =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.name === 'string' &&
  typeof v.category === 'string' &&
  typeof v.intent === 'string' &&
  typeof v.el === 'string' &&
  isStrings(v.guidance) &&
  isStrings(v.keywords) &&
  isStrings(v.pointer) &&
  isStrings(v.usedBy) &&
  isRecord(v.props) &&
  Object.values(v.props).every(isProp) &&
  isRecord(v.events) &&
  Object.values(v.events).every(isEvent) &&
  isRecord(v.keyboard) &&
  Object.values(v.keyboard).every((k) => typeof k === 'string') &&
  isRecord(v.a11y) &&
  typeof v.a11y.labelRequired === 'boolean' &&
  isStrings(v.a11y.notes) &&
  Array.isArray(v.slots) &&
  v.slots.every(isSlot) &&
  Array.isArray(v.examples) &&
  v.examples.every(isExample);

function isCatalog(v: unknown): v is Catalog {
  return (
    isRecord(v) &&
    typeof v.version === 'string' &&
    Array.isArray(v.archetypes) &&
    isRecord(v.tokens) &&
    isRecord(v.components) &&
    Object.values(v.components).every(isEntry)
  );
}

const raw: unknown = catalogJson;
if (!isCatalog(raw))
  throw new Error(
    'packages/catalog/generated/bundles/docs-catalog.json does not match the catalog shape. Rebuild it with the catalog build.',
  );
export const catalog: Catalog = raw;

// ───────────────────────── Public Filtering & Functional Taxonomy

export const components: Record<string, CatalogComponent> = catalog.components;

function isExcludedPublicComponent(entry: CatalogComponent): boolean {
  return entry.scope !== 'core';
}

const allEntries = Object.values(components).toSorted((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);
const publicEntries = allEntries.filter((e) => !isExcludedPublicComponent(e));
const publicIdSet: ReadonlySet<string> = new Set(publicEntries.map((e) => e.id));

export function isPublicComponent(id: string): boolean {
  return publicIdSet.has(id);
}

export interface ComponentGroup {
  id: string;
  title: string;
  section: 'core' | 'agent';
  items: CatalogComponent[];
}

interface TaxonomyDef {
  id: string;
  title: string;
  section: 'core' | 'agent';
  ids: readonly string[];
}

const TAXONOMY_DEFS: readonly TaxonomyDef[] = [
  {
    id: 'actions',
    title: 'Actions',
    section: 'core',
    ids: ['button', 'icon-button', 'button-group', 'toggle-group', 'copy-line'],
  },
  {
    id: 'text-fields',
    title: 'Text & Fields',
    section: 'core',
    ids: ['field', 'input', 'textarea', 'number-field', 'number-stepper', 'otp-input', 'tag-input'],
  },
  {
    id: 'controls-choices',
    title: 'Controls & Choices',
    section: 'core',
    ids: [
      'checkbox',
      'radio-group',
      'switch',
      'segmented-control',
      'slider',
      'choice-group',
      'choice-tiles',
    ],
  },
  {
    id: 'pickers-files',
    title: 'Pickers & Files',
    section: 'core',
    ids: ['select', 'combobox', 'picker-trigger', 'date-picker', 'calendar', 'file-upload'],
  },
  {
    id: 'surfaces-cards',
    title: 'Surfaces & Cards',
    section: 'core',
    ids: ['card', 'well-card', 'app-tile', 'accordion'],
  },
  {
    id: 'layout-chrome',
    title: 'Layout & Chrome',
    section: 'core',
    ids: ['section-header', 'caption', 'separator', 'scroll-area', 'side-panel', 'resize-handle'],
  },
  {
    id: 'layout-primitives',
    title: 'Layout Primitives',
    section: 'core',
    ids: [
      'page-container',
      'split-layout',
      'bento-grid',
      'auto-grid',
      'resizable-split',
      'scroll-rail',
      'cover',
      'aspect-frame',
      'masonry-grid',
      'overflow-cluster',
      'switcher',
    ],
  },
  {
    id: 'app-shells',
    title: 'App & Workspace Shells',
    section: 'core',
    ids: ['app-shell'],
  },
  {
    id: 'lists-data',
    title: 'Lists & Data',
    section: 'core',
    ids: ['table', 'list', 'list-row-button', 'list-description', 'settings-list', 'timeline'],
  },
  {
    id: 'navigation',
    title: 'Navigation',
    section: 'core',
    ids: ['tabs', 'breadcrumb', 'pagination', 'stepper', 'nav-list'],
  },
  {
    id: 'overlays',
    title: 'Overlays',
    section: 'core',
    ids: ['dialog', 'sheet', 'popover', 'menu', 'tooltip', 'command-palette', 'floating-bar'],
  },
  {
    id: 'status-display',
    title: 'Status & Display',
    section: 'core',
    ids: ['badge', 'chip', 'avatar', 'kbd', 'shimmer-text'],
  },
  {
    id: 'feedback-loading',
    title: 'Feedback & Loading',
    section: 'core',
    ids: ['alert', 'toast', 'progress', 'loading-indicator', 'skeleton', 'empty-state'],
  },
  {
    id: 'agent-ui',
    title: 'Agent UI',
    section: 'agent',
    ids: [
      'message',
      'composer',
      'thinking',
      'tool-call',
      'agent-request',
      'activity-tree',
      'code-diff',
      'context-analytics',
      'system-row',
    ],
  },
];

const idToGroupDef = new Map<string, TaxonomyDef>();
for (const def of TAXONOMY_DEFS) {
  for (const id of def.ids) idToGroupDef.set(id, def);
}

/** Functional nav group title of a component. */
export function groupOf(entry: CatalogComponent): string {
  return idToGroupDef.get(entry.id)?.title ?? 'Other';
}

export function isAgentComponent(entry: CatalogComponent): boolean {
  return idToGroupDef.get(entry.id)?.section === 'agent';
}

const LAYOUT_GROUP_IDS: ReadonlySet<string> = new Set(['layout-primitives', 'app-shells']);

/** Whether a catalog entry belongs to the Layout & Shells taxonomy groups. */
export function isLayoutComponent(entry: CatalogComponent): boolean {
  return LAYOUT_GROUP_IDS.has(idToGroupDef.get(entry.id)?.id ?? '');
}

const placed = new Set<string>();
const builtGroups: ComponentGroup[] = [];

for (const def of TAXONOMY_DEFS) {
  const items: CatalogComponent[] = [];
  for (const id of def.ids) {
    const entry = components[id];
    if (entry && isPublicComponent(id) && !placed.has(id)) {
      items.push(entry);
      placed.add(id);
    }
  }
  if (items.length > 0) {
    builtGroups.push({ id: def.id, title: def.title, section: def.section, items });
  }
}

const unplaced = publicEntries.filter((e) => !placed.has(e.id));
if (unplaced.length > 0) {
  builtGroups.push({ id: 'other', title: 'Other', section: 'core', items: unplaced });
}

export const componentGroups: ComponentGroup[] = builtGroups;
export const coreComponentGroups: ComponentGroup[] = componentGroups.filter(
  (g) => g.section === 'core',
);
export const agentComponentGroup: ComponentGroup | undefined = componentGroups.find(
  (g) => g.section === 'agent',
);
export const publicComponentOrder: CatalogComponent[] = componentGroups.flatMap((g) => g.items);
export const componentIds: string[] = publicComponentOrder.map((e) => e.id);

// ───────────────────────── Fixtures (lazy single chunk)

let fixturesPromise: Promise<Record<string, Fixture>> | undefined;

function loadFixturesMap(): Promise<Record<string, Fixture>> {
  if (!fixturesPromise) {
    fixturesPromise = import('./fixtures.ts')
      .then((m) => m.fixturesById)
      .catch((error: unknown) => {
        fixturesPromise = undefined;
        throw error;
      });
  }
  return fixturesPromise;
}

export async function loadFixture(id: string): Promise<Fixture | undefined> {
  try {
    const map = await loadFixturesMap();
    return map[id];
  } catch (error: unknown) {
    if (isChunkLoadError(error) && triggerChunkReload()) {
      return new Promise<Fixture | undefined>(() => {});
    }
    throw error;
  }
}

export const foundationPages = [
  { slug: 'color', title: 'Color primitives' },
  { slug: 'semantic', title: 'Semantic colors' },
  { slug: 'contrast', title: 'Contrast' },
  { slug: 'typography', title: 'Typography' },
  { slug: 'space', title: 'Space' },
  { slug: 'radius', title: 'Radius' },
  { slug: 'sizes', title: 'Sizes' },
  { slug: 'elevation', title: 'Elevation' },
  { slug: 'surfaces', title: 'Surfaces' },
  { slug: 'motion', title: 'Motion' },
  { slug: 'icons', title: 'Icons' },
] as const;

// ───────────────────────── Component source (lazy), for the prompt

const sourceLoaders = import.meta.glob<string>(
  [
    '../../../packages/react/src/components/*/*.{ts,tsx}',
    '!../../../packages/react/src/components/*/*.fixture.{ts,tsx}',
    '!../../../packages/react/src/components/*/*.test.{ts,tsx}',
  ],
  { query: '?raw', import: 'default' },
);

/** The files of one component without fixtures and tests, paths as `src/components/<id>/<file>`. */
export async function loadSource(id: string): Promise<SourceFile[]> {
  const prefix = `../../../packages/react/src/components/${id}/`;
  const names = Object.keys(sourceLoaders)
    .filter((k) => k.startsWith(prefix) && !/\.(fixture|test)\./.test(k))
    .toSorted();
  try {
    return await Promise.all(
      names.map(async (k) => ({
        path: `src/components/${id}/${k.slice(prefix.length)}`,
        content: (await sourceLoaders[k]?.()) ?? '',
      })),
    );
  } catch (error: unknown) {
    if (isChunkLoadError(error)) {
      triggerChunkReload();
    }
    throw error;
  }
}

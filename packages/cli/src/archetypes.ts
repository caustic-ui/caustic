// Hop 1 (`caustic archetypes`) & Hop 2 (`caustic compose`) CLI/MCP handlers over the compiled Archetype Knowledge Graph.
import { readFileSync } from 'node:fs';
import { delimiter } from 'node:path';
import {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_DIVIDER_RULES,
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  SCROLL_MODELS,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  SURFACE_MODES,
  TOPOLOGY_KINDS,
  archetypeSpaceRoleRules,
  buildArchetypeGraph,
  CompositionArchetype,
  composeArchetypes,
  getMacroMap,
  queryArchetypes,
  validateArchetypeRungs,
  validateArchetypeSpaceRoles,
  zoneRung,
  type ArchetypeDensity,
  type ArchetypeFamily,
  type ArchetypeGraph,
  type ArchetypeGraphNode,
  type ArchetypeMacroMap,
  type ArchetypeQueryOptions,
  type ArchetypeQueryResult,
  type ArchetypeTier,
  type Catalog,
  type CompositionArchetypeGrammar,
  type ComposeInput,
  type ComposeResult,
  type ScrollModel,
  type SurfaceMode,
  type TopologyKind,
} from '@caustic-ui/catalog';
import { closest, str, UsageError, type Parsed } from './args.ts';
import { graphForCatalog } from './info.ts';
import { CORE_ARCHETYPE_ORIGIN, originLabel, type ArchetypeOrigins } from './origin.ts';
import { run } from './run.ts';

function parseEnum<T extends string>(
  label: string,
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  if (value === undefined) return undefined;
  const hit = allowed.find((x) => x === value);
  if (!hit) throw new UsageError(`unknown ${label} "${value}"`, closest(value, [...allowed]));
  return hit;
}

function checkNodeExists(graph: ArchetypeGraph, flag: string, id: string | undefined): void {
  if (!id) return;
  if (!graph.nodes[id]) {
    throw new UsageError(
      `unknown archetype "${id}" for ${flag}`,
      closest(id, Object.keys(graph.nodes)),
    );
  }
}

export function runArchetypesQuery(
  graph: ArchetypeGraph,
  opts: ArchetypeQueryOptions,
): ArchetypeQueryResult {
  checkNodeExists(graph, '--after', opts.after);
  checkNodeExists(graph, '--before', opts.before);
  checkNodeExists(graph, '--inside', opts.inside);
  if (opts.inside && opts.slot) {
    const slots = graph.nodes[opts.inside]?.zoneSlots ?? [];
    if (!slots.includes(opts.slot)) {
      throw new UsageError(
        `unknown slot "${opts.slot}" on archetype "${opts.inside}"`,
        closest(opts.slot, slots),
      );
    }
  } else if (opts.slot) {
    const allSlots = [
      ...new Set(Object.values(graph.nodes).flatMap((n) => n.zoneSlots)),
    ].toSorted();
    if (!allSlots.includes(opts.slot)) {
      throw new UsageError(
        `unknown slot "${opts.slot}" across archetypes`,
        closest(opts.slot, allSlots),
      );
    }
  }
  return queryArchetypes(graph, opts);
}

const ALLOWED_MCP_QUERY_KEYS = new Set([
  'tier',
  'family',
  'topology',
  'surface',
  'density',
  'scroll',
  'scrollModel',
  'after',
  'before',
  'inside',
  'slot',
  'q',
  'limit',
]);

export function sanitizeNodeForMcp(
  node: ArchetypeGraphNode,
): Omit<ArchetypeGraphNode, 'signature'> {
  const { signature: _ignored, ...rest } = node;
  return rest;
}

function parseLimit(v: string | undefined): number | undefined {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) {
    throw new UsageError(`--limit must be a positive integer (got "${v}")`);
  }
  return n;
}

export function queryOptionsFromParsed(p: Parsed): ArchetypeQueryOptions {
  const tier = parseEnum<ArchetypeTier>('tier', str(p.flags.tier), ARCHETYPE_TIERS);
  const family = parseEnum<ArchetypeFamily>('family', str(p.flags.family), ARCHETYPE_FAMILIES);
  const topology = parseEnum<TopologyKind>('topology', str(p.flags.topology), TOPOLOGY_KINDS);
  const surface = parseEnum<SurfaceMode>('surfaceMode', str(p.flags.surface), SURFACE_MODES);
  const density = parseEnum<ArchetypeDensity>('density', str(p.flags.density), ARCHETYPE_DENSITIES);
  const scroll = parseEnum<ScrollModel>('scrollModel', str(p.flags.scroll), SCROLL_MODELS);
  const after = str(p.flags.after);
  const before = str(p.flags.before);
  const inside = str(p.flags.inside);
  const slot = str(p.flags.slot);
  const q = str(p.flags.q) ?? (p.positionals.length ? p.positionals.join(' ') : undefined);
  const limit = parseLimit(str(p.flags.limit));
  return {
    ...(tier ? { tier } : {}),
    ...(family ? { family } : {}),
    ...(topology ? { topology } : {}),
    ...(surface ? { surface } : {}),
    ...(density ? { density } : {}),
    ...(scroll ? { scroll } : {}),
    ...(after ? { after } : {}),
    ...(before ? { before } : {}),
    ...(inside ? { inside } : {}),
    ...(slot ? { slot } : {}),
    ...(q ? { q } : {}),
    ...(limit !== undefined ? { limit } : {}),
  };
}

export function queryOptionsFromArgs(a: Record<string, unknown>): ArchetypeQueryOptions {
  for (const key of Object.keys(a)) {
    if (!ALLOWED_MCP_QUERY_KEYS.has(key)) {
      throw new UsageError(
        `unknown list_archetypes parameter "${key}"`,
        closest(key, [...ALLOWED_MCP_QUERY_KEYS]),
      );
    }
  }
  const get = (k: string): string | undefined => {
    if (!(k in a) || a[k] === undefined) return undefined;
    if (typeof a[k] !== 'string') throw new UsageError(`${k} must be a string`);
    return a[k].trim() ? a[k].trim() : undefined;
  };
  const tier = parseEnum<ArchetypeTier>('tier', get('tier'), ARCHETYPE_TIERS);
  const family = parseEnum<ArchetypeFamily>('family', get('family'), ARCHETYPE_FAMILIES);
  const topology = parseEnum<TopologyKind>('topology', get('topology'), TOPOLOGY_KINDS);
  const surface = parseEnum<SurfaceMode>('surfaceMode', get('surface'), SURFACE_MODES);
  const density = parseEnum<ArchetypeDensity>('density', get('density'), ARCHETYPE_DENSITIES);
  const rawScroll = get('scroll');
  const rawScrollModel = get('scrollModel');
  if (rawScroll && rawScrollModel && rawScroll !== rawScrollModel) {
    throw new UsageError(
      `conflicting scroll ("${rawScroll}") and scrollModel ("${rawScrollModel}"); pass only scroll`,
    );
  }
  const scroll = parseEnum<ScrollModel>('scroll', rawScroll ?? rawScrollModel, SCROLL_MODELS);
  const after = get('after');
  const before = get('before');
  const inside = get('inside');
  const slot = get('slot');
  const q = get('q');
  let limit: number | undefined;
  if ('limit' in a && a.limit !== undefined) {
    if (typeof a.limit !== 'number' || !Number.isInteger(a.limit) || a.limit < 1) {
      throw new UsageError('limit must be a positive integer');
    }
    limit = a.limit;
  }
  return {
    ...(tier ? { tier } : {}),
    ...(family ? { family } : {}),
    ...(topology ? { topology } : {}),
    ...(surface ? { surface } : {}),
    ...(density ? { density } : {}),
    ...(scroll ? { scroll } : {}),
    ...(after ? { after } : {}),
    ...(before ? { before } : {}),
    ...(inside ? { inside } : {}),
    ...(slot ? { slot } : {}),
    ...(q ? { q } : {}),
    ...(limit !== undefined ? { limit } : {}),
  };
}

function fmtEdgeList(label: string, items: readonly string[]): string[] {
  if (items.length === 0) return [];
  const head = items.slice(0, 4).join(',');
  return [`${label}:[${head}${items.length > 4 ? `,+${items.length - 4}` : ''}]`];
}

export function macroMapLines(map: ArchetypeMacroMap): string[] {
  const tierSummary = ARCHETYPE_TIERS.map((tier) => `${tier}=${map.tierCounts[tier]}`).join(', ');
  const lines = [`Archetype Knowledge Graph (${map.totalArchetypes} total: ${tierSummary})`];
  const w = Math.max(0, ...map.families.map((f) => f.family.length));
  for (const f of map.families) {
    const tiers = f.primaryTiers.join('/');
    const countLabel =
      f.totalMatches > f.count
        ? `${String(f.count).padStart(2)} (${f.totalMatches} total)`
        : String(f.count).padStart(2);
    const edges = [
      ...fmtEdgeList('follows', f.follows),
      ...fmtEdgeList('contains', f.contains),
      ...fmtEdgeList('companions', f.companions),
    ].join(' ');
    lines.push(`  ${f.family.padEnd(w)}  ${countLabel} [${tiers}]${edges ? `  ${edges}` : ''}`);
  }
  return lines;
}

export function archetypesLines(
  res: ArchetypeQueryResult,
  { graph, origin }: Pick<ArchetypeOverlay, 'graph' | 'origin'>,
): string[] {
  if (!res.matches.length) {
    return [
      `0 matching archetypes (out of ${graph.totalArchetypes}).`,
      `next: ${run('archetypes')}; ${run('discover')}`,
    ];
  }
  const w = Math.max(0, ...res.matches.map((m) => m.node.id.length));
  const lines = [
    `${res.matches.length} archetypes (${res.total} total matching${res.hasMore ? `; showing first ${res.returned} — narrow filters or pass --limit ${res.total}` : ''}):`,
  ];
  for (const hit of res.matches) {
    const n = hit.node;
    const rel = hit.edge ? ` [${hit.edge.kind}:${hit.edge.boundary}, ${hit.edge.source}]` : '';
    lines.push(
      `  ${n.id.padEnd(w)}  [${n.tier} | ${n.family} | ${n.topologyKind} | ${n.surfaceMode} | ${n.pageWidth}${originLabel(' | ', origin[n.id])}]${rel}  zones: ${n.zoneSlots.join(' + ')}`,
    );
  }
  const sections = res.matches.filter((m) => m.node.tier === 'section');
  const firstFrame = res.matches.find((m) => m.node.tier === 'app-frame');
  const first = res.matches[0];
  let nextHint: string;
  if (sections.length >= 2) {
    nextHint = run(
      `compose ${sections
        .slice(0, 3)
        .map((m) => m.node.id)
        .join(' ')}`,
    );
  } else if (firstFrame) {
    const slot =
      firstFrame.node.zoneSlots.find((s) => !s.includes('chrome')) ??
      firstFrame.node.zoneSlots[0] ??
      'work-stage';
    nextHint = `${run(`archetypes --inside ${firstFrame.node.id}`)}; ${run(`compose --root ${firstFrame.node.id} --slot ${slot}=<archetype-id>`)}`;
  } else if (first) {
    nextHint = run(`compose ${first.node.id}`);
  } else {
    nextHint = run('discover');
  }
  lines.push('', `next: ${nextHint}`);
  return lines;
}

export function parseSlotFlags(values: string[]): Record<string, string[]> {
  const slots: Record<string, string[]> = {};
  for (const chunk of values) {
    const entries = chunk
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) {
      throw new UsageError(`--slot expects "<slotName>=<id1,id2>", got "${chunk}"`);
    }
    for (const raw of entries) {
      const eq = raw.indexOf('=');
      if (eq <= 0 || eq === raw.length - 1) {
        throw new UsageError(`--slot expects "<slotName>=<id1,id2>", got "${raw}"`);
      }
      const slotName = raw.slice(0, eq).trim();
      const ids = raw
        .slice(eq + 1)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (!slotName || !ids.length) {
        throw new UsageError(`--slot expects "<slotName>=<id1,id2>", got "${raw}"`);
      }
      slots[slotName] = [...(slots[slotName] ?? []), ...ids];
    }
  }
  return slots;
}

export function runCompose(
  catalog: Catalog,
  graph: ArchetypeGraph,
  input: ComposeInput,
): ComposeResult {
  const allKnown = catalog.archetypes.map((a) => a.id);
  const check = (id: string) => {
    if (!allKnown.includes(id)) {
      throw new UsageError(`unknown archetype "${id}"`, closest(id, allKnown));
    }
  };
  if (input.root) check(input.root);
  for (const id of input.ids ?? []) check(id);
  for (const id of input.sequence ?? []) check(id);
  const slotEntries = Object.entries(input.slots ?? {});
  for (const [slotKey, ids] of slotEntries) {
    if (!slotKey.trim()) {
      throw new UsageError('slot name cannot be empty');
    }
    const dot = slotKey.indexOf('.');
    if (
      dot === 0 ||
      dot === slotKey.length - 1 ||
      (dot >= 0 && slotKey.indexOf('.', dot + 1) !== -1)
    ) {
      throw new UsageError(
        `malformed slot key "${slotKey}"; expected "<slotName>" or "<hostId>.<slotName>"`,
      );
    }
    if (dot > 0) check(slotKey.slice(0, dot));
    for (const id of ids) check(id);
  }
  const hasDottedHost = slotEntries.some(([k]) => k.indexOf('.') > 0);
  if (!input.root && !(input.ids?.length || input.sequence?.length || hasDottedHost)) {
    throw new UsageError(
      `compose needs one or more archetype ids: ${run('compose asymmetric-narrative-chapter concentric-bento-tray')}`,
    );
  }
  return composeArchetypes(catalog, graph, input);
}

function formatArchetypeBlock(
  a: ComposeResult['sequence'][number],
  origin: ArchetypeOrigins,
): string[] {
  return [
    `  - ${a.id} (${a.name}, ${a.tier}/${a.family}, ${a.surfaceMode}, density: ${a.density}, pageWidth: ${a.pageWidth}, measure: ${a.measure}, scroll: ${a.scrollModel}${originLabel(', ', origin[a.id])})`,
    `      rhythm: section=${a.rhythm.sectionGap}, block=${a.rhythm.blockGap}, lockup=${a.rhythm.lockupGap}, pad=${a.rhythm.containerPad}, divider=${a.rhythm.dividerRule}`,
    `      topology: ${a.topology.kind} [${a.topology.tracks}] ${a.topology.gap} ${a.topology.align}${a.topology.collapseBelow ? ` (collapse <${a.topology.collapseBelow.value}px)` : ''}${a.topology.stickyOffset ? ` (sticky ${a.topology.stickyOffset})` : ''}`,
    `      typography: ${a.typographyPairings.join(', ')}`,
    `      zones: ${a.zones.map((z) => `${z.slot}(${z.surface}/${z.emphasis}, rung=${zoneRung(z)}, pad=${z.pad}${z.accepts ? `, accepts=${[...(z.accepts.tiers ?? []), ...(z.accepts.families ?? [])].join('/')}` : ''})`).join(' | ')}`,
  ];
}

export function composeLines(res: ComposeResult, origin: ArchetypeOrigins): string[] {
  const lines: string[] = [];
  const block = (a: ComposeResult['sequence'][number]) => formatArchetypeBlock(a, origin);
  if (res.root) {
    lines.push('root frame:', ...block(res.root));
  }
  if (res.sequence.length) {
    lines.push('sequence:', ...res.sequence.flatMap(block));
  }
  if (res.transitions.length) {
    lines.push('', 'transitions:');
    for (const t of res.transitions) {
      lines.push(
        `  - ${t.from} -> ${t.to} [${t.relation}, boundary: ${t.boundary}${t.gap ? `, gap: ${t.gap}` : ''}, ${t.source}]: ${t.note}`,
      );
    }
  }
  for (const s of res.slots) {
    lines.push(
      '',
      `slot "${s.slot}"${s.host && !s.slot.includes('.') ? ` (on ${s.host})` : ''}:`,
      ...s.archetypes.flatMap(block),
    );
    for (const t of s.transitions) {
      lines.push(
        `  transition: ${t.from} -> ${t.to} [${t.relation}, boundary: ${t.boundary}${t.gap ? `, gap: ${t.gap}` : ''}, ${t.source}]: ${t.note}`,
      );
    }
  }
  if (res.diagnostics.length) {
    lines.push('', 'diagnostics:');
    for (const d of res.diagnostics) {
      lines.push(
        `  [${d.severity.toUpperCase()}] ${d.code} (${d.archetypes.join(', ')}): ${d.message}`,
      );
    }
  }
  if (res.layoutPrimitives.length) {
    lines.push('', `layout primitives: ${res.layoutPrimitives.join(', ')}`);
  }
  if (res.avoid.length) {
    lines.push('', 'avoid:', ...res.avoid.map((a) => `  - ${a}`));
  }
  lines.push('', `next: ${run('show <component-ids> --depth api')}; ${run('check <files>')}`);
  return lines;
}

/**
 * An archetype pack that is merged over the public (core) archetypes.
 * The caller loads the pack; this module neither fetches nor authenticates.
 */
export interface ArchetypePack {
  /** Shown in error messages and in the merged graph's `generatedFrom`. */
  name: string;
  archetypes: readonly CompositionArchetypeGrammar[];
}

export interface ArchetypeOverlay {
  /** The catalog with `archetypes` = core archetypes followed by every pack's archetypes. */
  catalog: Catalog;
  graph: ArchetypeGraph;
  origin: ArchetypeOrigins;
}

export class ArchetypeOverlayError extends Error {
  readonly problems: readonly string[];
  constructor(problems: readonly string[], heading = 'archetype packs cannot be merged') {
    super(`${heading}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'ArchetypeOverlayError';
    this.problems = problems;
  }
}

/**
 * Merges archetype packs over the catalog's core archetypes and rebuilds the graph with
 * `buildArchetypeGraph`. Rules:
 * - an archetype id appears once across core and all packs;
 * - every spacing field of a pack archetype takes a role its relationship allows, the check
 *   that `pnpm catalog:check` runs on the core archetypes;
 * - a pack zone that states a rung keeps the emphasis law; one without it takes the default of its surface;
 * - a core archetype must not name a pack archetype in `mixes[].with`, because core
 *   archetypes ship on their own and cannot depend on an id that only a pack provides.
 *   Family rules (`mixes[].withFamily`) may still reach pack archetypes in the merged graph.
 * With no packs the core graph is returned unchanged.
 */
export function overlayArchetypePacks(
  catalog: Catalog,
  packs: readonly ArchetypePack[],
): ArchetypeOverlay {
  const core = catalog.archetypes;
  const origin: Record<string, string> = {};
  for (const a of core) origin[a.id] = CORE_ARCHETYPE_ORIGIN;
  if (packs.length === 0) return { catalog, graph: graphForCatalog(catalog), origin };

  const problems: string[] = [];
  const merged: CompositionArchetypeGrammar[] = [...core];
  for (const pack of packs) {
    if (!pack.name.trim()) problems.push('a pack has an empty name');
    if (pack.name === CORE_ARCHETYPE_ORIGIN) {
      problems.push(`pack name "${CORE_ARCHETYPE_ORIGIN}" is reserved for the public archetypes`);
    }
    for (const a of pack.archetypes) {
      const owner = origin[a.id];
      if (owner !== undefined) {
        problems.push(
          `archetype "${a.id}" from pack "${pack.name}" is already defined by ${owner === CORE_ARCHETYPE_ORIGIN ? 'the core archetypes' : `pack "${owner}"`}`,
        );
        continue;
      }
      problems.push(
        ...[
          ...validateArchetypeSpaceRoles(a),
          ...validateArchetypeRungs(a, { required: false }),
        ].map((p) => `pack "${pack.name}": ${p}`),
      );
      origin[a.id] = pack.name;
      merged.push(a);
    }
  }
  for (const a of core) {
    for (const mix of a.mixes) {
      if (!mix.with) continue;
      const owner = origin[mix.with];
      if (owner !== undefined && owner !== CORE_ARCHETYPE_ORIGIN) {
        problems.push(
          `core archetype "${a.id}" mixes with "${mix.with}" from pack "${owner}"; core archetypes may only name core archetypes in mixes[].with`,
        );
      }
    }
  }
  if (problems.length) throw new ArchetypeOverlayError(problems);

  const generatedFrom = `${catalog.generatedFrom}+${packs.map((p) => p.name).join('+')}`;
  return {
    catalog: { ...catalog, archetypes: merged },
    graph: buildArchetypeGraph(merged, catalog.version, generatedFrom),
    origin,
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const orList = (names: readonly string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1) ?? ''}`;

type SpaceSide = 'gap' | 'inset';

function isRoleFor(value: unknown, side: SpaceSide): boolean {
  if (value === 'none') return true;
  const role = SPACE_ROLES.find((r) => r === value);
  if (!role) return false;
  const { kind } = SPACE_ROLE_SCALE[role];
  return kind === side || kind === 'both';
}

/** Every spacing field of an archetype that has not been through the schema yet. */
function spaceFieldsOf(
  item: Record<string, unknown>,
): { field: string; owner: Record<string, unknown>; key: string; side: SpaceSide }[] {
  const { rhythm, topology, zones, mixes } = item;
  const list = (v: unknown, name: string, key: string, side: SpaceSide) =>
    Array.isArray(v)
      ? v.flatMap((owner: unknown, i) =>
          isRecord(owner) ? [{ field: `${name}[${i}].${key}`, owner, key, side }] : [],
        )
      : [];
  return [
    ...(isRecord(rhythm)
      ? [
          ...['sectionGap', 'blockGap', 'lockupGap'].map((key) => ({
            field: `rhythm.${key}`,
            owner: rhythm,
            key,
            side: 'gap' as const,
          })),
          {
            field: 'rhythm.containerPad',
            owner: rhythm,
            key: 'containerPad',
            side: 'inset' as const,
          },
        ]
      : []),
    ...(isRecord(topology)
      ? [{ field: 'topology.gap', owner: topology, key: 'gap', side: 'gap' as const }]
      : []),
    ...list(zones, 'zones', 'pad', 'inset'),
    ...list(mixes, 'mixes', 'gap', 'gap'),
  ];
}

/**
 * Parses one pack archetype. A pack written before space roles (`gap-24`, `p-16`, `collapseBelow: '1024px'`) gets one
 * line per field with what to write instead; the schema alone would answer with every role name it knows.
 */
function parsePackArchetype(
  item: unknown,
  index: number,
): { archetype?: CompositionArchetypeGrammar; problems: string[] } {
  if (!isRecord(item)) return { problems: [`archetypes[${index}] is not an object`] };
  const label = `archetype "${typeof item.id === 'string' ? item.id : `#${index}`}"`;
  const draft = structuredClone(item);

  const renamed: { field: string; value: string; side: SpaceSide }[] = [];
  for (const { field, owner, key, side } of spaceFieldsOf(draft)) {
    const value = owner[key];
    if (typeof value !== 'string' || isRoleFor(value, side)) continue;
    renamed.push({ field, value, side });
    owner[key] = 'none';
  }
  const problems: string[] = [];
  if (isRecord(draft.rhythm)) {
    const rule = draft.rhythm.dividerRule;
    if (typeof rule === 'string' && !ARCHETYPE_DIVIDER_RULES.some((r) => r === rule)) {
      problems.push(
        `${label}: rhythm.dividerRule is "${rule}"; write ${orList(ARCHETYPE_DIVIDER_RULES.map((r) => `"${r}"`))}`,
      );
      draft.rhythm.dividerRule = 'none';
    }
  }
  if (isRecord(draft.topology) && typeof draft.topology.collapseBelow === 'string') {
    const text = draft.topology.collapseBelow;
    const px = /^(\d+)px$/.exec(text)?.[1] ?? '<width>';
    problems.push(
      `${label}: topology.collapseBelow is "${text}"; write { value: ${px}, unit: 'px', reason: '<why it collapses there>' }`,
    );
    delete draft.topology.collapseBelow;
  }

  const parsed = CompositionArchetype.safeParse(draft);
  const allowed = new Map(
    parsed.success ? archetypeSpaceRoleRules(parsed.data).map((r) => [r.field, r.allowed]) : [],
  );
  for (const { field, value, side } of renamed) {
    const roles = allowed.get(field);
    const bare = value.replace(side === 'gap' ? /^gap-/ : /^p-/, '');
    const fix = roles
      ? roles.includes(bare)
        ? bare
        : orList(roles)
      : bare !== value && isRoleFor(bare, side)
        ? bare
        : side === 'gap'
          ? 'the gap role for what it separates'
          : 'the inset role for what it is the inside of (card, card-sm, panel, tray, section, ...) or none';
    problems.push(`${label}: ${field} is "${value}"; write ${fix}`);
  }
  if (!parsed.success) {
    problems.push(
      ...parsed.error.issues.map((i) => `${label}: ${i.path.join('.') || '(root)'}: ${i.message}`),
    );
  }
  return parsed.success && problems.length === 0
    ? { archetype: parsed.data, problems }
    : { problems };
}

export const ARCHETYPE_PACKS_ENV = 'CAUSTIC_ARCHETYPE_PACKS';

export function loadArchetypePacksFromEnv(): ArchetypePack[] {
  const raw = process.env[ARCHETYPE_PACKS_ENV]?.trim();
  if (!raw) return [];
  const files = raw
    .split(delimiter)
    .map((p) => p.trim())
    .filter(Boolean);
  return files.map((file, idx) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      throw new ArchetypeOverlayError(
        [e instanceof Error ? e.message : String(e)],
        `archetype pack ${file} (from ${ARCHETYPE_PACKS_ENV}) cannot be read`,
      );
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new ArchetypeOverlayError(
        ['expected { name, archetypes }'],
        `invalid archetype pack JSON at ${file}`,
      );
    }
    const nameRaw = Reflect.get(parsed, 'name');
    const archetypesRaw = Reflect.get(parsed, 'archetypes');
    const name = typeof nameRaw === 'string' && nameRaw.trim() ? nameRaw.trim() : `pack-${idx + 1}`;
    if (!Array.isArray(archetypesRaw)) {
      throw new ArchetypeOverlayError(
        ['archetypes must be an array'],
        `invalid archetype pack at ${file}`,
      );
    }
    const parsedItems = archetypesRaw.map(parsePackArchetype);
    const problems = parsedItems.flatMap((r) => r.problems);
    if (problems.length) {
      throw new ArchetypeOverlayError(
        problems,
        `archetype pack ${file} does not match this version of the grammar. Spacing is named by the relationship it separates, never by the role with the same size (${run('grammar spatial')} lists the roles)`,
      );
    }
    return { name, archetypes: parsedItems.flatMap((r) => (r.archetype ? [r.archetype] : [])) };
  });
}

type SourcedArchetypes = Omit<ArchetypeQueryResult, 'matches'> & {
  matches: (ArchetypeQueryResult['matches'][number] & { origin: string })[];
};
type SourcedComposition = ComposeResult & { origin: ArchetypeOrigins };

/** The answer of `archetypes --json`, and of `list_archetypes` without signatures: every match names its source. */
export function archetypesData(
  res: ArchetypeQueryResult,
  origin: ArchetypeOrigins,
): SourcedArchetypes {
  return {
    ...res,
    matches: res.matches.map(({ node, edge }) => ({
      node,
      origin: origin[node.id] ?? CORE_ARCHETYPE_ORIGIN,
      ...(edge ? { edge } : {}),
    })),
  };
}

/** The answer of `compose --json` and `compose_archetypes`, with the source of every archetype it contains. */
export function composeData(res: ComposeResult, origin: ArchetypeOrigins): SourcedComposition {
  const used = [
    ...(res.root ? [res.root] : []),
    ...res.sequence,
    ...res.slots.flatMap((s) => s.archetypes),
  ];
  return {
    ...res,
    origin: Object.fromEntries(used.map((a) => [a.id, origin[a.id] ?? CORE_ARCHETYPE_ORIGIN])),
  };
}

/** The catalog and graph the CLI and the MCP server answer from: core, plus the packs named in the environment. */
export function loadOverlayForCli(catalog: Catalog): ArchetypeOverlay {
  return overlayArchetypePacks(catalog, loadArchetypePacksFromEnv());
}

export { getMacroMap };

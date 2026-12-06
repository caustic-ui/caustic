// Hop 1 (`caustic archetypes`) & Hop 2 (`caustic compose`) CLI/MCP handlers over the compiled Archetype Knowledge Graph.
import {
  ARCHETYPE_FAMILIES,
  ARCHETYPE_TIERS,
  TOPOLOGY_KINDS,
  composeArchetypes,
  getMacroMap,
  queryArchetypes,
  type ArchetypeDensity,
  type ArchetypeFamily,
  type ArchetypeGraph,
  type ArchetypeGraphNode,
  type ArchetypeMacroMap,
  type ArchetypeQueryOptions,
  type ArchetypeQueryResult,
  type ArchetypeTier,
  type Catalog,
  type ComposeInput,
  type ComposeResult,
  type ScrollModel,
  type SurfaceMode,
  type TopologyKind,
} from '@caustic-ui/catalog';
import { closest, str, UsageError, type Parsed } from './args.ts';
import { graphForCatalog } from './info.ts';
import { run } from './run.ts';

const SURFACES: readonly SurfaceMode[] = ['M1', 'M2', 'M3', 'M1/M2', 'M2/M3'];
const DENSITIES: readonly ArchetypeDensity[] = ['default', 'spacious', 'compact'];
const SCROLLS: readonly ScrollModel[] = [
  'document',
  'independent-panes',
  'sticky-companion',
  'viewport-stage',
];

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
  const surface = parseEnum<SurfaceMode>('surfaceMode', str(p.flags.surface), SURFACES);
  const density = parseEnum<ArchetypeDensity>('density', str(p.flags.density), DENSITIES);
  const scroll = parseEnum<ScrollModel>('scrollModel', str(p.flags.scroll), SCROLLS);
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
  const surface = parseEnum<SurfaceMode>('surfaceMode', get('surface'), SURFACES);
  const density = parseEnum<ArchetypeDensity>('density', get('density'), DENSITIES);
  const rawScroll = get('scroll');
  const rawScrollModel = get('scrollModel');
  if (rawScroll && rawScrollModel && rawScroll !== rawScrollModel) {
    throw new UsageError(
      `conflicting scroll ("${rawScroll}") and scrollModel ("${rawScrollModel}"); pass only scroll`,
    );
  }
  const scroll = parseEnum<ScrollModel>('scroll', rawScroll ?? rawScrollModel, SCROLLS);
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
  const lines = [
    `Archetype Knowledge Graph (${map.totalArchetypes} total: app-frame=${map.tierCounts['app-frame']}, solo-screen=${map.tierCounts['solo-screen']}, section=${map.tierCounts.section}, panel=${map.tierCounts.panel})`,
  ];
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

export function archetypesLines(res: ArchetypeQueryResult, graph: ArchetypeGraph): string[] {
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
      `  ${n.id.padEnd(w)}  [${n.tier} | ${n.family} | ${n.topologyKind} | ${n.surfaceMode} | ${n.pageWidth}]${rel}  zones: ${n.zoneSlots.join(' + ')}`,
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

function formatArchetypeBlock(a: ComposeResult['sequence'][number]): string[] {
  return [
    `  - ${a.id} (${a.name}, ${a.tier}/${a.family}, ${a.surfaceMode}, density: ${a.density}, pageWidth: ${a.pageWidth}, measure: ${a.measure}, scroll: ${a.scrollModel})`,
    `      rhythm: section=${a.rhythm.sectionGap}, block=${a.rhythm.blockGap}, lockup=${a.rhythm.lockupGap}, pad=${a.rhythm.containerPad}, divider=${a.rhythm.dividerRule}`,
    `      topology: ${a.topology.kind} [${a.topology.tracks}] ${a.topology.gap} ${a.topology.align}${a.topology.collapseBelow ? ` (collapse <${a.topology.collapseBelow})` : ''}${a.topology.stickyOffset ? ` (sticky ${a.topology.stickyOffset})` : ''}`,
    `      typography: ${a.typographyPairings.join(', ')}`,
    `      zones: ${a.zones.map((z) => `${z.slot}(${z.surface}/${z.emphasis}, pad=${z.pad}${z.accepts ? `, accepts=${[...(z.accepts.tiers ?? []), ...(z.accepts.families ?? [])].join('/')}` : ''})`).join(' | ')}`,
  ];
}

export function composeLines(res: ComposeResult): string[] {
  const lines: string[] = [];
  if (res.root) {
    lines.push('root frame:', ...formatArchetypeBlock(res.root));
  }
  if (res.sequence.length) {
    lines.push(
      res.sequence.length ? 'sequence:' : '',
      ...res.sequence.flatMap(formatArchetypeBlock),
    );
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
      ...s.archetypes.flatMap(formatArchetypeBlock),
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

export function loadGraphForCli(catalog: Catalog): ArchetypeGraph {
  return graphForCatalog(catalog);
}

export { getMacroMap };

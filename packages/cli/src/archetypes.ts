// `caustic archetypes`, `caustic compose` and `caustic show <archetype>`, for the CLI and the MCP server, and the archetype
// packs that are merged over the core archetypes.
import { readFileSync } from 'node:fs';
import { delimiter } from 'node:path';
import {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_FAMILIES,
  SCROLL_MODELS,
  SECTION_PLACES,
  SURFACE_MODES,
  UNITS,
  UnitArchetypeSchema,
  buildArchetypeGraph,
  composeArchetypes,
  jobsByComponent,
  queryArchetypes,
  unitProblems,
  type ArchetypeGraphNode,
  type ArchetypeMacroMap,
  type ArchetypeQueryOptions,
  type ArchetypeQueryResult,
  type ArchetypeUnit,
  type Catalog,
  type ComposeInput,
  type ComposeResult,
  type PlacementStep,
  type UnitArchetype,
} from '@caustic-ui/catalog';
import { closest, str, UsageError, type Parsed } from './args.ts';
import {
  blueprintLines,
  blueprintOf,
  diagnosticLines,
  transitionLine,
  type ArchetypeSet,
  type Blueprint,
  type BlueprintNode,
} from './blueprint.ts';
import { CORE_ARCHETYPE_ORIGIN, originLabel, type ArchetypeOrigins } from './origin.ts';
import { run } from './run.ts';

export const ARCHETYPE_UNITS: readonly ArchetypeUnit[] = UNITS.filter((u) => u !== 'component');

// ---- archetypes: filter and walk the graph ----

const QUERY_KEYS = [
  'unit',
  'place',
  'family',
  'surface',
  'density',
  'scroll',
  'after',
  'before',
  'inside',
  'slot',
  'q',
  'limit',
] as const;

/** Filters that are gone, with what to write instead. */
export const GONE_FILTERS: Readonly<Record<string, string>> = {
  tier: 'tier is gone: use unit frame, section or module; what was a panel is a section with place pane',
  topology: 'topology is gone: filter by unit, family or place, and read the layout with show <id>',
};

function parseEnum<T extends string>(
  label: string,
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  if (value === undefined) return undefined;
  const hit = allowed.find((x) => x === value);
  if (!hit)
    throw new UsageError(
      `unknown ${label} "${value}"; use one of ${allowed.join(', ')}`,
      closest(value, allowed),
    );
  return hit;
}

function queryOptions(
  get: (key: (typeof QUERY_KEYS)[number]) => string | undefined,
  limit: number | undefined,
): ArchetypeQueryOptions {
  return {
    unit: parseEnum('unit', get('unit'), ARCHETYPE_UNITS),
    place: parseEnum('place', get('place'), SECTION_PLACES),
    family: parseEnum('family', get('family'), ARCHETYPE_FAMILIES),
    surface: parseEnum('surface', get('surface'), SURFACE_MODES),
    density: parseEnum('density', get('density'), ARCHETYPE_DENSITIES),
    scroll: parseEnum('scroll', get('scroll'), SCROLL_MODELS),
    after: get('after'),
    before: get('before'),
    inside: get('inside'),
    slot: get('slot'),
    q: get('q'),
    limit,
  };
}

export function queryOptionsFromParsed(p: Parsed): ArchetypeQueryOptions {
  const raw = str(p.flags.limit);
  const limit = raw === undefined ? undefined : Number(raw);
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1))
    throw new UsageError(`--limit must be a positive integer (got "${raw}")`);
  return queryOptions(
    (key) =>
      str(p.flags[key]) ??
      (key === 'q' && p.positionals.length ? p.positionals.join(' ') : undefined),
    limit,
  );
}

export function queryOptionsFromArgs(a: Record<string, unknown>): ArchetypeQueryOptions {
  const { limit } = a;
  if (limit !== undefined && (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1))
    throw new UsageError('limit must be a positive integer');
  return queryOptions((key) => {
    const v = a[key];
    if (v === undefined) return undefined;
    if (typeof v !== 'string') throw new UsageError(`${key} must be a string`);
    return v.trim() || undefined;
  }, limit);
}

export function runArchetypesQuery(
  { graph }: ArchetypeSet,
  opts: ArchetypeQueryOptions,
): ArchetypeQueryResult {
  const ids = Object.keys(graph.nodes);
  for (const flag of ['after', 'before', 'inside'] as const) {
    const id = opts[flag];
    if (id && !graph.nodes[id])
      throw new UsageError(`unknown archetype "${id}" for ${flag}`, closest(id, ids));
  }
  if (opts.slot) {
    const host = opts.inside === undefined ? undefined : graph.nodes[opts.inside];
    const slots = host
      ? host.slots
      : [...new Set(Object.values(graph.nodes).flatMap((n) => n.slots))];
    if (!slots.includes(opts.slot))
      throw new UsageError(
        `unknown slot "${opts.slot}"${host ? ` on "${host.id}"; it has ${host.slots.join(', ')}` : ''}`,
        closest(opts.slot, slots),
      );
  }
  return queryArchetypes(graph, opts);
}

/** `section at page`, `module`, `frame`. */
const unitText = (n: Pick<ArchetypeGraphNode, 'unit' | 'places'>): string =>
  n.places.length ? `${n.unit} at ${n.places.join('/')}` : n.unit;

export function macroMapLines(map: ArchetypeMacroMap): string[] {
  const w = Math.max(0, ...map.families.map((f) => f.family.length));
  return map.families
    .filter((f) => Object.values(f.units).some((ids) => ids.length > 0))
    .map((f) => {
      const counts = ARCHETYPE_UNITS.flatMap((u) => {
        const n = f.units[u].length;
        return n ? [`${n} ${u}${n === 1 ? '' : 's'}`] : [];
      });
      return `  ${f.family.padEnd(w)}  ${counts.join(', ')}`;
    });
}

export function archetypesLines(
  res: ArchetypeQueryResult,
  { graph, origin }: ArchetypeSet,
): string[] {
  const [first] = res.matches;
  if (!first)
    return [
      `0 matching archetypes (out of ${graph.totalArchetypes}). Drop a filter, or describe the screen: ${run('plan "<requirement>"')}`,
    ];
  const w = Math.max(...res.matches.map((m) => m.node.id.length));
  return [
    `${res.total} archetypes${res.hasMore ? `; the first ${res.returned}, all with --limit ${res.total}` : ''}`,
    ...res.matches.map(({ node, edge, slots, clash }) => {
      const facts = [
        unitText(node),
        node.family,
        ...(slots ? [`in ${slots.join(', ')}`] : []),
        ...(edge && edge.kind !== 'contains'
          ? [`${edge.kind}${edge.gap && edge.gap !== 'none' ? ` at gap-${edge.gap}` : ''}`]
          : []),
      ].join(' | ');
      return `  ${node.id.padEnd(w)}  [${facts}${originLabel(' | ', origin[node.id])}]  ${node.summary}${clash ? ` Clashes there: ${clash}.` : ''}`;
    }),
    `next: ${run(`show ${first.node.id}`)}; ${run(first.node.unit === 'frame' ? `archetypes --inside ${first.node.id}` : `compose ${first.node.id}`)}`,
  ];
}

type SourcedArchetypes = Omit<ArchetypeQueryResult, 'matches'> & {
  matches: (Omit<ArchetypeQueryResult['matches'][number], 'node'> & {
    node: Omit<ArchetypeGraphNode, 'signature'>;
    origin: string;
  })[];
};

/** The answer of `archetypes --json` and `list_archetypes`: every match names its source. */
export function archetypesData(
  res: ArchetypeQueryResult,
  origin: ArchetypeOrigins,
): SourcedArchetypes {
  return {
    ...res,
    matches: res.matches.map(({ node: { signature: _signature, ...node }, ...rest }) => ({
      node,
      origin: origin[node.id] ?? CORE_ARCHETYPE_ORIGIN,
      ...rest,
    })),
  };
}

// ---- compose ----

const slotFlagError = (raw: string): UsageError =>
  new UsageError(`--slot expects "<slot>=<id1,id2>", got "${raw}"`);

export function parseSlotFlags(values: string[]): Record<string, string[]> {
  const slots: Record<string, string[]> = {};
  for (const chunk of values) {
    const entries = chunk
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) throw slotFlagError(chunk);
    for (const raw of entries) {
      const eq = raw.indexOf('=');
      const slot = raw.slice(0, Math.max(eq, 0)).trim();
      const ids = raw
        .slice(eq + 1)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (!slot || !ids.length) throw slotFlagError(raw);
      slots[slot] = [...(slots[slot] ?? []), ...ids];
    }
  }
  return slots;
}

/** What was composed, with the source of every archetype in it and the whole of it as something to build. */
export type Composed = ComposeResult & { origin: ArchetypeOrigins; layout: Blueprint[] };

export function runCompose(set: ArchetypeSet, input: ComposeInput): Composed {
  const { lib, graph, catalog, origin } = set;
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  const archetypeIds = [...byId.keys()];
  const checkArchetype = (id: string) => {
    if (byId.has(id)) return;
    if (catalog.components[id])
      throw new UsageError(
        `"${id}" is a component; put it in a slot of an archetype: --slot <slot>=${id}`,
      );
    throw new UsageError(`unknown archetype "${id}"`, closest(id, archetypeIds));
  };
  if (input.root) checkArchetype(input.root);
  for (const id of [...(input.ids ?? []), ...(input.sequence ?? [])]) checkArchetype(id);
  const slotEntries = Object.entries(input.slots ?? {});
  for (const [key, ids] of slotEntries) {
    const parts = key.split('.');
    if (parts.length > 2 || parts.some((part) => !part.trim()))
      throw new UsageError(`malformed slot "${key}"; write <slot> or <archetype>.<slot>`);
    if (parts.length === 2) checkArchetype(parts[0] ?? '');
    for (const id of ids)
      if (!byId.has(id) && !catalog.components[id])
        throw new UsageError(
          `unknown archetype or component "${id}" for slot "${key}"`,
          closest(id, [...archetypeIds, ...Object.keys(catalog.components)]),
        );
  }
  if (
    !input.root &&
    !input.ids?.length &&
    !input.sequence?.length &&
    !slotEntries.some(([key]) => key.includes('.'))
  )
    throw new UsageError(
      `compose needs an archetype: ${run('compose recessed-metric-well --slot data-grid=table')}`,
    );

  const result = composeArchetypes(lib, graph, input);
  const placed = new Map(
    result.slots.map((p) => [`${p.host}.${p.slot}`, p.items.map((i) => i.id)]),
  );
  const pathOf = (id: string, below: readonly string[] = []): PlacementStep[] => {
    const at = result.slots.find(
      (p) => !below.includes(p.host) && p.items.some((i) => i.id === id),
    );
    const host = at && byId.get(at.host);
    return at && host ? [...pathOf(host.id, [...below, id]), { host, slot: at.slot }] : [];
  };
  // Frames and sections get a block each; a module and a component are printed in their slot.
  const blocks = [
    ...(result.root ? [result.root] : []),
    ...result.sequence,
    ...result.slots.flatMap((p) =>
      p.items.filter((i) => i.unit === 'frame' || i.unit === 'section').map((i) => i.id),
    ),
  ];
  const all = [...blocks, ...result.slots.flatMap((p) => p.items.map((i) => i.id))];
  return {
    ...result,
    origin: Object.fromEntries(
      [...new Set(all)]
        .filter((id) => byId.has(id))
        .map((id) => [id, origin[id] ?? CORE_ARCHETYPE_ORIGIN]),
    ),
    layout: [...new Set(blocks)].flatMap((id) => {
      const a = byId.get(id);
      return a ? [blueprintOf(set, a, pathOf(id), { placed, expand: true })] : [];
    }),
  };
}

export function composeLines(res: Composed): string[] {
  const laidOut = new Set<string>();
  const transitions = [...res.transitions, ...res.slots.flatMap((s) => s.transitions)];
  const lines = res.layout.flatMap((b, i) => [...(i ? [''] : []), ...blueprintLines(b, laidOut)]);
  if (transitions.length)
    lines.push('', 'between:', ...transitions.map((t) => `  ${transitionLine(t)}`));
  if (res.diagnostics.length) lines.push('', ...diagnosticLines(res.diagnostics));
  const [first] = res.layout;
  lines.push(
    '',
    `next: ${first ? `${run(`show ${first.id}`)}; ` : ''}${run('show <component-ids> --depth api')}; ${run('check <files>')}`,
  );
  return lines;
}

// ---- show one archetype ----

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The archetype whole, a pick for every slot, and every slot it can stand in itself. Not its sample queries: choosing by
 * meaning is measured with them.
 */
type ShownArchetype = DistributiveOmit<UnitArchetype, 'sampleQueries'> & {
  origin: string;
  blueprint: BlueprintNode;
  standsIn: string[];
};

export function archetypeData(set: ArchetypeSet, a: UnitArchetype): ShownArchetype {
  const { sampleQueries: _sampleQueries, ...rest } = a;
  return {
    ...rest,
    origin: set.origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
    blueprint: blueprintOf(set, a).layout,
    standsIn: set.graph.standsIn[a.id] ?? [],
  };
}

const CASE_LABEL = {
  few: 'little content',
  many: 'a lot of content',
  'long-text': 'long text',
  empty: 'no content',
  narrow: 'a narrow window',
} as const;

export function archetypeLines(set: ArchetypeSet, a: UnitArchetype): string[] {
  const { method } = a;
  const standsIn = set.graph.standsIn[a.id] ?? [];
  const cases = (['few', 'many', 'long-text', 'empty', 'narrow'] as const).map(
    (c) => `  ${CASE_LABEL[c]}: ${method.cases[c]}`,
  );
  return [
    ...blueprintLines(blueprintOf(set, a), new Set()),
    `  best for: ${a.bestFor}`,
    ...(standsIn.length ? [`  stands in: ${standsIn.join(', ')}`] : []),
    '',
    `why: ${method.why}`,
    'keep, or it is another archetype:',
    ...method.keep.map((k) => `  - ${k}`),
    ...(method.vary.length
      ? [
          'may vary:',
          ...method.vary.map((v) => `  - ${v.what}: ${v.options.join(' | ')}. ${v.when}`),
        ]
      : []),
    'with:',
    ...cases,
    ...(a.mixes.length
      ? [
          'goes with:',
          ...a.mixes.map(
            (m) =>
              `  - ${m.with ?? `any ${m.withFamily ?? ''} archetype`} (${m.relation}${m.slot ? ` ${m.slot}` : ''}${m.gap && m.gap !== 'none' ? `, gap-${m.gap}` : ''}): ${m.note}`,
          ),
        ]
      : []),
  ];
}

// ---- packs ----

/**
 * An archetype pack that is merged over the public (core) archetypes.
 * The caller loads the pack; this module neither fetches nor authenticates.
 */
export interface ArchetypePack {
  /** Shown in error messages and in the merged graph's `generatedFrom`. */
  name: string;
  archetypes: readonly UnitArchetype[];
}

export class ArchetypeOverlayError extends Error {
  readonly problems: readonly string[];
  constructor(problems: readonly string[], heading = 'archetype packs cannot be merged') {
    super(`${heading}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'ArchetypeOverlayError';
    this.problems = problems;
  }
}

const coreSets = new WeakMap<Catalog, ArchetypeSet>();

/** The core archetypes of a catalog with their graph, built once per catalog. */
export function coreArchetypes(catalog: Catalog): ArchetypeSet {
  const known = coreSets.get(catalog);
  if (known) return known;
  const lib = {
    archetypes: catalog.archetypes,
    jobs: jobsByComponent(catalog),
    componentNames: Object.values(catalog.components).flatMap((c) => c.exports),
  };
  const set: ArchetypeSet = {
    catalog,
    lib,
    graph: buildArchetypeGraph(lib, catalog.version, catalog.generatedFrom),
    origin: Object.fromEntries(catalog.archetypes.map((a) => [a.id, CORE_ARCHETYPE_ORIGIN])),
  };
  coreSets.set(catalog, set);
  return set;
}

/**
 * Merges archetype packs over the core archetypes and rebuilds the graph. Rules:
 * - an id appears once across core, all packs and the components;
 * - the merged set passes `unitProblems`, the check `pnpm catalog` runs on the core archetypes;
 * - a core archetype does not name a pack archetype in `mixes[].with`, because core archetypes ship on their own.
 *   Family rules (`mixes[].withFamily`) may still reach pack archetypes.
 */
export function overlayArchetypePacks(
  catalog: Catalog,
  packs: readonly ArchetypePack[],
): ArchetypeSet {
  const core = coreArchetypes(catalog);
  if (packs.length === 0) return core;

  const problems: string[] = [];
  const origin: Record<string, string> = { ...core.origin };
  const merged: UnitArchetype[] = [...catalog.archetypes];
  for (const pack of packs) {
    if (!pack.name.trim()) problems.push('a pack has an empty name');
    if (pack.name === CORE_ARCHETYPE_ORIGIN)
      problems.push(`pack name "${CORE_ARCHETYPE_ORIGIN}" is reserved for the public archetypes`);
    for (const a of pack.archetypes) {
      const owner = origin[a.id];
      const taken =
        owner === CORE_ARCHETYPE_ORIGIN
          ? 'already defined by the core archetypes'
          : owner !== undefined
            ? `already defined by pack "${owner}"`
            : catalog.components[a.id]
              ? 'the id of a component'
              : undefined;
      if (taken) {
        problems.push(`archetype "${a.id}" from pack "${pack.name}" is ${taken}; rename it`);
        continue;
      }
      origin[a.id] = pack.name;
      merged.push(a);
    }
  }
  for (const a of catalog.archetypes)
    for (const mix of a.mixes) {
      const owner = mix.with === undefined ? undefined : origin[mix.with];
      if (owner !== undefined && owner !== CORE_ARCHETYPE_ORIGIN)
        problems.push(
          `core archetype "${a.id}" mixes with "${mix.with}" from pack "${owner}"; core archetypes may only name core archetypes in mixes[].with`,
        );
    }
  const lib = { ...core.lib, archetypes: merged };
  problems.push(
    ...unitProblems(lib).map((p) => {
      const owner = origin[/^[a-z0-9-]+/.exec(p)?.[0] ?? ''];
      return owner === undefined || owner === CORE_ARCHETYPE_ORIGIN ? p : `pack "${owner}": ${p}`;
    }),
  );
  if (problems.length) throw new ArchetypeOverlayError(problems);

  return {
    catalog: { ...catalog, archetypes: merged },
    lib,
    graph: buildArchetypeGraph(
      lib,
      catalog.version,
      `${catalog.generatedFrom}+${packs.map((p) => p.name).join('+')}`,
    ),
    origin,
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** An archetype as it was written before frames, sections and modules: a tier and a flat list of zones. */
const isOldForm = (v: unknown): boolean =>
  isRecord(v) && !('unit' in v) && ('tier' in v || 'zones' in v || 'topology' in v);

const OLD_FORM =
  'tier is now unit (frame, section or module), zones and topology are one nested layout whose slots say what they take, and method is required; archetype.schema.json in @caustic-ui/catalog has every field';

export const ARCHETYPE_PACKS_ENV = 'CAUSTIC_ARCHETYPE_PACKS';

function readPack(file: string, index: number): ArchetypePack {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new ArchetypeOverlayError(
      [e instanceof Error ? e.message : String(e)],
      `archetype pack ${file} (from ${ARCHETYPE_PACKS_ENV}) cannot be read`,
    );
  }
  const items = isRecord(parsed) ? parsed.archetypes : undefined;
  if (!isRecord(parsed) || !Array.isArray(items))
    throw new ArchetypeOverlayError(
      ['expected { name, archetypes: [...] }'],
      `archetype pack ${file} has the wrong shape`,
    );
  const old = items.filter(isOldForm).length;
  if (old > 0)
    throw new ArchetypeOverlayError(
      [`${old} of ${items.length} archetypes are in the old form: ${OLD_FORM}`],
      `archetype pack ${file} was written for an earlier version`,
    );
  const problems: string[] = [];
  const archetypes = items.flatMap((item: unknown, i) => {
    const result = UnitArchetypeSchema.safeParse(item);
    if (result.success) return [result.data];
    const id = isRecord(item) && typeof item.id === 'string' ? item.id : `#${i}`;
    problems.push(
      ...result.error.issues.map(
        (issue) => `archetype "${id}": ${issue.path.join('.') || '(root)'}: ${issue.message}`,
      ),
    );
    return [];
  });
  if (problems.length)
    throw new ArchetypeOverlayError(
      problems,
      `archetype pack ${file} does not match archetype.schema.json`,
    );
  const { name } = parsed;
  return {
    name: typeof name === 'string' && name.trim() ? name.trim() : `pack-${index + 1}`,
    archetypes,
  };
}

/** The set the CLI and the MCP server answer from: core, plus the packs named in the environment. */
export function loadArchetypesForCli(catalog: Catalog): ArchetypeSet {
  const files = (process.env[ARCHETYPE_PACKS_ENV] ?? '')
    .split(delimiter)
    .map((p) => p.trim())
    .filter(Boolean);
  return overlayArchetypePacks(catalog, files.map(readPack));
}

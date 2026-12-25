// What `caustic show` and the MCP `component_info` tool return for one component, shared by cli.ts and mcp.ts.
// Exposes Root AND all Compound Sub-part props from `exportProps` so sub-part APIs are never hidden.
import type {
  Catalog,
  CatalogComponent,
  CatalogPart,
  CatalogProp,
  UnitArchetype,
} from '@caustic-ui/catalog';
import { closest, UsageError } from './args.ts';
import { run } from './run.ts';

export const DEPTHS: readonly ['brief', 'api', 'full'] = ['brief', 'api', 'full'] as const;
export type Depth = (typeof DEPTHS)[number];

const isNumericString = (v: string): boolean => /^-?\d+(?:\.\d+)?$/.test(v);
const expectsStringType = (t: string): boolean =>
  !/^(?:number|\d+(?:\s*\|\s*\d+)*)$/.test(t.trim());
const fmtValueToken = (v: string, quoteNumeric: boolean): string =>
  quoteNumeric && isNumericString(v) ? JSON.stringify(v) : v;
const valueList = (values: string[], dflt?: unknown, quoteNumeric: boolean = true): string =>
  values
    .map((v) => {
      const token = fmtValueToken(v, quoteNumeric);
      return v === dflt ? `${token}*` : token;
    })
    .join(' | ');
const fmtDefault = (v: unknown): string => (typeof v === 'string' ? v : JSON.stringify(v));

export function formatPropEntry(k: string, v: CatalogProp, full: boolean): string[] {
  const type = v.values
    ? valueList(
        v.values,
        typeof v.default === 'string' ? v.default : undefined,
        expectsStringType(v.type),
      )
    : v.type;
  const dflt = v.default !== undefined && !v.values ? ` = ${fmtDefault(v.default)}` : '';
  const deprecated = v.deprecated || /^deprecated/i.test(v.description) ? '  (deprecated)' : '';
  const lines = [`  ${k}${v.required ? '' : '?'}: ${type}${dflt}${deprecated}`];
  if (full && v.description && !deprecated) lines.push(`      ${v.description}`);
  return lines;
}

export function showText(c: CatalogComponent, depth: Depth): string[] {
  const lines = [`${c.name} (${c.id}), ${c.category}, scope: ${c.scope}`, c.intent, c.import];
  if (c.jobs.length) lines.push(`jobs: ${c.jobs.join(', ')}`);
  const parts = c.parts.filter((p) => p.slot);
  const extra = c.parts.filter((p) => !p.slot);
  if (parts.length)
    lines.push(
      `parts: ${parts.map((p) => `${p.name}${p.parent ? ` (in ${p.parent})` : ''}`).join(', ')}`,
    );
  if (extra.length) lines.push(`also exported: ${extra.map((p) => p.name).join(', ')}`);
  if (depth === 'brief') return lines;

  const full = depth === 'full';
  if (c.functions?.length) {
    lines.push('imperative API:');
    for (const fn of c.functions) {
      lines.push(`  ${fn.signature}`);
      if (full && fn.description) lines.push(`      ${fn.description}`);
      for (const member of Object.values(fn.members ?? {})) {
        lines.push(`  ${member.signature}`);
        if (full && member.description) lines.push(`      ${member.description}`);
      }
      if (fn.options && Object.keys(fn.options).length > 0) {
        lines.push(
          fn.optionsType
            ? `type ${fn.optionsType} (options for ${fn.name}()):`
            : `options for ${fn.name}():`,
        );
        for (const [k, v] of Object.entries(fn.options)) lines.push(...formatPropEntry(k, v, full));
      }
    }
  }
  const rootProps = Object.entries(c.exportProps?.[c.name] ?? {});
  if (rootProps.length) {
    lines.push(`props of ${c.name}:`);
    for (const [k, v] of rootProps) lines.push(...formatPropEntry(k, v, full));
  }
  const partMap = new Map(c.parts.map((p) => [p.name, p]));
  for (const [exp, map] of Object.entries(c.exportProps ?? {})) {
    if (exp === c.name) continue;
    const entries = Object.entries(map);
    if (!entries.length) continue;
    const meta = partMap.get(exp);
    lines.push(`part props of ${exp}${meta?.parent ? ` (in ${meta.parent})` : ''}:`);
    for (const [k, v] of entries) lines.push(...formatPropEntry(k, v, full));
  }
  if (c.labelRequired)
    lines.push('a11y: needs an accessible name (aria-label, aria-labelledby or label)');
  const flags = [
    c.flags.floating && 'floating (may take a shadow)',
    c.flags.agent && 'agent (may use orb, shimmer, spectrum-*)',
    c.flags.field && 'field (owns its focus)',
  ].filter(Boolean);
  if (flags.length) lines.push(`flags: ${flags.join(', ')}`);
  if (c.pairs.length) lines.push(`pairs with: ${c.pairs.join(', ')}`);
  if (c.consider.length)
    lines.push('also consider:', ...c.consider.map((k) => `  - ${k.id}: ${k.when}`));
  if (c.guidance.length) lines.push('guidance:', ...c.guidance.map((g) => `  - ${g}`));
  if (!full) return lines;

  if (parts.length)
    lines.push(
      'anatomy:',
      ...parts.map(
        (p) => `  ${p.name} [${p.slot}${p.required ? '' : ', optional'}]: ${p.description}`,
      ),
    );
  return lines;
}

/** What an id names: an archetype, or a component by id or by the name of an export. */
export function componentOrArchetype(
  catalog: Catalog,
  id: string,
): { component: CatalogComponent } | { archetype: UnitArchetype } {
  const archetype = catalog.archetypes.find((a) => a.id === id);
  if (archetype) return { archetype };
  try {
    return { component: component(catalog, id) };
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    const near = closest(
      id,
      catalog.archetypes.map((a) => a.id),
      2,
    );
    throw new UsageError(e.message.replace('unknown component', 'unknown component or archetype'), [
      ...e.suggestions,
      ...near,
    ]);
  }
}

export function component(catalog: Catalog, idOrName: string): CatalogComponent {
  const byId = catalog.components[idOrName];
  if (byId) return byId;
  const lower = idOrName.toLowerCase();
  const byName = Object.values(catalog.components).find(
    (c) => c.name.toLowerCase() === lower || c.exports.some((e) => e.toLowerCase() === lower),
  );
  if (byName) return byName;
  const ids = Object.keys(catalog.components);
  throw new UsageError(
    `unknown component "${idOrName}"; to search by need: ${run(`find "${idOrName}"`)}`,
    closest(idOrName, [...ids, ...Object.values(catalog.components).map((c) => c.name)])
      .map(
        (n) =>
          catalog.components[n]?.id ??
          Object.values(catalog.components).find((c) => c.name === n)?.id ??
          n,
      )
      .filter((v, i, a) => a.indexOf(v) === i),
  );
}

type ComponentBrief = Pick<
  CatalogComponent,
  'id' | 'name' | 'scope' | 'category' | 'jobs' | 'intent' | 'import'
> & {
  parts: Pick<CatalogPart, 'name' | 'slot' | 'el' | 'parent' | 'required' | 'description'>[];
};

export function showData(c: CatalogComponent, depth: Depth): ComponentBrief {
  const brief: ComponentBrief = {
    id: c.id,
    name: c.name,
    scope: c.scope,
    category: c.category,
    jobs: c.jobs,
    intent: c.intent,
    import: c.import,
    parts: c.parts.map((p) => ({
      name: p.name,
      slot: p.slot,
      el: p.el,
      required: p.required,
      description: p.description,
      ...(p.parent ? { parent: p.parent } : {}),
    })),
  };
  if (depth === 'brief') return brief;
  const api = {
    ...brief,
    exports: c.exports,
    exportProps: c.exportProps,
    ...(c.functions?.length ? { functions: c.functions } : {}),
    labelRequired: c.labelRequired,
    flags: c.flags,
    guidance: c.guidance,
    consider: c.consider,
    pairs: c.pairs,
  };
  if (depth === 'api') return api;
  return c;
}

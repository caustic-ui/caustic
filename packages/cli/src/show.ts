// What `caustic show` and the MCP `component_info` tool return for one component, shared by cli.ts and mcp.ts.
// Exposes Root AND all Compound Sub-part props from `exportProps` so sub-part APIs are never hidden.
import type { Catalog, CatalogComponent, CatalogPart } from '@caustic-ui/catalog';
import { closest, UsageError } from './args.ts';
import { run } from './run.ts';

export const DEPTHS = ['brief', 'api', 'full'] as const;
export type Depth = (typeof DEPTHS)[number];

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
  'id' | 'name' | 'scope' | 'category' | 'intent' | 'import'
> & {
  parts: Pick<CatalogPart, 'name' | 'slot' | 'el' | 'parent' | 'required' | 'description'>[];
};

export function showData(c: CatalogComponent, depth: Depth): ComponentBrief {
  const brief: ComponentBrief = {
    id: c.id,
    name: c.name,
    scope: c.scope,
    category: c.category,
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
    labelRequired: c.labelRequired,
    flags: c.flags,
    guidance: c.guidance,
    consider: c.consider,
    pairs: c.pairs,
  };
  if (depth === 'api') return api;
  return c;
}

// Explicit exclusion list for React components that exist in packages/react/src/components/
// but are intentionally omitted from the published @caustic-ui/catalog routing surface.

export type ExcludedComponent = {
  readonly id: string;
  readonly reason: string;
};

export const NON_CATALOG_COMPONENTS: readonly ExcludedComponent[] = [];

const excludedIds = new Set<string>(NON_CATALOG_COMPONENTS.map((c) => c.id));

export function isExcludedFromCatalog(id: string): boolean {
  return excludedIds.has(id);
}

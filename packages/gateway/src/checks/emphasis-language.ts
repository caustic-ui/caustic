// G-5: the role table (packages/ir/src/foundation/style-vocab.ts, COMPONENT_EMPHASIS) and the component defaults are the
// same. The defaults are the ones the catalog reads from the component source, so a hand-written default is caught too.
import {
  emphasisTableProblems,
  loadCatalog,
  type Catalog,
  type VariantAxis,
} from '@caustic-ui/catalog';
import type { Collector } from '../report.ts';

type RuleId = 'role-default';
export const RULES: Record<RuleId, string> = { 'role-default': 'emphasis.role-default' };

/** Every public export with a `variant` prop, with its values and default. */
function variantAxes(catalog: Catalog): Record<string, VariantAxis> {
  const out: Record<string, VariantAxis> = {};
  for (const component of Object.values(catalog.components))
    for (const [name, props] of Object.entries(component.exportProps)) {
      const axis = props['variant'];
      if (!axis?.values?.length) continue;
      out[name] = {
        values: axis.values,
        ...(typeof axis.default === 'string' ? { default: axis.default } : {}),
      };
    }
  return out;
}

export function emphasisRoleDefaults(c: Collector): void {
  for (const message of emphasisTableProblems(variantAxes(loadCatalog())))
    c.fail({
      gate: 'G2',
      check: RULES['role-default'],
      message,
      fix: 'Give the export its role in COMPONENT_EMPHASIS (style-vocab.ts), or a reason in EMPHASIS_EXEMPT, read the default from lib/emphasis.generated.ts, then run pnpm ir and pnpm catalog.',
    });
}

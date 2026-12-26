// Category colour helpers backed by @caustic-ui/ir generated class maps.
import {
  CATEGORY_HUES,
  KIND_KEY,
  categoryClearClass,
  categoryEdgeClass,
  categoryFaceClass,
  categoryInkClass,
  categoryOnSolidClass,
  categorySolidClass,
  type Category,
  type CategoryKey,
} from './category.generated.ts';
import type { Variant } from './common-props.generated.ts';

export {
  CATEGORY_KINDS,
  categoryFaceClass,
  categoryInkClass,
  categoryMarkClass,
  categorySolidClass,
  type Category,
  type CategoryHue,
  type CategoryIndex,
  type CategoryKey,
  type CategoryKind,
} from './category.generated.ts';

export function categoryKey(category: Category | undefined): CategoryKey {
  if (category === undefined) return 'blue';
  if (typeof category === 'number') return CATEGORY_HUES[category - 1] ?? 'blue';
  return KIND_KEY[category];
}

/**
 * Class set for a tag (chip, badge) in tone "category" at a given variant. The soft variant sets ink on the
 * category's pale face; outline and ghost have no face, so they use the per-theme text step. Inside a selected row that
 * text is lost on the ink, so there they are filled as solid is.
 */
export function categoryTagClass(variant: Variant, key: CategoryKey): string {
  switch (variant) {
    case 'solid':
      return `${categorySolidClass[key]} ${categoryOnSolidClass[key]}`;
    case 'soft':
      return `${categoryFaceClass[key]} ${categoryInkClass[key]}`;
    case 'outline':
      return `${categoryClearClass[key]} ${categoryEdgeClass[key]}`;
    case 'ghost':
      return categoryClearClass[key];
    default:
      return '';
  }
}

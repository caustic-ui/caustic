// Category colour helpers backed by @caustic-ui/ir generated class maps.
import {
  CATEGORY_HUES,
  KIND_KEY,
  categoryEdgeClass,
  categoryFaceClass,
  categoryInkClass,
  categoryOnSolidClass,
  categorySolidClass,
  categoryTextClass,
  type Category,
  type CategoryKey,
} from './category.generated.ts';

export {
  CATEGORY_KINDS,
  categoryFaceClass,
  categoryInkClass,
  categoryMarkClass,
  categoryOnSolidClass,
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
 * Class set for a tag (chip, badge) in tone "category" at a given variant. A face variant (subtle, soft) sets ink on the
 * category's pale face; outline and ghost have no face, so they use the per-theme text step.
 */
export function categoryTagClass(
  variant: 'solid' | 'subtle' | 'soft' | 'outline' | 'ghost',
  key: CategoryKey,
): string {
  switch (variant) {
    case 'solid':
      return `${categorySolidClass[key]} ${categoryOnSolidClass[key]}`;
    case 'subtle':
      return `${categoryFaceClass[key]} ${categoryInkClass[key]} ${categoryEdgeClass[key]}`;
    case 'soft':
      return `${categoryFaceClass[key]} ${categoryInkClass[key]}`;
    case 'outline':
      return `bg-transparent ${categoryTextClass[key]} ${categoryEdgeClass[key]}`;
    case 'ghost':
      return `bg-transparent ${categoryTextClass[key]}`;
    default:
      return '';
  }
}

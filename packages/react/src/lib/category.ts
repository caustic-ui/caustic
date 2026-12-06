// Category colour (D8 tone "category"): nine hues from the base `category-*` tokens (mark, -face, -ink) plus the five
// extension kinds (inject, hook, drive, tool, block). A kind is a preset onto a hue; block is neutral.
// Class strings are written out in full so Tailwind sees them.

const CATEGORY_HUES = [
  'green',
  'yellow',
  'coral',
  'blue',
  'purple',
  'cobalt',
  'teal',
  'orange',
  'pink',
] as const;
export type CategoryHue = (typeof CATEGORY_HUES)[number];

export const CATEGORY_KINDS = ['inject', 'hook', 'drive', 'tool', 'block'] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

/** 1..9 picks a hue in CATEGORY_HUES order (1 green … 9 pink); a kind name picks the hue assigned to it. */
export type CategoryIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Category = CategoryIndex | CategoryKind;

/** The resolved colour key: a hue, or `block` (neutral, no hue). */
export type CategoryKey = CategoryHue | 'block';

const KIND_KEY: Record<CategoryKind, CategoryKey> = {
  inject: 'cobalt',
  hook: 'yellow',
  drive: 'purple',
  tool: 'green',
  block: 'block',
};

export function categoryKey(category: Category | undefined): CategoryKey {
  if (category === undefined) return 'blue';
  if (typeof category === 'number') return CATEGORY_HUES[category - 1] ?? 'blue';
  return KIND_KEY[category];
}

/** The face (wash) fill. */
export const categoryFaceClass: Record<CategoryKey, string> = {
  green: 'bg-category-green-face',
  yellow: 'bg-category-yellow-face',
  coral: 'bg-category-coral-face',
  blue: 'bg-category-blue-face',
  purple: 'bg-category-purple-face',
  cobalt: 'bg-category-cobalt-face',
  teal: 'bg-category-teal-face',
  orange: 'bg-category-orange-face',
  pink: 'bg-category-pink-face',
  block: 'bg-surface-muted',
};

/** Ink on a face (text and icons that sit on categoryFaceClass). */
export const categoryInkClass: Record<CategoryKey, string> = {
  green: 'text-category-green-ink',
  yellow: 'text-category-yellow-ink',
  coral: 'text-category-coral-ink',
  blue: 'text-category-blue-ink',
  purple: 'text-category-purple-ink',
  cobalt: 'text-category-cobalt-ink',
  teal: 'text-category-teal-ink',
  orange: 'text-category-orange-ink',
  pink: 'text-category-pink-ink',
  block: 'text-text-secondary',
};

/** The mark colour as a text colour (a glyph or dot on a plain surface). */
export const categoryMarkClass: Record<CategoryKey, string> = {
  green: 'text-category-green',
  yellow: 'text-category-yellow',
  coral: 'text-category-coral',
  blue: 'text-category-blue',
  purple: 'text-category-purple',
  cobalt: 'text-category-cobalt',
  teal: 'text-category-teal',
  orange: 'text-category-orange',
  pink: 'text-category-pink',
  block: 'text-text-secondary',
};

/** The mark colour as a solid fill (the strong face; pair it with categoryInkClass). */
export const categorySolidClass: Record<CategoryKey, string> = {
  green: 'bg-category-green',
  yellow: 'bg-category-yellow',
  coral: 'bg-category-coral',
  blue: 'bg-category-blue',
  purple: 'bg-category-purple',
  cobalt: 'bg-category-cobalt',
  teal: 'bg-category-teal',
  orange: 'bg-category-orange',
  pink: 'bg-category-pink',
  block: 'bg-surface-inverse',
};

/** A 1px inside ring: the subtle and outline edge (the hue's mark at 40%; block uses border). Composes with a shadow. */
const categoryEdgeClass: Record<CategoryKey, string> = {
  green: 'inset-ring inset-ring-category-green-edge',
  yellow: 'inset-ring inset-ring-category-yellow-edge',
  coral: 'inset-ring inset-ring-category-coral-edge',
  blue: 'inset-ring inset-ring-category-blue-edge',
  purple: 'inset-ring inset-ring-category-purple-edge',
  cobalt: 'inset-ring inset-ring-category-cobalt-edge',
  teal: 'inset-ring inset-ring-category-teal-edge',
  orange: 'inset-ring inset-ring-category-orange-edge',
  pink: 'inset-ring inset-ring-category-pink-edge',
  block: 'inset-ring inset-ring-border',
};

/** Text colour on a categorySolidClass fill: ink for hues, text-inverse for block. */
export const categoryOnSolidClass: Record<CategoryKey, string> = {
  green: 'text-category-green-ink',
  yellow: 'text-category-yellow-ink',
  coral: 'text-category-coral-ink',
  blue: 'text-category-blue-ink',
  purple: 'text-category-purple-ink',
  cobalt: 'text-category-cobalt-ink',
  teal: 'text-category-teal-ink',
  orange: 'text-category-orange-ink',
  pink: 'text-category-pink-ink',
  block: 'text-text-inverse',
};

/** Class set for a tag (chip, badge) in tone "category" at a given variant (D8 §2-1, with the category tokens as the tone). */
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
      return `bg-transparent ${categoryInkClass[key]} ${categoryEdgeClass[key]}`;
    case 'ghost':
      return `bg-transparent ${categoryInkClass[key]}`;
    default:
      return '';
  }
}

// Generated from @caustic-ui/ir — do not edit by hand.

export const CATEGORY_HUES = ['green', 'yellow', 'coral', 'blue', 'purple', 'cobalt', 'teal', 'orange', 'pink'] as const;
export type CategoryHue = (typeof CATEGORY_HUES)[number];

export const CATEGORY_KINDS = ['inject', 'hook', 'drive', 'tool', 'block'] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export type CategoryIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Category = CategoryIndex | CategoryKind;
export type CategoryKey = CategoryHue | 'block';

export const KIND_KEY: Record<CategoryKind, CategoryKey> = {
  inject: 'cobalt',
  hook: 'yellow',
  drive: 'purple',
  tool: 'green',
  block: 'block',
};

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

export const categoryTextClass: Record<CategoryKey, string> = {
  green: 'text-category-green-text',
  yellow: 'text-category-yellow-text',
  coral: 'text-category-coral-text',
  blue: 'text-category-blue-text',
  purple: 'text-category-purple-text',
  cobalt: 'text-category-cobalt-text',
  teal: 'text-category-teal-text',
  orange: 'text-category-orange-text',
  pink: 'text-category-pink-text',
  block: 'text-text-secondary',
};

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

export const categoryEdgeClass: Record<CategoryKey, string> = {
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

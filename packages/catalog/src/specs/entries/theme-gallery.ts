import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'theme-gallery',
  scope: 'studio',
  intent:
    "A grid of theme cards, each a miniature app in the theme's own colours and radius, to pick a theme to preview.",
  keywords: [
    'themes',
    'theme picker',
    'skins',
    'color schemes',
    'presets',
    'templates',
    'style picker',
  ],
  pairs: ['input', 'segmented-control', 'dialog'],
  consider: [
    {
      id: 'segmented-control',
      when: 'switching between two or three modes such as light and dark',
    },
    { id: 'select', when: 'the themes need no visual preview' },
  ],
  guidance: [
    'Selecting only previews; apply the theme in your own confirm step.',
    'Put search and filters above the grid with Input and SegmentedControl.',
  ],
  category: 'inspector',
  labelRequired: true,
  parts: {
    ThemeGalleryItem: 'One theme card, selectable like a radio.',
  },
  props: {
    value: 'Controlled id of the selected theme.',
    defaultValue: 'Uncontrolled initial selection.',
    'aria-label': 'Accessible name of the group.',
    themeId: 'ThemeGalleryItem prop. Identity of the theme (the radio value).',
    name: 'ThemeGalleryItem prop. Theme name.',
    description: 'ThemeGalleryItem prop. One-line description.',
    preview: "ThemeGalleryItem prop. The theme's colors and button radius, as CSS values.",
    checked: 'ThemeGalleryItem prop. State hook for fixtures; normally derived from value.',
    variant: 'Card look (see variants).',
    radius: 'Card corner by radius token.',
    shadow: 'Card elevation by elevation token.',
    size: 'Grid gap: 6 / 8 / 12 / 16px for xs / sm / md / lg; the card size follows the column minimum.',
  },
  events: {
    onValueChange:
      'a different theme is picked (click, Space, Enter or an arrow key). It previews only; your code applies it.',
  },
  variants: {
    variant:
      'Card look, set on ThemeGallery for every card: outline = surface.base with a border.subtle hairline (the default); solid = surface.raised, no hairline; soft = neutral.well, no hairline; ghost = no fill, no hairline. Hover, checked and focus are the same in every variant.',
    radius: 'Card corner; 2xl is the built-in radius.',
    shadow:
      'Card elevation at rest; none is the default (the hairline is the one depth cue); hover still raises the shadow to elevation 3.',
  },
  docs: {
    keyboard: {
      Tab: 'enters the group on the selected card (or the first) and leaves it; the group is one tab stop',
      'ArrowRight / ArrowDown': 'select the next card (wraps) and move focus to it',
      'ArrowLeft / ArrowUp': 'select the previous card (wraps) and move focus to it',
      'Home / End': 'select the first / last card',
      'Space / Enter': 'select the focused card',
    },
    pointer: [
      'pressing a card selects it (press 0.98); hover raises its shadow',
      'selecting a theme only previews it; applying the theme is a separate action in your code',
    ],
    a11yNotes: [
      'A radio group of buttons: role radiogroup > role radio with aria-checked and roving tabindex. The accessible name of a card is the theme name (aria-labelledby the name); the caption is its description (aria-describedby).',
      'The mini app and the color dots are decorative (aria-hidden): the colors are not described, so do not rely on them to tell themes apart; the name does.',
      'Selection is the 2px selection-ink outline plus a check badge and aria-checked, never the focus ring and not only a shadow.',
      'Hover changes only the shadow; the press scale is removed under reduced motion.',
    ],
  },
});

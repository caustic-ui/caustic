import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'choice-tiles',
  intent:
    'Pick one or several options from a short set shown at once as a grid of equal tiles, such as an export format or an import source.',
  keywords: [
    'option tiles',
    'format picker',
    'export format',
    'import source',
    'tile picker',
    'selectable tiles',
  ],
  pairs: ['field', 'button', 'dialog'],
  consider: [
    { id: 'choice-group', when: 'the options need a sentence, a price or an agent question' },
    { id: 'segmented-control', when: 'it is a compact switch between a few short modes' },
    { id: 'select', when: 'there are many options and space is tight' },
  ],
  guidance: [
    'Tiles fit a few short options; give them three columns or fewer in narrow columns.',
    'Keep every tile of one grid the same kind: all with an icon or all with a caption.',
  ],
  category: 'form',
  jobs: ['pick-one', 'pick-many'],
  labelRequired: true,
  parts: {
    ChoiceTilesItem:
      'One tile with a title, an optional description and an optional glyph. A radio in single selection, a checkbox in multiple.',
  },
  props: {
    type: 'single = a radiogroup (one value); multiple = a group of checkboxes (a list of values).',
    value:
      'Controlled value: a string (single) or a list (multiple). On ChoiceTilesItem: the identity of the option.',
    defaultValue: 'Uncontrolled initial value(s).',
    disabled:
      'Disables every tile (on ChoiceTilesItem: that tile). Disabled is a colour, not opacity.',
    columns: 'Equal columns.',
    check:
      'Corner check on the chosen tile. false: the inversion alone marks the choice. A chosen disabled tile shows it either way.',
    selection:
      'How the chosen tile is marked: invert (ink face, paper text) or tint (a wash and a stronger edge, text unchanged). See the selection variant.',
    children: 'ChoiceTilesItem tiles.',
    title: 'ChoiceTilesItem prop. The tile name.',
    description: 'ChoiceTilesItem prop. The caption under the name.',
    icon: 'ChoiceTilesItem prop. Decorative glyph above the name (the tile takes the glyph layout).',
  },
  events: {
    onValueChange:
      'a tile is selected (single: click, Space, Enter or an arrow key) or toggled (multiple: click or Space)',
  },
  variants: {
    variant:
      'The tile face. surface (default): borderless matte bg-surface tile. outline: transparent with a 1px schematic hairline. Both invert cleanly when chosen.',
    radius: 'Corner radius of every tile by radius token (composite: no full).',
    shadow:
      'Elevation of every tile. Default none: one depth cue, the edge; an elevation replaces the edge.',
    size: 'Height and type, title / description: xs 48 (12 / 11), sm 54 (13 / 11), md 64 (15 / 12), lg 76 (17 / 13); with a glyph the title steps the same and the heights are xs 56, sm 60, md 68, lg 80. The gap between title and description is 3 (4 at lg).',
    gap: 'Space between tiles. auto is 6; a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    selection:
      'How the chosen tile is marked. invert (default): an ink face with paper text. tint: no inversion; the chosen tile takes the fill-selected wash with its text unchanged and a 1px inside edge one step stronger than the resting edge (border-strong). Disabled tiles drop the marking under both values.',
  },
  docs: {
    keyboard: {
      Tab: 'single: enters the group on the chosen tile (or any tile while none is chosen) and leaves it; multiple: every tile is a tab stop',
      'ArrowRight / ArrowDown': 'single: choose the next tile (wraps) and move focus to it',
      'ArrowLeft / ArrowUp': 'single: choose the previous tile (wraps) and move focus to it',
      'Space / Enter': 'choose (single) or toggle (multiple) the focused tile',
    },
    pointer: [
      'pressing a tile chooses or toggles it',
      'tiles take the fill-hover overlay on hover and do not move',
    ],
    a11yNotes: [
      'The group needs a name: aria-label ("Export format"). A tile is named by its title plus description ("PNG 2×").',
      'The tile is the radio or checkbox; the icon and check are decorative (aria-hidden). Selection is aria-checked plus the inverted face (ink and paper swap, a luminance change, not hue alone); a chosen disabled tile keeps a check because it loses the inversion. Focus is the band around the tile, never the selection.',
      'Under selection tint the chosen face is a wash with a 1px edge, not an inversion: aria-checked carries the state. A tint tile has no check unless check is on, so its wash and edge are the only mark.',
    ],
  },
});

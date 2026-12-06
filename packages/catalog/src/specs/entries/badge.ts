import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'badge',
  intent:
    'A small read-only label for a status, a count, a design token name or a contrast result.',
  keywords: [
    'tag',
    'pill',
    'lozenge',
    'status label',
    'counter',
    'token chip',
    'contrast chip',
    'new label',
  ],
  pairs: ['list', 'table', 'tabs', 'card', 'menu'],
  consider: [
    { id: 'chip', when: 'the token can be clicked, toggled or removed' },
    { id: 'kbd', when: 'it shows a key or shortcut' },
  ],
  guidance: [
    'Keep the label to a word or a count.',
    'Say in the label when an agent made or did something; a badge takes no agent colour.',
    'It is not interactive; wrap it in a button when it must be clickable.',
  ],
  category: 'primitive',
  props: {
    tone: 'Colour family. category takes one of the nine category hues, chosen with category, for a plugin kind or group; never for a status.',
    category:
      'Hue of tone category: 1 green, 2 yellow, 3 coral, 4 blue, 5 purple, 6 cobalt, 7 teal, 8 orange, 9 pink, or a kind: inject cobalt, hook yellow, drive purple, tool green, block neutral. Unset is blue. Ignored unless tone is category.',
    variant: 'Emphasis.',
    radius: 'Corner radius. Unset keeps full (pill), or sm with mono or lead.',
    size: 'Tag scale shared with Chip: height 20 / 24 / 28 / 32, text caption / small / body / body, padding 6 / 8 / 10 / 12, icon 12 / 12 / 14 / 16. Default xs (beside text).',
    icon: 'Leading icon.',
    dot: 'Leading status mark: a 1.5px ring in the tone colour (the on colour on a solid badge).',
    swatch:
      'Leading colour square: a CSS colour string (set as --swatch) or a node rendered inside it.',
    lead: 'Leading grade badge: "AA", "AAA", "UI". Sets the contrast shape: radius sm unless given, 4px start / 8px end padding, 6px gap. The tone is the result: success pass, warning large text only, danger fail.',
    children: 'Label.',
  },
  variants: {
    tone: 'Colour family. neutral is ink (its solid is surface-inverse); the status tones carry their own wash, solid, edge and text. category is one of the nine category hues, chosen with category, for a plugin kind or group, never for a status.',
    variant:
      'soft (default) = tone wash and text (neutral = surface-muted with text-secondary); outline = no fill, a 1px tone edge (neutral = border-subtle); solid = tone solid with on text (neutral = surface-inverse with text-inverse).',
    radius:
      'Corner radius; default full (pill). xs is the square tag. Mono and lead default to sm.',
  },
  docs: {
    a11yNotes: [
      'Status is carried by the text, never by colour alone.',
      'A tinted fill with its matching text token keeps 4.5:1 in both themes.',
      'The swatch is decorative (aria-hidden): the token name is the text. A swatch-only badge must sit next to text that names the token.',
      'A graded result is in the text: "5.1 : 1" for a pass, "3.4 : 1, large text" for a large-only pass, "2.9 : 1, fails" for a failure; the tint is redundant. The lead pairs the tone solid with its on colour.',
    ],
  },
});

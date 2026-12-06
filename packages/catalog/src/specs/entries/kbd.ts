import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'kbd',
  intent: 'Show a keyboard key or shortcut chord inline with text, menus or tooltips.',
  keywords: ['keyboard shortcut', 'hotkey', 'keycap', 'key binding', 'accelerator', 'key'],
  pairs: ['tooltip', 'menu', 'button', 'input'],
  consider: [{ id: 'badge', when: 'it shows a status, a count or a token name' }],
  guidance: ['Use one Kbd per chord, as in <Kbd>⌘K</Kbd>, rather than one per key.'],
  category: 'primitive',
  props: {
    children: 'Key label, e.g. ⌘K.',
    tone: 'Colour of the cap.',
    variant: 'Emphasis: outline (default, flat sunken keycap) or ghost (bare mono shortcut).',
    radius: 'Corner radius token; unset is sm.',
    size: 'Cap height on the tag scale: xs 20 / caption, sm 24 / small, md 28 / body, lg 32 / prose. An svg icon is the same px as the text of its size (11, 12, 13, 15). Every size adds the 0.06em chord tracking.',
  },
  variants: {
    tone: 'Colour of the cap. neutral is the resting key; a status tone colours the edge and text.',
    variant:
      'Emphasis. outline (default) = flat sunken keycap with border-subtle hairline; ghost = bare mono shortcut with no face or border.',
    radius:
      'Corner radius token of the cap. Default sm. full is allowed because a key is one piece.',
  },
});

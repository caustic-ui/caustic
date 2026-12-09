import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'well-card',
  intent:
    'The double-bezel card: a shell with a lighter title, an inner panel for one figure, chart or short list, and a footer, with the two faces in opposite colours.',
  keywords: ['well', 'double bezel', 'sunken panel', 'figure panel', 'usage panel', 'inset panel'],
  pairs: ['card', 'badge', 'icon-button', 'progress'],
  consider: [{ id: 'card', when: 'the content is general and needs no sunken panel' }],
  guidance: [
    'Title and meta go in WellCardHeader, the content in one WellCardPanel, notes in WellCardFooter.',
    'The outer shell is a recessed bg-bg-sunken bezel framing a matte bg-surface inner panel; outline makes the shell transparent. Use flush on the panel for rows.',
  ],
  category: 'card',
  props: {
    variant: 'The faces of the shell and the panel.',
    radius: 'Shell corner radius (radius token).',
    shadow: 'Shell elevation (elevation token).',
    size: 'Bezel, paddings and type together: bezel 2 / 4 / 4 / 8, panel padding 12 / 16 / 24 / 32.',
    flush:
      'WellCardPanel: no padding and no gap; list rows run to the panel line and the panel clips them.',
    children: 'WellCardHeader, WellCardPanel and WellCardFooter.',
  },
  variants: {
    variant:
      'Shell appearance: surface (default) is a recessed bg-bg-sunken double-bezel shell with border-border-subtle framing a matte bg-surface panel; outline is a transparent shell with border-border-subtle framing the matte panel.',
    radius:
      'Shell corner radius by radius token (lg default). The panel radius follows concentrically (shell radius less the bezel, never below 0).',
    shadow: 'Shell elevation.',
  },
  docs: {
    pointer: ['WellCard is static: it takes no pointer action'],
    a11yNotes: [
      'WellCard is a static container, not a landmark. Give its CardTitle as="h3" only when it should appear in the outline.',
      'Do not put an onClick on WellCard; the panel may hold its own controls (a row button, a link).',
    ],
  },
});

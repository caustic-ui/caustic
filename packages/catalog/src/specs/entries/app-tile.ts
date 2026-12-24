import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'app-tile',
  intent:
    'A tile card for one app, plugin or link: glyph, name, two-line description. Free trailing slot (put a Menu there) and meta slot.',
  keywords: [
    'app tile',
    'plugin tile',
    'link card',
    'clickable card',
    'launcher',
    'app grid',
    'home grid',
  ],
  pairs: ['badge', 'menu', 'icon-button'],
  consider: [
    {
      id: 'card',
      when: 'the card carries more content than a glyph, a name and two lines, or is not a target',
    },
    { id: 'choice-group', when: 'pressing the tile selects it among options instead of leaving' },
  ],
  guidance: [
    'Put actions in a Menu in the trailing slot; the Menu owns its open state. Nothing interactive goes inside the tile target.',
    'Put marks and status in the trailing and meta slots, and say the state in text as well as colour.',
  ],
  category: 'card',
  jobs: ['go-to-place'],
  labelRequired: true,
  props: {
    icon: 'The glyph: an icon, a monogram or an image, centred in the 36px box.',
    title: 'The name, one line.',
    description: 'The description, two lines then clamped.',
    muted: 'Dims the glyph and the name (an app that is off).',
    trailing:
      'Free content at the top right beside the tile (slot trailing): a Menu that owns its open state, a mark or a Badge.',
    meta: 'Free content on its own line under the description (slot meta).',
    asChild:
      'Renders the tile as its single child (for example an a with href); the tile content is placed inside it.',
    onClick: 'Activates the tile.',
  },
  events: {
    onClick: 'the tile is activated by pointer, Enter or Space',
  },
  docs: {
    keyboard: {
      Tab: 'the tile and a Menu trigger in trailing are two separate tab stops',
      Enter: 'activates the focused tile or opens the focused Menu trigger',
      Space: 'activates the focused tile or opens the focused Menu trigger',
      Escape: 'closes an open Menu',
    },
    pointer: [
      'clicking the tile calls onClick',
      'a Menu in trailing opens from its own trigger without calling onClick',
    ],
    a11yNotes: [
      'The tile is a button whose name is its title and description. A Menu in trailing is a separate sibling with its own labelled trigger, so no interactive element is nested.',
      'Focus draws the focus band on the face and on a trigger in trailing; the band is never the only state cue. Whatever the caller puts in trailing or meta must carry its state in text as well as colour.',
    ],
  },
});

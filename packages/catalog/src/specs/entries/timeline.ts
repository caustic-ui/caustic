import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'timeline',
  intent:
    'A newest-first history on one spine: checkpoints, a revision to pick, or a feed of who did what.',
  keywords: [
    'version history',
    'checkpoints',
    'revision history',
    'activity feed',
    'audit log',
    'changelog',
    'undo history',
  ],
  pairs: ['avatar', 'side-panel'],
  consider: [
    { id: 'activity-tree', when: 'the view is a live run with tool calls nested under plan steps' },
    { id: 'list', when: 'the items have no time order worth a spine' },
    { id: 'stepper', when: 'the items are steps still to come rather than things that happened' },
  ],
  guidance: [
    'Use one layout per timeline: give every entry a marker or none, so the spine stays continuous.',
    'With selectionMode="single", the rows are options of a listbox: put no buttons inside a row.',
  ],
  category: 'agent',
  jobs: ['list-events'],
  labelRequired: true,
  parts: {
    TimelineItem: 'One entry; its look follows the layout (node, row or marker).',
  },
  props: {
    'aria-label': 'Accessible name of the list ("Project history", "Revisions", "Activity").',
    selectionMode:
      'none = a read-only list; single = a single-choice listbox of row entries (selection follows focus).',
    value: 'Controlled itemId of the chosen entry.',
    defaultValue: 'Uncontrolled initial choice.',
    itemGap:
      'Space between entries: auto (layout and size) or a gap token none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    radius: 'Frame corner radius (block radius token).',
    size: 'Reaches every entry; each step changes type and spacing. The steps run xs, sm, md, lg. Node: node 14, 16, 18, 20; column gap 8, 8, 12, 12; title type caption, small, body, prose; detail and time type caption, caption, small, small. Row: min height control-md, control-lg, field-lg, control-2xl; block padding 4, 4, 8, 8; title type caption, small, body, prose; detail type caption, caption, small, small. Marker: column and icon disc 24, 28, 32, 40; glyph 14, 14, 16, 20 (pass the matching Avatar size); column gap 8, 12, 12, 16; sentence type small, small, body, prose. The spine follows the mark.',
    itemId:
      'TimelineItem prop. Identity of the entry (the value in selectionMode="single"); data-item-id.',
    marker: 'TimelineItem prop. An Avatar md in the marker column (marker layout).',
    icon: 'TimelineItem prop. Glyph for the icon disc (marker layout); use instead of marker for system events.',
    title: 'TimelineItem prop. Title.',
    detail: 'TimelineItem prop. One-line summary.',
    quote: 'TimelineItem prop. Quoted comment under the sentence.',
    time: 'TimelineItem prop. Time label.',
    dateTime: 'TimelineItem prop. ISO value for the time element.',
    running:
      'TimelineItem prop. The entry is in progress: its DotOrb moves (working, live). The only state where a mark moves.',
    selected:
      'TimelineItem prop. The entry being previewed (aria-current; derived from value in selectionMode="single").',
    children:
      'TimelineItem prop. The sentence of a feed entry; wrap the actor and the object in TimelineStrong.',
  },
  events: {
    onValueChange:
      'a different entry is chosen in selectionMode="single" (click, Enter / Space, or the arrow keys, where selection follows focus)',
  },
  variants: {
    radius:
      'Corner radius of the frame. A composite, so it never takes full. Shows only with a frame; the rows keep sm.',
  },
  docs: {
    keyboard: {
      Tab: 'none: nothing to focus (rows are not interactive). single: enters the list on the chosen entry (or the first) and leaves it',
      'ArrowDown / ArrowUp':
        'single: move focus and choose the next / previous entry (selection follows focus, wrapping)',
      'Home / End': 'single: choose the first / last entry',
      'Enter / Space': 'single: choose the focused entry',
    },
    pointer: ['single: pressing an entry chooses it'],
    a11yNotes: [
      'selectionMode none: an ordered list, newest first; the selected entry has aria-current="true" in addition to its mark. single: a single-select listbox of options with roving tabindex; choosing is shown by aria-selected, the selected fill, the check and the node together (not colour alone).',
      'Who made an entry is stated in the title or the sentence ("Ana: …", "Mina commented …"), not only by the mark. The spine, node, status dot and icon disc are decorative. An Avatar marker keeps its own name, which repeats the actor: mark it aria-hidden at the call site to avoid reading the name twice.',
      'Time is a time element with a datetime where known.',
      'The status dot (DotOrb) moves only while the entry is running, and stops under reduced motion.',
      'If entries are added live, put the timeline in a region with aria-live="polite" at the call site.',
    ],
  },
});

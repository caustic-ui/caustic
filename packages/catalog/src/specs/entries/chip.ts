import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'chip',
  intent:
    'A compact token for a filter, a quick option, a toggle or a removable reference to a frame or file.',
  keywords: [
    'filter chip',
    'tag',
    'pill',
    'token',
    'quick reply',
    'suggestion chip',
    'attachment',
    'reference',
  ],
  pairs: ['tag-input', 'composer', 'calendar', 'badge'],
  consider: [
    { id: 'badge', when: 'the label is read-only status or a count' },
    { id: 'tag-input', when: 'the user types the values in' },
    { id: 'segmented-control', when: 'exactly one of a few options is chosen' },
  ],
  guidance: [
    'Make a chip either a toggle or removable; a remove control inside a pressable chip is nested interaction.',
    'The rounded surface form suits removable references; the pill form suits filters, quick options and toggles.',
  ],
  category: 'primitive',
  jobs: ['filter', 'pick-many'],
  props: {
    variant: 'Emphasis: fill and edge style (common axis).',
    tone: 'Status hue of the chosen variant (common axis). category takes one of the nine category hues, chosen with category, for a plugin kind or group; never for a status.',
    category:
      'Hue of tone category: 1 green, 2 yellow, 3 coral, 4 blue, 5 purple, 6 cobalt, 7 teal, 8 orange, 9 pink, or a kind: inject cobalt, hook yellow, drive purple, tool green, block neutral. Unset is blue. Ignored unless tone is category.',
    radius: 'Corner radius (common axis); full is the pill, any smaller value is the token form.',
    size: 'Interactive chip ladder: height 24 / 28 / 32 / 36, text caption / small / body / body, padding 8 / 12 / 12 / 16, icon 14 / 14 / 16 / 16 optically centered on the text line.',
    icon: 'Leading icon.',
    dot: 'Leading status dot. With live it is the live orb of a running item.',
    live: 'A running item: the label shimmers, the root is aria-busy with data-live, and a dot becomes the live orb (DotOrb working). Reduced motion keeps the still gradient.',
    count:
      'Trailing count inside the chip (a filter with a number). A count beside a title is text, not a chip.',
    pressed:
      "Controlled on state. Makes the chip a toggle button (aria-pressed). On = the variant's on cell plus a leading check: neutral chips (and surface) invert to ink; hued chips keep their tone's wash.",
    defaultPressed: 'Uncontrolled initial on state. Also makes the chip a toggle.',
    onRemove: 'Shows the × button.',
    removeLabel: 'aria-label of the × button; the chip label is appended: "Remove Button.tsx".',
    children: 'Label.',
  },
  events: {
    onClick: 'an interactive chip is activated',
    onPressedChange: 'a toggle chip is activated; the argument is the new on state',
    onRemove: 'the × button is activated',
  },
  variants: {
    variant:
      'Emphasis: soft (default) = matte surface-muted / tone wash fill; outline = transparent with a 1px hairline border (border-subtle when neutral). A neutral on chip inverts to ink; a category or hued chip keeps its hue when on.',
    tone: 'Status hue (common axis). neutral is ink and carries no status. category is one of the nine category hues, chosen with category, for a plugin kind or group, never for a status. A hued chip keeps its hue in every state: soft on adds the tone edge, outline on takes the wash and a 1.5px mark edge.',
  },
  docs: {
    keyboard: {
      Enter: 'activate an interactive chip, or the × button when it has focus',
      Space: 'activate an interactive chip, or the × button when it has focus',
    },
    pointer: ['clicking a toggle chip flips pressed', 'clicking × calls onRemove'],
    a11yNotes: [
      'The × is a real button named "Remove <label>"; its icon is aria-hidden.',
      'Toggle chips expose aria-pressed; the on state is carried by aria-pressed and the leading check, not by fill alone.',
      'Targets are 24px (xs) to 36px (lg) high; in compact density the heights shrink but a chip that is a button never goes below the 24px hit floor; the xs × remove button is 16px, below the 24px default.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'floating-bar',
  scope: 'core',
  intent:
    'A compact floating toolbar capsule that groups icon tools, toggles, and shortcuts over a workspace or stage.',
  keywords: [
    'toolbar',
    'floating toolbar',
    'action bar',
    'tool capsule',
    'dock',
    'quick actions',
    'command bar',
  ],
  pairs: ['icon-button', 'tooltip', 'popover', 'separator'],
  consider: [
    {
      id: 'button-group',
      when: 'inline buttons share an outline border rather than floating in a capsule',
    },
    {
      id: 'segmented-control',
      when: 'choices switch mutually exclusive views or modes in place',
    },
    {
      id: 'toggle-group',
      when: 'text-labelled toggle buttons align without capsule elevation',
    },
  ],
  guidance: [
    'Pass a required label prop to name the ARIA toolbar region and provide an aria-label on every icon-only FloatingBarItem.',
    'Use active for the current location or mode and pressed or defaultPressed for binary toggle items.',
  ],
  category: 'primitive',
  labelRequired: true,
  parts: {
    FloatingBarGroup: 'Logical cluster of toolbar items aligned along the bar axis.',
    FloatingBarItem:
      'Focusable icon tool or toggle button with optional shortcut hint and corner badge.',
    FloatingBarSeparator: 'Short perpendicular 1px hairline separating adjacent tool groups.',
  },
  props: {
    label: 'Accessible name applied to aria-label on the toolbar.',
    size: 'Toolbar scale sizing items at 24px, 28px, 30px, or 34px across xs to lg (default lg).',
    variant:
      'Capsule surface look across solid (default raised fill), subtle, soft, outline, or ghost.',
    radius: 'Corner radius token of the outer capsule (default md).',
    shadow: 'Elevation shadow token for the floating capsule (default md; ghost defaults to none).',
    orientation: 'Layout and arrow-key navigation axis: horizontal (default) or vertical.',
    children: 'Compose with FloatingBarGroup, FloatingBarItem, and FloatingBarSeparator.',
  },
  events: {
    onClick:
      'FloatingBarItem prop: an item is activated by pointer, Enter or Space and is not disabled',
    onPressedChange:
      'FloatingBarItem prop: a toggle item is activated; the argument is the new on state',
  },
  variants: {
    size: 'Scales capsule padding, item square box, and inner icon size together.',
    variant: 'Controls opaque raised/soft surface fill and border contrast.',
    radius: 'Sets the outer capsule corner token while items keep their own radius.',
    shadow: 'Applies floating elevation shadow.',
    orientation: 'Switches layout flex direction and arrow-key roving focus axis.',
  },
  docs: {
    keyboard: {
      'ArrowRight / ArrowLeft': 'Moves roving focus across items in a horizontal toolbar.',
      'ArrowDown / ArrowUp': 'Moves roving focus across items in a vertical toolbar.',
      'Home / End': 'Jumps focus to the first or last enabled item.',
      'Enter / Space': 'Activates the focused tool or flips a toggle item.',
    },
    a11yNotes: [
      'Renders role="toolbar" with aria-label and aria-orientation matching the layout axis.',
      'FloatingBarItem is icon-only and requires a descriptive aria-label.',
    ],
  },
});

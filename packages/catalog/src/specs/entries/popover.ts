import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'popover',
  intent:
    'A floating panel anchored to an element, with an optional title and close button: compact controls or help on press.',
  keywords: [
    'flyout',
    'popup',
    'callout',
    'dropdown panel',
    'peek',
    'info icon',
    'info tip',
    'help button',
    'explain a setting',
    'what is this',
  ],
  pairs: ['button', 'icon-button', 'number-field', 'color-picker'],
  consider: [
    { id: 'dialog', when: 'the panel asks for a blocking decision' },
    { id: 'menu', when: 'the panel is a list of actions' },
    {
      id: 'tooltip',
      when: 'it only names an icon control, shows its shortcut or adds a hint that nobody needs to finish the task',
    },
  ],
  guidance: [
    'Give it a title (and showClose with closeLabel) when it holds controls; a tooltip is the compact hint, a popover is a panel you can operate.',
    'Width comes from size, not content; lay out the inner grid or rows yourself.',
    'It opens on press, so touch users can read it: hang help from an info IconButton. An extra hint is a Tooltip; text that everyone needs stays visible.',
  ],
  category: 'overlay',
  labelRequired: true,
  props: {
    radius: 'Corner radius of the panel.',
    shadow: 'Elevation of the panel. Default md.',
    size: 'Width and inset. xs: 240 wide, 12px padding, small type. sm: 240 wide, 16px padding. md: 280 wide, 16px padding. lg: 320 wide, 24px padding. The blocks inside are 12 apart, 16 at lg. Maximum width is 100% of the container.',
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial state.',
    anchor: 'The element the panel hangs from (rendered with asChild).',
    side: 'Side of the anchor. Flips when there is no room; the arrow follows.',
    align: 'Alignment against the anchor.',
    title:
      'Header title: a semibold heading that names the panel (aria-labelledby), with the close button at its end.',
    showClose: 'Close button at the end of the header (click and inline panels).',
    closeLabel: 'aria-label of the close button; the button renders only when it is given.',
    arrow: 'Show the pointer arrow. Off by default: a panel floats clear of its anchor.',
    inline:
      'Render the surface in place, open, in normal flow directly after the anchor (10px below it when the parent is a stack), without portal or positioning.',
  },
  events: {
    onOpenChange: 'the anchor opens it; Escape or an outside press closes it',
  },
  variants: {
    radius: 'Corner radius of the panel. Default md (14).',
    shadow: 'Elevation of the panel. Default md; none = flat.',
  },
  docs: {
    keyboard: {
      Enter: 'on the anchor: open; Space likewise',
      Escape: 'close and return focus to the anchor',
      Tab: 'focus moves into the panel on open (the first control, else the panel), through the content, and closes when it leaves the panel (not trapped)',
    },
    pointer: ['pressing the anchor toggles the panel; pressing outside closes it'],
    a11yNotes: [
      'The anchor has aria-haspopup="dialog" and aria-expanded; the panel is role="dialog" labelled by its title (or aria-label).',
      'For help on an info button, give the IconButton a label ("About retention") and the panel the same aria-label, because it has no title.',
      'The arrow is aria-hidden and has no hit area.',
    ],
  },
});

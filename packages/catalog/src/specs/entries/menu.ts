import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'menu',
  intent:
    'A floating list of actions and choices opened from a button, with icons, shortcuts and groups.',
  keywords: ['dropdown', 'context menu', 'action menu', 'overflow menu', 'kebab', 'more menu'],
  pairs: ['icon-button', 'button', 'kbd', 'picker-trigger'],
  consider: [
    { id: 'select', when: 'the choice is a form value rather than a command' },
    { id: 'combobox', when: 'the list is long enough that people need to search it' },
    { id: 'popover', when: 'the floating panel holds controls rather than a list' },
  ],
  guidance: [
    'Destructive items sit last, below a separator, and name the outcome (Delete theme).',
    'A menu longer than the window scrolls inside it. When people must scroll to find an item, group the items or use a searchable list.',
  ],
  category: 'overlay',
  jobs: ['more-actions', 'pick-one'],
  parts: {
    MenuGroup: 'Groups related items under one heading.',
    MenuSeparator: 'Thin line between groups of items.',
  },
  props: {
    radius: 'Corner radius of the surface.',
    shadow: 'Elevation of the surface. Default md.',
    size: 'The option row scale on every MenuItem (shared with Select, Combobox, and NavList): xs 28, sm 32, md 36 (default, matching md triggers), lg 40; padding 12 / 12 / 12 / 16, gap 8 / 8 / 8 / 12, body text.',
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial state.',
    trigger:
      'Element that opens the menu (rendered with asChild). A field-looking trigger is a PickerTrigger.',
    side: 'Side of the trigger. Flips when there is no room. A menu longer than the room on that side stays 8px inside the window and scrolls.',
    align: 'Alignment against the trigger.',
    inline:
      'Render the surface in place, open, without portal, positioning or dismissal on outside press. For documentation pages.',
    selected:
      'MenuItem prop. Marks the chosen item (fill-selected, text colours kept); on role="menuitemradio" or "menuitemcheckbox" it sets aria-checked and the item draws a trailing check (an empty box when not chosen, so the end content lines up).',
    disabled: 'MenuItem prop. Not activatable; label, icon and end in disabled text colour.',
    icon: 'MenuItem prop. Leading icon or swatch.',
    description:
      'MenuItem prop. One line after the label on the same baseline (caption, tertiary): the label keeps its width and the description is cut first. The row height does not change.',
    end: 'MenuItem prop. Trailing meta text or Kbd chord.',
  },
  events: {
    onOpenChange: 'Escape, selecting an item or an outside press closes it; the trigger opens it',
    onSelect: 'an item is activated by pointer, Enter or Space (MenuItem prop)',
  },
  variants: {
    radius: 'Corner radius of the surface. Default md (14). Items keep sm.',
    shadow: 'Elevation of the surface. Default md; none = flat.',
  },
  docs: {
    keyboard: {
      ArrowDown: 'highlight the next item (wraps)',
      ArrowUp: 'highlight the previous item (wraps)',
      Home: 'highlight the first item (the list scrolls to the highlighted item)',
      End: 'highlight the last item',
      'a–z': 'typeahead: highlight the next item whose label starts with the typed text',
      Enter: 'activate the highlighted item',
      Space: 'activate the highlighted item',
      Escape: 'close and return focus to the trigger',
      Tab: 'closes the menu',
    },
    pointer: [
      'hovering an item highlights it and moves focus to it',
      'pressing an item activates it and closes the menu',
      'pressing outside closes it',
    ],
    a11yNotes: [
      'The trigger has aria-haspopup="menu" and aria-expanded; the surface is role="menu" labelled by the trigger.',
      'Choices that persist use role="menuitemradio" / "menuitemcheckbox" with aria-checked; plain actions are role="menuitem". The selected fill follows aria-checked, not the icon.',
      'Headings are labels of a group (aria-labelledby on the group), not items.',
      'Leading icons are aria-hidden; the destructive meaning is carried by the label text as well as the colour (danger-text on surface-raised passes 4.5:1).',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'suggestion-list',
  intent:
    'A listbox of suggestions (slash commands, mentions) that opens beside an existing text field while the user types in it.',
  keywords: [
    'autocomplete',
    'slash command',
    'mention',
    'suggestions',
    'typeahead',
    'at mention',
    'composer menu',
    'listbox above input',
  ],
  pairs: ['composer', 'textarea', 'input'],
  consider: [
    { id: 'combobox', when: 'the list belongs to its own search field that the component renders' },
    { id: 'command-palette', when: 'it is a global dialog opened by a shortcut' },
    { id: 'menu', when: 'the list takes focus and is opened by a button' },
  ],
  guidance: [
    'The caller owns the trigger rule: open on "/" or "@", close when the token ends. Spread suggestionInputProps on the field.',
    'Focus stays in the field; Up, Down, Enter, Tab and Escape on it drive the list, and a chosen Enter never sends a Composer.',
    'Options are Combobox options: label, leading, description, meta, badge, disabled.',
  ],
  category: 'overlay',
  props: {
    anchor: 'Ref to the text field the list is attached to and that keeps focus.',
    open: 'Whether the list is shown. Controlled by the caller.',
    options: 'Flat suggestions, as Combobox options (optional when groups is passed).',
    groups:
      'Grouped suggestions with section headings and dividers. Indices flatten in document order for activeIndex.',
    activeIndex: 'Index of the active option across flattened options, or -1 for none. Controlled.',
    emptyMessage:
      'Shown when there are no options. Without it (and without notice/footer) the list closes when empty.',
    notice:
      'Non-selectable status or hint notice rendered outside role="listbox" (never receives activeIndex).',
    footer: 'Non-selectable footer rendered below the listbox outside role="listbox".',
    id: 'The id of the listbox, for aria-controls. Generated when omitted.',
    label: 'Accessible name of the listbox.',
    side: 'Side of the field the list opens on. Default top, with collision flip.',
  },
  events: {
    onSelect:
      'an option is chosen by plain Enter, plain Tab or a press; the second argument says which ("enter", "tab" or "press")',
    onActiveIndexChange: 'the arrow keys or the pointer move the active option',
    onOpenChange: 'Escape or a press outside asks the list to close',
  },
  docs: {
    a11yNotes: [
      'suggestionInputProps links the field to the list with aria-controls, aria-autocomplete and aria-activedescendant. A textarea stays a textbox (ARIA allows no combobox role on it); pass field: "input" for a single-line input, which becomes a combobox.',
      'Focus stays in the text field; the list is never a Tab stop.',
    ],
  },
});

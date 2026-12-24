import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'command-palette',
  intent:
    'Let the person run any command or jump anywhere by typing, from a global shortcut, with commands in groups and their shortcuts shown.',
  keywords: ['command menu', 'command k', 'quick open', 'spotlight', 'action search', 'palette'],
  pairs: ['kbd', 'dialog', 'combobox'],
  consider: [
    {
      id: 'combobox',
      when: 'the person picks one value for a field rather than running a command',
    },
    { id: 'menu', when: 'the commands are few and belong to one trigger or one object' },
  ],
  guidance: [
    'Pass shortcut="mod+k" to bind the global key; the shortcut on each command is only displayed, bind its key yourself.',
    'Group commands under short headings; the search filters across groups.',
  ],
  category: 'overlay',
  jobs: ['search'],
  labelRequired: true,
  props: {
    groups:
      '{ label, items } sections; an item is { value, label, description?, icon?, shortcut?, disabled? }. shortcut is shown in a Kbd and does not bind the key.',
    label:
      'Accessible name of the dialog, the search field and the list. Supplied by the app so it can be translated.',
    shortcut:
      'Global chord that toggles the palette, such as "mod+k" (mod is Command on Mac, Control elsewhere; shift and alt are modifiers). Unset binds nothing.',
    open: 'Controlled open state.',
    defaultOpen: 'Initial open state when uncontrolled.',
    onOpenChange: 'Called when the palette opens or closes.',
    onSelect: 'Called with the value of the chosen command; the palette then closes.',
    placeholder: 'Hint in the empty search field.',
    emptyMessage: 'Shown when nothing matches.',
    resultsLabel: 'Polite announcement of the result count.',
    trigger: 'Element that opens the palette (rendered with asChild).',
    inline: 'Render in place, open, without portal and overlay (docs, previews, tests).',
  },
  events: {
    onSelect: 'A command is chosen with Enter or a click.',
    onOpenChange:
      'The palette opens or closes: the shortcut, Escape, the outside press or a choice.',
  },
  docs: {
    keyboard: {
      ArrowDown: 'highlights the next command, wrapping at the end',
      ArrowUp: 'highlights the previous command',
      Enter: 'runs the highlighted command and closes the palette',
      Escape: 'closes the palette',
    },
    pointer: [
      'pressing a command runs it and closes the palette',
      'pressing outside closes the palette',
    ],
    a11yNotes: [
      'The dialog is modal: focus is trapped and returns to the trigger on close. The search field is role=combobox with an aria-activedescendant on the listbox.',
      'A shortcut shown on a row is also text in a Kbd, never an icon only.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'combobox',
  intent:
    'Choose from a long list by typing to filter it, inline in a form or from a compact trigger.',
  keywords: [
    'autocomplete',
    'typeahead',
    'searchable select',
    'autosuggest',
    'font picker',
    'model picker',
    'filter list',
  ],
  pairs: ['field', 'picker-trigger', 'badge', 'popover'],
  consider: [
    { id: 'select', when: 'there are about seven options or fewer and typing adds nothing' },
    { id: 'tag-input', when: 'the user enters several free values rather than one from a list' },
    { id: 'menu', when: 'the list holds commands to run, not a value to keep' },
  ],
  guidance: [
    'popup mode keeps the field compact for inspector rows and toolbars; inline mode suits forms.',
    'Options can carry a leading swatch, icon or tile, a description and a badge before you reach for renderOption.',
  ],
  category: 'form',
  jobs: ['pick-one', 'filter'],
  labelRequired: true,
  props: {
    variant:
      'Face of the field (soft by default, outline, or ghost), the same look as Input and Select: the search Input (inline) or the trigger (popup).',
    radius:
      'Corner of the field (the inline search Input or the popup trigger; both take it) and of the floating listbox or panel.',
    shadow: 'Elevation of the floating listbox or panel. Not the field, which is flat.',
    size: 'Forwarded to the field: the Input or trigger (sm 32, md 36 default, lg 40; compact 28, 32, 36). popup mode in place: also steps the trigger-to-panel gap (sm 12, md and lg 14). Option rows match the trigger height (sm 32, md 36, lg 40).',
    popupWidth:
      'popup mode: width of the floating panel. trigger (default): as wide as the trigger. content: as wide as the widest option, never narrower than the trigger and never past the viewport, for long labels with a description or meta.',
    mode: 'inline: the search Input is the field and the listbox drops under it. popup: a trigger opens a panel (search, listbox, footer).',
    value: 'Controlled chosen option value.',
    defaultValue: 'Uncontrolled initial value.',
    inputValue: 'Controlled text of the search input.',
    defaultInputValue: 'Uncontrolled initial text, for example “acc”.',
    open: 'Controlled list (inline) or panel (popup) visibility. inline: defaults to open while the input is focused and the text is not empty.',
    defaultOpen: 'Uncontrolled initial visibility.',
    options: 'Data-driven options; or pass ComboboxOption children. They come before the groups.',
    groups:
      'Options under headings, a separator between groups. A group declared without options keeps its heading while the search is empty (a provider that is not connected).',
    renderOption:
      'Draws the text part of an option (font picker: the name in its face and a meta line). The leading, meta, badge and check stay the component’s.',
    footer: 'popup mode: ComboboxRow elements after the listbox (model menu "Connect provider…").',
    trigger:
      'popup mode: the trigger element (wrapped by a Radix Popover trigger). Unset = the default trigger; null = no trigger (in place: the panel alone, always open).',
    triggerContent:
      'popup mode: content of the default trigger, from the chosen option (undefined when none or mixed). Defaults to its label (the mixedLabel while mixed).',
    triggerLabel:
      'popup mode: accessible name of the default trigger from the chosen label or the mixed label (f => f ? `Font: ${f}` : "Font"). Unset: aria-label, else the visible value.',
    searchLabel: 'popup mode: aria-label of the search field; defaults to aria-label.',
    popupLabel: 'popup mode: aria-label of the panel (dialog); defaults to aria-label.',
    mixedLabel:
      'Text shown while mixed; also passed to triggerLabel. Required whenever mixed can be true; no built-in default.',
    disabled: 'Disables the field (the Input, or the trigger: the panel cannot open).',
    filter: 'Defaults to a case-insensitive substring match of the label or a text description.',
    emptyMessage: 'Shown when nothing matches.',
    listLabel:
      'aria-label of the listbox (e.g. "Search results"). Defaults to the aria-label prop (the field name); there is no built-in English fallback.',
    resultsLabel:
      'Builds the polite announcement while the list is open (e.g. n => `${n} results`). Required for a screen reader to hear the count; when omitted the region stays empty. No built-in default.',
    selected: 'Marks the first option as chosen while no value is set.',
    leading: 'ComboboxRow prop. The tile or icon before the row label.',
    shimmer:
      'ComboboxRow prop. The agent shimmer sweeps the label (an action that starts an agent flow).',
  },
  events: {
    onValueChange:
      'an option is chosen; inline mode: the input text becomes its label; popup mode: the panel closes and focus returns to the trigger',
    onInputValueChange: 'the user types',
    onOpenChange: 'the list or panel opens, or Escape, a choice or an outside press closes it',
    onSelect: 'a ComboboxRow is activated (ComboboxRow prop); the panel stays open',
  },
  docs: {
    keyboard: {
      'a–z': 'types into the search input and filters the list',
      ArrowDown:
        'inline: open the list if closed; highlight the next option (wraps). popup trigger: open the panel. DOM focus stays on the input; aria-activedescendant follows',
      ArrowUp: 'highlight the previous option',
      Home: 'inline: caret to start. popup: highlight the first option',
      End: 'popup: highlight the last option',
      Enter: 'choose the highlighted option',
      Escape:
        'inline: close the list; a second Escape clears the text. popup: close the panel and return focus to the trigger',
      Tab: 'inline: close the list and move on; popup: move from the search to the footer rows',
    },
    pointer: [
      'pressing the input opens the list when the text is not empty (inline); pressing the trigger toggles the panel (popup)',
      'hovering an option highlights it',
      'pressing an option chooses it (inline: fills the input with its label) and closes the list or panel',
      'pressing a footer row calls its onSelect; the panel stays open',
      'pressing outside closes it',
    ],
    a11yNotes: [
      'The search input carries role="combobox", aria-expanded, aria-controls (listbox id), aria-autocomplete="list" and aria-activedescendant; options need stable ids.',
      'Wrap in Field for the visible label; the listbox is labelled by it.',
      'Announce the number of results in a visually hidden polite region (“4 results”) built by resultsLabel. The listbox name is listLabel, else the aria-label prop. There is no fallback to "Results".',
      'The <mark> highlight is decorative; do not rely on it alone to show the match (the text is also in the input).',
      'popup mode: the trigger has aria-haspopup="dialog" and aria-expanded; the panel is a dialog labelled by popupLabel; the search inside is the combobox. Footer rows are buttons after the listbox, not options. Tiles, the check and the trigger sample are aria-hidden.',
      'No built-in English: triggerLabel, searchLabel, placeholder, listLabel, popupLabel, mixedLabel, emptyMessage, group labels and row text are supplied by your code.',
      'The footer row text uses text-tertiary under its shimmer; it must pass 4.5:1 on the raised surface. The shimmer only brightens it toward text.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'inspector-bindings',
  scope: 'studio',
  intent:
    'Show and edit which design tokens the selected properties are bound to, with unbind, a mixed state and a bind row.',
  keywords: ['token binding', 'variables', 'design tokens', 'linked styles', 'detach', 'styles'],
  pairs: ['alias-chain', 'badge', 'side-panel'],
  consider: [{ id: 'badge', when: 'a read-only token chip in a list or alias chain is enough' }],
  guidance: [
    'The selector calls onPick to open the token picker. Pass options instead to get a combobox per property.',
  ],
  category: 'inspector',
  props: {
    variant: 'Emphasis of the bound selectors.',
    radius: 'Card radius (radius token) of the rows and the add row. Unset keeps lg.',
    size: 'Sets the selector height and type (24 / caption, 28 / small, 32 / small, 40 / body), the row inline padding (4, 4, 6, 8), the block padding (6, 6, 8, 10), and the add row padding and type.',
    options:
      'InspectorBindingsRow prop. The selector becomes a Caustic Select over these options. It renders role combobox, aria-label selectorLabel, and a portal listbox bound to the Select height. The link glyph and swatch are its leading content, the chosen option label is its name, and the Select chevron is the chevron slot. group puts consecutive options under a SelectHeading. onPick is not used. SelectOption values cannot be empty, so use a sentinel value for an option such as a direct value.',
    value:
      'InspectorBindingsRow prop. The chosen option value. Omit it, or use binding mixed, to show the mixed state. No option is chosen then, and the name is mixedLabel.',
    placeholder:
      'InspectorBindingsRow prop. Shown while no option is chosen and the row is not mixed.',
    unbindDisabled:
      'InspectorBindingsRow prop. Disables Unbind only, for example on a locked selection. Use disabled to disable the selector too.',
    selectorLabel:
      'InspectorBindingsRow prop. The aria-label of the selector. It replaces the built-in "property, token" pattern, for example "Fill, color/accent/solid". Required, with no built-in pattern.',
    selectorAsChild:
      'InspectorBindingsRow prop. Renders the single child, for example a Select trigger with role combobox, with the selector styling in place of the built-in button. This works like PickerTrigger asChild. onPick is not used, because the child handles opening. The child should be a trigger-like element, such as a Popover trigger or a plain button, because its own children are replaced by the selector body. Do not pass a Select: its children are its options, and they would be replaced. For one combobox per property, use options.',
    disabled: 'InspectorBindingsRow prop. Disables the selector and Unbind of the row.',
    addDisabled: 'Disables the add row.',
    mixedLabel:
      'InspectorBindingsRow prop. The name of a mixed row, and the aria-label of its mixed badge. Required whenever binding can be mixed. There is no built-in default.',
    binding: 'InspectorBindingsRow prop. The binding state.',
    property: 'InspectorBindingsRow prop. The property label, for example "Fill".',
    icon: 'InspectorBindingsRow prop. Glyph of the property.',
    token: 'InspectorBindingsRow prop. Token path, or "Mixed tokens".',
    swatch: 'InspectorBindingsRow prop. Swatch for color tokens.',
    context: 'InspectorBindingsRow prop. One entry per fact in the context line.',
    count: 'InspectorBindingsRow prop. For a mixed row, the badge text, for example "3 / 5".',
    unbindLabel:
      'InspectorBindingsRow prop. The aria-label of the Unbind button, for example "Unbind Fill". Required, with no built-in default.',
    addLabel:
      'Label of the add row, for example "Bind a property". Required, with no built-in default.',
  },
  events: {
    onValueChange:
      'InspectorBindingsRow event. Fires when an option of the options selector is chosen. It does not fire while the row is disabled or read-only.',
    onUnbind: 'InspectorBindingsRow prop. Fires when Unbind is activated.',
    onPick:
      'InspectorBindingsRow prop. Fires when the selector is activated, so your code can open the token picker.',
    onAdd: 'Fires when the add row is activated.',
  },
  variants: {
    binding:
      'mixed: the selection uses several values. The selector gets a warning tint, and a count badge replaces Unbind.',
    variant:
      'Emphasis of the bound selectors. soft: soft 3 fill (default). solid: solid 9 fill, with the on text and glyphs (neutral uses ink). outline: border 6 edge, no fill. ghost: no fill or edge, tone glyphs only.',
    radius:
      'Corner radius token of the cards. The stack has no frame, so every row and the add row take it. Unset keeps lg.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through Unbind and the selector of every row, then the add row',
      'Enter / Space (selector)': 'opens the token picker (onPick)',
      'Enter / Space (Unbind, add)': 'unbinds / adds',
    },
    pointer: [
      'the selector opens the token picker; Unbind removes the binding; the add row opens the property chooser',
      'Unbind appears while the pointer is over its card (or focus is inside it)',
    ],
    a11yNotes: [
      'Each row is a labelled group ("Fill"). The selector\'s accessible name is the property plus the token ("Fill, color/accent/solid"), set through aria-label or aria-labelledby. The swatch alone never names a token.',
      'A mixed row says so in text ("Mixed tokens", "3 / 5") and in the context line ("3 of 5 layers use label/md, and 2 use literals"). The warning color is not the only signal.',
      'Unbind is an xs IconButton and needs an aria-label. Use "Unbind", or "Unbind Fill" when several rows are shown.',
    ],
  },
});

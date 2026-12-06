import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'stack-row',
  scope: 'studio',
  intent:
    'One line of a paint or effect stack: a swatch or icon, a name and detail, an optional opacity field, show and remove.',
  keywords: ['layer row', 'fill row', 'effect row', 'list item', 'property row'],
  pairs: ['property-stack', 'color-well', 'number-field'],
  consider: [
    { id: 'property-stack', when: 'building a whole fill or effects section' },
    { id: 'list', when: 'rows sit outside an inspector' },
  ],
  guidance: ['A hidden row stays dimmed but keeps its actions, so it can be shown again.'],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'Row emphasis: ghost = no fill until hover (default); soft = the muted row; outline = a 1px border edge; solid = a raised control row with the control edge.',
    radius: 'Row radius; unset keeps md.',
    shadow: 'Row elevation; unset is flat.',
    size: 'Row height and label type: xs control-lg / ui-xs, sm field-compact-sm / ui-sm, md field-compact-md 36 / ui-sm (default), lg field-compact-lg / ui-md.',
    hideLabel:
      'aria-label stem of the visibility action while the layer is visible (e.g. "Hide"); the existing suffix is appended. Required; no built-in default.',
    showLabel:
      'aria-label stem while the layer is hidden (e.g. "Show"). Required; no built-in default.',
    removeLabel:
      'aria-label stem of the remove action (e.g. "Remove"); the suffix is appended. Required; no built-in default.',
    moveUpLabel:
      'aria-label stem of the move-up action. Required whenever onMoveUp is given; no built-in default.',
    moveDownLabel:
      'aria-label stem of the move-down action. Required whenever onMoveDown is given; no built-in default.',
    onMoveUp:
      'Shows a chevron-up IconButton xs before the visibility action (always in the tab order, visible with the other actions). Omit to hide it.',
    onMoveDown: 'Shows a chevron-down IconButton xs after the move-up action.',
    moveUpDisabled:
      'The row is the first one: the move-up action is disabled (aria-disabled), not removed, so the actions do not shift.',
    moveDownDisabled: 'The row is the last one: the move-down action is disabled.',
    actions: 'When the actions are visible.',
    lead: 'Kind of the leading element.',
    leading: 'lead swatch: a ColorWell sm. lead icon: the icon drawn inside the tile.',
    title: 'Row name.',
    meta: 'Quiet detail after the title.',
    control:
      'Compact field in the third column: an Input or NumberField with variant outline, field size xs for the xs, sm and md rows, sm for the lg row. The column sets its height one step below the row (24, 24, 28, 32) and centres it.',
    hidden:
      'The layer is hidden: name, detail and icon take disabled.text, the paint swatch steps back to 64 %, and the visibility action shows eye-off ("Show").',
  },
  events: {
    onHiddenChange: 'the visibility action is pressed',
    onRemove: 'the remove action is pressed',
    onMoveUp: 'the move-up action is pressed',
    onMoveDown: 'the move-down action is pressed',
  },
  variants: {
    variant:
      'Row emphasis: ghost = no fill until hover (default); soft = the muted row; outline = a 1px border edge; solid = a raised control row with the control edge.',
    radius: 'Row radius; unset keeps md.',
    shadow: 'Row elevation; unset is flat.',
    lead: 'swatch = a ColorWell sm before the label (paints); icon = a 20px icon tile (effects).',
    actions:
      'hover = actions fade in on row hover or focus (always shown on a coarse pointer); always = actions are always shown (effects stack).',
  },
  docs: {
    keyboard: {
      Tab: 'control, visibility, remove (the actions become visible on focus)',
      Enter: 'activate the focused action',
    },
    pointer: [
      'hovering the row reveals its actions',
      'the visibility action toggles hidden; the row takes the disabled colour immediately',
      'remove deletes the layer',
    ],
    a11yNotes: [
      'The actions are in the tab order even while faded out; they become fully visible on focus (focus-within), so keyboard users never meet an invisible control.',
      "A hidden layer's name, detail and icon take disabled.text, which measures below 4.5:1 by design. The row and its actions stay operable.",
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'text-properties',
  scope: 'studio',
  intent:
    'The text section of an inspector: weight and size, line height, letter spacing, alignment, resizing and case.',
  keywords: [
    'typography',
    'font size',
    'line height',
    'letter spacing',
    'text align',
    'text style',
    'type settings',
  ],
  pairs: ['font-options', 'combobox', 'side-panel'],
  consider: [
    { id: 'font-options', when: 'editing variable axes and OpenType features' },
    { id: 'combobox', when: 'picking the font family, which sits above this section' },
  ],
  guidance: [
    'Pass the style run count; with several runs a notice says the controls apply to the whole layer.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant: 'Section container (see variants).',
    radius: 'Container corner by radius token.',
    size: 'Gap between the rows: 4 / 6 / 8 / 12px for xs / sm / md / lg. The controls inside keep their xs size.',
    invalid:
      'Fields your code marks as invalid, for example after it rejects a commit, or a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. The draft and value stay. This is separate from the rejection the part tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of your error or hint text for each field. Sets aria-describedby on the field input.',
    limits:
      'Per-field range and step from your code (for example, a size is 0 or more, and letter spacing steps 0.1). A typed value outside the range is a range error in release mode and is clamped on commit in live mode.',
    units:
      'The unit of line height and letter spacing: the number is in that unit, and the suffix reads % or px. The host app stores pixels.',
    clearable:
      'Applies to line height and letter spacing. A blank draft commits null (the automatic value) instead of an empty error. A null value shows labels.auto as the placeholder, not Mixed. Other numeric fields keep a blank as an empty draft.',
    weightOptions:
      'Renders the weight as a Select over these options (role combobox, aria-label labels.weight). Choosing one raises onFieldCommit and onValueChange with the option value. Without it, the weight is a button that raises onWeightClick.',
    showDetails:
      'true (default) shows the Details button. false hides it, so supply your own typography details trigger through children.',
    children:
      'Extra rows your code adds after the case row, for example a typography details popover, variable font, or OpenType controls. They are spaced by the same gap, are not covered by the field events, and render nothing by default.',
    value: 'Controlled text properties. lineHeight and letterSpacing are percentages.',
    defaultValue: 'Uncontrolled initial properties.',
    styleRuns: 'Number of style runs in the layer; the notice is shown when it is greater than 1.',
    disabled:
      'true disables every control; a record disables the named fields. The Details button is disabled only when disabled is true.',
    commitMode:
      'live (default): values commit as they change. release: every numeric field uses the NumberField value model, and each continuous gesture commits once.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never a substituted first value. A mixed weight shows the mixed text in the weight select; a mixed segment group has none selected (aria-checked false on every item).',
    labels:
      'Every text and accessible name; no English default. The example values: "Font weight", Size, "Line height", "Letter spacing", Align left, Align center, Align right, Justify, Top, Middle, Bottom, Fixed, Auto H, Auto W, Truncate, As typed, Uppercase, Lowercase, Title case with the samples Aa, AA, aa, Ab, Details, the notice "This text has N style runs. Changes apply to the whole layer." and Mixed.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). Your code takes the reservation for that field here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it, so your code keeps the reservation and the selection guard.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. Raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape, or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'The text of a numeric field changes. error is empty, syntax, or range. dirty is true while the text differs from the committed value. field names the field.',
    onPreviewChange:
      'Only with commitMode "release": a scrub or drag is in progress, and the value previews without a commit. The payload is null when the gesture ends or Escape cancels it. onValueChange follows once on release. Only size, line height, and letter spacing scrub.',
    onValueChange: 'any control commits',
    onWeightClick: 'The weight select is pressed. Your code opens the weight menu.',
    onDetailsClick:
      'The Details button is pressed. Your code opens the full typography details (FontOptions).',
  },
  variants: {
    variant:
      'Section container: ghost = none (the default; the inspector panel draws the surface); soft = neutral.well fill; outline = 1px border.subtle hairline; solid = surface.raised fill. The three containers pad 12px.',
    radius: 'Container corner. none (the default) gives square corners.',
  },
  docs: {
    keyboard: {
      Tab: 'weight, size, line height, letter spacing, alignment groups, resize, case, Details in reading order',
    },
    pointer: [
      'scrub a field label to change its value',
      'the segmented groups behave as radio groups: one active item each',
    ],
    a11yNotes: [
      'Icon-only segments need aria-labels (Align left, Align center, Align right, Justify; Top, Middle, Bottom); the case items use "As typed", "Uppercase", "Lowercase", "Title case" because Aa / AA / aa / Ab are not words.',
      'The notice has role="note"; it is informative, not an alert.',
    ],
  },
});

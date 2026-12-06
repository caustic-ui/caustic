import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'corner-radius',
  scope: 'studio',
  intent:
    'Edit the corner radius of a shape: one value, corner smoothing, and four independent corners behind a toggle.',
  keywords: ['border radius', 'rounded corners', 'squircle', 'smoothing', 'corner shape'],
  pairs: ['position-size', 'side-panel', 'stroke-editor'],
  consider: [{ id: 'number-field', when: 'a single radius value is all that is needed' }],
  guidance: [
    'Typing in the radius field sets all four corners. While the corners differ, set mixed.radius to true.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    smoothing:
      'false drops the smoothing field and the smoothing of the preview, for shapes that only have a radius; the radius field then takes the row with the toggle.',
    unit: 'Suffix of the radius and corner fields. Defaults to "px". Pass null for none.',
    size: 'Gap between stacked rows: xs 8, sm 12, md 14, lg 16. The number fields and the toggle keep their own control size.',
    invalid:
      'Fields the host app marks invalid, for example after a rejected commit or for a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. Its draft and value stay. Separate from a rejection the component tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of the error or hint text the host app sets for each field. Sets aria-describedby on the field input.',
    limits:
      'Min, max and step for each field, keyed by field name: radius, smoothing, tl, tr, bl, br. Radius and corner fields default to a minimum of 0. Smoothing defaults to 0 to 100. A typed value outside the range reports a range error in release mode and is clamped in live mode.',
    children:
      'Extra rows from the host app, appended after the corner grid and spaced by the same gap. Examples: polygon points, star inner radius, arcs, a details popover trigger, size limits, a transform matrix. They sit outside every field contract and render nothing by default.',
    value:
      'Controlled value. radius is the all-corners value; corners holds the four individual values.',
    defaultValue:
      'Uncontrolled initial value. Defaults to radius 16, smoothing 60, and corners tl 16, tr 16, bl 4, br 16.',
    independent: 'Controlled independent-corners state.',
    defaultIndependent: 'Uncontrolled initial state. Defaults to false.',
    preview: 'Shows the preview stage above the fields.',
    disabled: 'true disables every control; a record disables the named fields.',
    commitMode:
      'live (default): every step and scrub commits at once, and a typed value is clamped to its range on Enter or blur. release: every numeric field uses NumberField release mode, and each continuous gesture commits once.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed instead of a value. Text fields show it as the placeholder, and the toggle sets aria-pressed to "mixed". It never shows the first value instead.',
    labels:
      'Every accessible name and the mixed text. Required, with no built-in English text. Keys: radius, smoothing, topLeft, topRight, bottomLeft and bottomRight label the fields. independent labels the toggle. mixed is the placeholder for mixed values.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). The host app takes the field reservation here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it, so the host app keeps the reservation and the selection guard.',
    onFieldCommit:
      'Exactly one field commits (valid Enter or blur, release of a scrub, an arrow step, a discrete choice). Raised before onValueChange. The handler may return false to reject: the component keeps the draft, marks that field invalid until the next edit, Escape or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'a numeric field text changes. The payload follows NumberField: error is empty, syntax or range, and dirty is true while the text differs from the committed value. field names the field.',
    onPreviewChange:
      'commitMode release only: a scrub or drag gesture is in progress, with the value being previewed (not a commit); null when it ends or Escape cancels it. onValueChange follows once on release. The preview stage follows it, so the shape updates while scrubbing.',
    onValueChange: 'any field commits; changing radius sets all four corners to the same value',
    onIndependentChange: 'the toggle is pressed',
  },
  docs: {
    keyboard: {
      Tab: 'radius, smoothing, independent, then the four corner fields in DOM order',
      'ArrowUp / ArrowDown': 'step the focused field (Shift ×10)',
    },
    pointer: [
      'scrub any label horizontally',
      'pressing the independent toggle shows or hides the corner grid; the preview switches between one radius and four',
    ],
    a11yNotes: [
      'Each field has an aria-label; the glyphs are aria-hidden.',
      'The corner grid is added to the tab order only while shown.',
    ],
  },
});

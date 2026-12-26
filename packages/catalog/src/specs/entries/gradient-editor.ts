import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'gradient-editor',
  scope: 'studio',
  intent:
    'Edit a gradient on its preview: drag handles and stops, switch linear, radial or angular, set the angle, tune each stop.',
  keywords: [
    'color stops',
    'linear gradient',
    'radial gradient',
    'conic gradient',
    'angular',
    'gradient picker',
  ],
  pairs: ['color-picker', 'paint-well', 'property-stack', 'angle-dial'],
  consider: [{ id: 'color-picker', when: 'the paint is a single flat colour' }],
  guidance: ['Use commitMode "release" so a drag on the preview, strip or dial is one undo step.'],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'Style of every inner field (see variants). The same styles apply to NumberField and Input.',
    size: 'Gap between the gradient preview and the stop list: xs 8, sm 12, md 16, lg 20. The controls keep their own size.',
    invalid:
      'Fields your code marks as invalid, for example after it rejects a commit, or a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. The draft and value stay. This is separate from the rejection the part tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of your error or hint text for each field. Sets aria-describedby on the field input.',
    limits:
      'Per-field range and step from your code. A typed value outside the range is a range error in release mode and is clamped on commit in live mode.',
    showTypeSwitch:
      'true (default) shows the Linear / Radial / Angular switch. false hides it. Pick the paint type in a select above the editor instead; that select can also offer Diamond.',
    reorderStops:
      'true (default) re-sorts the stops by position after an edit. false keeps their order and clamps a stop position between its neighbors, so a stop index keeps identifying the same stop.',
    children:
      'Extra rows your code adds at the end of the stops column, after Start & end, spaced by the same gap. Examples: a details popover trigger, size limits, points, arcs, or a transform matrix. They are not covered by the field events, and they render nothing by default.',
    value:
      'Controlled gradient. start and end are percentages of the preview box; stops are position 0–100 and a CSS color.',
    defaultValue:
      'Uncontrolled initial gradient. The default is a linear gradient with three stops.',
    selected: 'Controlled index of the selected stop.',
    defaultSelected:
      'Uncontrolled selected stop index. Defaults to 1, the middle stop of the default gradient.',
    disabled:
      'true disables every control; a record disables the named fields (stops covers add and remove).',
    commitMode:
      'live (default): each step commits at once, including each step of a drag. release: every numeric field uses the NumberField value model, and each continuous gesture commits once. A handle, dot, strip handle, or dial drag previews while it runs and commits on release. In release mode, keyboard moves commit on each key press.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never a substituted first value. mixed.stops means the selected layers have different stop lists: the stop list shows one mixed row with labels.mixed, and the preview is the hatch of a mixed ColorWell until your code replaces it.',
    'aria-label':
      'GradientEditorStrip prop. Accessible name of the group of stops; the editor passes labels.stops. Unset, the group has no name.',
    stopLabel:
      'GradientEditorStrip prop. aria-label of a strip handle by index (1-based); the editor passes labels.stop. Required; no built-in default. GradientEditorStrip also takes selected (data-selected only, no visual mark), disabled, onSelectedChange, and these style props: tone / variant = the bar edge (outline 1px hairline, default; soft a 2px soft ring outside; ghost none; a hue takes its border 6 or soft 3), size = the bar height (xs 20, sm 24, md 26, lg 32; the handles keep their size), radius = strip and bar (default sm), shadow (default none).',
    stops:
      'GradientEditorStrip prop. Colour stops: position 0–100 (whole percent) and a CSS colour. The editor passes its stops (none while mixed).',
    onStopsChange:
      'GradientEditorStrip event. A stop is added by pressing the bar, or moved by drag or key.',
    labels:
      'Every text and accessible name of the part and of the parts it composes (GradientEditor.Strip stop names, AngleDial name and value text, the stop row paint wells and hex fields); no English default. The example values: "Gradient start, drag to move", "Gradient end, drag to set angle and length", Linear, Radial, Angular, Angle, "Rotate 90°", Flip, Stops, "Add stop", Stop N, Position, Color, "Remove stop", "Start & end", Start X, Start Y, End X, End Y, X1, Y1, X2, Y2, and radiusReadout "r 281px". The angle readout is a number followed by the degree sign.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). Your code takes the reservation for that field here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it, so your code keeps the reservation and the selection guard.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. Raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape, or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'The text of a numeric field changes. error is empty, syntax, or range. dirty is true while the text differs from the committed value. field names the field. For a stop row, the payload also carries index. The hex draft of a stop uses field stopColor, and value is the uppercase digits (a string).',
    onPreviewChange:
      'Only with commitMode "release": a scrub or drag is in progress, and the value previews without a commit. The payload is null when the gesture ends or Escape cancels it. onValueChange follows once on release. Applies to handle, dot, strip, and dial drags.',
    onValueChange:
      'A handle, a dot, the strip, the type switch, the angle controls, a stop row, or a Start & end field changes the gradient.',
    onSelectedChange: 'A stop is selected by its dot, strip handle, or row, or after an add.',
    onStopsChange:
      'GradientEditorStrip event: a stop is added by pressing the bar or moved by drag or keyboard',
  },
  docs: {
    keyboard: {
      'Arrow keys':
        'on a handle: move it 1 % (Shift: 10 %); on a strip stop: move it 1 % along the strip (Shift, PageUp / PageDown: 10 %; Home / End: 0 / 100 %)',
      Tab: 'handles, strip stops, type, dial, angle field, rotate, flip, add, rows, Start & end fields',
      Enter: 'on the summary: toggle the Start & end section',
    },
    pointer: [
      'drag the start or end handle; Shift snaps the axis angle to 15° steps (the other handle stays fixed)',
      'drag a diamond along the axis to move its stop; the position is rounded to whole percent and clamped to 0–100',
      'press the strip to add a white stop; stops can never be reduced below two (the remove buttons are disabled)',
      'the angle field, the dial and rotate rotate the end handle around the axis midpoint keeping its length; flip swaps start and end',
      'type: Linear = linear-gradient along the axis; Radial = circle with the axis length as radius at the start; Angular = conic from the axis angle at the start',
      'editing a row position or hex re-sorts and repaints; pressing a row selects its stop (also selected on the preview and the strip)',
    ],
    a11yNotes: [
      'Handles are sliders with arrow-key movement and a clear aria-label; their aria-valuetext reads the coordinates ("15 %, 50 %").',
      'The preview is illustrative: every value is also available as a labelled field (angle, positions, hex, start and end), so the pointer is never the only way to edit.',
      'The readout is aria-hidden; the angle field carries the value.',
      'The stop dots are 14px, below the 24px target; the rows and the strip handles are the larger targets.',
      'Each strip handle is role="slider" with aria-label "Stop 1", "Stop 2"…, aria-valuenow = position and aria-valuetext "52 %, #F4C26B". Handles are 18 × 22px, below 24px; the stop rows repeat every stop with fields.',
    ],
  },
});

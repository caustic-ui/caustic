import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'easing-curve',
  scope: 'studio',
  intent:
    'Edit a cubic-bezier easing by dragging handles on a graph, with the four cubic-bezier control point fields and the duration below it.',
  keywords: [
    'bezier',
    'timing function',
    'transition',
    'animation curve',
    'ease in out',
    'cubic-bezier',
    'motion',
  ],
  pairs: ['number-field', 'dialog'],
  consider: [],
  guidance: ['About 360px tall (a 280px graph and one field); it never scrolls itself.'],
  category: 'inspector',
  labelRequired: true,
  props: {
    size: 'Gap between the stacked rows: xs 8, sm 12, md 14, lg 16. The graph and the field keep their own size.',
    invalid:
      'Fields the host app marks invalid, for example after a rejected commit or for a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. Its draft and value stay. Separate from a rejection the component tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of the error or hint text the host app sets for each field. Sets aria-describedby on the field input.',
    limits:
      'Min, max and step for the duration field, passed to its NumberField. A min replaces the built-in minimum of 0. A typed value outside the range reports a range error in release mode and is clamped in live mode.',
    value: 'Controlled easing and duration in ms.',
    defaultValue: 'Uncontrolled initial value.',
    defaultBezier:
      'Initial control points as (x1, y1, x2, y2). Takes precedence over defaultValue.bezier. The example uses (0.2, 0.8, 0.2, 1).',
    disabled: 'true disables the handles and the field; a record disables the named parts.',
    commitMode:
      'live (default): every move is a commit. release: the duration field uses NumberField release mode, and each continuous gesture commits once. A handle drag previews while it moves and commits on release. Keyboard nudges commit per key press.',
    mixed:
      'Fields whose selection values differ. Each shows labels.mixed in place of a value and never shows the first value instead. A mixed bezier draws no handles and no curve. Dragging on the graph creates one curve for the whole selection.',
    labels:
      'Every accessible name and the mixed text. Required, with no built-in English text. Example values: "Easing curve", "Easing handle 1", "Easing handle 2", "Duration", "Mixed". handleValueText(x, y) gives text such as "x 0.2, y 0.8".',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label. The host app takes the field reservation here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it.',
    onFieldCommit:
      'Exactly one field commits (valid Enter or blur, release of a scrub, an arrow step). Raised before onValueChange. The handler may return false to reject: the component keeps the draft, marks that field invalid until the next edit, and does not raise onValueChange.',
    onDraftChange: 'the duration text changes. Same contract as NumberField onDraftChange.',
    onPreviewChange:
      'commitMode release only: a scrub or drag gesture is in progress, with the value being previewed (not a commit); null when it ends or Escape cancels it. onValueChange follows once on release.',
    onValueChange: 'a handle is dragged or nudged, or the duration commits',
  },
  docs: {
    keyboard: {
      Tab: 'handle 1, handle 2, x1, y1, x2, y2, duration',
      'Arrow keys': 'on a handle: move 0.01 (Shift: 0.1); y may reach −0.4 and 1.4',
      Home: 'on a handle: x 0',
      End: 'on a handle: x 1',
    },
    pointer: ['drag a handle; x stays within 0–1, y within −0.4 to 1.4'],
    a11yNotes: ['Handles are focusable with role="slider" and aria-valuetext "x 0.2, y 0.8".'],
  },
});

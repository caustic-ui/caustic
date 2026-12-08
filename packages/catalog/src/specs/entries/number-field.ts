import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'number-field',
  intent:
    'The value field for numbers: scrub the label, step with arrows, commit on Enter, with empty, locked, read-only and invalid states.',
  keywords: ['numeric input', 'scrubber', 'spinner', 'dimension', 'spin button'],
  pairs: ['side-panel', 'position-size', 'slider', 'field'],
  consider: [
    { id: 'slider', when: 'a bounded range is easier to judge by position than by number' },
    {
      id: 'number-stepper',
      when: 'a small quantity is changed with − and + buttons, as in a form',
    },
    { id: 'input', when: 'the digits are free text such as a phone number or an ID' },
  ],
  guidance: [
    'Use commitMode "release" in editors so one scrub or drag commits once and makes one undo step.',
    'Nothing shows around the number by default. Use suffix for a unit or symbol ("px", "%", "°", an icon) and prefix for leading content.',
    'When the values in a selection differ, pass value null and a placeholder. While a write is in flight, pass readOnly.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'Field emphasis: outline (default matte surface with subtle edge crispening on hover/focus), soft (recessed borderless fill), or ghost (bare inline field).',
    size: 'Field height: sm 32, md 36 (default), lg 40 (compact 28, 32, 36). Same sizes as Input. Text: sm and md are body (14/20), lg is prose; prefix and suffix icons scale with the field and center optically on the text line.',
    parse:
      'Replaces the format parser (text to value; null = syntax error). Blank text is handled before it (empty).',
    formatValue: 'Replaces the format formatter (value to text).',
    commitMode:
      'live (default): every arrow step and scrub step raises onValueChange, a typed value is clamped to min and max on Enter or blur, and unreadable text is dropped on blur. release: typed text is a draft; it commits only when it is valid (a number inside min and max) on Enter or blur, and an unreadable or out-of-range draft stays in the field, marks it invalid and is reported, never clamped or dropped. A scrub drag raises onPreviewChange while it moves and onValueChange once on release. An arrow step is a discrete commit in both modes.',
    disabled:
      'Disables the input and the scrub label: not focusable, disabled fill and text, no event. Differs from readOnly, which keeps focus and the text.',
    readOnly:
      'The input stays focusable and keeps its text and any draft, but no key, scrub or edit raises an event (data-readonly on the root, aria-readonly on the input). Differs from locked, which is not focusable.',
    value:
      'Controlled value. null is no value: the field is empty and shows the placeholder (a selection whose values differ passes null and its own placeholder text).',
    placeholder:
      'Text shown while the field is empty (for example the text of a mixed selection). No built-in default.',
    defaultValue: 'Uncontrolled initial value.',
    label: 'Optional scrub handle: a short label ("X", "W") or an icon.',
    prefix:
      'Leading content after the scrub label: an optically centered icon or short text such as "$". Nothing by default.',
    suffix:
      'Trailing content: a unit or symbol ("px", "%", "°"), an optically centered icon, or a clear button. Nothing by default; a percent field is suffix="%".',
    step: 'Step for arrows and scrub (Shift ×10, Alt ×0.1).',
    min: 'Lowest allowed value. See commitMode for how out-of-range values are handled.',
    max: 'Highest allowed value. See commitMode for how out-of-range values are handled.',
    locked:
      'The value is being edited elsewhere. Shows an inset fill and a dashed edge, and the input is not focusable.',
    invalid: 'Shows a danger edge. Not shown while disabled.',
  },
  events: {
    onScrubStart:
      'A pointer press on the scrub label starts, before any movement and also when the pointer never moves. Lets the host app take the field reservation on pointer down, as it does on focus. Not raised while the field is read-only, locked or disabled.',
    onDraftChange:
      'the text of the field changes by typing, paste or Escape, and when a commit clears it. value is the parsed number or null; error is empty (blank text on a field that has a value), syntax (not a finite number) or range (outside min and max; only in release mode, live clamps instead); dirty is true while the text differs from the committed value. A commit or Escape reports dirty false and error null. Blank text on an empty field (value null) is not an error: nothing is committed, and the report is error null with dirty false (the field keeps showing its placeholder).',
    onPreviewChange:
      'commitMode release only: a scrub drag moves the value (one step per 2px) without committing; null when the drag ends or Escape cancels it. onValueChange follows once, on release, when the value changed.',
    onValueChange: 'a step, scrub or committed edit changes the value',
  },
  variants: {
    variant:
      'Field emphasis, the same family as Input. outline (default): matte surface background with a quiet border-subtle resting edge crispening on hover/focus; soft: recessed borderless fill; ghost: bare inline field with fill-hover.',
  },
  docs: {
    keyboard: {
      ArrowUp: '+step',
      ArrowDown: '−step',
      'Shift+Arrow': '×10',
      Enter: 'commit',
      Escape: 'revert',
    },
    pointer: ['drag the label horizontally: one step per 2px'],
    a11yNotes: [
      'The scrub label is aria-hidden; give the input an aria-label. Inside a Field the input takes its id, description and name from the Field.',
      'aria-invalid is always written: "true" while the text is an invalid draft or invalid is set, "false" otherwise (the attribute is not removed), so a script can read the state either way.',
      'readOnly sets data-readonly on the root and keeps the input focusable (aria-readonly="true"); disabled uses the native disabled attribute.',
      'An invalid draft is not shown by color alone. The host app shows the reason as text next to the field (Field error, role=alert), using the onDraftChange payload.',
    ],
  },
});

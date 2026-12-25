import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'number-stepper',
  intent:
    'A numeric field with − and + buttons around a centred value, such as a form quantity or a zoom level. step sets what each press changes.',
  keywords: [
    'stepper',
    'quantity',
    'plus minus',
    'increment',
    'spinner',
    'zoom',
    'zoom level',
    'magnification',
    'scale',
  ],
  pairs: ['field', 'menu', 'button'],
  consider: [
    {
      id: 'number-field',
      when: 'the value is scrubbed or typed in an inspector and buttons are not needed (a percent there is suffix="%")',
    },
    { id: 'slider', when: 'the scale is set by dragging across a range' },
  ],
  guidance: [
    'Pass min and max so the button at the limit disables. Pass step for the amount of each press (5, 0.1, 0.25); decimals stay exact.',
    'For zoom, pass parsePercent and formatPercent as parse and formatValue, and name the buttons with decrementLabel and incrementLabel.',
    'For a selection whose values differ pass value null and a placeholder; for a write in flight pass readOnly.',
  ],
  category: 'inspector',
  jobs: ['enter-number'],
  labelRequired: true,
  props: {
    variant:
      'Field emphasis: soft (default, recessed fill), outline (matte field with a quiet edge), or ghost (bare inline field).',
    size: 'Field height: sm 32, md 36 (default), lg 40 (compact 28, 32, 36). − and + buttons square to the field height with optically centered icons scaling with size. Type: sm and md body (14/20), lg prose.',
    value: 'Controlled value.',
    defaultValue: 'Uncontrolled initial value. An empty stepper starts stepping from min.',
    step: 'What each − and + press (and each arrow key) adds or takes away: 1 by default, any positive number (5, 0.1, 0.25). A decimal step keeps exact decimals (0.1 + 0.2 reads 0.3) and the result stays inside min and max; the button at a limit is disabled. Shift ×10, Alt ×0.1 on the arrow keys.',
    min: 'Lower clamp; disables the decrement button at the limit.',
    max: 'Upper clamp; disables the increment button at the limit.',
    parse: 'Text to value (null = syntax error). parsePercent reads "64%" as 64.',
    formatValue: 'Value to text. formatPercent writes 64 as "64%".',
    commitMode:
      'live: a typed value is clamped on Enter or blur. release: typed text is a draft that is reported and never clamped or dropped.',
    disabled: 'Disables the input and the buttons: disabled fill, edge and text.',
    invalid: 'Danger edge; dropped while disabled.',
    decrementLabel:
      'aria-label of the minus button. Pass a translated or specific text (for example "Zoom out").',
    incrementLabel: 'aria-label of the plus button.',
  },
  events: {
    onValueChange: 'a button or arrow step, or a committed edit changes the value',
    onDraftChange:
      'the text changes by typing, paste or Escape, and when a commit clears it (as NumberField).',
  },
  variants: {
    variant:
      'Field emphasis. soft (default) = recessed fill, with one faint edge in dark; outline = matte surface face with a quiet border-subtle edge; ghost = bare inline field without border, for use inside a FloatingBar.',
  },
  docs: {
    keyboard: {
      ArrowUp: '+step',
      ArrowDown: '−step',
      'Shift+Arrow': '×10',
      Enter: 'commit',
      Escape: 'revert',
    },
    pointer: ['click a button: one step'],
    a11yNotes: [
      'The input is a spinbutton named by Field (or aria-label). The buttons are named by decrementLabel and incrementLabel (default Decrease and Increase) and stay out of the tab order: the arrow keys step.',
      'aria-invalid is always written: "true" while the text is an invalid draft or invalid is set, "false" otherwise.',
      'readOnly keeps the input focusable with readOnly and aria-readonly="true" and disables the step buttons; disabled uses the native disabled attribute.',
    ],
  },
});

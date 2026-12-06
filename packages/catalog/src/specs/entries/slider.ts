import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'slider',
  intent: 'Set a number on a range by dragging, or step through a few named levels.',
  keywords: [
    'range slider',
    'range input',
    'fader',
    'scrubber',
    'opacity slider',
    'hue slider',
    'step slider',
    'level picker',
    'effort',
  ],
  pairs: ['number-field', 'property-stack', 'section-header', 'color-picker'],
  consider: [
    { id: 'number-field', when: 'the exact value matters more than the feel of dragging' },
    { id: 'segmented-control', when: 'a few levels should all be readable as labels at once' },
    { id: 'channel-slider', when: 'it edits one channel of a colour inside a colour picker' },
  ],
  guidance: [
    'Pass label and field for an inspector row with a synced number field. Without them, the slider is the control alone.',
    'Gradient and alpha tracks show the sampled colour in the thumb; pass thumbColor for the current value.',
  ],
  category: 'form',
  labelRequired: true,
  props: {
    tone: 'Colour of the chosen amount: range, ruler line and knob, marks, the current dot, lit bars (neutral, the ink, by default).',
    variant: 'Track or discrete form (see variants).',
    radius:
      'Track corner (bars: the button corner). xs (the default) keeps the built-in corner; another value sets it.',
    size: 'Root height 12, 16, 20, 26 with thumb 10, 12, 16, 20 (xs, sm, md, lg); the bar is 2px at xs, 4px at sm and md, 6px at lg. The ruler is 30px at every size. Row: also the gap (8, 10, 10, 12) and the label type (ui-xs, hint, hint, ui-sm). Levels: the strip height. Dots: 6, 8, 10, 12px.',
    value: 'Controlled value (with levels: the level index).',
    defaultValue: 'Uncontrolled initial value; min by default (with levels: 0).',
    min: 'Lower bound.',
    max: 'Upper bound.',
    step: 'Keyboard and drag step. Shift+Arrow and PageUp/PageDown move ten steps.',
    gradient:
      'CSS gradient painted on the track for gradient and alpha, e.g. "linear-gradient(90deg, …)".',
    thumbColor:
      'CSS color shown inside the thumb for gradient and alpha; the color at the current value.',
    disabled: 'Disables the slider (and the field).',
    label:
      'Row label in the left column; with levels the caption in the header. A string label also names the slider and the field (aria-label wins for abbreviations such as L, C, H).',
    field:
      'Adds a NumberField after the slider, synced to the value. An object passes NumberField props (className, size, invalid…) through; value, bounds and the value model come from the Slider.',
    unit: 'Unit suffix in the field (%, °, px).',
    fieldScale: 'The field shows value / fieldScale (e.g. 100 shows 17 as 0.17 for OKLCH chroma).',
    mixedLabel:
      'Placeholder of the field and aria-valuetext of the thumb while mixed. Required whenever mixed can be true; no built-in default.',
    commitMode:
      'live (default): every slider move raises onValueChange. release: a drag raises onPreviewChange while it moves and onValueChange once on release (a keyboard step or a click on the track commits at once); the field follows the NumberField release contract (invalid text stays a draft).',
    levels:
      'Discrete mode: names of the levels, e.g. ["Low","Medium","High","Max"]. The value is the level index; the track snaps to it, draws one mark per level and the header shows the current name. Dots and bars use the names too; without levels they step min..max by step.',
    endLabels: 'Levels: captions under the track ends, e.g. ["Faster","Deeper"].',
  },
  events: {
    onValueChange: 'the value changes by drag, click on the track or keyboard',
    onValueCommit:
      'the user releases the thumb or finishes a keyboard step; a discrete level is chosen',
    onDraftChange:
      'the field text changes (NumberField contract); value is in slider units after fieldScale is applied',
    onPreviewChange:
      'commitMode release only: the slider is being dragged; the value in slider units, null when the drag ends',
    onClick: 'bars: the button is activated. Your code opens its menu; the value does not change.',
  },
  variants: {
    tone: 'Colour of the range, the ruler line and knob, the filled and current marks, the current dot and the lit bars (neutral, the ink, by default). The thumb stays the control thumb.',
    variant:
      'Track. solid (default) = neutral.track bar with the tone solid range. Continuous tracks: gradient = colour ramp, alpha = gradient over a checkerboard, ruler = tick marks with a line thumb. Discrete form: dots = a radio row of dots. Levels always draw on the solid bar.',
    radius:
      'Track corner. xs (the default) keeps the built-in corner of each track (xs bar, sm gradient / alpha, lg at lg, none ruler); another value sets it.',
  },
  docs: {
    keyboard: {
      ArrowRight: '+step (levels, dots: next level)',
      ArrowUp: '+step (levels, dots: next level)',
      ArrowLeft: '−step (levels, dots: previous level)',
      ArrowDown: '−step (levels, dots: previous level)',
      'Shift+Arrow': '±10 steps',
      PageUp: '+10 steps (levels: next level)',
      PageDown: '−10 steps (levels: previous level)',
      Home: 'min (levels: first level)',
      End: 'max (levels: last level)',
    },
    pointer: [
      'drag the thumb or press anywhere on the track to jump and drag',
      'the thumb face stays put on hover and scales to 1.5 while pressed (soft overshoot, 280ms in, 120ms out); a value bubble rises above it while pressed or keyboard-focused',
      'row: dragging the slider updates the field live; committing the field (Enter or blur) moves the slider and clamps to min and max',
      'levels: click or drag on the strip jumps to the nearest level and the fill follows with a spring',
      'dots: click a dot to choose it; bars: click calls onClick so your code can open its menu. The value does not change.',
    ],
    a11yNotes: [
      'The thumb has role=slider; give it aria-label (or aria-labelledby the row label). A string label names the slider and the field.',
      'The 12px sm thumb sits in a 16px root; extend the hit area with a transparent pseudo-element so the pointer target is at least 24px.',
      'Color alone must not be the only cue for the value: pair gradient sliders with a numeric field.',
      'Levels: the strip (control) has role=slider with aria-valuenow = level index, aria-valuetext = level name and a single tab stop.',
      'Dots: the root has role=radiogroup; each dot is role=radio with aria-label (its level name); the 10px dots extend their hit area to at least 24px.',
      'Bars: a button with aria-haspopup="menu"; its text names the level, the glyph is aria-hidden.',
    ],
  },
});

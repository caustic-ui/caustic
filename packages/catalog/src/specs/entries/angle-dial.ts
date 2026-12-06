import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'angle-dial',
  scope: 'studio',
  intent:
    'Set a direction or rotation by dragging a needle around a small dial, next to an angle field.',
  keywords: ['rotation knob', 'angle picker', 'direction', 'knob', 'gradient angle', 'degrees'],
  pairs: ['number-field', 'gradient-editor', 'icon-button'],
  consider: [
    { id: 'number-field', when: 'an exact typed angle is all that is needed' },
    { id: 'slider', when: 'the value is a bounded linear range rather than a direction' },
  ],
  guidance: [
    'It shows no number; put a NumberField with a ° unit beside it for the exact value.',
    '0° points up and angles grow clockwise, as in CSS gradients rather than math atan2.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    label: 'aria-label of the slider (e.g. "Angle"). Required; no built-in default.',
    valueText:
      'aria-valuetext (e.g. d => d + " degrees"). Without it the dial has no aria-valuetext.',
    value: 'Controlled angle in degrees, 0–359.',
    defaultValue: 'Uncontrolled initial angle.',
    step: 'Arrow step in degrees; Shift and PageUp / PageDown use 15 steps.',
    disabled: 'Disables the dial.',
    variant: 'Face emphasis.',
    radius: 'Face radius. Unset keeps full.',
    size: 'Dial sizes 24, 28, 32 and 40, with needles of 8, 8, 10 and 14px in the same order.',
  },
  events: {
    onValueChange: 'a drag or key changes the angle; the payload is an integer in 0–359',
    onValueCommit: 'the pointer is released or a key step ends',
  },
  variants: {
    variant:
      'The face: soft = neutral.well with the 1px border.default ring (with a tone, the tint of that tone); solid = an opaque surface (surface.base, or the tone soft); outline = a 1px tone border, no fill; ghost = no face, the needle alone.',
    radius: 'Face radius; default full (the circle).',
  },
  docs: {
    keyboard: {
      ArrowRight: '+step',
      ArrowUp: '+step',
      ArrowLeft: '−step',
      ArrowDown: '−step',
      'Shift+Arrow': '±15°',
      PageUp: '+15°',
      PageDown: '−15°',
      Home: '0°',
      End: '359°',
    },
    pointer: [
      'pressing on the dial points the needle at the pointer; dragging keeps following it (the angle wraps through 360°)',
      'the angle is measured clockwise from straight up',
    ],
    a11yNotes: [
      'role="slider" with aria-valuemin 0, aria-valuemax 359 and aria-label "Angle"; aria-valuetext like "90 degrees".',
      'The needle and hub are aria-hidden.',
    ],
  },
});

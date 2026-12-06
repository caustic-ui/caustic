import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'stroke-editor',
  scope: 'studio',
  intent:
    'Edit a stroke: its paint, weight and position, dash pattern and line cap, and independent widths per side.',
  keywords: ['border', 'outline', 'stroke width', 'dashed line', 'line cap', 'border width'],
  pairs: ['property-stack', 'paint-well', 'side-panel', 'corner-radius'],
  consider: [{ id: 'property-stack', when: 'a layer carries several stroke paints in a list' }],
  guidance: [
    'Stroke opacity and colour alpha are separate numbers; keep both apart in your model.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant: 'Section container (see variants).',
    radius: 'Container corner by radius token.',
    size: 'Gap between the three sections: 8 / 10 / 12 / 16px for xs / sm / md / lg; the rows inside a section keep 6px. The controls inside keep their xs size.',
    invalid:
      'Fields your code marks as invalid, for example after it rejects a commit, or a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. The draft and value stay. This is separate from the rejection the part tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of your error or hint text for each field. Sets aria-describedby on the field input.',
    limits:
      'Per-field range and step from your code. A typed value outside the range is a range error in release mode and is clamped on commit in live mode.',
    children:
      'Extra rows your code adds after the independent widths block, for example stroke geometry rows. They are spaced by the same gap, are not covered by the field events, and render nothing by default.',
    value: 'Controlled stroke.',
    defaultValue: 'Uncontrolled initial stroke.',
    disabled: 'true disables every control; a record disables the named fields.',
    commitMode:
      'live (default): values commit as they change. release: every numeric field uses the NumberField value model, and each continuous gesture commits once. The weight, dash, gap, and side fields and the color paint well follow the same release rules.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never a substituted first value.',
    labels:
      'Every text and accessible name of the part and of the PaintWell it composes (color); no English default. The example values: "Stroke color", "Stroke hex", "Opacity", Weight, In, Center, Out, "Stroke details", Dash, Gap, Butt cap, Round cap, Arrow cap, "Independent stroke widths", "Independent widths", Top, Left, Right, Bottom and the letters T, L, R, B.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). Your code takes the reservation for that field here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it, so your code keeps the reservation and the selection guard.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. Raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape, or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'The text of a numeric field changes. error is empty, syntax, or range. dirty is true while the text differs from the committed value. field names the field. The color paint well drafts are forwarded with field color and the PaintWell payload under draft. For dashPattern, the text is the comma list, value is number[] or null, and error is empty, syntax, or range (a negative length, or no length above 0).',
    onPreviewChange:
      'Only with commitMode "release": a scrub or drag is in progress, and the value previews without a commit. The payload is null when the gesture ends or Escape cancels it. onValueChange follows once on release.',
    onValueChange: 'any control commits; with independent off, weight is the single width',
    onDetailsClick: 'The details button is pressed.',
  },
  variants: {
    variant:
      'Section container: ghost = none (the default; the inspector panel draws the surface); soft = neutral.well fill; outline = 1px border.subtle hairline; solid = surface.raised fill. The three containers pad 12px.',
    radius: 'Container corner. none (the default) gives square corners.',
  },
  docs: {
    keyboard: {
      Tab: 'color, hex, opacity, weight, position, details, dash, gap, caps, join, layer opacity, miter limit, independent, side fields',
    },
    pointer: [
      'the dash and gap fields redraw the preview line live',
      'turning independent widths on shows the four side fields (values start from the weight); turning it off hides them',
    ],
    a11yNotes: [
      'The cap and position segments are radio groups; icon-only cap items need aria-labels (Butt cap, Round cap, Arrow cap).',
      'The side fields are labelled Top / Left / Right / Bottom; the box is decorative (aria-hidden).',
    ],
  },
});

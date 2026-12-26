import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'auto-layout',
  scope: 'studio',
  intent:
    'The auto-layout section of an inspector: flow, alignment, gap, distribution, wrap, padding, clip and grid tracks of a frame.',
  keywords: [
    'flexbox',
    'stack layout',
    'autolayout',
    'spacing',
    'padding',
    'gap',
    'frame layout',
    'layout grid',
  ],
  pairs: ['side-panel', 'position-size', 'constraints-control'],
  consider: [
    {
      id: 'alignment-pad',
      when: 'only the alignment pick is needed, not the whole layout section',
    },
    { id: 'grid-tracks', when: 'editing grid columns or rows outside a full layout section' },
  ],
  guidance: [
    'Place it inside an unframed inspector section. It brings no heading or panel frame of its own.',
    'Pass rows it does not cover (justify, direction, reverse order) as children.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    invalid:
      'Fields your code marks invalid, for example a bound value that the user must set on purpose. Sets aria-invalid="true", data-invalid and the danger edge on that field only. Its draft and value stay. This is separate from the rejections the part tracks itself through onFieldCommit returning false.',
    describedBy:
      'Id of the error or hint text for each field, set by your code (aria-describedby on the field input).',
    limits:
      'Range and step for each field, set by your code. For example, the gap field has a minimum of 0. A typed value outside the range is a draft error in release mode, and it is clamped in live mode.',
    children:
      'Extra rows from your code, added at the end of the controls column and spaced by the same gap. For example: alignment details, direction, include stroke, reverse order, line gap, a details popover trigger, size limits, points, arcs, or a transform matrix. They sit outside the field contract, so the field props and events do not apply to them. Nothing extra renders by default.',
    value:
      'Controlled layout. When flow is grid, and columnGap and rowGap are both present, they replace the single gap field with two fields: Column gap and Row gap. align is an AlignmentPad value, such as "middle-left". Padding always has four sides. The padding mode only decides how the fields edit it.',
    defaultValue:
      'Initial layout when uncontrolled. It defaults to a row aligned middle-left, with a gap of 8, packed distribution, no wrap, axes padding (12 vertical, 16 horizontal), clip on, and tracks 1fr, 240px and auto.',
    size: 'Spacing by size, from xs to lg. The column gap is 8, 12, 16 or 20. The stack gap inside each column is 6, 8, 12 or 16. The controls keep their own sizes.',
    preview: 'Shows a live preview above the tracks. Off by default. Docs and onboarding use it.',
    disabled:
      'true disables every control, for example for a selection that is not a container. A record disables the named fields. The keys paddingTop to paddingLeft also name the fields of the all and axes modes. Axes edits top and bottom, or left and right, together.',
    commitMode:
      'live (default): typed values are clamped on commit, and a scrub commits at every step. release: a typed value stays a reported draft and is never clamped or dropped, and a scrub commits once, on release. This applies to every numeric field of this part.',
    mixed:
      'Fields whose selected values differ. Each one shows labels.mixed instead of a value: text fields show it as a placeholder, toggles get aria-pressed "mixed", and selects show it as their value. A mixed field never shows a substituted first value. With a mixed paddingMode, the padding fields are mixed too.',
    labels:
      'Every text and accessible name of this part and of the parts it composes: AlignmentPad (pad, padCells), and GridTracks (tracksHeading, addTrack, and the three index functions). The library ships no English defaults, except the letters T, R, B and L of the four side fields (paddingTopShort, paddingRightShort, paddingBottomShort, paddingLeftShort). Example values used in the docs: Free, Horizontal, Vertical, Grid; Alignment; Gap; Packed, Space between; Wrap; Padding; All, Axes, Sides; Horizontal padding, Vertical padding; Clip content; Grid tracks; Add column; Track N; Mixed.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub starts on its label (NumberField onScrubStart). Your code should mark that field readOnly here, so outside writes wait. Not raised while the field is read-only or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in the field. Keep the field read-only, and block a selection change, while dirty is true.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. It is raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'Fires when the text of a numeric field changes. The payload has error (empty, syntax or range) and dirty (true while the text differs from the committed value). field names the field.',
    onPreviewChange:
      'commitMode release only: a scrub or drag gesture is in progress, with the value being previewed (not a commit). The value is null when the gesture ends or Escape cancels it. onValueChange follows once on release. Only the gap and padding fields scrub. The pad, the segments, the select, the switches and the track list are discrete.',
    onValueChange: 'Any control changes the layout. The payload is the whole value.',
  },
  docs: {
    keyboard: {
      Tab: 'flow, pad, gap, distribution, wrap, padding mode, padding fields, clip, track list in reading order',
      'ArrowDown / ArrowUp (open choice list)': 'move focus to the next / previous option (wraps)',
      Escape: 'closes an open choice list',
    },
    pointer: [
      'choosing a flow redraws the preview: Horizontal = flex row, Vertical = flex column, Grid = wrapping row, Free = absolutely positioned children',
      'the pad moves children along both axes: for a row the pad column sets justify-content and the pad row sets align-items; for a column they swap',
      'the gap field changes the preview gap live as it is typed',
    ],
    a11yNotes: [
      'Flow items need aria-labels (Free, Horizontal, Vertical, Grid); the padding mode items are text.',
      'The preview is decorative (aria-hidden).',
      'Every composed control keeps its own accessible name; the section needs a heading from the host panel.',
    ],
  },
});

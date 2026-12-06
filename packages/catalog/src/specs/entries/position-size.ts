import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'position-size',
  scope: 'studio',
  intent:
    'The geometry block of an inspector: X and Y, width and height with Fixed, Hug or Fill, ratio lock, rotation and flips.',
  keywords: [
    'transform',
    'dimensions',
    'coordinates',
    'frame size',
    'rotation',
    'resize',
    'hug contents',
    'fill container',
  ],
  pairs: ['side-panel', 'constraints-control', 'auto-layout', 'corner-radius'],
  consider: [
    { id: 'number-field', when: 'only one or two geometry values are needed outside an inspector' },
  ],
  guidance: [
    'A Hug or Fill dimension shows a number that layout computes. It is read-only unless you set derivedReadOnly to false.',
    'The section heading and its alignment buttons belong to the surrounding inspector section.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    invalid:
      'Fields the host app marks invalid, for example after a rejected commit or for a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. Its draft and value stay. Separate from a rejection the component tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of the error or hint text the host app sets for each field. Sets aria-describedby on the field input.',
    limits:
      'Min, max and step for each field, keyed by x, y, width, height or rotation. The component sets no limits by default. A typed value outside the range reports a range error in release mode and is clamped in live mode.',
    sizingModes:
      'The sizing modes the menu or select offers for each axis. The host app filters Hug and Fill per selection. The current mode is always listed. Default: all three. With a single mode the control is not interactive.',
    modeControl:
      'pill (default) shows the pill only for hug and fill. Pressing it opens the sizing menu and raises onModeOpen. select renders a Select trigger (role combobox, aria-label labels.widthSizing(mode) or labels.heightSizing(mode)) under the W and H field, always rendered, listing sizingModes. Choosing an option raises onModeChange and onFieldCommit. A mixed mode shows labels.mixed.',
    derivedReadOnly:
      'Hug and fill make the number read-only (default). false keeps it editable; typing then raises onFieldCommit, and the host app switches the mode to fixed.',
    children:
      'Extra rows from the host app, appended after the last row (flips and constraints) and spaced by the same gap. Examples: size limits, a constraints popover, a details popover trigger, a transform matrix. They sit outside every field contract and render nothing by default.',
    value:
      'Controlled geometry. null shows Mixed in that field (multi-selection with differing values).',
    defaultValue: 'Uncontrolled initial geometry.',
    widthMode:
      'Horizontal sizing. hug and fill show the pill and, while derivedReadOnly is true, make the field read-only (the number is then the computed size).',
    heightMode: 'Vertical sizing.',
    lockRatio: 'Aspect-ratio lock. While on, editing W changes H by the same ratio and vice versa.',
    flipX: 'Horizontal flip is on.',
    flipY: 'Vertical flip is on.',
    disabled:
      'true disables every control (a locked or mixed-type selection); a record disables the named fields only.',
    commitMode:
      'live (default): every step and scrub commits at once, and a typed value is clamped to its range on Enter or blur. release: every numeric field uses NumberField release mode, and each continuous gesture commits once.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never shows the first value instead. A null in value is the same as mixed for that number.',
    labels:
      'Every text and accessible name. Required, with no built-in English text. x, y, width, height and rotation are the aria-labels. xShort, yShort, widthShort and heightShort are the scrub letters ("X", "Y", "W", "H"). flipXShort and flipYShort are the chip text ("H", "V"). mode is the pill text. widthSizing and heightSizing give the aria-label of a pill (for example "Width sizing: Fill"). mixed is the mixed placeholder.',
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
      'commitMode release only: a scrub or drag gesture is in progress, with the value being previewed (not a commit); null when it ends or Escape cancels it. onValueChange follows once on release. With lockRatio the paired size field changes in the same payload.',
    onValueChange:
      'a field is stepped, scrubbed or committed; with lockRatio the paired size field changes in the same payload',
    onModeChange: 'a sizing mode is chosen from the menu or the select',
    onModeOpen: 'a sizing-mode pill is pressed; the sizing menu opens',
    onLockChange: 'the lock is toggled',
    onFlipChange: 'a flip chip is toggled',
    onConstraintsClick: 'the constraints button is pressed',
  },
  docs: {
    keyboard: {
      Tab: 'moves through X, Y, rotation, W, mode, H, mode, lock, flips, constraints in reading order',
      'ArrowUp / ArrowDown': 'step the focused field (Shift ×10), as NumberField',
    },
    pointer: [
      'drag a scrub label (X, Y, W, H, rotation) horizontally to change the value, one step per 2px',
      'pressing a mode pill opens the sizing menu below the field: Fixed width, Hug contents, Fill container (the current one is selected and Fixed shows its number), then Add min width…',
      'with the lock on, changing W or H keeps the width : height ratio',
    ],
    a11yNotes: [
      'Each NumberField has its own aria-label (X, Y, Width, Height, Rotation); the scrub labels are aria-hidden.',
      'The mode pill is a button named "Width sizing: Fill" / "Height sizing: Hug".',
      'Flip chips need aria-labels ("Flip horizontal", "Flip vertical"): the visible "H" and "V" are abbreviations.',
    ],
  },
});

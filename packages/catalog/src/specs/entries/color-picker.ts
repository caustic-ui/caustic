import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'color-picker',
  scope: 'studio',
  intent:
    'Pick one paint in a popover: a saturation and brightness plane, hue and alpha, eyedropper, hex fields and page swatches.',
  keywords: [
    'colour picker',
    'color chooser',
    'eyedropper',
    'swatches',
    'hsv',
    'paint picker',
    'fill picker',
  ],
  pairs: ['color-well', 'paint-well', 'gradient-editor', 'popover'],
  consider: [
    { id: 'channel-slider', when: 'a token colour is tuned precisely, channel by channel' },
    { id: 'gradient-editor', when: 'the paint is a gradient rather than a flat colour' },
  ],
  guidance: [
    'Open it from a ColorWell or PaintWell; inside a popover of your own use embedded so the chrome does not stack.',
    'Use commitMode "release" so one drag on the plane or a slider is one undo step.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'The picker surface. solid (default for the dialog) = the thick floating material with its elevation; outline = surface.base with a border.default inset hairline; soft = neutral.track; ghost = no surface (the default when embedded).',
    radius: 'Corner radius token of the dialog. Default 2xl.',
    shadow:
      'Elevation: on the solid material it sets the material shadow (glass-shadow), on the other variants the elevation shadow. Default 4 (the dialog); none flattens it.',
    size: 'Body padding and gaps: xs 6px, sm 8px, md 10px, lg 12px (an embedded picker keeps no body padding, only the gaps). The width is always 268px (size-color-picker-w), or the column width when embedded.',
    invalid:
      'Fields your code marks as invalid, for example after it rejects a commit, or a bound value that needs an explicit local edit. Sets aria-invalid="true", data-invalid and the danger edge on that field only. The draft and value stay. This is separate from the rejection the part tracks itself when onFieldCommit returns false.',
    describedBy:
      'The id of your error or hint text for each field. Sets aria-describedby on the field input.',
    embedded:
      'Renders the picker content inline, in the normal flow of the surface around it, instead of as a floating dialog. No glass, radius, shadow or fixed width: it fills its container. Uses the role group, labelled by labels.dialog, instead of dialog. No header with the tabs and close button, no focus move on mount, and no Escape handling. Default false.',
    sections:
      'Which blocks render. The dialog shows all but hsv by default; embedded shows plane, hue, alpha, and fields by default. hsv adds three NumberFields H, S and V (0 to 360, 0 to 100, 0 to 100) under the hex row (labels.hsv). The order is fixed.',
    commitMode:
      'live (default): each drag step commits at once. release: every numeric field uses the NumberField value model, and each continuous gesture commits once. The plane, hue, and alpha sliders preview while dragging and commit on release. The hex and alpha fields are drafts. A swatch, a paint type, a tab, and the eyedropper commit at once.',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never a substituted first value. A mixed plane draws no thumb; mixed hex and alpha show the mixed text; the preview shows the hatch of a mixed ColorWell.',
    disabled:
      'true disables every control; a record disables the named parts (for example paintType while the paint type cannot change).',
    labels:
      'Every text and accessible name of the part and of its parts (the ColorPicker.Plane label and valueText); no English default. The example values: "Color picker", Custom, Tokens, Close, Solid, Linear, Radial, Angular, Diamond, Image, "Saturation and brightness", Eyedropper, Hue, Alpha, Hex, "On this page", "Add swatch", Mixed. The swatch labels already come from swatches[].label.',
    value:
      'Controlled color: hue 0–360, saturation and brightness 0–1, alpha 0–1. null is a mixed selection (no thumb, mixed hex and alpha, hatched preview); the first change sets a value for the whole selection.',
    defaultValue:
      'Uncontrolled initial color. Defaults to hue 22, saturation 0.72, brightness 0.89, alpha 1.',
    paintType: 'Selected paint type. When omitted, no type is selected. The examples pass "solid".',
    swatches: 'Colors used on the page, shown in the footer strip.',
    mode: 'Header tab: custom or tokens. Defaults to custom. The picker draws no body for the Tokens tab, except when embedded.',
    label:
      'ColorPickerPlane prop. aria-label of the plane thumb (the picker passes labels.plane, "Saturation and brightness"). Required; no built-in default. ColorPickerPlane also takes value / defaultValue ({ s: number; v: number }, both 0–1), disabled, onValueChange, and these style props: variant = the frame (outline, the default, 1px inset edge; solid 2px; soft a 3px mat; ghost none), tone = the frame colour (neutral = swatch.edge; a hue its border 6, graphic 8 or soft 3), size = the thumb (xs 12, sm 14, md 16, lg 20; one step larger while dragging), radius (default xl), shadow (default none). The plane height stays size-color-plane-h.',
    valueText:
      'ColorPickerPlane prop. aria-valuetext from the rounded percentages (the picker passes labels.planeValueText, or labels.mixed while the plane is mixed). Without it the thumb has no aria-valuetext.',
    hue: 'ColorPickerPlane prop. Hue in degrees (0–360); set as --plane-color (hsl(hue 100% 50%)).',
    pickedColor:
      'ColorPickerPlane prop. CSS colour at the current value, painted inside the thumb (--plane-picked).',
    items:
      'ColorPickerSwatches prop. The swatches; the picker passes swatches plus the ones added with the add button. color is any CSS colour (a hex or a var(--cs-…) token colour) set as --swatch; label is the aria-label. ColorPickerSwatches also takes value / defaultValue (the picked id), onValueChange, and these style props: tone = the token dot (default accent), variant = outline (hairline swatches, default) / solid (bare colour) / soft (hairline swatches on a neutral.well tray, 6px padding, md corners) / ghost (hairline only under the pointer), size = the gap (4 / 4 / 6 / 8px), radius = the swatch corner (default sm), shadow = the tray elevation (default none). Selection is the check alone in every variant.',
    columns: 'ColorPickerSwatches prop. Grid columns; the picker uses 9.',
    onValueCommit:
      'ColorPickerPlane event, not a picker prop. Fires when the pointer is released or a key step ends on the plane. The picker uses it to end a release-mode drag.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). Your code takes the reservation for that field here. Not raised while the field is reserved or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in it, so your code keeps the reservation and the selection guard.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. Raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape, or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'The text of a numeric field changes. error is empty, syntax, or range. dirty is true while the text differs from the committed value. field names the field. For hex, value is the uppercase digits (a string).',
    onPreviewChange:
      'Only with commitMode "release": a drag is in progress, and the value previews without a commit. The payload is null when the drag ends or Escape cancels it. onValueChange follows once on release. Applies to plane, hue, and alpha drags and the eyedropper pick.',
    onValueChange:
      'the plane, a slider, the hex field, the alpha field, a swatch or the eyedropper changes the color',
    onPaintTypeChange: 'a paint type is chosen',
    onModeChange: 'a header tab is chosen',
    onClose: 'the close button is pressed or Escape',
    onOpenChange: 'ColorPickerPopover event: popover open state changes',
    onValueCommit:
      'ColorPickerPlane event: fires when the pointer is released or a key step ends on the plane',
  },
  variants: {
    variant:
      'The picker surface. solid (default for the dialog) = the thick floating material with its elevation; outline = surface.base with a border.default inset hairline; soft = neutral.track; ghost = no surface (the default when embedded).',
    radius: 'Corner radius token of the dialog. Default 2xl.',
    shadow:
      'Elevation: on the solid material it sets the material shadow (glass-shadow), on the other variants the elevation shadow. Default 4 (the dialog); none flattens it.',
  },
  docs: {
    keyboard: {
      Escape: 'close',
      Tab: 'tabs, close, paint types, plane thumb, eyedropper, hue, alpha, format, hex, alpha field, add, swatches (roving tabindex: the picked swatch, then out)',
      'Arrow keys':
        'on the types row: previous / next type; on the plane thumb: Right / Left saturation ±1 %, Up / Down brightness ±1 % (Shift: 10 %), Home / End saturation 0 / 100 %; on the swatches: previous / next swatch, picking it; on the sliders: see Slider',
    },
    pointer: [
      'the plane, hue and alpha move the color live; hex and alpha fields update with them unless focused',
      'typing a hex of 6 digits recolors the plane and sliders; typing an alpha percentage moves the alpha slider',
      'pressing a swatch loads its color (a token swatch loads its resolved color)',
      'the eyedropper samples a color from the screen (browser EyeDropper API); it is disabled where the API is missing',
    ],
    a11yNotes: [
      'The popover has aria-label "Color picker" and moves focus to the first control when it opens; Escape returns it to the ColorWell.',
      'Paint types are a radio group (arrow keys); each button is labelled by its name because the glyph is decorative.',
      'The plane and sliders have their own slider semantics; the hex and alpha fields repeat the value as text.',
      'The plane thumb is role="slider" with aria-label "Saturation and brightness" and aria-valuetext like "Saturation 95 %, brightness 89 %".',
      'Every swatch needs an aria-label with the colour or token name; the token dot is not announced, so token labels should say it ("accent token"). Swatches are about 22px at 9 columns, just under 24px; the 6px gaps keep them apart. The check is decorative; aria-checked carries the state.',
    ],
  },
});

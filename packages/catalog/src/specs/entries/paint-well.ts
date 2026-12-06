import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'paint-well',
  scope: 'studio',
  intent:
    'One solid paint in a row: a color swatch, its hex digits and alpha, with token-bound, mixed and invalid looks.',
  keywords: ['fill', 'fill color', 'color row', 'solid paint', 'color field', 'opacity'],
  pairs: ['color-picker', 'property-stack', 'stroke-editor'],
  consider: [
    { id: 'property-stack', when: 'a layer has several paints with order and visibility' },
    { id: 'color-well', when: 'only the swatch is needed' },
  ],
  guidance: [
    'Alpha here is the color alpha. Layer or paint opacity belongs to PropertyStack or StrokeEditor.',
    'Pressing the well asks your code to open the color picker. The component does not open one itself.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'ghost (default) is the bare row. solid is a raised surface panel with a subtle hairline. soft is a muted surface panel with no edge. outline has no fill and a border edge. Every panel insets the row by 6px.',
    radius: 'Corner radius of the row panel, by radius token. Default none (a bare row).',
    size: 'Row height: xs 32, sm 36, md 40, lg 44 (the Input heights). The hex Input and the alpha NumberField use the same size and type step: xs 12px medium, sm and md 13px, lg 15px, all in the sans face, with the hex text uppercase. The swatch is 16, 20, 20, 24px. The Detach button stays xs, except at lg, where it is sm.',
    describedBy:
      'Id of the error or hint text for each field, set by your code (aria-describedby on the field input).',
    anchor:
      'Where the Popover trigger props go when this part is the Popover anchor (through Radix Slot): aria-expanded, aria-haspopup, aria-controls, data-state, onClick, onKeyDown and ref. row (default) puts them on the root. well puts them on the well button only, so the hex and alpha fields stay outside the trigger. Your code keeps its own popover, close guard and read-only state.',
    detachable:
      'false hides Detach on a bound row. The bound chip and the resolved color stay, and the paint stays read-only until your code turns on local editing.',
    tokenLabel:
      'Text of the bound chip. Defaults to the token path. Pass the resolved hex so that a bound paint reads like a literal one.',
    labels:
      'All accessible names and the mixed text of the row. The library ships no English defaults. well, hex and alpha are the aria-labels, for example "Fill color", "Fill hex" and "Fill opacity". Your code adds the property name to them. detach is the Detach button name. mixed is the placeholder of the hex and alpha fields while the value is mixed.',
    value: 'Controlled paint: hex digits without #, and alpha from 0 to 100.',
    defaultValue: 'Initial paint, when uncontrolled.',
    token: 'Token path the paint is bound to. Shows the bound chip and Detach.',
    tokenColor:
      'CSS color of the bound token, for example "var(--cs-color-surface-inverse)", painted in the well while bound.',
    mixed:
      'Differing paints in the selection. true marks the well, hex and alpha. A record marks only the named parts, for example a differing hex with the same alpha.',
    invalid:
      'true marks the hex field. A valid hex has 3, 4, 6 or 8 digits. A record marks only the named field, with aria-invalid, data-invalid and the danger edge on that field.',
    message: 'Error text for an invalid row.',
    disabled:
      'true disables the row. A record disables only the named parts. Disabled changes the color, not the opacity. The well keeps the paint and takes the disabled.border edge (ColorWell aria-disabled). The hex and alpha fields take disabled.fill and disabled.text.',
    commitMode:
      'live (default): typed values are clamped on commit, and a scrub commits at every step. release: a typed value stays a reported draft and is never clamped or dropped, and a scrub commits once, on release. The hex field keeps an invalid draft and reports it. The alpha field follows NumberField.',
    invalidMessage:
      'Message shown under the row while the hex draft is invalid in commitMode release. It appears in danger.text and is linked to the hex input with aria-describedby. message is the error text shown when your code sets invalid. invalidMessage follows the draft state itself, so your code does not need to track it.',
  },
  events: {
    onFieldFocus:
      'Focus enters a field, or a scrub or drag starts on its label (NumberField onScrubStart). Your code should mark that field readOnly here, so outside writes wait. Not raised while the field is read-only or disabled.',
    onFieldBlur:
      'Focus leaves a field after its commit decision. dirty is true while an invalid or uncommitted draft stays in the field. Keep the field read-only, and block a selection change, while dirty is true.',
    onFieldCommit:
      'Exactly one field commits: a valid Enter or blur, the release of a scrub, an arrow step, or a discrete choice. It is raised before onValueChange. The handler may return false to reject. The part then keeps the draft, marks that field invalid until the next edit, Escape or a new value prop, shows the value prop again for a discrete control, and does not raise onValueChange.',
    onDraftChange:
      'Fires when the hex or alpha text changes. value is the uppercase digits for hex, and the number for alpha. Block a selection change while any draft is invalid or dirty.',
    onPreviewChange:
      'commitMode release only: a scrub or drag is in progress, with the value being previewed. It is not a commit. The value is null when the gesture ends or Escape cancels it. onValueChange follows once on release. Only the alpha scrub previews.',
    onValueChange: 'Hex or alpha commits a valid value.',
    onWellClick: 'The well is pressed. Your code opens the color picker.',
    onDetach: 'Detach is pressed on a bound row.',
  },
  variants: {
    variant:
      'ghost (default) is the bare row. solid is a raised surface panel with a subtle hairline. soft is a muted surface panel with no edge. outline has no fill and a border edge. Every panel insets the row by 6px.',
    radius: 'Corner radius of the row panel, by radius token. Default none (a bare row).',
  },
  docs: {
    keyboard: {
      Tab: 'well, hex, alpha. When bound, the token chip is not a field, so the order is well, then Detach.',
      Enter: 'commits the focused field, or opens the picker from the well',
    },
    pointer: [
      'pressing the well asks your code to open the color picker',
      'bound: press Detach to turn the token paint into the literal color it resolves to',
    ],
    a11yNotes: [
      'Hex and alpha need aria-labels: "Hex" and "Alpha", or the property name, such as "Stroke color", "Shadow color" or "Shadow opacity". The well takes its own label, such as "Fill color".',
      'The invalid message is linked to the hex input with aria-describedby.',
    ],
  },
});

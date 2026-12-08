import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'input',
  intent:
    'Enter or edit one line of text, optionally with a prefix, a suffix or attached add-on segments.',
  keywords: [
    'text field',
    'text box',
    'textfield',
    'search field',
    'url field',
    'input group',
    'email field',
    'hex code',
    'color code',
    'hex color',
  ],
  pairs: ['field', 'button', 'icon-button', 'kbd'],
  consider: [
    { id: 'textarea', when: 'the text may run longer than one line' },
    { id: 'number-field', when: 'the value is a number with a unit, steps or scrubbing' },
    { id: 'combobox', when: 'the text should be matched against a list of suggestions' },
    { id: 'paint-well', when: 'the hex sits with a swatch and alpha in a fill row' },
  ],
  guidance: [
    'Put the label, hint and error in a Field around it; the input itself shows one danger edge only.',
    'For a hex colour use prefix="#" (or a swatch) with uppercase digits; the useHexInput hook holds the draft and commit.',
  ],
  category: 'form',
  labelRequired: true,
  props: {
    size: 'Field height: sm 32, md 36 (default), lg 40 (field-sm, field-md, field-lg; under compact density: 28, 32, 36). Under data-density="desktop" heights step to sm 28, md 32, lg 40.',
    variant:
      'Field emphasis: outline (default matte field with quiet border-subtle edge crispening on hover/focus), soft (recessed borderless fill), or ghost (bare inline field). Unset inside a Field = the Field variant.',
    prefix: 'Leading content.',
    suffix: 'Trailing content.',
    addons:
      'Add-on mode: prefix and suffix become full-height segments set off by a 1px border-subtle divider, sharing the field fill. For a fixed scheme, host or unit the user must not retype; plain prefix / suffix stay light inline adornments. Add-ons match the field size padding and text role.',
    invalid:
      'Danger edge; also taken from an enclosing Field with an error. Dropped while disabled.',
    disabled: 'Disables the control.',
    readOnly: 'Inset fill, secondary text.',
    value: 'Controlled value (native).',
    defaultValue: 'Uncontrolled initial value (native).',
  },
  events: {
    onValueChange: 'the text changes',
  },
  variants: {
    variant:
      'Emphasis (default = outline). outline = matte surface fill with a quiet 1px border-subtle resting edge that crisps to border on hover/focus; soft = recessed borderless fill with no hairline edge; ghost = bare inline field with fill-hover.',
  },
  docs: {
    pointer: ['pressing anywhere in the container focuses the control'],
    a11yNotes: [
      'Wrap in Field for the label, hint and error wiring (htmlFor, aria-describedby).',
      'Add-ons are decorative context for the label; repeat their meaning in the Field label or hint when it matters (“Custom domain”).',
    ],
  },
});

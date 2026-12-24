import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'picker-trigger',
  intent:
    'A field-looking button that shows the current value and opens a picker, menu or popover.',
  keywords: [
    'dropdown button',
    'select trigger',
    'menu button',
    'dropdown field',
    'inspector select',
    'popup button',
  ],
  pairs: ['popover', 'menu', 'field', 'calendar'],
  consider: [
    { id: 'select', when: 'you need a list of values with the listbox built in' },
    { id: 'combobox', when: 'the list is long enough to search' },
    { id: 'button', when: 'pressing it runs an action rather than choosing a value' },
  ],
  guidance: [
    'It has no popup logic: pass aria-haspopup, aria-expanded and the open handler, or use asChild under a trigger.',
    'Use soft (default) for form fields and ghost for inline triggers; bare is for Select/Combobox wrappers.',
  ],
  category: 'form',
  labelRequired: true,
  props: {
    variant:
      'soft (default) = recessed fill, with one faint edge in dark; outline = matte surface with a quiet border-subtle edge; ghost = bare inline trigger with fill-hover; bare = unstyled hook used by Select and Combobox.',
    radius: 'Corner radius of the field by radius token. Defaults to md.',
    size: 'Field height, inline padding and type: sm 32, md 36 (default), lg 40 (compact 28, 32, 36).',
    leading:
      'Slot before the value: any icon or chip. The box is one text line high and centres its content.',
    trailing:
      'Slot after the value: any icon, a quiet detail, or both. There is no built-in chevron; pass <PickerTriggerChevron kind="select | dropdown" /> for the usual chevron.',
    placeholder: 'Shown, in the placeholder color, when there are no children.',
    open: 'Mirrors the popup state; sets aria-expanded and data-state="open".',
    invalid:
      'Danger border-strong edge; also taken from an enclosing Field with an error. Dropped while disabled.',
    disabled: 'Native disabled.',
    asChild: 'Render the child element (a Radix Trigger) with trigger styling.',
    children: 'The value text.',
  },
  events: {
    onClick: 'activated by pointer, Enter or Space, and not disabled',
  },
  variants: {
    variant:
      'soft (default) = recessed fill, with one faint edge in dark; outline = matte surface fill with a quiet border-subtle resting edge; ghost = bare inline trigger with fill-hover; bare = unstyled hook for Select and Combobox.',
    radius: 'Corner radius of the field by radius token. Defaults to md.',
  },
  docs: {
    keyboard: {
      Enter: 'activate',
      Space: 'activate',
    },
    pointer: ['pressing anywhere in the box activates it; the box is a single hit target'],
    a11yNotes: [
      'Wrap in Field so the label, hint and error are wired (aria-labelledby / aria-describedby).',
      'The trailing slot and a leading icon are aria-hidden.',
      'A trigger has no caret, so keyboard focus draws the 2px focus band over the edge of the box, as on a button. While its panel is open the box shows the quiet edge and halo of a field.',
    ],
  },
});

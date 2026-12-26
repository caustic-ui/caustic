import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'tag-input',
  intent:
    'Enter a list of short free values as removable tags, such as keywords or email addresses.',
  keywords: [
    'tags',
    'token input',
    'chips input',
    'multi-value',
    'recipients',
    'labels',
    'keywords field',
  ],
  pairs: ['field', 'chip', 'button'],
  consider: [
    { id: 'combobox', when: 'values come from a fixed list rather than free text' },
    { id: 'badge', when: 'the tags are only shown, not edited' },
  ],
  guidance: ['Say in the Field hint what the tags are used for.'],
  category: 'form',
  jobs: ['enter-text'],
  labelRequired: true,
  props: {
    value: 'Controlled tags.',
    defaultValue: 'Uncontrolled initial tags.',
    placeholder: 'Placeholder of the control; shown only while it is empty (text-placeholder).',
    delimiters: 'Keys that commit the typed text as a tag.',
    allowDuplicates: 'When false, adding an existing tag is ignored.',
    invalid:
      'Danger edge (danger-edge); also taken from an enclosing Field with an error. Dropped while disabled.',
    disabled:
      'Disables the control and the remove buttons; disabled face, edge and text. The tags take text-disabled and a border-subtle edge, the remove glyph included.',
    removeLabel:
      'Accessible name of the remove button of a tag; the tag is appended. Default "Remove".',
    addedLabel: 'Live message after tags are added, from the list of added tags.',
    removedLabel: 'Live message after a tag is removed, from the tag.',
    variant: 'Field face (see variants).',
    radius: 'Field corner by radius token.',
    gap: 'Space between the tags (see variants).',
    size: 'Minimum height: sm 32 (field-sm), md 36 (field-md, default), lg 40 (field-lg). Padding steps with size; inner input height uses control-sm (24px at sm/md) or control-md (28px at lg) matching inner Chip heights so adding tags never shifts field height.',
  },
  events: {
    onValueChange: 'a tag is added or removed',
  },
  variants: {
    variant:
      'The field face. soft (default) = recessed fill, with one faint edge in dark; outline = matte surface face with a quiet border-subtle resting edge; ghost = bare inline field with fill-hover.',
    radius:
      'Field corner by radius token. The field is one input, so full is a pill; the tags sit one step under it.',
    gap: 'Space between the tags. auto is 4 (gap-xs); a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
  },
  docs: {
    keyboard: {
      Enter: 'commit the trimmed text as a tag; ignored when empty or a duplicate',
      ',': 'same as Enter; the comma is not inserted',
      Backspace: 'with an empty control, remove the last tag',
    },
    pointer: [
      'pressing anywhere in the container focuses the control',
      'pressing a tag x removes that tag and keeps focus in the control',
      'pasting comma- or newline-separated text adds one tag per piece',
    ],
    a11yNotes: [
      'Wrap in Field; the Field label targets the control (htmlFor).',
      'The Chip remove button is 16px (below 24px); Backspace gives an equivalent keyboard path.',
      'Additions and removals are announced politely (aria-live region), by default "pricing added" and "pricing removed"; addedLabel and removedLabel set the text.',
    ],
  },
});

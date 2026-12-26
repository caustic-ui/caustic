import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'change-detail',
  scope: 'studio',
  intent:
    'List the changes in one revision: modified, added or deleted, on which layer or property, with the old and new values.',
  keywords: [
    'changelog',
    'revision diff',
    'version history',
    'audit log',
    'before after',
    'what changed',
  ],
  pairs: ['timeline', 'activity-tree', 'token-diff'],
  consider: [
    { id: 'token-diff', when: 'the change is a flat before and after list of token values' },
    { id: 'code-diff', when: 'the change is line-level code' },
  ],
  guidance: [
    'Values read as machine text; colour values can carry a small swatch so a change is seen at a glance.',
  ],
  category: 'inspector',
  jobs: ['show-diff'],
  parts: {
    ChangeDetailItem:
      'One change: a label line and a values line. Give it an aria-label that states the whole change.',
  },
  props: {
    'aria-label': 'Accessible name of the list.',
    labels:
      'ChangeDetail prop (reaches every item). mod, add and del are the tag texts, short words of three or four letters; unset, a tag shows a pencil, a plus or a minus. change builds the accessible name of a row from kind, path, from and to; unset, an English sentence.',
    variant: 'ChangeDetail prop (reaches every item). Kind tag emphasis.',
    radius: 'Root corner radius (radius token). Unset keeps its own radius.',
    size: 'ChangeDetail prop (reaches every item). Mono role, tag height and row padding: xs mono-micro / 16 / 4, sm mono-sm / 16 / 6, md mono-md / 18 / 8, lg mono-lg / 22 / 10.',
    kind: 'ChangeDetailItem prop. Kind of change; selects the mark or text of the tag and its tint.',
    path: 'ChangeDetailItem prop. Where the change is.',
    from: 'ChangeDetailItem prop. Old value (mod, del).',
    to: 'ChangeDetailItem prop. New value (mod, add).',
    fromSwatch: 'ChangeDetailItem prop. Swatch element before the old value.',
    toSwatch: 'ChangeDetailItem prop. Swatch element before the new value.',
  },
  variants: {
    kind: 'Kind of change: modified, added, deleted.',
    variant:
      'Emphasis of the kind tags, in their kind colour: soft (default), outline (border ring, no fill) or ghost (mark or text only).',
    radius:
      'Corner radius of the list; none is its own (the list has no fill, so it shows only with an elevation).',
  },
  docs: {
    pointer: ['read-only'],
    a11yNotes: [
      'The kind is a mark (pencil, plus, minus) or your text, and a word in the row aria-label ("Modified", "Added", "Deleted", or labels.change); the tint is redundant.',
      'del and ins carry the removed / added semantics, so the red and green are not the only signal.',
      'Swatches are decorative; a color value is always written as text next to it.',
    ],
  },
});

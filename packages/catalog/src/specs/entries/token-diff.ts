import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'token-diff',
  scope: 'studio',
  intent:
    'A compact before and after list of token changes: the name, the old value and the new value.',
  keywords: ['diff', 'changes', 'before after', 'change list', 'changeset', 'review'],
  pairs: ['dialog', 'agent-request', 'change-detail', 'alias-chain'],
  consider: [{ id: 'code-diff', when: 'the change is to code rather than token values' }],
  guidance: ['It fits inside a review dialog or an agent request to show what will change.'],
  category: 'data',
  props: {
    rows: '{ name: string; from: string; to: string }[].',
    variant: 'Look of the values (see variants).',
    radius: 'Value corner by radius token.',
    size: 'Mono type and row gap: mono-sm 2px, mono-md 4px, mono-relaxed 4px, mono-lg 6px for xs, sm, md, lg. The default size is md.',
  },
  variants: {
    variant:
      'Look of the old and new values: soft = diff.remove / diff.add fills and texts (the default); solid = danger.solid / success.solid with their on colours; outline = the diff texts in a 1px danger.border / success.border edge; ghost = the diff texts alone.',
    radius: 'Corner of the value pills; xs is the built-in radius.',
  },
  docs: {
    pointer: ['read-only'],
    a11yNotes: [
      'The change is stated in the row aria-label ("changed from 12 to 20"); del and ins carry the removed / added semantics, so the colors are not the only signal.',
      'text.tertiary is used for the decorative arrow (not the disabled colour: nothing here is disabled).',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'alias-chain',
  scope: 'studio',
  intent: 'Show how a design token resolves, step by step, down to the primitive it reads from.',
  keywords: ['token alias', 'reference chain', 'resolution path', 'token reference', 'inheritance'],
  pairs: ['inspector-bindings', 'color-tile', 'token-diff'],
  consider: [{ id: 'breadcrumb', when: 'the path is a place to navigate rather than a token' }],
  guidance: [
    'List names from the token itself to its primitive; the last item is drawn as the resolved value.',
  ],
  category: 'data',
  labelRequired: true,
  props: {
    size: 'Chip height and type and the arrow size: xs 18 / sm 20 / md 24 / lg 28 high; arrow 12 / 12 / 14 / 16.',
    gap: 'Space between an arrow and the chip it leads into (the own 6px gap of the chain between segments and wrapped lines stays): auto 6, none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    items: 'Names from the starting token to the resolved one (at least one).',
    'aria-label': 'Accessible name of the chain.',
  },
  variants: {
    gap: 'Space between an arrow and its chip: auto 6, none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
  },
  docs: {
    pointer: ['read-only'],
    a11yNotes: [
      'An ordered list read as "button/bg, accent/solid, lagoon/600"; the arrows are decorative and sit inside the list items, so the list holds only li children.',
      'The resolved name is marked with aria-current="true" in addition to its stronger edge and weight.',
    ],
  },
});

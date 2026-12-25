// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'legal-line',
  name: 'Legal Line',
  family: 'navigation-frame',
  summary:
    'One quiet line with the owner and the year at the start and the legal pages at the end.',
  bestFor: 'The very end of a public page: who owns it, its terms and its privacy rules.',
  avoid: [
    'Links that people look for every day, which belong in a named group above',
    'A paragraph of legal text instead of a link to it',
  ],
  keywords: ['copyright', 'legal', 'imprint', 'terms', 'privacy', 'cookies', 'footer'],
  sampleQueries: [
    'copyright line',
    'the name of our company with the year, and links to the terms and the privacy page',
    'last line of the page of a charity, with its registration number and its imprint',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'row',
    gap: 'footer-items',
    spread: 'between',
    align: 'baseline',
    wrap: true,
    rung: 'ghost',
    children: [
      {
        kind: 'slot',
        id: 'owner',
        role: 'Who owns the page, with the year or a registration number.',
        emphasis: 'focal',
        takes: [{ take: 'text', job: 'note' }],
      },
      {
        kind: 'row',
        gap: 'footer-items',
        align: 'baseline',
        wrap: true,
        children: [
          {
            kind: 'slot',
            id: 'legal-links',
            role: 'Terms, privacy and what else the law asks for.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'go-to-place' }],
            count: { min: 0, typical: 2, max: 4 },
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'Few people read this line, but those who need it look for it in exactly this place.',
    keep: [
      'It is the last thing on the page',
      'All of it takes the smallest text and the quieter ink, and still reads well on its background',
    ],
    vary: [
      {
        what: 'what follows the owner',
        options: ['the year', 'a registration number', 'an address'],
        when: 'Whatever the law of the country asks for',
      },
    ],
    cases: {
      few: 'The owner alone stands at the start edge.',
      many: 'Past four links, they move into a named group above, and this line keeps the terms and the privacy page.',
      'long-text': 'A long company name wraps, and the links move under it.',
      empty: 'The owner is always known, so the line never goes away.',
      narrow: 'The links stand on the first line and the owner under them, both at the start edge.',
    },
  },
};

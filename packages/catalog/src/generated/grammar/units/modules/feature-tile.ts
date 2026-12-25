// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'feature-tile',
  name: 'Feature Tile',
  family: 'showcase',
  secondaryFamilies: ['narrative'],
  summary:
    'One claim with a short reason, and below it the picture or the live part that proves it.',
  bestFor: 'One capability, theme or integration in a group that shows what a product can do.',
  avoid: [
    'A decorative picture that shows nothing the claim says',
    'An icon on a coloured square in every tile, so the squares are seen before the words',
  ],
  keywords: ['feature', 'capability', 'benefit', 'highlight', 'tile', 'showcase', 'integration'],
  sampleQueries: [
    'feature card',
    'one thing our app does well, said in a few words above a picture that shows it',
    'one tile for the rooftop pool of a hotel, with a photo and a line about it',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'blocks',
    align: 'stretch',
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
    radius: 'md',
    children: [
      {
        kind: 'stack',
        gap: 'title-desc',
        typography: 'TL3-2',
        children: [
          {
            kind: 'slot',
            id: 'tile-claim',
            role: 'What the product does for the reader, as a short claim.',
            emphasis: 'focal',
            takes: [{ take: 'text', job: 'title' }],
          },
          {
            kind: 'slot',
            id: 'tile-reason',
            role: 'Why the claim holds, in one or two sentences.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'description' }],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'tile-proof',
        role: 'Shows the claim at work: a picture, a piece of the interface or some output.',
        emphasis: 'primary',
        takes: [
          { take: 'component', job: 'show-picture' },
          { take: 'component', job: 'show-code-output' },
          { take: 'component', job: 'list-facts' },
        ],
        optional: true,
        whenEmpty: 'hide',
        atEnd: true,
      },
    ],
  },
  method: {
    why: 'The words say what to look for and the proof shows it, so the tile works for people who read and for people who only look.',
    keep: [
      'One claim per tile',
      'The claim stands above the proof, and the proof rests on the bottom edge',
    ],
    vary: [
      {
        what: 'type pairing of claim and reason',
        options: ['TL3-2', 'TL3-1'],
        when: 'TL3-1 in the one wide tile that leads the group',
      },
      {
        what: 'proof',
        options: ['a picture', 'a live part', 'none'],
        when: 'None in the small tiles when one large tile already shows the product',
      },
      {
        what: 'room for the proof',
        options: ['inside the inset', 'up to the end edges'],
        when: 'Up to the edges when the picture is a crop of a larger screen',
      },
    ],
    cases: {
      few: 'A claim without a reason or a proof still fills its cell, with the words at the top.',
      many: 'More than one claim means more than one tile.',
      'long-text':
        'The claim wraps to three lines at most; the reason gives way first and is cut to two sentences by the writer.',
      empty: 'A tile without a claim is left out, and its neighbours close the gap.',
      narrow: 'The words come first and the proof follows at full width.',
    },
  },
};

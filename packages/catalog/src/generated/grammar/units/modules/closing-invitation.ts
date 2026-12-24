// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'closing-invitation',
  name: 'Closing Invitation',
  family: 'conversion',
  secondaryFamilies: ['narrative'],
  summary:
    'A short claim, one line that takes away the last doubt, and one solid action, centred in open space.',
  bestFor:
    'The end of a public page: start a trial, book a visit, talk to someone, read the first guide.',
  avoid: [
    'A new argument that the page has not made before',
    'Two actions of the same weight',
    'A picture that competes with the action',
  ],
  keywords: [
    'cta',
    'call to action',
    'get started',
    'sign up',
    'trial',
    'invitation',
    'closing',
    'book',
  ],
  sampleQueries: [
    'call to action',
    'ask readers at the end of the page to start the free trial, and say that they can stop at any time',
    'last words of a museum page with a button to buy tickets',
  ],
  density: 'spacious',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-1'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'blocks',
    align: 'center',
    rung: 'ghost',
    measure: 'measure-body',
    children: [
      {
        kind: 'stack',
        gap: 'title-desc',
        align: 'center',
        typography: 'TL3-1',
        children: [
          {
            kind: 'slot',
            id: 'invitation-claim',
            role: 'What the reader gets by acting now, in a few words.',
            emphasis: 'primary',
            takes: [{ take: 'text', job: 'title' }],
          },
          {
            kind: 'slot',
            id: 'invitation-reason',
            role: 'Takes away the last doubt: what it costs, how long it takes, how to stop.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'description' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
      {
        kind: 'row',
        gap: 'buttons',
        spread: 'center',
        align: 'center',
        wrap: true,
        children: [
          {
            kind: 'slot',
            id: 'invitation-action',
            role: 'The one step the whole page leads to.',
            emphasis: 'focal',
            takes: [{ take: 'component', job: 'main-action' }],
          },
          {
            kind: 'slot',
            id: 'invitation-other-way',
            role: 'A smaller step for a reader who is not ready, as a quiet action.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'quiet-action' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'A reader who got this far is close to a decision. One claim and one action are easier to say yes to than another argument.',
    keep: [
      'One solid action, with the same words as in the opening of the page',
      'Nothing on it that the page has not said before',
      'Claim, reason and action share one alignment',
    ],
    vary: [
      {
        what: 'alignment',
        options: ['centred', 'on the start edge'],
        when: 'On the start edge when every section above starts there and the page has no centred part',
      },
      {
        what: 'surface',
        options: ['none', 'bg-surface with the inset panel'],
        when: 'A surface when the section above is open text, so the end of the page is seen as one thing',
      },
    ],
    cases: {
      few: 'A claim and an action are enough.',
      many: 'A third way to act belongs in the footer.',
      'long-text':
        'The claim wraps in balanced lines, up to three. The reason wraps at the body measure.',
      empty:
        'Without an action there is nothing to invite to, and the page ends with its last section.',
      narrow: 'The solid action spans the width, and the quiet one stands under it.',
    },
  },
};

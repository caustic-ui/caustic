// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'choice-offer',
  name: 'Choice Offer',
  family: 'comparison',
  secondaryFamilies: ['conversion'],
  summary:
    'One of several options to choose from: its name, the figure that sets it apart, what it includes, and its action below a hairline at the end.',
  bestFor: 'A plan, a model, a template or a machine size that stands beside others of its kind.',
  avoid: [
    'A solid action on every option of the group',
    'A bordered box around the facts inside the surface',
  ],
  keywords: ['plan', 'tier', 'price', 'option', 'offer', 'package', 'template'],
  sampleQueries: ['one pricing plan with its features and a button', 'model option with its price'],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-1', 'TL3-3'],
  mixes: [],
  layout: {
    kind: 'stack',
    id: 'peer-sheet',
    gap: 'divider',
    align: 'stretch',
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
    radius: 'md',
    measure: 'measure-narrow',
    children: [
      {
        kind: 'stack',
        gap: 'blocks',
        children: [
          {
            kind: 'row',
            gap: 'header-items',
            spread: 'between',
            align: 'start',
            children: [
              {
                kind: 'stack',
                gap: 'title-desc',
                children: [
                  {
                    kind: 'slot',
                    id: 'offer-name',
                    role: 'The name people will use for this option.',
                    emphasis: 'primary',
                    takes: [{ take: 'text', job: 'title' }],
                  },
                  {
                    kind: 'slot',
                    id: 'offer-audience',
                    role: 'Who this option is for, in one line.',
                    emphasis: 'supporting',
                    takes: [{ take: 'text', job: 'description' }],
                    optional: true,
                    whenEmpty: 'hide',
                  },
                ],
              },
              {
                kind: 'slot',
                id: 'offer-mark',
                role: 'Marks the recommended option or the one the person already has.',
                emphasis: 'supporting',
                takes: [{ take: 'component', job: 'show-status' }],
                optional: true,
                whenEmpty: 'hide',
              },
            ],
          },
          {
            kind: 'slot',
            id: 'offer-figure',
            role: 'The figure that decides, with its unit: a price per month, a context size, a speed.',
            emphasis: 'primary',
            takes: [{ take: 'text', job: 'figure' }],
          },
          {
            kind: 'slot',
            id: 'offer-facts',
            role: 'What the option includes, in the same order in every option.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'list-facts' }],
          },
        ],
      },
      {
        kind: 'slot',
        id: 'pinned-footer',
        role: 'Chooses this option. Solid on the leading option only.',
        emphasis: 'focal',
        takes: [
          { take: 'component', job: 'main-action' },
          { take: 'component', job: 'quiet-action' },
        ],
        border: 'divider-top',
        atEnd: true,
      },
    ],
  },
  method: {
    why: 'People compare across options, line by line, and then act. The same order in each one makes the lines meet, and the action waits where every option has it.',
    keep: [
      'The figure is the largest text',
      'The action is the last thing and sits on the bottom edge',
      'The parts come in the same order in every option of the group',
      'The name pairs as TL3-1, and the figure as TL3-3 with tabular numerals',
    ],
    vary: [
      {
        what: 'weight of the action',
        options: ['solid', 'soft', 'a plain line that says it is the current one'],
        when: 'Solid on the leading option, soft on the others, the line on the one the person has',
      },
      {
        what: 'what stands for the figure',
        options: ['a number with its unit', 'a short phrase'],
        when: 'A phrase such as "Contact us" when the number depends on the customer',
      },
    ],
    cases: {
      few: 'With one or two facts the option keeps the height of its neighbours, and the free space stands above the action.',
      many: 'Past eight facts, show the ones that differ between options and lead to the full comparison.',
      'long-text':
        'A fact wraps under its own first line. The name wraps to a second line before it is cut.',
      empty:
        'Without a figure, a short phrase says how to get one. An option without facts keeps its name, figure and action.',
      narrow: 'Full width in the same order; the action spans the width.',
    },
  },
};

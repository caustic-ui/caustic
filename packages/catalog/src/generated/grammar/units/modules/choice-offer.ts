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
  keywords: ['plan', 'tier', 'price', 'option', 'offer', 'package', 'template', 'subscription'],
  sampleQueries: [
    'pricing card',
    'one of our plans with its monthly price, what it includes and a button to choose it',
    'one cabin class to choose, with its fare and what it allows on board',
  ],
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
                typography: 'TL3-1',
                grow: true,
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
            typography: 'TL3-3',
          },
          {
            kind: 'slot',
            id: 'offer-facts',
            role: 'What the option includes, one short line each with a small check before it, in the same order in every option.',
            emphasis: 'supporting',
            takes: [
              { take: 'text', job: 'body' },
              { take: 'component', job: 'list-facts' },
            ],
            count: { min: 1, typical: 5, max: 8, gap: 'text-rows' },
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
      'The figure keeps tabular numerals, and its unit follows it on the same line in the quieter ink',
      'The action spans the width of the option',
      'Checks are small and in the quieter ink, on the first line of their text',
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
      {
        what: 'what it includes',
        options: ['short lines with a check', 'limits as names and values'],
        when: 'Names and values when every option has the same few facts and only the amounts differ, such as machine sizes',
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

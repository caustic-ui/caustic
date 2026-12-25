// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'pinned-footer-comparison-grid',
  name: 'Pinned-Footer Comparison Grid',
  family: 'comparison',
  secondaryFamilies: ['narrative'],
  places: ['page'],
  pageWidth: 'page-lg',
  summary:
    'Options side by side on equally tall surfaces, with their actions below a hairline on one shared line at the bottom.',
  bestFor: 'Choosing one of two to four: plans, models, templates or machine sizes.',
  avoid: [
    'A solid action on every option',
    'Bordered boxes inside an option',
    'Pictures or facts of different length that push the actions off their shared line',
  ],
  keywords: [
    'pricing',
    'price',
    'comparison',
    'compare',
    'plans',
    'subscription',
    'tier',
    'tiers',
    'grid',
    'gallery',
    'templates',
    'options',
    'packages',
    'matrix',
  ],
  sampleQueries: [
    'pricing page',
    'help people choose between a free, a team and a company plan, paid by month or by year',
    'three gym memberships side by side, each with its price and what it includes',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-1', 'TL3-3'],
  mixes: [
    {
      with: 'asymmetric-narrative-chapter',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The chapter above says why to choose, and the options say what.',
    },
    {
      with: 'concentric-bento-tray',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'On a pricing page the plans come first, and a tray of features follows for people who want to know more. On a landing page the tray comes first.',
    },
    {
      with: 'recessed-metric-well',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'What the person uses now stands above the plans that would hold it.',
    },
    {
      with: 'stacked-section-page',
      slot: 'body-sections',
      relation: 'nest-inside',
      boundary: 'space-only',
      note: 'On a landing page the plans come after the features and before the last invitation.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'sections',
    align: 'stretch',
    children: [
      {
        kind: 'row',
        gap: 'header-items',
        spread: 'between',
        align: 'end',
        wrap: true,
        children: [
          {
            kind: 'stack',
            gap: 'title-desc',
            typography: 'TL3-1',
            children: [
              {
                kind: 'slot',
                id: 'comparison-title',
                role: 'Says what is being chosen.',
                emphasis: 'primary',
                takes: [{ take: 'text', job: 'title' }],
                optional: true,
              },
              {
                kind: 'slot',
                id: 'comparison-help',
                role: 'Helps with the choice in one line.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'description' }],
                optional: true,
                whenEmpty: 'hide',
              },
            ],
          },
          {
            kind: 'slot',
            id: 'comparison-basis',
            role: 'Changes every option at once, such as monthly or yearly prices.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'pick-view' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
      {
        kind: 'grid',
        flow: 'even',
        columns: { minWidth: '16rem' },
        gap: 'cards',
        align: 'stretch',
        children: [
          {
            kind: 'slot',
            id: 'peer-sheet',
            role: 'One option, built the same way as its neighbours.',
            emphasis: 'focal',
            takes: [
              { take: 'module', id: 'choice-offer' },
              { take: 'module', families: ['comparison'] },
            ],
            count: { min: 2, typical: 3, max: 4, lead: 'center' },
          },
        ],
      },
      {
        kind: 'slot',
        id: 'comparison-terms',
        role: 'What holds for every option: a trial, a refund, how to cancel.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'note' }],
        optional: true,
        whenEmpty: 'hide',
      },
    ],
  },
  method: {
    why: 'Options compare only when the same fact stands on the same line in each. Equal height and one line of actions let the eye go across instead of down.',
    keep: [
      'All options are equally tall and equally wide',
      'The actions share one line at the bottom edge',
      'One option leads, and only its action is solid',
      'Names, figures and facts start on the same lines across all options',
    ],
    vary: [
      {
        what: 'surface of the options',
        options: ['a surface for each', 'one recessed tray with only the leading option raised'],
        when: 'The tray when the page pushes one option, such as the plan most people should take; a surface for each in every other case. The tray is bg-bg-sunken with a border-tray-edge line, rounded-lg and p-tray, and in a narrow window it goes around the column. The leading option keeps its surface. The others have none and keep the same inset p-card, so every part still starts on its shared line',
      },
      {
        what: 'edge above the actions',
        options: ['a hairline', 'space alone'],
        when: 'Space alone on the tray, as wide as the divider space: options without a surface have no edges for a line to run to',
      },
      {
        what: 'weight of the other actions',
        options: ['soft', 'outline'],
        when: 'Outline on the tray, where a soft fill has almost the lightness of the tray and does not show; soft on a surface',
      },
      {
        what: 'size of the title',
        options: ['text-title-lg', 'text-display', 'text-display-lg'],
        when: 'text-title-lg inside a product; text-display with gap-display-desc-sm on a public page, such as a landing page; text-display-lg with gap-display-desc when the options open that page',
      },
      {
        what: 'which option leads',
        options: [
          'the middle one, or the second of two or four',
          'the first',
          'the one the person has',
        ],
        when: 'The one the person has on a billing page, where the question is whether to change',
      },
      {
        what: 'heading',
        options: ['above the options', 'left out'],
        when: 'Left out when the section above already asks the question',
      },
    ],
    cases: {
      few: 'Two options share the width and the second one leads. A single option is not a comparison: show it as an offer.',
      many: 'From five options on, put them in columns of one comparison with the facts as rows.',
      'long-text':
        'Facts wrap, every option grows to the tallest one, and the free space stands above the actions.',
      empty:
        'An option that cannot be chosen now stays in its place, with the reason where its action was.',
      narrow:
        'One column in the same order, so the eye and the Tab key take one path. The switch for all options stays above them. A tray goes around the whole column.',
    },
  },
};

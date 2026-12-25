// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'asymmetric-narrative-chapter',
  name: 'Asymmetric Narrative Chapter',
  family: 'narrative',
  secondaryFamilies: ['showcase'],
  places: ['page'],
  pageWidth: 'page-lg',
  summary:
    'A narrow column of open text beside a wider surface that shows what the text claims, five parts to seven.',
  bestFor:
    'One chapter of a product story: an opening, a feature explained, the introduction of a guide.',
  avoid: [
    'Two equal halves of text, where nothing says which side to read first',
    'A border or a surface around the text; the page already holds it',
  ],
  keywords: [
    'landing',
    'landing page',
    'homepage',
    'hero',
    'headline',
    'marketing',
    'editorial',
    'walkthrough',
    'intro',
    'overview',
    'docs',
    'guide',
    'story',
    'split',
    'preview',
    'narrative',
    'chapter',
  ],
  sampleQueries: [
    'hero section',
    'the opening of our homepage with a large claim and one button on one side and the product at work on the other',
    'story of a coffee farm told beside large photographs',
  ],
  density: 'spacious',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-1'],
  mixes: [
    {
      with: 'concentric-bento-tray',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The recessed tray follows the open chapter; the change of surface is the only boundary, without a hairline.',
    },
    {
      with: 'borderless-ruled-flow',
      relation: 'stack-band',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'Ruled details follow the opening chapter below one hairline.',
    },
    {
      with: 'pinned-footer-comparison-grid',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'The chapter names the problem, and the options that solve it stand below.',
    },
    {
      with: 'stacked-section-page',
      slot: 'opening',
      relation: 'nest-inside',
      boundary: 'space-only',
      note: 'The chapter opens a public page with its claim and its one solid action. Later chapters of the same page explain one feature each.',
    },
  ],
  layout: {
    kind: 'split',
    gap: 'columns',
    align: 'center',
    tracks: 'minmax(0, 5fr) minmax(0, 7fr)',
    collapseBelow: {
      value: 900,
      unit: 'px',
      reason:
        'Below this viewport width the copy rail and the visual stage no longer fit side by side.',
    },
    whenNarrow: 'stack',
    children: [
      {
        kind: 'stack',
        id: 'copy-rail',
        gap: 'blocks',
        align: 'start',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'none',
        measure: 'measure-narrow',
        children: [
          {
            kind: 'stack',
            gap: 'none',
            children: [
              {
                kind: 'slot',
                id: 'headline',
                role: 'The one thing this chapter wants to be remembered for.',
                emphasis: 'primary',
                takes: [{ take: 'text', job: 'title' }],
              },
              {
                kind: 'slot',
                id: 'lead',
                role: 'Goes on from the headline in the quieter ink, as one statement with it.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'description' }],
              },
            ],
          },
          {
            kind: 'slot',
            id: 'chapter-action',
            role: 'The one next step for a reader who is convinced.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'main-action' },
              { take: 'component', job: 'quiet-action' },
            ],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'visual-stage',
        role: 'Shows the claim: a live part of the product, a picture of it or a diagram.',
        emphasis: 'focal',
        takes: [
          { take: 'component', job: 'show-picture' },
          { take: 'component', job: 'show-code-output' },
          { take: 'component', job: 'show-diff' },
        ],
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        radius: 'md',
        border: 'none',
      },
    ],
  },
  method: {
    why: 'Unequal columns say what to look at: the larger surface catches the eye, and the short text beside it says what the eye sees.',
    keep: [
      'The surface side is wider than the text side',
      'The text stands open on the page, and only the visual has a surface',
      'Headline and lead read as one statement: in one size without a space between them, or, under the first title of a page, as a short text below it',
      'The surface keeps a ratio of 16 to 10 or 4 to 3, so it does not change height with its content',
      'One action at most',
    ],
    vary: [
      {
        what: 'size of the headline',
        options: ['text-display-lg', 'text-display', 'text-title-lg'],
        when: 'text-display-lg in the chapter that opens a public page, with the lead in text-prose gap-display-desc below it. text-display in the first chapter inside a product, such as a guide. text-title-lg in every later one. In the last two the lead has the size of the headline',
      },
      {
        what: 'side of the text',
        options: ['start', 'end'],
        when: 'The end side in every second chapter when several follow each other',
      },
      {
        what: 'action',
        options: ['solid', 'quiet', 'none'],
        when: 'Solid only in the opening chapter; later ones use a quiet link or none',
      },
    ],
    cases: {
      few: 'A headline alone holds the text side, centred on the height of the surface.',
      many: 'A chapter makes one point. A second point becomes a second chapter, page-sections apart.',
      'long-text':
        'The headline wraps in balanced lines, up to three, and what does not fit goes into the lead. When the text grows taller than the surface, both start at the top.',
      empty: 'Without something to show, this is the wrong layout: use a reading column.',
      narrow: 'The text comes first and the surface follows at full width with the same ratio.',
    },
  },
};

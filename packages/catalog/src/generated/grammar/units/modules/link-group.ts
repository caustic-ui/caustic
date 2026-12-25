// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'link-group',
  name: 'Link Group',
  family: 'navigation-frame',
  summary: 'A few links to related pages, one under the other below a small heading.',
  bestFor: 'One topic in the footer of a site: product, company, help or legal pages.',
  avoid: [
    'A heading over a single link',
    'An icon before every link, when the words are enough',
    'Links in the ink of the heading, so the group has no beginning',
  ],
  keywords: ['links', 'footer links', 'sitemap', 'footer column', 'related pages', 'resources'],
  sampleQueries: [
    'footer links',
    'the help pages of our site under one small heading at the bottom of every page',
    'links to the visiting hours, the wards and the parking of a hospital',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'heading-content',
    align: 'start',
    rung: 'ghost',
    children: [
      {
        kind: 'slot',
        id: 'group-name',
        role: 'What the pages have in common, in one or two words.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'label' }],
      },
      {
        kind: 'slot',
        id: 'group-links',
        role: 'One page per line, named as the page names itself.',
        emphasis: 'focal',
        takes: [{ take: 'component', job: 'go-to-place' }],
        count: { min: 2, typical: 4, max: 7, gap: 'text-rows' },
      },
    ],
  },
  method: {
    why: 'People come to the end of a page to look something up. A heading lets them skip the groups they do not need.',
    keep: [
      'The heading is small and in the strong ink, and the links are in the quieter one',
      'Heading and links start on the same edge',
      'The most wanted page comes first, not the first in the alphabet',
    ],
    vary: [
      {
        what: 'mark after a link',
        options: ['none', 'a small sign that it leaves the site'],
        when: 'The sign only on links to another site, when most of the group stays on this one',
      },
    ],
    cases: {
      few: 'A single link joins the group next to it, without a heading of its own.',
      many: 'Past seven links, split the group in two or end it with a link to all of them.',
      'long-text': 'A name wraps under itself, and the space to the next one stays the same.',
      empty: 'A group without links is left out together with its heading.',
      narrow: 'Every link keeps its own line and a height that a finger can hit.',
    },
  },
};

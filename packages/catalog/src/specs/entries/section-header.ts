import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'section-header',
  intent:
    'Open a page, section or grouped list with a title, one sentence of description and one action.',
  keywords: ['page header', 'section title', 'heading', 'list header', 'eyebrow', 'title row'],
  pairs: ['button', 'list', 'card', 'segmented-control'],
  guidance: [
    'lg opens a page, md a section, sm a list group; pick headingLevel from the page outline, not the size.',
    'Keep to one action on the right, such as See all, Add or a filter.',
  ],
  category: 'structure',
  props: {
    size: 'Title and description steps: lg = title-lg (24) / prose (page); md = title (20) / body (section); sm = title-sm (16) / body (list group, dense panel).',
    title: 'Heading text.',
    headingLevel: 'Heading element level, independent of size.',
    eyebrow: 'Kicker above the title, always muted.',
    description: 'One sentence under the title row.',
    count: 'Muted count after the title, on its baseline.',
    info: 'Slot after the title for an IconButton with a Tooltip or other small help control.',
    action: 'One action on the right, on the title baseline.',
    divided: 'Bottom divider (shadow-divider) with 12px padding below.',
  },
  docs: {
    a11yNotes: [
      'The title is a real heading; pick headingLevel from the page outline, not from size.',
      'The action must keep its own accessible name.',
    ],
  },
});

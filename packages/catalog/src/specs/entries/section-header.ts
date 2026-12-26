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
    'Leave the narrow layout to the header: an action that does not fit beside the title goes under the description.',
  ],
  category: 'structure',
  props: {
    size: 'Title and description steps: lg = title-lg (24) / prose (page); md = title (20) / body (section); sm = title-sm (16) / body (list group, dense panel).',
    title: 'Heading text.',
    headingLevel: 'Heading element level, independent of size.',
    eyebrow: 'Kicker above the title, always muted.',
    description: 'One sentence under the title.',
    count: 'Muted count after the title, on its baseline.',
    info: 'Slot after the title for a small help control: an info IconButton (xs) in a Tooltip for a short extra hint, or as the anchor of a Popover for help that touch users must be able to read or that holds links. Text that everyone needs goes in description.',
    action:
      'One action on the right of the title. When it does not fit beside a 160px title it goes under the description.',
    divided: 'Bottom divider (shadow-divider), 24px under the text.',
  },
  docs: {
    a11yNotes: [
      'The title is a real heading; pick headingLevel from the page outline, not from size.',
      'The action must keep its own accessible name.',
      'The action comes after the description in the DOM, so Tab and screen readers meet title, description, action at every width.',
    ],
  },
});

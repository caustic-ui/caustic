import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'masonry-grid',
  intent:
    'Pack variable-height cards, notes or media tiles into a responsive multi-column flow without uneven row gaps.',
  keywords: ['masonry', 'columns', 'pinterest', 'waterfall', 'gallery', 'variable height'],
  pairs: ['card', 'well-card', 'aspect-frame', 'page-container'],
  consider: [
    {
      id: 'bento-grid',
      when: 'tiles align to an explicit row-first grid with spanning hero cells or a sunken bezel tray',
    },
  ],
  guidance: [
    'Wrap every tile in MasonryItem so cards never split across column boundaries.',
    'Use MasonryGrid for browsing collections where top-to-bottom column flow is natural rather than strict left-to-right chronology.',
    'Pair columns={2} or columns={3} with gap="lg" on standard pages, stepping to columns={4} only on wide showcases.',
  ],
  category: 'structure',
  props: {
    columns: 'Maximum desktop column count: 2, 3 (default) or 4.',
    gap: 'Horizontal and vertical gutter between tiles: sm (8px), md (12px), lg (16px, default) or xl (24px), narrower and wider with density.',
    children: 'MasonryItem wrappers around variable-height cards or media frames.',
  },
  variants: {
    columns: 'Responsive column count stepping up from 1 column on narrow screens.',
    gap: 'Uniform horizontal column-gap and vertical item spacing on the canonical ladder.',
  },
  docs: {
    a11yNotes: [
      'CSS multi-column layout flows items top-to-bottom within each column; keep items independent so reading order stays clear.',
      'Individual tiles provide their own headings or interactive labels.',
    ],
  },
});

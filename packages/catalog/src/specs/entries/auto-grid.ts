import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'auto-grid',
  intent:
    'Arrange homogeneous cards or tiles in an intrinsic responsive grid driven by a minimum item width without viewport breakpoints.',
  keywords: ['auto fill', 'auto fit', 'card grid', 'responsive grid', 'gallery', 'tiles'],
  pairs: ['card', 'well-card', 'page-container', 'section-header'],
  consider: [
    {
      id: 'switcher',
      when: 'people compare two to four cards part by part, such as plans, so the parts have to line up',
    },
    {
      id: 'bento-grid',
      when: 'cells span multiple columns or rows in an asymmetric dashboard tray',
    },
    {
      id: 'scroll-rail',
      when: 'items should stay on one horizontal row with snapping rather than wrapping vertically',
    },
  ],
  guidance: [
    'Use mode="fill" (default) for catalogs and galleries so sparse final rows keep the same card width as full rows.',
    'Use mode="fit" for short summary strips where two or three items should expand evenly across the full row.',
    'Choose minItemWidth from xs (200px) to lg (360px) so cards wrap based on container space rather than screen size.',
  ],
  category: 'structure',
  props: {
    minItemWidth:
      'Minimum column width token before wrapping: xs (200px), sm (248px), md (320px, default) or lg (360px).',
    mode: 'CSS repeat mode: fill (default, preserves empty trailing tracks) or fit (expands sparse items across the row).',
    gap: 'Gap between cells on the canonical spacing ladder: sm (8px), md (12px), lg (16px, default) or xl (24px), narrower and wider with density.',
    align: 'Vertical alignment of items within each row: stretch (default) or start.',
    children: 'Grid items such as Card, WellCard or tile blocks.',
  },
  variants: {
    minItemWidth: 'Token-backed minimum track width controlling intrinsic column wrapping.',
    mode: 'Switches between auto-fill and auto-fit CSS Grid track repetition.',
    gap: 'Space between grid columns and rows.',
    align: 'Cross-axis item alignment inside each row.',
  },
  docs: {
    a11yNotes: [
      'Renders a neutral CSS grid container; visual order matches DOM order across every wrapped row.',
      'Use list or landmark markup inside or around the grid when items form a semantic collection.',
    ],
  },
});

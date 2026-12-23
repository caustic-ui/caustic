import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'bento-grid',
  intent:
    'Arrange metric and feature cards in a responsive asymmetric grid as a nested sunken tray or standalone layout.',
  keywords: ['bento', 'grid', 'tray', 'masonry', 'kpi grid', 'dashboard grid'],
  pairs: ['card', 'well-card', 'auto-grid', 'page-container'],
  consider: [
    {
      id: 'auto-grid',
      when: 'all cards share uniform width without spanning cells',
    },
    {
      id: 'card',
      when: 'placing one standalone surface rather than a multi-tile grid arrangement',
    },
  ],
  guidance: [
    'Use variant="tray" (default) to lock a recessed 4px outer bezel and 4px seam around matte cards.',
    'Use variant="standalone" with gap="lg" or "xl" when cards sit directly on the page background.',
    'Wrap spanning cells in BentoItem so colSpan and rowSpan collapse cleanly to a single column on narrow screens.',
  ],
  category: 'structure',
  props: {
    variant:
      'Layout shell mode: tray (default, nested sunken bezel with locked 4px gap) or standalone (direct spaced grid).',
    columns: 'Maximum desktop column count: 1, 2, 3 (default) or 4.',
    gap: 'Gap between tiles in standalone mode: sm (8), md (12), lg (16, default) or xl (24), narrower and wider with density. Locked to 4px in tray mode.',
    colSpan: 'BentoItem: columns spanned on wider viewports (1 to 4).',
    rowSpan: 'BentoItem: rows spanned on wider viewports (1 or 2).',
    children: 'BentoItem wrappers or direct tile elements such as Card.',
  },
  variants: {
    variant: 'Switches between the sunken 4px nested tray shell and an unframed standalone grid.',
    columns: 'Responsive column count stepping from 1 column up to the configured desktop count.',
    gap: 'Tile spacing applied in standalone mode.',
    colSpan: 'BentoItem horizontal span across grid tracks.',
    rowSpan: 'BentoItem vertical span across grid rows.',
  },
  docs: {
    a11yNotes: [
      'Renders generic grid containers; preserve logical DOM reading order across BentoItem cells.',
      'Individual tiles keep their own headings or landmarks as needed.',
    ],
  },
});

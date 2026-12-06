import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'split-layout',
  intent:
    'Arrange two related regions side by side with equal or asymmetric tracks, responsive stacking and an optional sticky column.',
  keywords: ['two column', 'grid', 'split', 'aside', 'sticky rail', 'master detail'],
  pairs: ['card', 'section-header', 'nav-list', 'settings-list'],
  consider: [
    {
      id: 'resizable-split',
      when: 'the divider needs interactive pointer/keyboard drag resizing or persistence',
    },
    {
      id: 'switcher',
      when: 'side-by-side layout depends on parent container width rather than viewport breakpoints',
    },
  ],
  guidance: [
    'Use SplitLayoutPrimary and SplitLayoutSecondary so sticky offsets track the shell header automatically.',
    'Choose rail-main for settings or section navigation beside content, and main-toc for documentation reading.',
    'Keep stackBelow at md for most pages; use sm for compact pairs and none for narrow split comparisons.',
  ],
  category: 'structure',
  props: {
    ratio:
      'Column track proportions: equal (1:1), main-aside (1.35fr / 1fr), aside-main (1fr / 1.35fr), rail-main (sidebar-sm / 1fr) or main-toc (1fr / toc).',
    stackBelow:
      'Breakpoint below which the grid stacks into one column: sm (640px), md (900px, default), lg (1024px) or none.',
    sticky:
      'Pin either the start or end slot below the shell header once the layout sits side by side.',
    gap: 'Gap between columns on the canonical spacing ladder: md (12px), lg (16px) or xl (24px, default).',
    align: 'Cross-axis alignment of the columns: start (default), stretch or center.',
    children: 'SplitLayoutPrimary and SplitLayoutSecondary slots.',
  },
  variants: {
    ratio: 'Two-column track template paired with stackBelow.',
    stackBelow: 'Responsive breakpoint at which the two columns sit side by side.',
    sticky: 'Which slot sticks below the shell header while the page scrolls.',
    gap: 'Spacing between the two columns: md 12px, lg 16px, xl 24px.',
    align: 'Vertical alignment of the columns inside the grid row.',
  },
  docs: {
    a11yNotes: [
      'SplitLayout is a visual grid container and adds no landmarks; place nav, main or aside elements inside its slots as the page outline requires.',
      'Visual order matches DOM order so keyboard focus flows cleanly when columns stack.',
    ],
  },
});

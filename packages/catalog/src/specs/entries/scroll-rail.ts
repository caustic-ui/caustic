import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'scroll-rail',
  intent:
    'Present a horizontal row of cards or tiles with CSS scroll-snap, automatic overflow fade masks and optional Previous and Next controls.',
  keywords: ['carousel', 'horizontal scroll', 'snap rail', 'card strip', 'shelf', 'scroller'],
  pairs: ['card', 'well-card', 'section-header', 'icon-button'],
  consider: [
    {
      id: 'auto-grid',
      when: 'all items should wrap into multi-row columns visible at once rather than scrolling horizontally',
    },
    {
      id: 'scroll-area',
      when: 'vertical or two-axis scrolling with a themed visible scrollbar is needed',
    },
  ],
  guidance: [
    'Wrap each child in ScrollRailItem with a token itemWidth (sm, md or lg) so cards hold consistent proportions across viewports.',
    'Enable controls on desktop shelves so mouse users can page through items; each control carries no resting drop shadow.',
    'Keep fadeEdges enabled on solid surfaces so partially clipped cards signal scrollable continuation.',
  ],
  category: 'structure',
  props: {
    snap: 'CSS scroll-snap alignment for items: start (default), center or none.',
    gap: 'Gap between rail items on the canonical spacing ladder: sm (8px), md (12px), lg (16px, default) or xl (24px), narrower and wider with density.',
    fadeEdges:
      'Apply automatic edge fade masks whenever more items continue off the start or end edge. Default true.',
    controls:
      'Render Previous and Next IconButton controls while the rail overflows; each control carries no resting drop shadow and uses a quiet hairline border. Default false.',
    previousLabel: 'Accessible label for the Previous button. Defaults to "Scroll backward".',
    nextLabel: 'Accessible label for the Next button. Defaults to "Scroll forward".',
    label: 'Accessible region name applied to the scrolling track while it overflows.',
    itemWidth:
      'ScrollRailItem prop: fixed shell width preset or intrinsic size, auto (default), sm (248px), md (320px) or lg (360px).',
    children: 'ScrollRailItem entries.',
  },
  variants: {
    snap: 'Scroll-snap alignment applied to the track and inherited by ScrollRailItem.',
    gap: 'Spacing between items along the horizontal rail.',
    fadeEdges:
      'Enables gradient mask fades driven by data-can-scroll-start and data-can-scroll-end.',
    itemWidth: 'ScrollRailItem width preset mapped to shell width tokens.',
  },
  docs: {
    keyboard: {
      'ArrowLeft / ArrowRight':
        'scroll horizontally along the track. The track is a tab stop only while its items hold nothing operable; otherwise Tab goes to the items',
      Home: 'jump to the start of the rail',
      End: 'jump to the end of the rail',
      'Enter / Space': 'activate the focused Previous or Next control button',
    },
    pointer: [
      'touch swipe, trackpad gesture and horizontal wheel scroll natively with CSS scroll-snap',
      'clicking Previous or Next scrolls smoothly by 80% of the visible track width (instant under reduced motion)',
    ],
    a11yNotes: [
      'When content overflows, the scrolling track takes tabIndex 0 so keyboard users can reach and scroll it.',
      'Supply label to expose role="region" and aria-label on the overflowing track when the rail is a primary browsing shelf.',
      'Previous and Next buttons disable cleanly at the scroll boundaries without removing focusable controls unexpectedly.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'page-container',
  intent:
    'Center a page layout with semantic max-width bounds, responsive gutters and vertical band spacing.',
  keywords: ['container', 'wrapper', 'max-width', 'gutter', 'page wrapper', 'shell'],
  pairs: ['section-header', 'bento-grid', 'split-layout', 'card'],
  consider: [
    {
      id: 'cover',
      when: 'centering content vertically across a full viewport or dialog height',
    },
  ],
  guidance: [
    'Use narrow for settings and prose, md or lg for product dashboards, and xl for wide showcases.',
    'Let density control vertical gaps between top-level bands instead of adding outer margins on children; set it for a whole app with data-density on the root element, and with this prop only for a page that keeps its own rhythm.',
    'Render as="main" once per document when the container owns the primary page landmark.',
  ],
  category: 'structure',
  props: {
    width:
      'Page maximum width: narrow (52rem), md (64rem), lg (72rem, default), xl (80rem) or full.',
    density:
      'Vertical stack gap and block padding rhythm. product (28 / 24, default) follows data-density on the root: 24 / 16 in compact and 48 / 48 in spacious. compact (24 / 16), editorial (48 / 48) and spacious (64 / 64) are fixed for this page and never add to the root density.',
    gutters:
      'Responsive horizontal inset: none, product (16 / 32; 12 / 24 in compact and 24 / 48 in spacious density) or editorial (24 / 48, fixed).',
    as: 'Root HTML element: div (default), article or main.',
    children: 'Top-level page sections such as screen headers, grids, and split views.',
  },
  variants: {
    width: 'Page width ceiling mapped to the semantic page-width tokens.',
    density: 'Vertical band cadence controlling stack gap and top/bottom padding.',
    gutters: 'Horizontal padding stepping up cleanly at wider viewports.',
  },
  docs: {
    a11yNotes: [
      'Renders a div by default; pass as="main" only when there is no enclosing main landmark.',
      'Use as="article" for standalone editorial or documentation entries.',
    ],
  },
});

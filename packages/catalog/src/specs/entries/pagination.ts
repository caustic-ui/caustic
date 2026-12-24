import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'pagination',
  intent: 'Move between pages of a long result, with page numbers and Prev and Next.',
  keywords: ['pager', 'page numbers', 'next page', 'previous page', 'paging', 'results'],
  pairs: ['table', 'list', 'card'],
  consider: [{ id: 'scroll-area', when: 'the result reads better as one continuous scroll' }],
  guidance: [
    'Place Pagination below a Table or List and reset value to 1 whenever search or filters change.',
    'Keep ghost (default) in most footers; reserve soft for dense toolbars over sunken surfaces.',
  ],
  category: 'navigation',
  jobs: ['go-to-page'],
  labelRequired: true,
  props: {
    variant:
      'Button emphasis (Pagination passes it to every button). ghost (default) = quiet squircle buttons; soft = muted surface-muted buttons. The current page takes matte bg-surface-raised.',
    radius:
      'Corner radius of every button by radius token. Default md (squircle); pass full for pills. The root is a bare row.',
    size: 'Button height, minimum width and type: xs 24 / caption, sm 28 / small, md 32 / body, lg 40 / body.',
    value: 'Controlled current page, 1-based.',
    defaultValue: 'Uncontrolled initial page.',
    pageCount: 'Total pages.',
    siblingCount: 'Page numbers shown on each side of the current page.',
    stepLabel:
      'Prev and Next as chevron and word (text) or as square chevron-only buttons (icon), keeping aria-label "Previous page" / "Next page".',
  },
  events: {
    onValueChange: 'a page number or Prev / Next changes the page',
  },
  variants: {
    variant:
      'Button emphasis (Pagination passes it to every button). ghost (default) = quiet squircle buttons with bg-surface-raised active; soft = muted surface-muted buttons.',
    radius:
      'Corner radius of every button by radius token. Default md (squircle); pass full for pills. The root is a bare row.',
    stepLabel:
      'Prev and Next. text = chevron and word; icon = the chevron alone in a square button the height of the page buttons. The aria-labels stay.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the buttons in order',
      Enter: 'activates the focused button',
      Space: 'activates the focused button',
    },
    pointer: [
      'click on a page number selects it',
      'Prev / Next step one page and are disabled at the ends',
    ],
    a11yNotes: [
      'The current page has aria-current="page"; other numbers have aria-label "Page N".',
      'Prev and Next keep their accessible names when their text is shortened.',
      'The disabled end button uses the disabled attribute.',
    ],
  },
});

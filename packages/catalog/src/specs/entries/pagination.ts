import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'pagination',
  intent:
    'Move between pages of a long result, with page numbers between a previous and a next button.',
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
    previousLabel:
      'Accessible name of the previous button, and the word on it with stepLabel text. The name defaults to "Previous page"; no word is written by default.',
    nextLabel:
      'Accessible name of the next button, and the word on it with stepLabel text. The name defaults to "Next page"; no word is written by default.',
    pageLabel:
      'Accessible name of a page number that is not the current one: (page) => string. Defaults to "Page <n>".',
    stepLabel:
      'The previous and next buttons as square chevrons (icon, default), or with previousLabel and nextLabel written beside the chevron (text). A button without its label stays a chevron.',
  },
  events: {
    onValueChange: 'a page number or the previous or next button changes the page',
  },
  variants: {
    variant:
      'Button emphasis (Pagination passes it to every button). ghost (default) = quiet squircle buttons with bg-surface-raised active; soft = muted surface-muted buttons.',
    radius:
      'Corner radius of every button by radius token. Default md (squircle); pass full for pills. The root is a bare row.',
    stepLabel:
      'The previous and next buttons. icon (default) = the chevron alone in a square button the height of the page buttons; text = chevron and the word from previousLabel or nextLabel.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the buttons in order',
      Enter: 'activates the focused button',
      Space: 'activates the focused button',
    },
    pointer: [
      'click on a page number selects it',
      'the previous and next buttons step one page and are disabled at the ends',
    ],
    a11yNotes: [
      'The current page has aria-current="page"; other numbers have aria-label "Page N" (pageLabel).',
      'The previous and next buttons have an accessible name with or without a word. Written words are also the name, so both say the same.',
      'The disabled end button uses the disabled attribute.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'page-indicator',
  intent:
    'A compact pager for a card that shows a few items one at a time: pressable bars, previous and next, and an n / total count.',
  keywords: [
    'pager',
    'page dots',
    'carousel dots',
    'page indicator',
    'bars',
    'one at a time',
    'questions pager',
    'wizard dots',
  ],
  pairs: ['card', 'agent-request', 'button'],
  consider: [
    { id: 'stepper', when: 'it shows linear progress through labelled steps, not pressable pages' },
    { id: 'pagination', when: 'it pages a long data set with page numbers' },
  ],
  guidance: [
    'Use it when a card pages through two to about eight items and the user can jump to any of them.',
    'It is not progress: a page can be done out of order. Pass done(index) for the filled bars.',
    'Name each page with labels (for example the question text) so a bar has an accessible name.',
  ],
  category: 'navigation',
  jobs: ['go-to-page'],
  props: {
    count: 'Number of pages.',
    value: 'Controlled current page, 0-based.',
    defaultValue: 'Initial current page when uncontrolled. Default 0.',
    done: 'Function from a page index to whether that page is done. A done bar is filled, an open bar is hollow.',
    labels: 'Accessible name of each page, one per index. Default "Page n".',
    titles: 'Optional hover tooltip title per bar, one per index.',
    disabled: 'Disable all bars and navigation controls. Default false.',
    size: 'Mark size: xs (4px bars) or sm (6px bars, default).',
    showControls:
      'Show previous and next buttons around the bars. Needs previousLabel and nextLabel.',
    previousLabel: 'Accessible name of the previous button.',
    nextLabel: 'Accessible name of the next button.',
    showCount: 'Show the "n / total" count after the bars.',
    countLabel:
      'Formatter for the visible count when showCount is true (receives 1-based current page and total).',
  },
  events: {
    onValueChange:
      'a page is chosen by press, the arrow keys, Home, End or the previous and next buttons',
  },
  variants: {
    size: 'xs bars are 4px high with a 16px current bar; sm bars are 6px high with a 24px current bar. Every bar has a 24px hit target.',
  },
  docs: {
    a11yNotes: [
      'The bars are buttons in a group; the current one has aria-current="step" and is the only tab stop. Arrow keys, Home and End move between pages.',
      'Each bar is named by labels[index], so done and open pages are announced by the page name rather than by colour.',
    ],
  },
});

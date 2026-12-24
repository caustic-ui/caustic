import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'shimmer-text',
  intent:
    'Quiet text with a light band sweeping across it, for the live verb beside a working indicator.',
  keywords: [
    'loading text',
    'shine effect',
    'text sweep',
    'animated text',
    'working verb',
    'busy label',
    'status verb',
    'live label',
    'pending text',
    'moving text',
  ],
  pairs: ['thinking', 'tool-call', 'loading-indicator'],
  consider: [
    {
      id: 'skeleton',
      when: 'a longer text or a block of content is loading and has a shape to hold',
    },
    { id: 'progress', when: 'the wait is measured, so the amount done can be shown' },
  ],
  guidance: [
    'Keep it to one short phrase on one line, such as Searching or Running tests.',
    'Set active to false when the work ends so the words stop moving; the text stays in place.',
    'It takes size and weight from its parent; set a type class through className.',
  ],
  category: 'primitive',
  jobs: ['show-progress'],
  props: {
    children: 'The words. A string, because the band repeats it.',
    active:
      'false shows the plain text without the band (the work is done). Reduced motion does the same.',
    className: 'Extra classes on the root, e.g. a type role.',
  },
  docs: {
    a11yNotes: [
      'Screen readers read the text once; the band is aria-hidden.',
      'Reduced motion (app setting or OS) shows plain text with no band.',
    ],
  },
});

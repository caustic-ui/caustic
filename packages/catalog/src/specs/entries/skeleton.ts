import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'skeleton',
  intent: 'Hold the place of loading content with a soft shimmering block of the same shape.',
  keywords: [
    'shimmer',
    'placeholder',
    'loading state',
    'ghost content',
    'content loader',
    'skeleton screen',
  ],
  pairs: ['card', 'list', 'avatar', 'table'],
  consider: [
    { id: 'progress', when: 'the amount is known or a task is running' },
    { id: 'thinking', when: 'the wait is for the agent to reply' },
  ],
  guidance: [
    'Match the shape and size of the content it replaces: lines for text, tiles for avatars and thumbnails.',
    'Keep one loading signal per region; a skeleton and a spinner read as two.',
  ],
  category: 'primitive',
  props: {
    radius:
      'Corner token: full (text lines, so the placeholder reads as text) by default, md for tiles.',
    width: 'Pixels or any CSS length such as "70%"; applied through a CSS variable.',
    height: 'Pixels or any CSS length. Without it the block is a 10px line.',
  },
  variants: {
    radius:
      'Corner token: full (text lines, so the placeholder reads as text) by default, md for tiles.',
  },
  docs: {
    a11yNotes: [
      'Decorative: aria-hidden="true". The loading region around skeletons carries aria-busy="true" or a visible status; skeletons never announce.',
      'Under prefers-reduced-motion the shimmer stops and the block stays at fill-pressed.',
    ],
  },
});

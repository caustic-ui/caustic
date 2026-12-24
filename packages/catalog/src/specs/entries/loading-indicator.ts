import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'loading-indicator',
  intent:
    'Show that work is running when the amount is unknown: a bar with a sliding fill, or a small ring.',
  keywords: [
    'spinner',
    'loader',
    'loading bar',
    'busy indicator',
    'activity indicator',
    'indeterminate',
  ],
  pairs: ['button', 'file-upload', 'alert', 'skeleton'],
  consider: [
    { id: 'progress', when: 'you know how far the work has gone' },
    { id: 'skeleton', when: 'a region is loading and its layout is already known' },
  ],
  guidance: [
    'The ring fits inline, in toolbars or while a region loads; the bar fits long tasks with no known length.',
    'Inside a control, mark it decorative and let the control carry aria-busy.',
  ],
  category: 'data',
  jobs: ['show-progress'],
  props: {
    layout: 'Horizontal bar, or compact ring.',
    tone: 'Fill or orb colour. neutral is the ink.',
    size: 'Bar height: xs 2px, sm 4px, md size-progress-h (6px), lg 8px. Ring: xs icon-md (16), sm icon-lg (20), md icon-xl (24), lg 32; the orb inside fills the box (16, 20, 24, 32).',
    label: 'Accessible name (aria-label).',
    decorative:
      'aria-hidden with no role; use inside a control that already says it is busy (e.g. a loading Button).',
  },
  variants: {
    layout:
      'bar = horizontal track with a sliding fill; ring = compact dotted orb for inline and control use.',
    tone: 'Colour of the fill (bar) or the orb (ring). neutral is the ink: surface-inverse on a bar, the ink orb on a ring; each status tone takes its status solid.',
  },
  docs: {
    a11yNotes: [
      'Named "Loading" unless label says otherwise; announce completion elsewhere.',
      'Reduced motion holds the ring orb at a still frame.',
    ],
  },
});

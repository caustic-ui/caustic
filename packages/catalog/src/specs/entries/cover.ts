import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'cover',
  intent:
    'Center one focal element vertically inside a full-height or fixed-height container while optionally pinning top and bottom bands to the edges.',
  keywords: ['vertical center', 'hero', 'full height', 'splash', 'centered layout', 'empty stage'],
  pairs: ['card', 'empty-state', 'button', 'page-container'],
  consider: [
    {
      id: 'page-container',
      when: 'content flows naturally from top to bottom with a horizontal max-width constraint',
    },
    {
      id: 'split-layout',
      when: 'the screen pairs two side-by-side columns rather than centering one focal block',
    },
  ],
  guidance: [
    'Use minHeight="viewport" for standalone sign-in, onboarding or hero pages that occupy the entire viewport.',
    'Use minHeight="contained" (default) inside a bounded parent such as a modal, card or pane so Cover fills its parent height cleanly.',
    'Place the focal content inside CoverCenter so automatic vertical margins keep it centered even when CoverTop or CoverBottom are omitted.',
  ],
  category: 'structure',
  props: {
    minHeight:
      'Minimum height preset: viewport (100dvh), contained (100%, default) or dialog (640px).',
    padding:
      'Container padding on the canonical spacing ladder: none (0px), md (16px), lg (24px, default) or xl (32px).',
    gap: 'Minimum vertical gap separating CoverTop, CoverCenter and CoverBottom: md (16px), lg (24px, default) or xl (32px).',
    surface: 'Opaque semantic background surface: bg (default), sunken or surface.',
    children: 'CoverCenter with optional CoverTop and CoverBottom slots.',
  },
  variants: {
    minHeight: 'Sets the minimum block size of the centering container.',
    padding: 'Outer inset around all Cover slots.',
    gap: 'Minimum vertical breathing space between pinned and centered slots.',
    surface: 'Opaque background surface fill with matching focus offset.',
  },
  docs: {
    a11yNotes: [
      'Cover renders neutral layout containers; place header, main and footer landmarks inside CoverTop, CoverCenter and CoverBottom as the page outline requires.',
      'Visual top-to-bottom order matches DOM order across every height preset.',
    ],
  },
});

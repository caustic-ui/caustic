import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'aspect-frame',
  intent:
    'Lock media, video or preview surfaces to a fixed aspect ratio with an optional sunken double-bezel frame and corner overlays.',
  keywords: ['aspect ratio', 'media frame', 'thumbnail', 'video container', 'bezel', 'overlay'],
  pairs: ['card', 'badge', 'button', 'bento-grid'],
  consider: [
    {
      id: 'card',
      when: 'grouping titled text content and actions rather than a ratio-locked media surface',
    },
  ],
  guidance: [
    'Enable framed to wrap the viewport in a recessed 4px double-bezel tray with concentric inner corners.',
    'Use fit="contain" for diagrams, charts or artwork that must never crop at the edges.',
    'Place badges, duration pills or action triggers inside AspectFrameOverlay so they anchor cleanly inside the media bounds.',
  ],
  category: 'structure',
  jobs: ['show-picture'],
  props: {
    ratio: 'Locked width-to-height proportion: 16/9 (default), 4/3, 1/1, 3/2 or 21/9.',
    fit: 'Object-fit behaviour applied to direct img, video, svg and canvas children: cover (default) or contain.',
    radius: 'Outer corner radius on the token scale: none, sm, md, lg (default) or xl.',
    framed:
      'Wraps the media viewport in a sunken 4px outer bezel with a 1px subtle border and concentric inner radius.',
    placement:
      'AspectFrameOverlay: corner or center anchor (top-start, top-end, bottom-start, bottom-end or center).',
    children:
      'Direct media element (img, video, svg, canvas) and optional AspectFrameOverlay slots.',
  },
  variants: {
    ratio: 'Locks the container height to the requested width-to-height proportion.',
    fit: 'Switches direct media children between full-bleed cover cropping and uncropped contain fitting.',
    radius: 'Controls the outer corner radius, stepping inner corners down one notch when framed.',
    framed: 'Adds a recessed 4px outer tray and 1px subtle border around the media viewport.',
    placement: 'Positions AspectFrameOverlay at one of four corners or centered over the frame.',
  },
  docs: {
    a11yNotes: [
      'Provide meaningful alt text on child img elements or mark decorative media aria-hidden.',
      'Ensure controls or labels placed inside AspectFrameOverlay maintain contrast over the underlying media.',
    ],
  },
});

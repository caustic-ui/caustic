import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'segmented-control',
  intent: 'Switch between two to five short, mutually exclusive views or modes in place.',
  keywords: ['mode switch', 'view switch', 'toggle buttons', 'pill switch'],
  pairs: ['tabs', 'section-header'],
  consider: [
    { id: 'tabs', when: 'the choice swaps a whole panel of content under it' },
    { id: 'select', when: 'there are more than five options or the labels are long' },
    { id: 'toggle-group', when: 'several options can be on at once' },
  ],
  guidance: [
    'The default radius fits both a mode switch (Ask, Plan, Build) and a view switch.',
    'Icon-only segments (an icon with no label) each need an aria-label.',
  ],
  category: 'form',
  labelRequired: true,
  parts: {
    SegmentedControlItem:
      'One segment: text, an icon or both. An icon with no text makes an icon-only segment.',
  },
  props: {
    variant:
      'Track and selection: solid = recessed bg-bg-sunken track with flat matte bg-surface-raised thumb (default); ghost = bare trackless tabs with fill-selected active segment.',
    radius:
      'Track radius. md (default) is the track at every size, with sm segments inside its 4px inset. Another value sets the track; none also sets the segments.',
    size: 'Segment height and type: xs segment-xs 22 / small, sm segment-sm 24 / body, md segment-md 26 / body (default), lg segment-lg 32 / body. The track pads segment-pad (4). Under data-density="desktop" the pad is 3 and the segments 18 / 22 / 26 / 34, so the outer heights are 24 / 28 / 32 / 40 like the other controls.',
    value: 'Controlled value.',
    defaultValue: 'Uncontrolled initial value.',
    orientation:
      'Layout and arrow-key axis. Vertical stretches segments to the track width and left-aligns their content.',
    disabled: 'Disables every segment.',
    children: 'The segments (item elements with a value).',
  },
  events: {
    onValueChange: 'a segment is selected by click or arrow key',
  },
  variants: {
    variant:
      'Track and selection: solid (default) = recessed bg-bg-sunken track + flat matte bg-surface-raised active thumb (no shadow); ghost = bare trackless tabs with fill-selected.',
    radius:
      'Track radius. md (default) is the track at every size, with sm segments inside its 4px inset. Another value sets the track; none also sets the segments.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'select next (horizontal)',
      ArrowLeft: 'select previous (horizontal)',
      ArrowDown: 'select next',
      ArrowUp: 'select previous',
      Home: 'select first',
      End: 'select last',
      Tab: 'moves focus to the selected segment, then out',
    },
    pointer: [
      'click selects a segment',
      'the selected thumb slides to the clicked segment with duration-snappy and ease-snappy; a keyboard selection is instant',
    ],
    a11yNotes: [
      'Icon-only segments need aria-label.',
      'Roving tabindex: only the selected segment is in the tab order.',
      'xs segments are 22px tall; the 2px gap and 4px track inset keep the targets separated.',
      'Forced colours (Windows high contrast): the track gets a ButtonBorder edge, and the checked segment is the system Highlight with HighlightText and a CanvasText outline, since the browser drops the fills and shadows there.',
    ],
  },
});

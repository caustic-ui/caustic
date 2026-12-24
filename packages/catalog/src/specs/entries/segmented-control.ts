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
  jobs: ['pick-view', 'pick-one', 'filter'],
  labelRequired: true,
  parts: {
    SegmentedControlItem:
      'One segment: text, an icon or both. An icon with no text makes an icon-only segment.',
  },
  props: {
    variant:
      'Track and selection: soft (default) = borderless recessed track with flat matte thumb (zero thumb shadow or ring); outline = bordered transparent track; ghost = bare trackless tabs with fill-selected active segment.',
    radius:
      'Track radius. md (default) is the track at every size, with concentric inner segments inside its 2px inset. Another value sets the track; none also sets the segments.',
    size: 'Segment height and type: xs segment-xs 24 / small, sm segment-sm 28 / body, md segment-md 32 / body (default), lg segment-lg 36 / body. The track pads segment-pad (2), so outer heights are 28, 32, 36, 40. Under data-density="desktop" the pad is 2 and the segments 20, 24, 28, 36, so the outer heights are 24, 28, 32, 40 like the other controls.',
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
      'Track and selection: soft (default) = borderless recessed track + flat matte active thumb (zero shadow or ring); outline = bordered transparent track; ghost = bare trackless tabs with fill-selected.',
    radius:
      'Track radius. md (default) is the track at every size, with concentric inner segments inside its 2px inset. Another value sets the track; none also sets the segments.',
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
      'xs segments are 24px tall inside a 28px outer track (2px track inset), meeting the 24px hit-target floor.',
      'Forced colours (Windows high contrast): the track gets a ButtonBorder edge, and the checked segment is the system Highlight with HighlightText and a CanvasText outline, since the browser drops the fills and shadows there.',
    ],
  },
});

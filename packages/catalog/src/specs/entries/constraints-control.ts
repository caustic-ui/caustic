import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'constraints-control',
  scope: 'studio',
  intent:
    'Pin a frame to its parent with a box of pins and two matching selects, plus a note on what resizing will do.',
  keywords: ['pinning', 'anchors', 'resizing', 'responsive', 'layout constraints'],
  pairs: ['position-size', 'auto-layout', 'button-group'],
  consider: [
    { id: 'alignment-pad', when: 'placing children inside an auto-layout frame instead' },
    { id: 'position-size', when: 'editing the frame position and size themselves' },
  ],
  guidance: [
    'Write the note in plain words for the current value; it is what makes the choice understandable.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    variant:
      'The box emphasis. soft (default) = the sunken neutral.well with the border.subtle hairline; outline = surface.base with a border.default hairline; solid = surface.raised, no edge; ghost = no fill or edge. Disabled is disabled.fill in every variant.',
    radius: 'Box corner radius token. Default md.',
    size: 'Stroke of the four edge pins: xs 2px, sm 3px, md 4px, lg 5px (their length and the 24px hit area stay). The box stays size-pad-box; the center pins stay 2px.',
    value: 'Controlled constraints.',
    defaultValue:
      'Uncontrolled initial constraints. The default is Scale on both axes (no pin on), so the plain render shows every pin off.',
    note: 'Footnote under the selects.',
    disabled:
      'true disables pins and selects (a frame with no parent); a record disables one axis (its pins and its select).',
    mixed:
      'Fields whose selection values differ; each shows labels.mixed in place of a value (text fields as placeholder, toggles with aria-pressed "mixed", selects as the select value) and never a substituted first value. A mixed axis shows its pins with aria-pressed "mixed" and its select with the mixed label; value may also hold null for that axis.',
    labels:
      'Every text and accessible name; no English default. group is the aria-label of the group, pins the six pin names, horizontal and vertical the aria-labels of the two selects, the options the select texts (Left, Right, Left & right, Center, Scale and Top, Bottom, Top & bottom, Center, Scale), mixed the mixed select text.',
  },
  events: {
    onValueChange: 'a pin is toggled or a select picks a constraint',
  },
  variants: {
    variant:
      'The box emphasis. soft (default) = the sunken neutral.well with the border.subtle hairline; outline = surface.base with a border.default hairline; solid = surface.raised, no edge; ghost = no fill or edge. Disabled is disabled.fill in every variant.',
    radius: 'Box corner radius token. Default md.',
  },
  docs: {
    keyboard: {
      Tab: 'pins then selects in reading order',
      Enter: 'toggle the focused pin',
      Space: 'toggle the focused pin',
      'ArrowDown / ArrowUp': 'move between the options of an open select list',
      Escape: 'close an open select list',
    },
    pointer: [
      'pressing a pin toggles it',
      'left + right on means Left & right; top + bottom on means Top & bottom; a center pin turns off the two edge pins of its axis and vice versa',
      'choosing a constraint in a select updates the pins',
    ],
    a11yNotes: [
      'The group has aria-label "Constraints"; pins are labelled Top, Bottom, Left, Right, Center X, Center Y.',
      'The pins are 2 to 4px wide: extend each hit area to 24px with a transparent pseudo-element so the pointer target stays usable (pins are 8px apart, so the extended areas must not overlap the neighbours).',
      'The selects repeat the same information as text so the picture is never the only cue.',
    ],
  },
});

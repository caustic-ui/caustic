import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'separator',
  intent:
    'A thin rule that divides rows, toolbar groups or inline items, optionally with a centred label.',
  keywords: ['divider', 'rule', 'hr', 'hairline', 'line', 'spacer'],
  pairs: ['button-group', 'menu', 'card'],
  consider: [
    { id: 'resize-handle', when: 'people should drag the line to resize the panels on each side' },
  ],
  guidance: [
    'Use a rule to divide, not to decorate; spacing is often enough when grouping is clear.',
    'A vertical rule takes its height from the row it sits in.',
  ],
  category: 'structure',
  props: {
    spacing:
      'Space kept on both sides across the line (margin above and below a horizontal rule, left and right of a vertical one): none 0, xs 4, sm 8, md 12, lg 16, xl 24 px.',
    size: 'Line thickness and label scale: xs 0.5px / text-caption, sm 1px / text-caption, md 1px / text-small (default), lg 2px / text-body.',
    orientation: 'Direction of the rule.',
    decorative:
      'true removes the separator role (purely visual); false keeps role="separator" with aria-orientation.',
    label: 'Centered label; horizontal only.',
    labelStyle:
      'Voice of the label. kicker (default): an uppercase section heading. text: a sentence in the flow, such as an event line in a transcript, keeping its case and normal tracking.',
  },
  variants: {
    orientation: 'vertical stretches to the height of its flex row (align-self: stretch).',
    spacing:
      'Space kept on both sides across the line: above and below a horizontal rule, left and right of a vertical one. none 0, xs 4, sm 8, md 12, lg 16, xl 24 px.',
  },
  docs: {
    a11yNotes: [
      'Decorative by default. Use decorative={false} only when the divider separates distinct regions that assistive tech should announce.',
      'A label is read as normal text; do not put actions inside.',
    ],
  },
});

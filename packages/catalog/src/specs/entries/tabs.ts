import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'tabs',
  intent: 'Switch between sibling panels of content under the same heading.',
  keywords: ['tab bar', 'tab strip', 'tabbed panel', 'pivot', 'sections', 'view switcher'],
  pairs: ['badge', 'section-header', 'breadcrumb', 'scroll-area'],
  consider: [
    { id: 'segmented-control', when: 'the choice switches a view or mode of the same content' },
    { id: 'nav-list', when: 'there are many sections listed in a side column' },
    { id: 'breadcrumb', when: 'the user moves up a hierarchy rather than across siblings' },
  ],
  guidance: [
    'Use underline (default) for top-level page tabs and soft for compact squircle tabs inside panels.',
    'Keep each tab label concise (one or two words) and give TabsList an aria-label.',
  ],
  category: 'navigation',
  jobs: ['pick-view'],
  labelRequired: true,
  parts: {
    TabsList: 'Row of triggers; give it an aria-label when a page has more than one tab list.',
    TabsTrigger: 'One tab; selecting it shows its panel.',
    TabsContent: 'Panel shown while its tab is selected.',
  },
  props: {
    gap: 'Space between triggers: auto or a gap token.',
    value: 'Controlled value.',
    defaultValue: 'Uncontrolled initial value.',
    disabled: 'Disables every trigger.',
    variant: 'Tab look (see variants).',
    radius:
      'Tab corner by radius token (default md on soft tabs; pass full for pills). Underline tabs draw none.',
    size: 'Trigger height and type: sm 28 small, md 34 (tab-h) body, lg 40 body.',
    children: 'A list of triggers and optional panels.',
  },
  events: {
    onValueChange: 'a tab is activated by click or arrow key',
  },
  variants: {
    gap: 'Space between triggers. auto: 20 on underline, 4 between pills; a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    variant:
      'underline (default): text tabs on a hairline with a 1.5px ink bar under the selected tab. soft: squircle tabs (default radius md) on bg-surface-raised.',
    radius:
      'Tab corner: md (squircle) by default on soft tabs; pass full for pill tabs. Underline tabs draw none.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'focus and activate next tab',
      ArrowLeft: 'focus and activate previous tab',
      Home: 'first tab',
      End: 'last tab',
    },
    pointer: [
      'click activates a tab',
      'the selected bar (or pill) slides to the clicked tab with duration-snappy and ease-snappy; a keyboard activation is instant',
    ],
    a11yNotes: [
      'Give the tab list an aria-label when more than one tab list is on the page.',
      'Triggers are 28px or taller, so the target meets the minimum at every size.',
    ],
  },
});

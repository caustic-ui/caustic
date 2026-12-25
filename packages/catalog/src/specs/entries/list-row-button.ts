import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'list-row-button',
  intent:
    'One list row that is a whole button, for opening a view or selecting an item, with an optional value and chevron.',
  keywords: [
    'drill in',
    'chevron row',
    'menu row',
    'settings row',
    'nav row',
    'option row',
    'destructive row',
    'selectable row',
    'file row',
    'member row',
  ],
  pairs: ['side-panel', 'badge', 'avatar', 'icon-button'],
  consider: [
    {
      id: 'menu',
      when: 'the row is a choice inside a floating menu rather than a row on the page',
    },
    { id: 'list', when: 'the rows are read-only or scanned, not each a way into a view' },
    { id: 'settings-list', when: 'each row sets one value with a control on the same line' },
    { id: 'nav-list', when: 'the rows form a sidebar of pages or sessions with groups and counts' },
  ],
  guidance: [
    'Keep titles to one line: a long title truncates, so put the detail in meta or value.',
    'Use tone danger for a destructive row such as delete or leave; its title and icon take the danger colour.',
    'Mark the current row with selected: it sets aria-current and keeps its fill under the pointer.',
  ],
  category: 'list',
  jobs: ['go-to-place', 'quiet-action'],
  props: {
    icon: 'Lead icon or tile, in a 16px box.',
    lead: 'Lead content wider than an icon (a Badge, a kind chip): auto width, before the title and after any icon. Read by assistive tech.',
    children: 'The title. One line; a long title truncates with an ellipsis.',
    meta: 'Small text after the title, tertiary. One line; it truncates too.',
    value: 'Trailing value text, tertiary; does not shrink.',
    chevron: 'Trailing ChevronRight for a row that opens a deeper view.',
    selected:
      'The current row: fill-selected, data-selected and aria-current="true". It keeps the fill under the pointer.',
    variant: 'Face emphasis: soft or ghost. Default ghost.',
    size: 'The option-row scale shared with Menu items: xs 28, sm 32, md 36 (default), lg 40; padding 12 / 12 / 12 / 16, gap 8 / 8 / 8 / 12, body text.',
    radius: 'Corner radius of the row. Default sm.',
    disabled: 'Native disabled: text-disabled, no pointer events, no hover.',
    asChild:
      'Render the child element (e.g. a router link) as the row. Its children become the title, which is not wrapped, so a long title in this mode does not truncate.',
  },
  events: {
    onClick: 'activated by pointer, Enter or Space, and not disabled',
  },
  variants: {
    variant:
      'Face emphasis. soft = matte bg-surface resting row (danger: danger-wash). ghost = no face until hover (default). Hover and pressed draw fill-hover and fill-pressed over the face.',
    radius:
      'Corner radius of the row. Default sm (8), concentric inside a md panel. full is not offered.',
  },
  docs: {
    keyboard: {
      Enter: 'activate',
      Space: 'activate',
    },
    pointer: [
      'hover draws fill-hover over the face (danger-wash on a ghost danger row)',
      'a selected row keeps fill-selected under the pointer',
      'a disabled row takes no pointer events and no hover',
    ],
    a11yNotes: [
      'The row is a native button with type="button". Its title is the accessible name; meta and value are read with it.',
      'Icons, tiles and the chevron are aria-hidden. Put the meaning in the title or meta, not in the icon.',
      'selected sets aria-current="true" (the row is the current place), not aria-selected: a list row is not a choice.',
      'Disabled sets the native disabled attribute; with asChild it sets aria-disabled on the child.',
    ],
  },
});

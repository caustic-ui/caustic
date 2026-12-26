import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'nav-list',
  intent:
    'A sidebar column of nav items, workspace pages or agent sessions, with groups, counts and nesting.',
  keywords: ['sidebar nav', 'side navigation', 'nav menu', 'page list', 'session list', 'tree nav'],
  pairs: ['side-panel', 'icon-button', 'menu', 'kbd'],
  consider: [
    { id: 'list', when: 'the rows are settings or content rather than places to go' },
    { id: 'tabs', when: 'a few views switch inside one panel' },
  ],
  guidance: [
    'Keep icons consistent: every top-level item has one, or none does. In a windowed list a mix also shifts the labels as rows mount.',
    'Put a row menu in rowActions, never inside the item text: a link must not hold a button.',
    'In sessions, only running shows the agent orb; review means a person must act.',
  ],
  category: 'list',
  jobs: ['go-to-place'],
  labelRequired: true,
  parts: {
    NavListItem: 'One entry of the list; carries the current state and can hold nested entries.',
  },
  props: {
    statusLabels:
      'NavListItem: the hidden status words read before the label (defaults Running, Needs review, Failed, Done); pass them to translate.',
    'aria-label': 'Accessible name of the landmark ("Workspace").',
    kind: 'What the column holds; sets the corner, the colour and the count rule (see variants).',
    as: 'Root element: a nav landmark, or a div with role group for a column that is not site navigation (a session list).',
    variant: 'Container style: ghost (default) or soft.',
    radius: 'Landmark radius; unset = none.',
    gap: 'Space between the items of a run: auto or a gap token.',
    size: 'Row scale (optionRowSize): rows xs 28, sm 32, md 36 (default), lg 40; inline padding 12, 12, 12, 16 with gap 8, 8, 8, 12; text small (medium), body, body, body (medium); icons 14, 16, 16, 16 by the text. Nested links keep 24, 28, 30, 32.',
    heading: 'NavListGroup prop. Section heading text.',
    headingAction: 'NavListGroup prop. One IconButton xs at the end of the heading.',
    addLabel:
      'NavListGroup prop. Shortcut for the add action: renders an IconButton xs with a plus glyph and this aria-label as the heading action (ignored when headingAction is set). No built-in default.',
    icon: 'NavListItem prop. Leading glyph.',
    leading: 'NavListItem prop. Any leading node, unsized; used when there is no icon or status.',
    status:
      'NavListItem prop. Session status: running = 12px spectrum orb (the agent is working, label medium); review = info dot (needs a person); failed = danger dot; done = check. Replaces the icon; a visually hidden word ("Running: ") starts the label.',
    meta: 'NavListItem prop. Trailing text before the count (session time or status word).',
    count: 'NavListItem prop. Count at the end.',
    rowActions:
      'NavListItem prop. Actions at the end of the row, beside the link and not in it: IconButton xs, or a Menu with one as its trigger. They take the place of meta and count while the row is hovered, has keyboard focus or has its menu open; without hover (touch) they always show, after the tail. The row keeps its height, spacing and label width.',
    hot: 'NavListItem prop. Renders the count as a pill in the landmark tone and variant.',
    sub: 'NavListItem and NavListSubItem prop. Nested NavListSubItem entries; makes the entry a disclosure. Three levels at most: on a third-level sub-item it is ignored: not rendered, no disclosure and no warning.',
    current:
      'NavListItem prop. Marks the current page: aria-current="page" and the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes.',
    href: 'NavListItem prop. Link target; without it the item renders a button.',
    expanded: 'NavListItem / NavListSubItem prop (entries with children). Controlled disclosure.',
    defaultExpanded: 'NavListItem / NavListSubItem prop. Uncontrolled initial disclosure.',
    itemProps:
      'NavListItem and NavListSubItem prop. Attributes and ref of the outer li; every other prop goes to the link or button in it. className and style merge with those of the row. In a windowed list, set aria-posinset and aria-setsize here on every mounted row, and measure the row with ref. The space for a leading icon is computed from the mounted rows only, so labels can shift while scrolling when only some rows have an icon.',
    asChild: 'NavListItem prop. Render the link as the child element (a router link).',
  },
  events: {
    onClick: 'an item is activated (NavListItem prop)',
    onSelect:
      'an item is activated by pointer, Enter or Space (NavListItem prop; for rows that switch a view in place, such as pages and sessions)',
    onAdd: 'the add button of a group is activated (NavListGroup prop, with addLabel)',
    onExpandedChange:
      'a disclosure item or sub-item is activated; the argument is the new expanded state (NavListItem / NavListSubItem prop)',
  },
  variants: {
    variant:
      'Container style. ghost (default) = bare sidebar list with muted bg-fill-selected active item; soft = subtle matte bg-surface container with muted bg-fill-selected active item.',
    radius:
      'Corner radius of the landmark (BlockRadius). Unset = none: the items sit on the sidebar; the links keep their own radius.',
    gap: 'Space between the items of a run. auto is 4px for every kind; a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    kind: 'What the column holds; sets the corner, the colour and the count rule. navigation = sidebar items in text-secondary (default). pages (was page-list) = md-small radius page rows in text, a small title row with the add button, the count on hover only. sessions (was session-list) = md radius session rows in text, 4px apart, with the status column.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the links, disclosure buttons and row actions in DOM order (the actions of a row come after its link and show while focused); nested links are skipped while collapsed',
      'Enter / Space':
        'activates the focused item: a link navigates, a disclosure toggles its children',
    },
    pointer: [
      'hovering an item fills it with fill-hover and darkens its text',
      'hovering an item with rowActions shows them where its meta and count were',
      'pressing a disclosure item toggles its children; the chevron rotates',
    ],
    a11yNotes: [
      'A nav landmark with ul / li groups. The current page uses aria-current="page"; do not rely on the selected fill alone.',
      'A disclosure item is a button with aria-expanded and aria-controls pointing to its sub list; the chevron is decorative. A level-2 sub-item with children works the same way; nested lists are ul inside the parent li, so the levels are exposed by the list structure.',
      'Row actions are siblings of the link, so each keeps its own name and Tab stop. Name the row in the label ("Actions for Pricing"), because every row has the same button.',
      'A windowed list mounts only the rows in view: give every mounted row aria-posinset (its place, from 1) and aria-setsize (the length of the whole list) through itemProps, so a screen reader announces the real position.',
      'The nesting guide is decorative (a pseudo-element).',
      'The hot count is a pill with the number as text; give the link a name that includes the meaning when it matters ("Sessions, 3 need attention") with aria-label or visually hidden text.',
      'Section headings label the group that follows (aria-labelledby on the ul).',
      'Contrast: text-secondary on the sidebar surface, text on the bg-fill-selected current item and text-inverse on surface-inverse pass their thresholds.',
      'Session status is stated in text, not by colour alone: the meta shows "now", "Review", "Failed" or the time, and the label starts with a visually hidden status word ("Running: …", "Needs review: …", "Failed: …", "Done: …"). The orb stops rotating under reduced motion. The info and danger dots pass the 3:1 non-text rule.',
      'A session column that is not site navigation uses as="div" (role group with the aria-label), so a sidebar does not gain one landmark per session list. The current row still uses aria-current="page".',
      'The add button has no built-in English: addLabel is supplied by the consumer.',
    ],
  },
});

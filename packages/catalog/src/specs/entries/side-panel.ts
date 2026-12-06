import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'side-panel',
  intent:
    'The frame of a side region: a header, a scrolling body and a footer, with resize and collapse.',
  keywords: ['sidebar', 'dock', 'pane', 'inspector panel', 'drawer', 'aside'],
  pairs: ['nav-list', 'scroll-area', 'tabs'],
  consider: [
    { id: 'sheet', when: 'the panel opens over the page for a short task and then closes' },
  ],
  guidance: [
    'Put panel tabs (Tabs, SegmentedControl or chips) in the header; the panel holds no content logic.',
    'It reports collapse and width changes; remembering them is up to the app.',
    'variant is only solid or subtle. Use attached for a panel flush with the wall (no radius, no shadow) and shadow to tune the lift; resizable needs a resizeLabel.',
  ],
  category: 'structure',
  labelRequired: true,
  props: {
    placement:
      'Region the panel sits in: start (left column) or end (right column). Sets the attached hairline edge, the collapse icon and the resize handle edge.',
    variant: 'Look of the surface, see the variant axis.',
    attached:
      'Structure: false floats the panel inset from the stage (radius md, default edge hairline); true sits it flush with the wall (no radius, no shadow, one hairline on the stage edge). Not a look.',
    radius:
      'Corner radius. Default md when floating, none when attached; a value sets every corner.',
    shadow: 'Height shadow. Default none (edge hairline when solid floating).',
    size: 'Density of the header and footer: the header min-height is 32, 40, 48 and 56 (xs to lg); the title is body medium at xs and sm, title-sm medium at md, and title normal at lg; the footer padding steps 8, 12, 16 and 24.',
    label:
      'Accessible name of the landmark (aria-label), for example "Layers". Supplied by the app so it can be translated.',
    width: 'Controlled width in px, clamped to 240 to 480.',
    defaultWidth: 'Uncontrolled initial width in px; 352 when omitted.',
    resizable:
      'Show the ResizeHandle on the edge facing the stage. Drag it, or focus it and use ArrowLeft / ArrowRight (8px, Shift 32px), Home and End; double-click returns to 352. The width stays within 240 to 480.',
    resizeLabel:
      'Accessible name of the resize handle (for example "Panel width"). The handle renders only when it is given.',
    formatWidthText: 'aria-valuetext builder passed to the handle.',
    collapsed: 'Controlled collapsed state.',
    defaultCollapsed: 'Uncontrolled initial state.',
    collapsible:
      'Render the collapse button in the header. When false the panel can still be collapsed through the controlled prop.',
    collapseLabel:
      'aria-label of the collapse button (for example "Hide layers panel"). Required when collapsible.',
    shortcut:
      'Optional key combination that toggles collapse while focus is inside the panel (for example "Alt+["). Written as modifiers joined with + then a KeyboardEvent.key. The app owns any global shortcut.',
    title: 'Header title. Use header instead for tabs.',
    header: 'Header content in place of title (panel tabs, a segmented control). Rendered flex-1.',
    actions: 'Header actions.',
    footer: 'Footer content.',
    dividers:
      'Hairlines under the header and above the footer. The header hairline appears only once the body is scrolled (data-scrolled on the header); the footer hairline is always on.',
    scrollLabel:
      'Passed to the body ScrollArea as its region label when the body is a primary reading surface.',
    id: 'Panel id, the target of aria-controls on the collapse button and on any external toggle. Generated when omitted.',
    children: 'Body content.',
  },
  events: {
    onCollapsedChange:
      'the collapse button, the shortcut or the controlled prop path asks to collapse (true) or expand (false); not fired for a prop-driven change',
    onWidthChange: 'the resize handle changes the width; the payload is the clamped width in px',
  },
  variants: {
    placement:
      'Region the panel sits in. start = the left column of the stage (library, layers, agent chat); end = the right column (inspector). Sets the attached hairline (the edge facing the stage), the collapse icon, and the resize handle edge and direction (reverse on end).',
    variant:
      'Look of the surface; both use the surface fill. solid (default) = the plain fill. subtle = the same fill with a 1px inside edge (border). Structure (attached, shadow) is not a variant.',
    radius:
      'Corner radius. Default md when floating and none when attached. A value sets every corner to that radius token.',
    shadow:
      'Height shadow, as on Card. Default none; an explicit value (sm, md, lg) applies when floating or attached.',
  },
  docs: {
    keyboard: {
      Enter: 'on the collapse button: collapse',
      Space: 'on the collapse button: collapse',
      shortcut:
        'with the shortcut prop set and focus inside the panel: toggle collapse (does nothing when the key combination is not matched exactly)',
      Tab: 'collapsed content is inert, so focus skips it; focus never lands in a hidden panel',
      'ArrowLeft / ArrowRight / Home / End': 'on the resize handle: resize (see ResizeHandle)',
    },
    pointer: [
      'the collapse button toggles; the width animates to 0 with duration-base and ease-standard, and the content becomes inert at the start of the collapse and visible again at the start of the expand',
      'dragging the handle resizes within 240 to 480; double-click returns to 352',
      'when collapsing moves focus out of the panel (focus was on the collapse button), focus moves to the element that has aria-controls pointing at the panel, if one is present, otherwise to the document body',
    ],
    a11yNotes: [
      "The root is a complementary landmark and must be named. The title is a real h2; with a tab header, the label alone names the panel and the tabs follow the app's own tab semantics.",
      "Collapsed content is inert (and visibility hidden), so it leaves the accessibility tree and tab order but keeps its state. The root stays in the DOM so an external toggle's aria-controls remains valid.",
      'External toggles (the app toolbar buttons) must set aria-expanded and aria-controls to the panel id; the app owns their labels.',
    ],
  },
});

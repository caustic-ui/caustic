import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'app-shell',
  intent:
    'Frame a web or desktop workspace with an optional icon rail, collapsible sidebar, sticky 48px header, fluid main stage and optional trailing aside.',
  keywords: [
    'console shell',
    'desktop shell',
    'connected chrome',
    'dual rail',
    'sidebar layout',
    'inset shell',
    'titlebar',
    'mobile drawer',
  ],
  pairs: ['nav-list', 'breadcrumb', 'page-container', 'side-panel', 'sheet', 'section-header'],
  consider: [
    {
      id: 'split-layout',
      when: 'the screen only needs a two-column split inside an existing page rather than full application chrome',
    },
    {
      id: 'side-panel',
      when: 'only one docked resizable panel is needed inside an existing workspace layout',
    },
    {
      id: 'page-container',
      when: 'the page uses a centered reading or marketing layout without persistent navigation rails',
    },
  ],
  guidance: [
    'Use variant="connected" with trafficLightInset and header draggable for desktop apps where rail, sidebar and titlebar share one continuous sunken frame.',
    'Place AppShellSidebarTrigger and AppShellAsideTrigger anywhere inside AppShell to toggle panels without wiring manual context state.',
    'Omit AppShellRail when a single sidebar is enough; its auto grid track collapses cleanly to zero width.',
  ],
  category: 'structure',
  props: {
    variant:
      'Frame treatment: flat (hairline dividers, default), inset (rounded stage on sunken shell) or connected (desktop continuous sunken chrome).',
    headerSpan:
      'Header span: stage (above main and aside, default) or full (spans the entire top row over rail and sidebar).',
    sidebarWidth: 'Width of the desktop sidebar rail: sm (220px, default) or md (248px).',
    sidebarOpen: 'Controlled open state of the desktop sidebar at 900px and wider.',
    defaultSidebarOpen: 'Initial uncontrolled open state of the desktop sidebar. Default true.',
    asideOpen: 'Controlled open state of the trailing aside at 1280px and wider.',
    defaultAsideOpen: 'Initial uncontrolled open state of the trailing aside. Default true.',
    mobileNavOpen: 'Controlled open state of the mobile navigation Sheet below 900px.',
    defaultMobileNavOpen: 'Initial uncontrolled open state of the mobile navigation Sheet.',
    mobileNavTitle:
      'Title of the mobile navigation Sheet. Default: none shown; the Sheet is named "Navigation".',
    trafficLightInset:
      'Reserve macOS traffic-light safe leading padding on AppShellSidebarHeader or AppShellHeader depending on sidebar state and headerSpan.',
    contained:
      'Constrain height to the parent container (h-full) instead of full viewport (min-h-dvh).',
    draggable:
      'AppShellHeader or AppShellSidebarHeader prop enabling desktop window dragging while keeping interactive controls clickable.',
    width:
      'AppShellSidebar prop (sm or md) or AppShellAside prop (toc 200px or inspector 320px) overriding the rail width.',
    label:
      'Accessible landmark or button name for AppShellRail, AppShellSidebar, AppShellAside or panel trigger buttons.',
    closeLabel:
      'AppShellSidebar prop. Accessible name of the close button of the mobile navigation Sheet. Default "Close".',
    children:
      'Optional AppShellRail, AppShellSidebar (with optional AppShellSidebarHeader), AppShellHeader, AppShellMain and optional AppShellAside.',
  },
  events: {
    onSidebarOpenChange: 'Fires when the desktop sidebar opens or closes.',
    onAsideOpenChange: 'Fires when the trailing aside opens or closes.',
    onMobileNavOpenChange: 'Fires when the mobile navigation Sheet opens or closes.',
  },
  variants: {
    variant:
      'Surface separation style: flat hairlines, inset rounded stage, or connected continuous sunken desktop chrome.',
    headerSpan: 'Header placement across stage and aside only, or across the full window width.',
    contained: 'Switches between full-viewport min-h-dvh and parent-bounded h-full scroll.',
    width: 'Desktop rail width token for sidebar (220px or 248px) and aside (200px or 320px).',
    open: 'Desktop visibility state for collapsible sidebar and trailing aside.',
    trafficLightInset:
      'Applies macOS traffic-light safe leading inset to the top-left header band.',
    draggable: 'Marks the header band as a desktop window drag region.',
  },
  docs: {
    a11yNotes: [
      'AppShellRail, AppShellSidebar, AppShellHeader, AppShellMain and AppShellAside render semantic nav, aside, header and main landmarks.',
      'Supply distinct label props on AppShellRail, AppShellSidebar and AppShellAside when multiple landmarks appear on the same page.',
      'Below 900px the sidebar opens inside a modal Sheet with focus trapping and Escape dismissal.',
      'The 900px and 1280px breakpoints are container queries on the shell width, not the viewport: an embedded shell or a scaled root (CSS zoom) follows its own width. Give the shell a definite width (a block parent, w-full in a normal flow); a shrink-wrapped flex or inline parent collapses it.',
    ],
  },
});

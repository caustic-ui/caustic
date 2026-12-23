import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'scroll-area',
  intent:
    'A scroll container with a thin themed scrollbar and an optional edge fade, keeping native scrolling.',
  keywords: ['scrollbar', 'overflow', 'scroll view', 'scroll container', 'scrollable'],
  pairs: ['side-panel', 'table', 'list', 'code-diff'],
  consider: [
    { id: 'side-panel', when: 'you need a full panel with a header and a scrolling body' },
  ],
  guidance: [
    'The parent sets the height (a flex child with min-height 0, or a fixed height); the area never picks one.',
    'Use viewportRef to auto-scroll a chat; the component never scrolls on its own.',
  ],
  category: 'structure',
  props: {
    orientation: 'Which axes scroll. The others are overflow hidden.',
    scrollbar:
      'Scrollbar visibility: hover shows the thumb on pointer, focus and scroll; always keeps it visible for dense reference panes.',
    fade: 'Fade the content out at the edges where more content continues (mask on the viewport, so it works on any surface colour).',
    label:
      'Accessible name for the scrolling region. When given, the viewport is role="region" with this aria-label while it overflows. Supplied by the app so it can be translated. Provide it whenever the area is a primary reading surface (chat, navigation tree, token list).',
    viewportRef: 'Ref to the scrolling element, for scroll-to-bottom and measuring.',
    children: 'Scrolled content.',
  },
  events: {
    onScroll: 'the viewport scrolls (native scroll event, unthrottled)',
  },
  variants: {
    orientation:
      'Which axes scroll; the others are overflow hidden. vertical for lists, trees, logs and chat; horizontal for one row of tokens or chips; both only for a grid that scrolls on two axes.',
  },
  docs: {
    keyboard: {
      ArrowDown:
        'scroll down by the native line step (focused viewport, or a focused control inside that does not use the key itself)',
      ArrowUp: 'scroll up',
      PageDown: 'scroll down by one viewport',
      PageUp: 'scroll up by one viewport',
      Home: 'scroll to the start',
      End: 'scroll to the end',
      'ArrowRight / ArrowLeft': 'scroll horizontally when orientation includes horizontal',
    },
    pointer: [
      'wheel, trackpad and touch scroll natively; the component never intercepts or re-dispatches them',
      'the thumb is draggable with the native scrollbar',
      'overscroll is contained so a scrolled-to-end panel does not scroll the page behind it',
      'scroll-behavior is auto: keyboard scrolling is immediate; reduced motion needs no extra handling',
    ],
    a11yNotes: [
      'A scrollable region must be reachable by keyboard (axe scrollable-region-focusable): the viewport takes tabIndex 0 only while its content overflows and holds nothing operable. With a control inside, Tab goes straight to that control and the browser scrolls the area from there. It follows content that changes at run time, and keeps focus it already has until it blurs.',
      'The focus ring of the viewport is drawn inside its own edge, so a parent that clips never cuts it.',
      'role="region" needs an accessible name; it is applied only when label is given. Areas that already sit inside a labelled landmark (a SidePanel body) and are not the main reading surface can omit label, in which case the viewport has no region role.',
      'Native scrollbars keep platform behaviour for drag, click-to-page and assistive input; the component paints only colour and width through tokens.',
      'The edge fade is decorative and must not hide the last item: the faded band is 24px and the content keeps its own end padding.',
    ],
  },
});

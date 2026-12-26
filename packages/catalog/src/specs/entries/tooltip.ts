import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'tooltip',
  intent: 'Name an icon-only control and show its keyboard shortcut on hover or focus.',
  keywords: [
    'hint',
    'hover text',
    'info tip',
    'title text',
    'label tip',
    'info icon',
    'help tooltip',
    'what is this',
  ],
  pairs: ['icon-button', 'kbd', 'button-group'],
  consider: [
    {
      id: 'popover',
      when: 'the content is longer, holds links or controls, or is help that touch users must be able to read',
    },
  ],
  guidance: [
    'It opens after 250 ms, and a neighbouring tooltip opens at once while you move along a toolbar (skipDelayDuration).',
    'Pass the shortcut prop instead of building Kbds by hand.',
    'A tap does not open it: help that touch users must read goes in a Popover on an info IconButton, and text that everyone needs in a visible description.',
  ],
  category: 'overlay',
  props: {
    content: 'The text.',
    shortcut: 'Chord shown in a Kbd after the text, e.g. ⌘Z.',
    side: 'Preferred side; flips on collision.',
    align: 'Alignment against the trigger.',
    arrow:
      'Show the 8px arrow. Off by default. The bubble sits 6px from the trigger without the arrow, and 10px with it.',
    sideOffset:
      'Distance between trigger and bubble in px: 6 without the arrow, 10 with it (includes the 4px arrow).',
    delayDuration:
      'Hover delay in ms before opening. Default 250, so a hint appears as the pointer settles, not after a pause.',
    skipDelayDuration:
      'After one tooltip closes, the window in ms in which the next tooltip opens with no delay (moving along a toolbar).',
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial open state.',
    children: 'The trigger element.',
    size: 'Height and type: xs and sm 24 (control-sm), md 28 (control-md), lg 32 (control-lg). Type: xs caption, sm and md small, lg body. Padding (vertical and horizontal): 4 and 8, 4 and 8, 8 and 12, 8 and 12 for xs, sm, md, lg.',
  },
  events: {
    onOpenChange: 'the bubble opens or closes',
  },
  docs: {
    keyboard: {
      Escape: 'close',
      Tab: 'focus shows the tooltip; leaving focus hides it. Focus that a dialog, popover or menu moves as it opens or closes does not show it',
    },
    pointer: [
      'hover opens after delayDuration (250 ms); moving to another tooltip within skipDelayDuration (300 ms) opens it at once; leaving the trigger or the bubble closes it',
      'the bubble is not interactive but stays open while the pointer is over it',
    ],
    a11yNotes: [
      'The trigger keeps its own accessible name; the tooltip only supplements it (aria-describedby).',
      'Text must not be the only place information appears; no links or buttons inside.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'dialog',
  intent: 'Ask for a decision, a short input or a form on top of the page, centred.',
  keywords: ['modal', 'confirm', 'alert dialog', 'prompt', 'popup', 'lightbox'],
  pairs: ['button', 'field', 'input', 'tag-input', 'token-diff'],
  consider: [
    {
      id: 'sheet',
      when: 'the task belongs at the right, left or bottom edge with the page still in view',
    },
    { id: 'popover', when: 'a few compact controls belong next to the element that opened them' },
    { id: 'alert', when: 'the message needs no decision and can stay on the page' },
  ],
  guidance: [
    'In a form, put data-autofocus on the first field. Unset, focus starts on the first control, often a help mark or the close button.',
    'A destructive confirm (title, description and footer buttons) says in its description how to undo.',
    'The compact form fits a two-line decision; pass title for a form with a header, body and several actions.',
  ],
  category: 'overlay',
  labelRequired: true,
  parts: {
    DialogDescription: 'Accessible description of the dialog, shown under the title.',
    DialogTitle: 'Accessible name of the dialog.',
  },
  props: {
    padding:
      'Inset of the surface: sm 16, md 24, lg 32. The space between the parts follows it: header to body 12, 20, 28 and body to footer 8, 12, 16. Unset = md; a compact xs dialog takes sm.',
    radius: 'Corner radius. Unset = lg.',
    shadow: 'Height shadow of the surface.',
    size: 'The width step. Compact xs 280 (popover-md) with a 16px inset, sm 320; sectioned xs 320, sm 380 (modal-sm, the alert width); md 480, lg 640 for both.',
    dividers:
      'Hairlines (border-subtle) under the header and above the footer of the sectioned frame. Off by default: the bands are separated by space only. On, the space above and below each line is 24px (16px in a 16px inset). No effect on the compact frame.',
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial state. Inline defaults to open.',
    modal: 'Trap focus and hide the page from assistive tech.',
    container:
      'Mount and scope the dialog inside this container element instead of the viewport. With modal enabled, only sibling children of container become inert while the rest of the page stays interactive.',
    trigger:
      'Element that opens the dialog (rendered with asChild). Optional: a dialog opened with open alone also gives the focus back when it closes.',
    title:
      'Header title. Given, the dialog renders the sectioned frame: DialogHeader (icon tile, title, description, close), DialogBody around the children and DialogFooter around footer.',
    description: 'Header supporting text (with title).',
    icon: 'Icon shown in the muted (surface-muted) tile before the title.',
    footer: 'Footer content (buttons, an optional flex-1 spacer), rendered in DialogFooter.',
    children: 'Body content with title; the parts of a custom layout without it.',
    inline: 'Render in place, open, without portal or overlay (docs, examples, embedded flows).',
    showClose:
      'Close button (top-right in the compact frame, at the end of the header in the sectioned frame).',
    closeLabel:
      'aria-label of the close button (e.g. "Close"). Required whenever showClose is true; no built-in default. Optional in the type only because it is unused when showClose is false.',
  },
  events: {
    onOpenChange: 'Escape, a close control, a DialogClose button or an outside press closes it',
  },
  variants: {
    radius:
      'Corner radius of every corner. Unset = lg. Another key rounds every corner with that token.',
    shadow:
      'Height shadow of the surface; none removes it. The surface is always the opaque surface-raised fill.',
  },
  docs: {
    keyboard: {
      Escape: 'close',
      Tab: 'cycles inside while modal',
    },
    pointer: [
      'pressing the overlay closes it (not when role="alertdialog")',
      'DialogClose buttons close it through onOpenChange(false)',
      'motion: scales in from 96% with a fade, duration-slow, ease-spring; the overlay fades with duration-base; reduced motion shows the surface without moving',
    ],
    a11yNotes: [
      'The close button has no built-in English name: your code supplies closeLabel whenever showClose is true (Sheet passes "Close").',
      'Always render a title (the title prop or DialogTitle); a description when there is supporting text. Without a description the sectioned frame drops aria-describedby.',
      'A confirm that must be answered takes role="alertdialog": an outside press no longer dismisses it, Escape still closes it, and initial focus lands on the element marked data-autofocus or else the first footer button, so put the cancelling action first. Name the confirm Button by its outcome and give it tone="danger" only for a destructive one.',
      'On close, focus returns to the element that had it when the dialog opened, with or without a trigger. If that element is gone, focus goes to the control that opened its menu or popover, else to the first control of the nearest element around it that is left.',
      'data-autofocus on a control, or on a box around it, takes the first focus in every Dialog and Sheet; the text of an input is selected. onOpenAutoFocus replaces this.',
      'To send focus somewhere else on close, call preventDefault in onCloseAutoFocus and focus that element. Focus that already moved out of the dialog stays there.',
      'Buttons name the outcome (Detach, Delete theme, Keep theme), not OK / Cancel pairs.',
      'The icon tile is aria-hidden.',
    ],
  },
});

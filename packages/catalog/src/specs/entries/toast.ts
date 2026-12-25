import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'toast',
  intent:
    'A short confirmation or error that floats in at the bottom end of the screen and leaves on its own.',
  keywords: ['snackbar', 'notification', 'flash message', 'notice', 'popup message'],
  pairs: ['button'],
  consider: [{ id: 'alert', when: 'the message must stay until the situation changes' }],
  guidance: [
    'Mount one Toaster, then call toast({ title, tone, variant, description, actionLabel }) from anywhere (pass tone; no toast.success/error helpers).',
    'toast(options) returns a numeric id; call toast.dismiss(id) to close one toast or toast.dismiss() to close all.',
    'One title, one line of detail and at most one action.',
  ],
  category: 'overlay',
  jobs: ['show-notice'],
  props: {
    variant: 'Look of the panel: solid (matte raised, default) or soft (muted status wash).',
    tone: 'Status glyph colour. Danger also sets the detail to danger-text and the role to alert. neutral shows plain text with no glyph.',
    radius: 'Corner of the panel by radius token.',
    shadow: 'Height shadow of the floating panel (defaults to sm).',
    size: 'Compact proportions across xs, sm, md (default: 40px minimum height, 12px padding, body text, 16px icon), and lg.',
    title: 'What happened.',
    description: 'One line of detail.',
    actionLabel: 'Label of the action button (ghost xs Button, calls onAction); omit for none.',
    action:
      'A custom action element in the action slot in place of the actionLabel button (a link, a ghost or soft Button); before the close button. Also lengthens the default duration to 8000ms.',
    iconAlign:
      'Vertical alignment of the leading glyph. start centres it on the first text line (the title); center centres it on the whole text block (title and detail). Same as start without a description; neutral has no glyph.',
    dismissLabel:
      'aria-label of an optional trailing close button (IconButton xs) for pointer users; omit for none (the default: Escape and the timer still dismiss). Clicking it calls onDismiss.',
    duration:
      'Milliseconds before auto-dismiss; 0 keeps it until dismissed. Default by tone: 4000, or 8000 for warning and for a toast with an action; danger never auto-dismisses. Paused while the pointer moves over it or focus is inside; a toast that appears under a resting pointer keeps counting.',
    statusLabel:
      'Hidden status word read before the title, e.g. "Failed". Use it with tone="danger".',
    inline: 'Render in place (no Toaster, no fixed positioning, no auto-dismiss).',
    label:
      'ToastViewport / Toaster prop: aria-label of the region (e.g. "Notifications"). No built-in default.',
    max: 'Toaster prop: most open toasts at once; a newer one closes the oldest one that is not danger.',
  },
  events: {
    onAction: 'the action button is activated',
    onDismiss:
      'the duration elapses, Escape is pressed on a focused toast, or the close button is clicked',
  },
  variants: {
    variant:
      'Look of the panel. solid (default) = Polar matte bg-surface-raised floating panel; soft = muted status wash.',
    tone: 'success = something finished; info = neutral news; warning = finished with a caveat; danger = a failure (role alert, never auto-dismisses); neutral = plain text, no glyph. Tone colours the glyph (and the detail on danger), and the wash of soft.',
    radius: 'Corner of the panel. md (14) is the default.',
    shadow:
      'Height shadow of the floating panel: sm (default) for a toast; md or lg for higher elevation; none is flat.',
  },
  docs: {
    keyboard: {
      Escape: 'dismiss a focused toast',
      Tab: 'reaches the action and close buttons in DOM order',
    },
    pointer: [
      'moving the pointer over the toast, or focus inside it, pauses the auto-dismiss timer; a toast that appears under a resting pointer keeps counting down',
      'leaving resumes the countdown with the time that was left',
      'clicking the action calls onAction',
      'clicking the close button (when dismissLabel is set) calls onDismiss',
    ],
    a11yNotes: [
      'The Toaster region is a polite live region named by its label prop (examples: "Notifications"); each toast is role="status". Never move focus to a toast.',
      'Auto-dismiss pauses while the pointer moves over the toast and on focus-within; a toast with an action gets the longer default (8000ms).',
      'The title uses text and the detail uses text-secondary (danger-text on a danger toast), both over surface-raised. The glyph uses the status -text token.',
    ],
  },
});

import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'alert',
  intent:
    'A message about the current context that stays on the page, inline in a card, panel or form.',
  keywords: ['banner', 'callout', 'notice', 'message bar', 'inline message', 'warning'],
  pairs: ['button', 'card', 'field'],
  consider: [
    { id: 'toast', when: 'the message confirms an action and can go away on its own' },
    { id: 'empty-state', when: 'the region has nothing in it yet and needs a way forward' },
  ],
  guidance: ['A dismissible alert needs dismissLabel; the dismiss button has no name otherwise.'],
  category: 'structure',
  jobs: ['show-notice'],
  props: {
    tone: 'Status; also selects the default icon (info for neutral) and the live-region role.',
    variant:
      'soft (default) = tinted status wash fill with no edge; outline = matte surface with a 1px status edge.',
    size: 'Compact proportions for min height, padding, type, and icon across xs, sm, md (default: 40px minimum height, 12px padding, body text, 16px icon), and lg.',
    icon: 'Replaces the default tone icon.',
    children: 'The message.',
    actions:
      'AlertAction = { label: ReactNode; onClick?: () => void; href?: string; primary?: boolean }. One or two actions the alert draws in its tone (Button xs): primary = tone solid (e.g. Upgrade), the others tone soft (e.g. Learn more). href renders a link. In an alert too narrow for both, the actions go under the message (data-stacked).',
    action:
      'Free action content (e.g. a Button xs), rendered after actions. The alert provides a tone scope (ToneScopeContext): a Button or IconButton without tone takes the alert tone, and a soft one on a soft alert rests one step off the wash, here and in the message. Popover, Menu and Dialog content opened from it reset the scope.',
    dismissible:
      'Shows the dismiss button. The alert does not hide itself; your code removes it in onDismiss.',
    dismissLabel:
      'aria-label of the dismiss button (e.g. "Dismiss"). Required whenever dismissible is true; no built-in default. Optional in the type only because it is unused when dismissible is false.',
  },
  events: {
    onDismiss: 'the dismiss button is activated',
  },
  variants: {
    tone: 'Status. Sets the edge (-edge), the icon colour, and on soft the wash fill and -text ink. neutral uses border-strong, text-tertiary and surface-muted.',
    variant:
      'soft (default) = status -wash fill with -text ink and no edge, with soft buttons inside; outline = matte surface with a 1px status -edge border, text ink and status icon.',
  },
  docs: {
    keyboard: {
      Enter: 'activates a focused action or dismiss button',
      Space: 'activates a focused action or dismiss button',
    },
    pointer: ['clicking dismiss calls onDismiss'],
    a11yNotes: [
      'Info, success and warning render role="status" (polite); danger renders role="alert" (assertive).',
      'The tone is carried by the message text, not by color alone; the icon is aria-hidden.',
      'The message uses the status -text on its -wash (soft, default) or the text ink on the surface (outline); the status icon is the 3 : 1 mark. Actions from the actions prop are Buttons in the alert tone (solid / soft keep their own text contrast); controls without a tone in the free action content and the dismiss button take the alert tone through the tone scope.',
    ],
  },
});

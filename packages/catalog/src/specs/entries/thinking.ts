import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'thinking',
  intent:
    'Show the agent reasoning as one quiet line that opens into the thought, with a moving orb while the agent is still thinking.',
  keywords: ['reasoning', 'chain of thought', 'thoughts', 'scratchpad', 'deliberation', 'working'],
  pairs: ['message', 'tool-call'],
  consider: [
    { id: 'tool-call', when: 'the agent is running a tool rather than reasoning' },
    { id: 'accordion', when: 'the collapsible text is ordinary content, not agent reasoning' },
  ],
  guidance: [
    'Switch to status="done" as soon as the thought ends, so nothing finished moves.',
    'Leave the open state alone when the thought ends: a thought the person opened stays open.',
  ],
  category: 'agent',
  jobs: ['show-thinking'],
  props: {
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial state.',
    status: 'thinking moves the orb and shimmers the label.',
    label: 'The word of the head. Default: none, the orb or the chevron stands alone.',
    statusLabel: 'Hidden word that names the head while it has no label. Defaults to "Thinking".',
    children: 'The thought text. Without it the line cannot be opened.',
  },
  events: {
    onOpenChange: 'the head is pressed',
  },
  docs: {
    keyboard: {
      Enter: 'toggles the thought',
      Space: 'toggles the thought',
    },
    pointer: ['pressing the head toggles the thought'],
    a11yNotes: [
      'The head is a disclosure button; a closed body is inert and aria-hidden.',
      'The orb and chevron are aria-hidden; the label is the name, or the hidden statusLabel without one.',
    ],
  },
});

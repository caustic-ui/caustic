import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'message',
  intent:
    'One turn of the agent conversation: the person in a bubble, the agent in prose with a meta row to copy or retry.',
  keywords: [
    'chat bubble',
    'reply',
    'turn',
    'chat message',
    'response',
    'assistant message',
    'transcript',
  ],
  pairs: ['thinking', 'tool-call', 'composer', 'agent-request'],
  consider: [{ id: 'timeline', when: 'the turns are a feed of who did what, not a conversation' }],
  guidance: [
    'Place Thinking as its own component between the person message and the agent reply.',
    'Write inline code in agent prose with MessageCode so it takes the mono voice.',
  ],
  category: 'agent',
  jobs: ['show-message'],
  props: {
    variant:
      'Look of the message: soft (default), ghost (no face, edge or inset) or outline. subtle is deprecated and renders like soft.',
    radius: 'Corner radius token of the bubble.',
    size: 'Inset (block / inline) and type: sm 8 / 12 body; md 12 / 16 body; lg 16 / 24 prose.',
    streaming:
      'The message is still being written: aria-busy while true so partial text is not announced; the body carries data-streaming and a writing cursor (a 2px bar after the last paragraph, in the text colour, never blinking) that goes when the turn is done. The mark moves only while streaming.',
    meta: 'Summary text of the meta row; the row (and its mark) renders when this or an action handler is given.',
    onCopy: 'Shows the copy IconButton.',
    onRetry: 'Shows the retry IconButton.',
    copyLabel:
      'aria-label of the copy button (e.g. "Copy"). Required whenever onCopy is given; no built-in default.',
    retryLabel:
      'aria-label of the retry button (e.g. "Retry"). Required whenever onRetry is given; no built-in default.',
    children: 'The text: paragraphs (<p>), inline text and <code>.',
  },
  events: {
    onCopy: 'the copy IconButton is activated',
    onRetry: 'the retry IconButton is activated',
  },
  variants: {
    variant:
      "The shared look of the bubble. soft (default) = fill-pressed face, no edge; subtle is deprecated and renders like soft; outline = no face and a 1px border-strong edge; ghost = no face, no edge and no inset, so the text reads as prose on the page (an agent reply). solid is not offered. Who is speaking is the parent's business: align, name or mark the turn outside the message.",
    radius: 'Corner radius of the bubble. A container radius: full is not offered.',
  },
  docs: {
    pointer: ['copy and retry are plain IconButtons; copy does not toggle a checkmark.'],
    a11yNotes: [
      'The copy and retry buttons are named by the copyLabel and retryLabel props; there is no built-in name. The example passes "Copy" and "Retry".',
      'The transcript container is the live region (role="log"); a streaming message sets aria-busy so only the finished text is announced, not every token.',
      'The DotOrb is aria-hidden; the summary text states who and the work done.',
    ],
  },
});

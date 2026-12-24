import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'text-link',
  intent:
    'An inline text link that runs an in-app action, or navigates, inside a sentence, without a control box.',
  keywords: [
    'inline link',
    'text link',
    'link in a sentence',
    'anchor',
    'link button',
    'clickable name',
    'inline action',
  ],
  pairs: ['agent-request', 'alert', 'tool-call'],
  consider: [
    { id: 'button', when: 'it is a standalone control with a box, a height and a hover fill' },
  ],
  guidance: [
    'Use it for one clickable name or phrase inside running text, such as "Thread: Refactor the parser".',
    'It is a button by default (an in-app action). For navigation, render an anchor with asChild so it keeps the href.',
    'It has no box, so it keeps the line height and baseline of the sentence. Do not wrap it in a Button.',
  ],
  category: 'primitive',
  jobs: ['quiet-action', 'go-to-place'],
  props: {
    children: 'Link text.',
    asChild:
      'Render the child element (an anchor, a router link) and give it the link styling instead of rendering a button.',
    quiet: 'Keep the colour of the surrounding text at rest instead of text-secondary.',
  },
  events: {
    onClick: 'activated by pointer, Enter or Space',
  },
  variants: {
    quiet:
      'false (default) rests in text-secondary; true keeps the sentence colour. Both keep a hairline underline at rest, so the link is not told apart by colour alone, and go to text colour with a solid underline on hover.',
  },
  docs: {
    a11yNotes: [
      'A button by default, so a press runs an action and Space and Enter work. Use asChild with an anchor for navigation so the link role and href stay.',
      'Focus draws the 2px focus band just outside the text, so it never sits on a letter. The hit target is the line of text: inline links in a sentence are exempt from the 24px floor.',
    ],
  },
});

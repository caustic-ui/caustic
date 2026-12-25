import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'system-row',
  intent:
    'Show something the system did in a chat transcript as one quiet line with a muted icon and at most one action.',
  keywords: [
    'system message',
    'event row',
    'transcript event',
    'signal',
    'handover',
    'notice line',
  ],
  pairs: ['message', 'activity-tree'],
  consider: [
    { id: 'message', when: 'the line is spoken by a person or the agent' },
    {
      id: 'alert',
      when: 'the notice needs attention and should stay visible above the transcript',
    },
  ],
  guidance: ['Keep it to one line; the detail belongs in what the single action opens.'],
  category: 'agent',
  jobs: ['show-notice'],
  props: {
    icon: 'The glyph before the text (an icon element); drawn muted.',
    children: 'The one line of text.',
    actionLabel: 'Label of the single action. Unset renders no action.',
    onAction: 'Called when the action is pressed.',
  },
  events: {
    onAction: 'The action is pressed.',
  },
  docs: {
    a11yNotes: [
      'The line is plain text in reading order; the icon is decorative and never the only carrier of the meaning.',
    ],
  },
});

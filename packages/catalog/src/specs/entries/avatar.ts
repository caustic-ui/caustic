import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'avatar',
  intent:
    'Show who someone is with an identity colour and initials, or mark the agent with its spectrum core.',
  keywords: [
    'profile picture',
    'user icon',
    'initials',
    'persona',
    'avatar stack',
    'collaborators',
    'facepile',
  ],
  pairs: ['message', 'list', 'badge', 'tooltip'],
  consider: [],
  guidance: [
    'People get identity colours; the spectrum core is for the agent.',
    'Overlapping stacks touch without a ring; give the stack its own gap when it needs separation.',
  ],
  category: 'primitive',
  jobs: ['show-person'],
  props: {
    name: 'Accessible name; initials derive from it.',
    presence: 'Presence dot.',
    kind: 'Agent shows the spectrum core.',
    color: 'Identity color.',
    size: '16, 26, 32, 36.',
    variant: 'Emphasis: soft (default, muted identity wash) or outline (quiet 1px ring).',
    tone: 'Tone family replacing the identity colour (neutral keeps it).',
    radius: 'Corner shape. Unset keeps full.',
  },
  variants: {
    color: 'Identity color for people.',
    variant:
      'soft (default) = muted identity wash (or status wash when tone is set); outline = quiet 1px ring on transparent fill.',
    tone: 'neutral keeps the identity wash in soft; any other tone replaces it with that status wash or ring.',
    radius:
      'Corner shape: full (circle, default), md (rounded square) or none (square). The agent core follows it.',
  },
});

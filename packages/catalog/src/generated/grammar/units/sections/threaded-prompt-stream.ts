// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'threaded-prompt-stream',
  name: 'Threaded Prompt Stream',
  family: 'messaging',
  secondaryFamilies: ['authoring', 'reading-viewer'],
  places: ['page', 'pane'],
  pageWidth: 'page-md',
  summary:
    'Turns of a conversation open on the page in one reading column, between a slim bar with the title and a writing box that stays at the bottom.',
  bestFor:
    'Talking to an assistant or a copilot: questions with sources, investigations, troubleshooting with work shown between the turns.',
  avoid: [
    'A box around every paragraph of an answer',
    'More than one solid action in the writing box',
    'A window over the conversation for a decision that belongs in it',
  ],
  keywords: [
    'chat',
    'conversation',
    'assistant',
    'thread',
    'prompt',
    'citations',
    'copilot',
    'agent',
    'dialogue',
    'messages',
    'stream',
  ],
  sampleQueries: [
    'conversational assistant chat thread with tool traces citations and docked prompt',
    'chat with an ai agent that asks before it acts',
  ],
  density: 'default',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [
    {
      with: 'contextual-product-shell',
      slot: 'work-stage',
      relation: 'nest-inside',
      boundary: 'pane-hairline',
      note: 'The conversation is the work, and the shell gives it past threads at the side.',
    },
    {
      with: 'master-detail-split',
      slot: 'detail-canvas',
      relation: 'nest-inside',
      boundary: 'pane-hairline',
      gap: 'none',
      note: 'The chosen thread opens beside the queue of threads.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'turns',
    align: 'stretch',
    children: [
      {
        kind: 'row',
        id: 'session-bar',
        gap: 'header-items',
        spread: 'between',
        align: 'center',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'bar',
        border: 'divider-bottom',
        sticky: true,
        children: [
          {
            kind: 'slot',
            id: 'thread-title',
            role: 'Names the conversation.',
            emphasis: 'chrome',
            takes: [{ take: 'text', job: 'title' }],
          },
          {
            kind: 'slot',
            id: 'thread-scope',
            role: 'Which model answers, or what it may look at and change.',
            emphasis: 'chrome',
            takes: [
              { take: 'component', job: 'pick-one' },
              { take: 'component', job: 'show-status' },
            ],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'thread-actions',
            role: 'Rename, share or delete the conversation, behind one control.',
            emphasis: 'chrome',
            takes: [{ take: 'component', job: 'more-actions' }],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'exchange-spine',
        role: 'What was said and done, the oldest first, with requests for approval where they came up.',
        emphasis: 'primary',
        takes: [
          { take: 'module', id: 'conversation-turn' },
          { take: 'module', id: 'approval-request' },
        ],
        count: { min: 0, typical: 6, max: 50 },
        whenEmpty: 'message',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'card-sm',
        measure: 'measure-prose',
      },
      {
        kind: 'slot',
        id: 'docked-prompt-box',
        role: 'Where the person writes, with what they attach and one action that sends it.',
        emphasis: 'focal',
        takes: [{ take: 'component', job: 'write-prompt' }],
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card-sm',
        radius: 'lg',
        border: 'none',
        measure: 'measure-prose',
        sticky: true,
        atEnd: true,
      },
    ],
  },
  method: {
    why: 'Reading goes down one column and writing always happens in the same spot, so the person never looks for either.',
    keep: [
      'Turns and the writing box share both edges of the prose measure',
      'The writing box stays at the bottom, also when the thread is short',
      'Turns stand further from each other than the lines inside a turn',
      'A request for approval stands in the thread, at the point where it came up',
      'The thread does not jump while an answer is written; it follows only a reader who is at its end',
      'Answers pair as TL3-1 in prose; the bar and the writing box pair as TL3-2',
    ],
    vary: [
      {
        what: 'bar with the title',
        options: ['shown', 'left out'],
        when: 'Left out in a pane whose own header names the thread',
      },
      {
        what: 'work between the turns',
        options: ['one line per run', 'one line for all runs'],
        when: 'One line for all when people care about the answer and not the steps',
      },
    ],
    cases: {
      few: 'The first turn stands at the top, and the free space stays between it and the writing box.',
      many: 'Earlier turns load as the reader scrolls up, and one control leads back to the latest.',
      'long-text':
        'Prose wraps at its measure and code scrolls sideways in its own box. The writing box grows to a few lines and then scrolls inside.',
      empty:
        'The column greets with one sentence and up to four ways to start, above the writing box.',
      narrow:
        'The column fills the width. The bar keeps the title, and the scope moves behind the control for more.',
    },
  },
};

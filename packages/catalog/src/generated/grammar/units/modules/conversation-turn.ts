// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'conversation-turn',
  name: 'Conversation Turn',
  family: 'messaging',
  summary:
    'One turn of a conversation: the thinking and the work that led to it in quiet lines, what was said, and the sources it rests on.',
  bestFor: 'A question or an answer in a thread with an agent, a copilot or a person.',
  avoid: [
    'A box around every paragraph of an answer',
    'Work and answer in the same weight, so the answer has to be searched for',
  ],
  keywords: [
    'turn',
    'reply',
    'answer',
    'question',
    'message',
    'thinking',
    'tool trace',
    'citation',
    'sources',
  ],
  sampleQueries: [
    'chat message',
    'an answer from the assistant that shows what it looked up first and links the pages it used',
    'reply of a travel agent with the timetable it checked',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'turn-items',
    align: 'stretch',
    rung: 'ghost',
    measure: 'measure-prose',
    children: [
      {
        kind: 'stack',
        id: 'turn-process',
        gap: 'tool-rows',
        align: 'stretch',
        typography: 'TL3-2',
        children: [
          {
            kind: 'slot',
            id: 'turn-thinking',
            role: 'What the agent weighs before it answers, folded to one quiet line once the answer is there.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'show-thinking' }],
            optional: true,
            whenEmpty: 'hide',
          },
          {
            kind: 'slot',
            id: 'turn-work',
            role: 'What was looked up or run before the answer, one quiet line each.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'show-tool-run' }],
            count: { min: 0, typical: 2 },
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
      {
        kind: 'slot',
        id: 'turn-said',
        role: 'What the person or the agent said.',
        emphasis: 'focal',
        takes: [{ take: 'component', job: 'show-message' }],
        typography: 'TL3-1',
      },
      {
        kind: 'row',
        gap: 'chips',
        align: 'center',
        wrap: true,
        typography: 'TL3-2',
        children: [
          {
            kind: 'slot',
            id: 'turn-sources',
            role: 'The pages and files the answer rests on, each one a link.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'go-to-place' },
              { take: 'component', job: 'quiet-action' },
            ],
            count: { min: 0, typical: 3, max: 5 },
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'The answer is what people came for. The work above it and the sources below it are there to be checked, so they stay close and quiet.',
    keep: [
      'The lines of one turn stand closer to each other than to the next turn',
      'What the agent weighs comes first, then its work, then the answer, and sources after it',
      'What a person says stands on the end side in a quiet fill; what an agent says rests open on the page from the start edge',
      'Text keeps the prose measure',
    ],
    vary: [
      {
        what: 'work',
        options: ['one line per run', 'one line for all runs', 'left out'],
        when: 'One line for all when the person needs the result and not the steps',
      },
      {
        what: 'who speaks',
        options: ['by side and fill', 'by name'],
        when: 'By name when more than two people or agents take part',
      },
    ],
    cases: {
      few: 'A one-word answer is a full turn; it gets no box to make it look larger.',
      many: 'Past five runs they fold into one line with a count, which opens by itself only when a run needs the person.',
      'long-text':
        'Prose wraps at its measure. Code and wide tables scroll sideways in their own box, never the whole turn.',
      empty:
        'While the answer is on its way, its place is held, and the thinking and the work show what is being done.',
      narrow: 'The turn fills the width, and sources wrap onto more lines.',
    },
  },
};

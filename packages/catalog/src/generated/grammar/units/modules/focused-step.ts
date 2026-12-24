// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'focused-step',
  name: 'Focused Step',
  family: 'entry',
  secondaryFamilies: ['configuration', 'state'],
  summary:
    'One question on a narrow surface: how far along it is, what is asked and why, the answer, and one action forward.',
  bestFor:
    'A step of a setup, a verification code, an invitation to accept, or the first action in an empty workspace.',
  avoid: [
    'Two questions that do not depend on each other in one step',
    'A solid action for going back or skipping',
  ],
  keywords: ['step', 'wizard', 'onboarding', 'code', 'verify', 'invite', 'setup', 'question'],
  sampleQueries: [
    'verification code',
    'ask new customers for the size of their team before anything else, and let them skip it',
    'donor picks an amount on a screen of its own before the payment details',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'blocks',
    align: 'stretch',
    surface: 'bg-surface',
    rung: 'soft',
    pad: 'card',
    radius: 'md',
    measure: 'measure-narrow',
    children: [
      {
        kind: 'slot',
        id: 'step-progress',
        role: 'Which step this is and how many there are.',
        emphasis: 'chrome',
        takes: [{ take: 'component', job: 'show-steps' }],
        optional: true,
        whenEmpty: 'hide',
      },
      {
        kind: 'stack',
        gap: 'title-desc',
        typography: 'TL3-1',
        children: [
          {
            kind: 'slot',
            id: 'step-question',
            role: 'What is asked, as a question or a short instruction.',
            emphasis: 'primary',
            takes: [{ take: 'text', job: 'title' }],
          },
          {
            kind: 'slot',
            id: 'step-reason',
            role: 'Why it is asked, or where to find the answer.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'description' }],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'step-answer',
        role: 'Where the person answers.',
        emphasis: 'focal',
        takes: [
          { take: 'component', job: 'enter-text' },
          { take: 'component', job: 'enter-code' },
          { take: 'component', job: 'pick-one' },
          { take: 'component', job: 'enter-number' },
          { take: 'component', job: 'add-file' },
        ],
        count: { min: 0, typical: 1, max: 4, gap: 'fields' },
        whenEmpty: 'hide',
        typography: 'TL3-2',
      },
      {
        kind: 'row',
        gap: 'buttons',
        align: 'center',
        spread: 'between',
        children: [
          {
            kind: 'slot',
            id: 'step-back',
            role: 'Goes back or skips, as a quiet action.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'quiet-action' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'step-forward',
            role: 'Saves the answer and goes on.',
            emphasis: 'primary',
            takes: [{ take: 'component', job: 'main-action' }],
          },
        ],
      },
    ],
  },
  method: {
    why: 'One question at a time is quick to answer, and people who see how many are left finish more of them.',
    keep: [
      'One question and one solid action per step',
      'The surface keeps its width and its place from step to step',
      'The solid action stands on the end edge, also when there is no way back beside it',
      'Going back keeps the answers already given',
    ],
    vary: [
      {
        what: 'answer',
        options: ['a field', 'a code', 'a choice', 'none'],
        when: 'None for an invitation or a welcome, where the action is the answer',
      },
      {
        what: 'progress',
        options: ['steps', 'left out'],
        when: 'Left out when there is a single step, or when the number of steps depends on the answers',
      },
    ],
    cases: {
      few: 'A question and an action are enough; the surface does not stretch to look full.',
      many: 'Past four fields, make another step.',
      'long-text': 'The reason wraps, and past two lines the rest goes behind a link to help.',
      empty: 'Without an answer to give, the action follows the reason directly.',
      narrow:
        'The surface fills the width. The solid action spans it, and the quiet one stands under it.',
    },
  },
};

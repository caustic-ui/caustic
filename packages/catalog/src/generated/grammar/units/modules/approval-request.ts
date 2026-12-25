// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'approval-request',
  name: 'Approval Request',
  family: 'review-triage',
  secondaryFamilies: ['messaging', 'pipeline'],
  summary:
    'Why a step needs a person, what exactly it would change, and the choice to allow or refuse it, in one place.',
  bestFor:
    'A step an agent or a teammate may not take alone: deleting data, sending a payment, changing production.',
  avoid: [
    'Allow and refuse with the same weight',
    'An effect that cannot be undone hidden behind a fold',
    'A window over the conversation that hides the reason for the request',
  ],
  keywords: [
    'approval',
    'approve',
    'confirm',
    'permission',
    'allow',
    'refuse',
    'deny',
    'human in the loop',
    'gate',
  ],
  sampleQueries: [
    'approve or deny',
    'before the agent deletes these files, show me which ones and let me say no',
    'a nurse confirms the dose before the pump starts',
  ],
  density: 'default',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'blocks',
    align: 'stretch',
    rung: 'ghost',
    measure: 'measure-prose',
    children: [
      {
        kind: 'slot',
        id: 'request-reason',
        role: 'What led to the step and why it needs a person.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'body' }],
        optional: true,
        whenEmpty: 'hide',
      },
      {
        kind: 'slot',
        id: 'request-evidence',
        role: 'Exactly what would change: the amounts, the things it touches, the command or the lines.',
        emphasis: 'primary',
        takes: [
          { take: 'component', job: 'list-facts' },
          { take: 'component', job: 'list-records' },
          { take: 'component', job: 'show-code-output' },
          { take: 'component', job: 'show-diff' },
        ],
        optional: true,
        whenEmpty: 'hide',
      },
      {
        kind: 'slot',
        id: 'request-decision',
        role: 'Names the effect and lets the person allow or refuse it.',
        emphasis: 'focal',
        takes: [{ take: 'component', job: 'ask-approval' }],
      },
      {
        kind: 'slot',
        id: 'request-after',
        role: 'What happens after each choice, and until when the step can be undone.',
        emphasis: 'supporting',
        takes: [{ take: 'text', job: 'note' }],
        optional: true,
        whenEmpty: 'hide',
      },
    ],
  },
  method: {
    why: 'The choice stands under the reason and the evidence, so nobody has to decide from memory.',
    keep: [
      'The effect is said before the choice, in words and numbers',
      'One solid action, and refusing is always as easy to reach',
      'After the answer the request keeps its place and becomes a record of who decided and when',
      'Only the decision has a surface; the reason and the evidence rest on the page',
    ],
    vary: [
      {
        what: 'evidence',
        options: ['open', 'folded', 'none'],
        when: 'Open when the step cannot be undone; none when one sentence says everything',
      },
      {
        what: 'reach of the answer',
        options: ['this step', 'this step and others like it'],
        when: 'The wider one only when the request says exactly which steps it covers',
      },
    ],
    cases: {
      few: 'One sentence and two actions, without evidence or notes.',
      many: 'Several requests at once stand one under the other, each with its own answer. One answer for all is offered only when they are the same step.',
      'long-text':
        'Evidence longer than its box scrolls in it, and the first lines are always in sight. The choice never leaves the view because of it.',
      empty: 'Does not happen: without a step to decide on there is no request.',
      narrow: 'The actions fill the width, one under the other, with the solid one first.',
    },
  },
};

// Generated from @caustic-ui/ir — do not edit by hand.
import type { FrameArchetype } from '../types.ts';

export const archetype: FrameArchetype = {
  unit: 'frame',
  id: 'centered-focus-stage',
  name: 'Centered Focus Stage',
  family: 'configuration',
  secondaryFamilies: ['narrative'],
  summary:
    'A calm empty window with one narrow task a little above its middle and nothing beside it.',
  bestFor:
    'One thing to finish before anything else: sign-in, a verification code, setup steps, an invitation, a first empty workspace.',
  avoid: [
    'Fields wider than the narrow measure',
    'A second solid action beside the one that finishes the step',
    'Navigation that leads away before the task is done',
  ],
  keywords: [
    'auth',
    'login',
    'signin',
    'signup',
    'onboarding',
    'wizard',
    'step',
    'verification',
    'otp',
    'activation',
    'invite',
    'invitation',
    'setup',
    'welcome',
    'get started',
    'empty',
  ],
  sampleQueries: [
    'onboarding',
    'after an invitation, a new member sets a name, picks a team and enters a code, one question per screen with nothing else around',
    'patient checks in on a tablet at the hospital, one question at a time',
  ],
  density: 'spacious',
  surfaceMode: 'M1/M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [
    {
      with: 'credential-entry-surface',
      slot: 'focus-sheet',
      relation: 'contains',
      boundary: 'space-only',
      note: 'Sign-in brings its own surface and the policy links below it, so the stage adds no second one.',
    },
    {
      with: 'borderless-ruled-flow',
      slot: 'focus-sheet',
      relation: 'contains',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'A setup form with a few ruled groups rests on the stage without a surface around it.',
    },
  ],
  scrollModel: 'viewport-stage',
  layout: {
    kind: 'stack',
    id: 'stage-backdrop',
    gap: 'blocks',
    align: 'center',
    surface: 'bg-bg',
    rung: 'ghost',
    pad: 'panel',
    children: [
      {
        kind: 'slot',
        id: 'focus-sheet',
        role: 'The one task: a step of a setup, a code to enter, a sign-in or a first action.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'focused-step' },
          { take: 'section', place: 'page', id: 'credential-entry-surface' },
          { take: 'section', place: 'page', id: 'borderless-ruled-flow' },
          { take: 'section', place: 'page', families: ['entry', 'state'] },
        ],
        measure: 'measure-narrow',
      },
    ],
  },
  method: {
    why: 'With nothing else in the window, the only question left is how to finish the one thing in it.',
    keep: [
      'One task in the window, with one solid action',
      'The task keeps the narrow measure on every screen',
      'The task sits a little above the middle, with about two parts of the free height above it and three below',
      'The stage has no surface; a task that needs one brings its own, and a ruled form needs none',
    ],
    vary: [
      {
        what: 'place of the task',
        options: ['a little above the middle', 'near the top'],
        when: 'Near the top when the task grows while the person fills it in, so it does not move',
      },
      {
        what: 'progress',
        options: ['none', 'steps above the title'],
        when: 'Steps when the task takes three or more windows',
      },
    ],
    cases: {
      few: 'One line and one action still take the full narrow measure, so the window does not look broken.',
      many: 'More than four fields become steps, one window each, and earlier answers are kept.',
      'long-text':
        'The text wraps in the same measure. When it is taller than the window, the window scrolls and the task starts at the top.',
      empty:
        'A workspace with nothing in it shows this stage with one sentence and the action that makes the first thing.',
      narrow:
        'The task fills the width inside the panel inset and starts at the top, so the keyboard does not hide it.',
    },
  },
};

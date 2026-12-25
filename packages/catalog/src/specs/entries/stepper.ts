import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'stepper',
  intent: 'Show progress through a sequence of steps, such as a wizard or onboarding.',
  keywords: [
    'steps',
    'wizard',
    'step indicator',
    'progress steps',
    'onboarding',
    'stage',
    'approval',
  ],
  pairs: ['dialog', 'button', 'card', 'progress'],
  consider: [
    {
      id: 'activity-tree',
      when: 'it is the live run of the agent, with its tool calls under each step',
    },
    { id: 'tabs', when: 'the user moves freely between sections in any order' },
    { id: 'timeline', when: 'it records what already happened, newest first' },
  ],
  guidance: [
    'It only shows progress; pair it with buttons or tabs for moving between steps.',
    "Pass live to show the app's own working mark on the current step; that mark moves only while the step is busy.",
  ],
  category: 'navigation',
  jobs: ['show-steps'],
  props: {
    onStepClick:
      'Makes steps pressable, e.g. to reopen a finished step: each step (except those with clickable false) becomes a button. Without it steps stay read-only.',
    value:
      'Current step, 1-based, for steps without a status. Earlier steps are done, later ones upcoming. 0 = none started. State probes: checked = first item done (value 2), selected = first item current (value 1), unchecked = first item upcoming (value 0).',
    orientation: 'Layout of the steps.',
    steps:
      'The steps in order. status overrides the value index for that step; busy marks the current step as working (its live mark moves, a glint runs through its grooves).',
    title:
      'Heading of the steps: renders StepperHeader with StepperTitle (and StepperCount when countLabel is set) and names the root group.',
    live: 'The live mark of the current step, drawn in a box as wide as the size\'s live mark (12 to 20px): e.g. the app\'s own thinking orbs, so the stepper and the rest of the app share one "working" mark. Called with whether the step is busy. Without it the default particles.',
    countLabel:
      'Text of the count (e.g. (d, t) => `${d} of ${t}`). Supplied by the consumer so it can be translated and pluralized; no built-in default.',
    statusLabels:
      'Visually hidden status word read with each step (e.g. "Done", "In progress", "To do", "Failed", "Skipped"). Without it the steps keep "completed" / "failed" / "skipped" on those states.',
    children:
      'A custom header built from StepperHeader, StepperTitle and StepperCount; replaces the one title renders. Point aria-labelledby at the title.',
    size: 'The whole step: xs rail 10px, caption 12/16, gap 12; sm rail 12px, small 13/18, gap 16; md rail 14px, body 14/20, gap 24; lg rail 16px, prose 16/24, gap 32 (the gap is the vertical step gap when stepGap is unset). Marks, glyphs and the live mark step with the rail.',
    stepGap:
      "The space between steps. In a column: none 0, xs 8, sm 12, md 16, lg 24, xl 32. In a row: none 0, xs 4, sm 8, md 12, lg 16, xl 24, and it spaces the columns so each rail ends before the next begins. auto (unset) keeps the size's own: a column steps 12 to 32px apart, a row has none.",
  },
  events: {
    onStepClick: 'a pressable step is pressed',
  },
  variants: {
    orientation:
      'Equal columns with the rail over the heads, or a column with the rail down the start edge.',
  },
  docs: {
    pointer: ['not interactive'],
    a11yNotes: [
      'The current item has aria-current="step".',
      'Colour is never the only cue: done shows a check, current the live mark and semibold weight, todo the two-digit index, failed a cross, skipped a dash and a strike-through; the rail repeats it in shape (failed light stops a third in, skipped grooves are half as many and short).',
      'Busy: the current item has aria-busy="true"; the motion (the glint through the grooves, the particles) stops under reduced motion and the marks keep their still shape.',
      'Narrow horizontal row: the labels the row hides stay in the accessibility tree (visually hidden).',
      'Each mark carries a visually hidden status word (statusLabels, else "completed" / "failed" / "skipped"); the rail, glyphs, index and live mark are aria-hidden.',
      'With a header the root is role="group" named by the title (aria-labelledby).',
    ],
  },
});

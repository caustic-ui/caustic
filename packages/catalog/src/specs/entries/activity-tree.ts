import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'activity-tree',
  intent:
    'Show an agent run as its plan steps with each tool call nested under the step that made it.',
  keywords: ['run log', 'trace', 'execution tree', 'task tree', 'agent steps', 'worker status'],
  pairs: ['tool-call', 'message', 'timeline'],
  consider: [
    {
      id: 'stepper',
      when: 'people only need the steps and their progress, not the calls behind them',
    },
    { id: 'tool-call', when: 'one call is shown on its own in the transcript, with its result' },
    { id: 'timeline', when: 'the view is a history of finished checkpoints or revisions' },
  ],
  guidance: [
    'Pass nodes in run order; a call that matches no step stays where it ran and reads as unassigned.',
    'A step keeps its open state from pending to done. Set revealOn on the step when a call in it needs the person or a link leads to it; it only opens.',
    'Only live work shimmers, so a finished run shows no active step and no worker line.',
  ],
  category: 'agent',
  jobs: ['show-tool-run', 'show-steps'],
  props: {
    bare: 'Drops the box whatever variant says (the ghost look), for use inside a well or panel that already draws one.',
    nodes:
      'In order: { id; kind: "step" | "call"; label: ReactNode (step text, or call "name: argument"); meta?: ReactNode; status?: "done" | "active" | "failed" | "pending" | "skipped" (steps); collapsible?: boolean, defaultOpen?: boolean (default true), onOpenChange?: (open: boolean) => void, revealOn?: "attention" | "navigate" (steps: fold the calls that follow; revealOn only opens); running?: boolean (calls); failed?: boolean (calls); unassigned?: boolean (calls) }. Calls follow the step they belong to; an unassigned call sits in run order with the others.',
    pendingLabel: 'Visually hidden status word before a pending step.',
    skippedLabel: 'Visually hidden status word before a skipped step.',
    failedLabel: 'Visually hidden status word before a failed step.',
    callLabel: 'Visually hidden words before a call, naming the kind of row. Default "Tool call".',
    failedCallLabel:
      'Visually hidden words before a failed call. Unset, callLabel and failedLabel in lower case ("Tool call failed").',
    variant: 'Box emphasis; ghost (default) is the bare tree.',
    radius: 'Box corner radius.',
    gap: 'Space between the rows: auto (flush) or a gap token.',
    size: 'Row height and type: xs 24 / caption, sm 24 / small medium, md 32 / body, lg 36 / prose (16) with 12px gap, a 13px mono call name (code) and small end text.',
    worker: 'Shows the worker line.',
    'aria-label': 'Accessible name.',
  },
  variants: {
    variant:
      'ghost (default) = the bare tree, no box. soft = the bg-surface fill, 12px padding. subtle is deprecated and renders like soft. outline = no fill, a 1px border edge. The rows keep their own text colours. The tree has no tone. solid is not offered: a tree box is a tint or an edge, never a solid face.',
    radius:
      'Box corner radius (block radius token; a container takes no full). Default md. It shows on a boxed variant; a bare tree has no box.',
    gap: 'Space between the rows. auto keeps the rows flush; a token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24. Calls under a step are rows too.',
  },
  docs: {
    keyboard: {
      'Enter / Space': 'on a focused toggle: folds or opens the step',
    },
    pointer: [
      'read-only unless a step is collapsible: only its toggle button is focusable and folds the calls that follow the step; other rows are not focusable',
    ],
    a11yNotes: [
      'A flat list: call rows carry data-depth="1" and follow their step, and a visually hidden prefix (callLabel, "Tool call") names the row kind.',
      'Status is text or a glyph, never colour alone: check for done, the working DotOrb plus the medium label for active, the word "running", the help glyph plus the word "Unassigned".',
      'The tree is not a live region by itself; the transcript announces progress. aria-busy is set while a step is active.',
      'A collapsible step exposes aria-expanded on its toggle button; pending and skipped are an empty circle or a minus plus a hidden word (pendingLabel, skippedLabel), never colour alone.',
      'Reduced motion stops the DotOrb and the row rise.',
    ],
  },
});

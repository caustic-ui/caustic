import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'tool-call',
  intent:
    'One tool the agent ran, shown in the transcript as a single quiet line: running, waiting, done, failed or blocked, opening to its result.',
  keywords: ['function call', 'tool use', 'action', 'step', 'command run', 'api call'],
  pairs: ['message', 'thinking', 'code-diff', 'activity-tree'],
  consider: [
    { id: 'activity-tree', when: 'many calls are grouped under the plan steps that made them' },
    { id: 'progress', when: 'the work is not an agent tool, just a running task' },
  ],
  guidance: [
    'Put the elapsed time in statusLabel while running. Each status has its own bare icon (spinner, clock, check, stop bars), no chip.',
    'A change of status never opens or closes the row. Set revealOn="attention" when the call waits for approval or failed; it only opens, and the person closes.',
    'Put the result (a diff, ToolCallOutput, the failure detail) in children to make the row open.',
  ],
  category: 'agent',
  jobs: ['show-tool-run'],
  props: {
    icon: 'The tool glyph, sized by the body text beside it.',
    verb: 'What the tool does, one word.',
    target: 'A path, a command or a short text.',
    targetKind: 'How the target is drawn.',
    badge:
      'Before the target: where the tool came from, a Badge size xs naming the server or plugin.',
    tags: 'After the target: inline tags, each its own button. They sit above the press layer of the row and do not toggle it. A row with tags and a result lays its press target under the content.',
    below:
      'A strip under the row that stays visible while the row is closed: the last output line, a block reason, source chips. The result replaces it when the row opens.',
    compact:
      'A row inside a group: 28 high, a smaller status mark, and the chevron cell kept when the row cannot open so the rows of the group end on one line.',
    quiet: 'A low-signal tool (a memory read, a skill load): regular weight, tertiary verb.',
    verbKind:
      'How the verb is drawn: text (default) or name (a raw tool name in the code voice, when no friendly verb is known).',
    meta: 'Text after the target: a diff count, an exit code, a duration.',
    status: 'State of the call.',
    statusLabel:
      'Text beside the status icon: elapsed time while running or waiting; the reason when failed or blocked (required for those).',
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial state.',
    children: 'The result. With it the row opens it.',
  },
  events: {
    onOpenChange: 'the row is pressed',
  },
  variants: {
    status: 'The state of the call. Each has its own bare icon.',
  },
  docs: {
    keyboard: {
      Enter: 'toggles the result',
      Space: 'toggles the result',
    },
    pointer: ['pressing the row toggles the result when there is one'],
    a11yNotes: [
      'The row label is "verb, target, status text"; the status icon and the glyph are aria-hidden.',
      'A row with a result is a disclosure button with aria-expanded.',
      'ToolCallOutput is a tab stop only while its text overflows, so a keyboard can scroll it.',
    ],
  },
});

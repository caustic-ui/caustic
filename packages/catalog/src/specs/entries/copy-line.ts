import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'copy-line',
  intent:
    'Text the person copies in one go: a command, a URL or a key name on one line, or a block of code.',
  keywords: [
    'clipboard',
    'copy button',
    'code block',
    'snippet',
    'monospace',
    'copy to clipboard',
    'code well',
    'terminal line',
    'config block',
    'copy text',
  ],
  pairs: ['list-description', 'field', 'button', 'alert', 'card'],
  consider: [
    { id: 'input', when: 'the value is edited or selected around, not only copied in one go' },
    { id: 'kbd', when: 'the text is a key or a shortcut the person presses, not text to copy' },
    { id: 'code-diff', when: 'the lines show a change to review rather than text to copy' },
  ],
  guidance: [
    'Use CodeBlock for config or several lines of output; it scrolls past maxHeight and keeps the copy button in view.',
    'onCopy runs with the text on every copy, and the text also goes to the clipboard where the API is available.',
    'Pass a translated copiedLabel: it names the button after a copy and is the text the status region announces.',
  ],
  category: 'form',
  jobs: ['show-code-output'],
  props: {
    text: 'The text shown and copied. CopyLine: one line that never wraps. CodeBlock: several lines.',
    copyLabel: 'Accessible name of the copy button before a copy.',
    copiedLabel:
      'Accessible name of the copy button after a copy, and the text the live region announces. The copied state lasts 1.5 seconds.',
    size: 'CopyLine: minimum height 28, 32, 36 or 40 (the field family) with symmetric concentric copy button inset, mono text-code-sm at xs and sm. CodeBlock: padding 8, 12, 16 or 24 with symmetric concentric copy button inset and the same type steps.',
    variant: 'Well emphasis: soft (default) or ghost.',
    radius: 'Well corner. CopyLine also takes full (a pill). CodeBlock takes the block set only.',
    children:
      'CodeBlock prop. What is shown inside the code element in place of text, for pre-highlighted code or streamed output. text stays the clipboard source and stays required.',
    language:
      'CodeBlock prop. Language name: shows a small caption header row with the name and moves the copy button into it.',
    streaming:
      'CodeBlock prop. The code is still arriving: sets aria-busy on the region and holds back the copied announcement until it is false.',
    wrap: 'CodeBlock prop. false keeps each line whole and scrolls it sideways; true wraps the lines (whitespace pre-wrap, break-words).',
    maxHeight: 'CodeBlock prop. Maximum height in px, default 240. Taller code scrolls vertically.',
    'aria-label': 'CodeBlock prop. Accessible name of the scroll region that holds the code.',
  },
  events: {
    onCopy:
      'the copy button is activated; the argument is the text. The component also writes the text to the clipboard when the API is available.',
  },
  variants: {
    variant:
      'Well emphasis. soft (default) = matte bg-surface command strip with a quiet border-subtle hairline; ghost = bare inline text with no face or edge. Both CopyLine and CodeBlock take it.',
    radius:
      'Corner radius of the well (a container takes no full corner); the copy button sits with symmetric concentric inset and inner radius. CopyLine also accepts full, because it is a single piece: a pill. CodeBlock takes the block set only.',
  },
  docs: {
    keyboard: {
      Tab: 'moves to the copy button; a text or code area that overflows and holds no control is also a tab stop, so its content can be scrolled with the arrow keys',
      'Enter / Space': 'activates the focused copy button and reports onCopy',
    },
    pointer: [
      'pressing the copy button copies the text and reports onCopy; the icon turns to Check and the label to copiedLabel for 1.5 seconds',
    ],
    a11yNotes: [
      'The copy button is an IconButton with aria-label copyLabel; after a copy it reads copiedLabel. Its icon is aria-hidden.',
      'The status span is a role status live region. It holds copiedLabel while the copied state lasts, so a screen reader announces the copy once.',
      'A text or code area takes focus (tabIndex 0) only while it overflows and holds nothing operable. CodeBlock names its scroll region with aria-label (default Code), because role region needs a name.',
      'The copy button is 28px (IconButton xs) in CodeBlock, and in CopyLine steps from 24px at xs to 28px at sm and md and 32px at lg, always meeting minHit. The well is at least 28px high.',
    ],
  },
});

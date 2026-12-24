import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'composer',
  intent:
    'The box where a person writes to the agent: attachments inside the box above the text, attach, footer chips (model, effort) and send or stop.',
  keywords: [
    'prompt box',
    'chat input',
    'ask bar',
    'message input',
    'prompt field',
    'omnibox',
    'chat box',
  ],
  pairs: ['message', 'menu', 'popover', 'chip'],
  consider: [
    { id: 'textarea', when: 'the text is a plain multi-line form field with no agent around it' },
    { id: 'input', when: 'a single-line question or search is enough' },
  ],
  guidance: [
    'The footer chips are ComposerChip; wrap each with your own Menu or Popover for the model, effort or permission choice.',
    'Put ComposerImage thumbnails and Chip size sm file chips in context; they render inside the box above the text.',
    'A controlled composer is not cleared on submit; clear the value yourself in onSubmit.',
  ],
  category: 'agent',
  jobs: ['write-prompt'],
  labelRequired: true,
  props: {
    value: 'Controlled text.',
    defaultValue: 'Uncontrolled initial text.',
    placeholder: 'Shown while empty. Use it only to say why typing is off.',
    inputRef: 'Ref to the native textarea.',
    inputLabel: 'aria-label of the textarea. No built-in default.',
    sendLabel: 'aria-label of the send control. No built-in default.',
    stopLabel: 'aria-label of the stop control; required with running.',
    attachLabel: 'aria-label of the attach button; required with onAttach.',
    running: 'The agent is working: the stop control shows left of send. Send stays usable.',
    stopping:
      'The stop was pressed and the agent has not stopped: the stop control is a spinner and off.',
    disabled:
      'Turns the box off: disabled fill and hairline edge (flat at rest with no drop shadow), controls off.',
    sendDisabled: 'Disables send and Enter only.',
    allowEmptySend:
      'Lets send and Enter submit an empty text, for a message that carries only attachments in context. Gate it with sendDisabled when nothing is attached either.',
    onInputKeyDown:
      'keydown on the textarea, called before the built-in Enter-to-send. Call preventDefault() to take the key, for example arrows and Enter in a suggestion list.',
    onInputPaste:
      'paste on the textarea (files, images). Call preventDefault() to stop the text paste.',
    context:
      'Image thumbnails (ComposerImage) and file chips (Chip size sm) inside the box, above the text.',
    notice: 'A band above the box with the reason the box is closed.',
    actions: 'Footer chips at the start, after the attach button.',
    controls: 'Footer chips at the end (group A), before the stop and send group.',
    onAttach: 'Shows the attach button.',
  },
  events: {
    onValueChange: 'the text changes',
    onSubmit:
      'Enter (without Shift, not while composing an IME) or send is pressed with non-blank text; the text is passed trimmed',
    onStop: 'the stop control is pressed',
    onAttach: 'the attach button is pressed',
    onRemove: 'ComposerImage event: the thumbnail remove button is pressed',
  },
  docs: {
    detail:
      'Rests inline as a flat matte surface that carries no resting drop shadow and uses a quiet border hairline; only overlays default to drop shadows.',
    keyboard: {
      Enter: 'submit when the text is not blank; never inserts a line break',
      'Shift+Enter': 'insert a line break',
      Tab: 'moves focus through the controls in the footer',
    },
    pointer: ['pressing empty space in the box focuses the text with the caret at the end'],
    a11yNotes: [
      'Every accessible name is a prop (inputLabel, sendLabel, stopLabel, attachLabel); there is no English default.',
      'The placeholder is not a label.',
      'Focus: the Composer is a text field, so the box keeps its quiet 1px edge and adds the soft halo outside it, as Input and Textarea do. A button inside it wears the focus band.',
      'The stop control is aria-busy while stopping.',
      'A disabled composer disables the textarea and every footer control and makes the context row inert.',
    ],
  },
});

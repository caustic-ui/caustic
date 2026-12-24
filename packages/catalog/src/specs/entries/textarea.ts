import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'textarea',
  intent: 'Enter free text longer than one line in a form, such as a description or a note.',
  keywords: ['multiline', 'text area', 'comment box', 'notes', 'description field', 'reply field'],
  pairs: ['field'],
  consider: [
    { id: 'input', when: 'the value fits on one line' },
    {
      id: 'composer',
      when: 'it is the prompt box of an agent conversation with send, attachments and a model',
    },
  ],
  guidance: [
    'Put the character count in the Field so it sits in the label row.',
    'Use Composer, not Textarea, for a chat prompt with send, attach or mode controls.',
  ],
  category: 'form',
  jobs: ['enter-long-text'],
  labelRequired: true,
  props: {
    value: 'Controlled value.',
    defaultValue: 'Uncontrolled initial value.',
    variant:
      'Rest look of the field (see variants): soft (default, recessed fill), outline (matte field with a quiet edge), ghost (bare inline field) or bare (no face, edge, focus halo or padding, for a Textarea inside another focusable box). Unset inside a Field = the Field variant.',
    size: 'sm, md (default), or lg. md = form field (92px minimum, padding 12, body text, resizable); lg = form field with padding 16 and prose text; sm = compact field whose height follows rows, padding 8 12, body text, no resize.',
    rows: 'Native rows; the 92px minimum height wins when rows is small.',
    placeholder: 'Placeholder text (text-tertiary).',
    maxLength: 'Native limit. Show the count through Field.count.',
    invalid:
      'Danger edge; also taken from an enclosing Field with an error. Dropped while disabled.',
    disabled: 'Disables the control; disabled fill, edge and text.',
    readOnly: 'Inset fill, secondary text.',
  },
  events: {
    onValueChange: 'the text changes',
  },
  variants: {
    variant:
      'soft (default) = recessed fill, with one faint edge in dark; outline = matte surface fill with a quiet 1px border-subtle edge; ghost = bare inline field with fill-hover. Focus keeps a quiet edge and adds the soft halo outside it. bare = nothing of its own in any state: the surrounding box draws the face, the focus treatment and the disabled, invalid and forced-colors looks, so two boxes or rings never stack.',
  },
  docs: {
    keyboard: {
      Enter: 'insert a line break (never submits)',
      Tab: 'moves focus out',
    },
    pointer: [
      'the control fills the container, so pressing anywhere in the text area focuses it',
      'the resize handle drags vertically only',
    ],
    a11yNotes: [
      'Wrap in Field for the label, hint, count and error wiring (htmlFor, aria-describedby).',
      'A character count is not live-announced on every keystroke; announce only on reaching the limit.',
      'Focus rule: text fields (Input, Textarea, Composer) keep a quiet edge and add the soft focus halo; interactive controls wear the 2px focus band. Inside another focusable box use variant="bare" so only the box draws focus.',
      'Forced colours (Windows high contrast): the field gets a CanvasText border and, on focus, a Highlight outline, since the browser drops the box-shadow edges there.',
    ],
  },
});

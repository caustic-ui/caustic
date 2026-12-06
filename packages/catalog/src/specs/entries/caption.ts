import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'caption',
  intent:
    'One or two sentences of description under a section title or beside a control, muted for hints and meta.',
  keywords: [
    'helper text',
    'subtitle',
    'footnote',
    'help text',
    'muted text',
    'secondary text',
    'meta text',
    'paragraph',
    'body text',
  ],
  pairs: ['field', 'settings-list', 'switch', 'number-field'],
  consider: [
    { id: 'section-header', when: 'the text is a section title rather than a sentence under one' },
    {
      id: 'alert',
      when: 'the message is a result or a problem that needs its own box and an icon',
    },
    {
      id: 'tooltip',
      when: 'the help belongs behind an icon and shows on demand instead of taking room on the page',
    },
  ],
  guidance: [
    'Keep the default colour for what a control does; set muted for a count, a timestamp or a format hint.',
    'Pass maxWidth to hold a long description near 60 characters; leave it off a one-line label.',
    'For error text that appears after an action fails, pass role="alert"; it keeps the same caption colour.',
  ],
  category: 'primitive',
  props: {
    size: 'Type size: md 13 / 18 (body, default), sm 12 / 18 (small).',
    muted:
      'Colour: false is text-secondary, the description of a control; true is text-tertiary, for meta and hints.',
    maxWidth:
      'Caps the line length at 60 characters, the measure SectionHeader uses. Use it on a long description.',
    as: 'Element to render. Default p.',
    role: 'Passes through to the element. role="alert" for error text that appears after an action; it follows the same colour rule.',
    children: 'The text: one or two sentences.',
  },
});

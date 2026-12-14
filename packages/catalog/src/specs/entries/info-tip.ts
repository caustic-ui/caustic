import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'info-tip',
  intent: 'A small info button beside a label that opens a short help panel on press.',
  keywords: [
    'info icon',
    'help tooltip',
    'hint',
    'help button',
    'explain a setting',
    'what is this',
    'learn more',
  ],
  pairs: ['settings-list', 'section-header', 'field'],
  consider: [
    { id: 'tooltip', when: 'the text only names or labels a control and needs no interaction' },
    { id: 'popover', when: 'the panel has a title, controls or more than a short note' },
  ],
  guidance: [
    'Use it for one or two sentences of help next to a label, a SettingsRow info slot or a SectionHeader slot.',
    'It opens on press, never on hover: a popover is not a tooltip. A hover hint that cannot be pressed is a Tooltip.',
    'A string child renders as a description; pass nodes for richer content (links are allowed because the panel is a popover).',
  ],
  category: 'overlay',
  props: {
    label: 'Accessible name of the info button, for example "About retention". Required.',
    children: 'The help text. A string renders as a description.',
    buttonSize:
      'Hit target of the info button: xs (28, default), sm (32), or inline (20 visual box with expanded 24 hit target for tight label lines).',
    triggerProps:
      'Extra props forwarded to the trigger button (such as disabled, id, className, or data-*).',
    side: 'Side of the button the panel opens on. Default top.',
    align: 'Alignment of the panel against the button. Default start.',
    open: 'Controlled open state.',
    defaultOpen: 'Initial open state when uncontrolled.',
    title: 'Optional heading that names the panel.',
  },
  events: {
    onOpenChange: 'the panel opens or closes',
  },
  docs: {
    a11yNotes: [
      'The button is named by label and exposes aria-expanded and aria-controls. Escape and an outside press close the panel and focus returns to the button.',
      'The panel is non-modal and does not open on hover or focus alone.',
    ],
  },
});

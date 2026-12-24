import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'button',
  intent:
    'Run one action with a text label, from the main submit of a form to quiet commands in a row.',
  keywords: ['CTA', 'call to action', 'submit', 'primary button', 'command', 'save', 'confirm'],
  pairs: ['icon-button', 'button-group', 'dialog', 'field', 'tooltip', 'kbd'],
  consider: [
    { id: 'icon-button', when: 'the action is clear from an icon alone' },
    { id: 'button-group', when: 'several related actions sit together in a row' },
    { id: 'chip', when: 'it is a quick option or filter rather than a command' },
  ],
  guidance: [
    'Primary actions use neutral solid ink (omit tone); secondary actions balance soft, outline, or ghost without double border and fill emphasis.',
    'Never use tone="info", "success", or "warning" for general CTAs; reserve tone="danger" for destructive actions.',
    'An agent action is an ordinary button; the agent shows its presence with its own light.',
  ],
  category: 'primitive',
  jobs: ['main-action', 'quiet-action'],
  labelRequired: true,
  props: {
    tone: 'Status colour. Unset inside a coloured container (Alert, or any ToneScopeContext): the container tone, variant soft unless set. An explicit tone always wins.',
    variant:
      'Emphasis: solid (default primary ink), soft (matte recessed fill), outline (matte surface with subtle 1px hairline border), or ghost (quiet bare inline action).',
    radius:
      'Corner radius. Defaults to md (squircle); pass full for a pill or another token to override.',
    size: 'Control height: xs 28, sm 32, md 36, lg 40 (under compact density: 24, 28, 32, 36).',
    inset:
      'Ghost only. start, end or both puts the label on that edge of the parent, and the hover plate reaches outward by the side padding of the size. Use it for a ghost button under or beside text instead of a negative margin. none (default) keeps the box on the edge. No effect on solid, soft and outline: their face is visible, so the face itself sits on the edge. A parent that clips or scrolls needs padding on that side at least as wide as the side padding of the button plus its focus ring, or it cuts the plate and the ring.',
    fieldHeight:
      'Retained for compatibility; default heights (28, 32, 36, 40; compact 24, 28, 32, 36) already match the Input field scale.',
    loading: 'Shows a spinner, sets aria-busy and blocks activation.',
    disabled: 'Native disabled.',
    asChild: 'Render the child element (e.g. a link) with button styling.',
    children: 'Label, optionally with icons.',
  },
  events: {
    onClick: 'activated by pointer, Enter or Space, and not disabled or loading',
  },
  variants: {
    tone: 'Status colour only. neutral solid = ink (surface-inverse, text-inverse), the primary action; danger solid = the confirming action of a destructive decision; danger soft, outline, or ghost = a quiet destructive option. There is no accent or agent tone: emphasis is the ink button.',
    variant:
      'solid = the tone solid face with its on text (neutral = primary ink with crisp hover opacity); soft = matte recessed fill (surface-muted / tone wash) with no border; outline = matte surface with subtle 1px hairline border; ghost = transparent bare inline action with fill-hover.',
    radius: 'Corner radius token. Defaults to md (squircle); pass full for a pill override.',
  },
  docs: {
    keyboard: {
      Enter: 'activate',
      Space: 'activate',
    },
    pointer: [
      'press scales the button for quick feedback',
      'hover and press draw the fill-hover and fill-pressed overlays over the face in every variant',
    ],
    a11yNotes: [
      'Icon-only buttons need aria-label (use IconButton).',
      'Loading keeps the label and adds aria-busy.',
    ],
  },
});

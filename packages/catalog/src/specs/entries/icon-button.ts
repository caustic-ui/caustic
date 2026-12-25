import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'icon-button',
  intent:
    'Run one action, or flip one option on and off, from an icon alone in toolbars, headers and rows.',
  keywords: [
    'icon only button',
    'tool button',
    'toggle button',
    'icon toggle',
    'send button',
    'close button',
    'more button',
  ],
  pairs: ['tooltip', 'button-group', 'section-header', 'menu', 'kbd'],
  consider: [
    { id: 'button', when: 'a text label makes the action clearer' },
    { id: 'toggle-group', when: 'several related toggles sit together' },
    { id: 'button-group', when: 'a row of related actions belongs on one track' },
  ],
  guidance: [
    'Always give it a label, and wrap it in a Tooltip so the name and any shortcut can be found.',
    'variant="solid" radius="full" size="sm" is the send button of a text area or composer.',
    'A ghost icon button at the edge of a panel or header takes inset, so its glyph lines up with the content; never correct the offset with a negative margin.',
  ],
  category: 'primitive',
  jobs: ['quiet-action'],
  labelRequired: true,
  props: {
    label: 'Accessible name; rendered as aria-label.',
    tone: 'Status colour of the emphasis. Unset inside a coloured container (Alert, or any ToneScopeContext): the container tone (variant ghost unless set). An explicit tone always wins.',
    variant:
      'Emphasis: ghost (default quiet bare inline), soft (matte recessed fill), outline (matte surface with subtle 1px hairline border), or solid (neutral = primary ink action).',
    radius: 'Corner radius token; defaults to md (squircle). Pass full for a circular button.',
    size: 'Hit target 28, 32, 36, 40 (control-md, field-sm, field-md, field-lg); icon 16, 20, 20, 24, one step more than in a Button of the same size, because it carries the weight of the label too. Unset is md, or sm for a toggle (pressed or defaultPressed set).',
    inset:
      'Ghost only. start, end or both puts the glyph on that edge of the parent, and the hover plate reaches outward by the space around the glyph. none (default) keeps the box on the edge. No effect on solid, soft and outline, nor on a toggle: their face is visible at rest, so the face itself sits on the edge. A parent that clips or scrolls needs padding on that side at least as wide as that space plus the focus ring.',
    pressed:
      'Controlled on state. Setting it (or defaultPressed) makes the button a toggle: aria-pressed and data-state="on" | "off".',
    defaultPressed: 'Uncontrolled initial on state. Also makes the button a toggle.',
    disabled: 'Native disabled.',
    children: 'The icon.',
  },
  events: {
    onClick: 'activated by pointer, Enter or Space, and not disabled',
    onPressedChange: 'a toggle button is activated; the argument is the new on state',
  },
  variants: {
    tone: 'Status colour of the emphasis. neutral is ink / text. There is no accent or agent tone.',
    variant:
      'Emphasis. ghost = quiet bare inline, fill-hover on hover (default); soft = matte recessed surface-muted / tone wash with no border; outline = matte surface with subtle 1px hairline border; solid = primary ink action (neutral) or tone solid fill with its on colour. A toggle that is on inverts in every variant.',
    radius:
      'Corner radius token. Defaults to md (squircle); pass full for a circle or sm for a tighter squircle.',
  },
  docs: {
    keyboard: {
      Enter: 'activate',
      Space: 'activate',
    },
    pointer: [
      'hover and press draw the fill-hover and fill-pressed overlays in every variant (120ms)',
      'no variant scales on hover',
    ],
    a11yNotes: [
      'Always gives aria-label; a tooltip is an addition, not the name.',
      'Even xs (28px) exceeds the 24px minimum hit target directly without extra pointer expansion.',
      'The on state is exposed with aria-pressed, not only the fill.',
    ],
  },
});

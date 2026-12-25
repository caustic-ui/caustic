import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'card',
  intent: 'Group related content into one static surface with a header, a body and a footer.',
  keywords: ['tile', 'panel', 'box', 'surface', 'feature card'],
  pairs: ['button', 'badge', 'avatar', 'section-header', 'list'],
  consider: [
    { id: 'app-tile', when: 'the whole card is one link or one action' },
    { id: 'choice-group', when: 'the cards are options of a set that the user picks from' },
    { id: 'well-card', when: 'one figure or short list should sit in a sunken double bezel' },
  ],
  guidance: [
    'Prefer unframed SectionHeader, Table, or List by default; use Card only to group discrete tiles, never Card inside Card.',
    'Keep header/body rows wrapping cleanly (flex-wrap, min-w-0) in narrow AutoGrid columns so badges and buttons never clip.',
    'Divided CardFooter bleeds to the 1px inner edge (-mx-[calc(inset-1px)]) across all card sizes; shadow="md" lifts a floating card over a stage.',
  ],
  category: 'card',
  props: {
    flush:
      'No inset and no gap; children run to the inside line and the card clips them there (1px of padding keeps the rows off the edge line). A list card: rows with their own padding.',
    divided:
      'A 1px border-subtle hairline between the direct children. Use with flush for a card of rows.',
    asChild:
      'Render the child element as the card (an li inside a ul, an article) instead of a div; its children are the card content.',
    badge:
      'CardHeader: one short Badge at the end of the header row (slot badge). Absent renders nothing; the header is unchanged.',
    variant:
      'The emphasis: surface on the page, ghost inside another surface unless set. See the variant axis.',
    radius: 'Root corner radius (radius token).',
    shadow:
      'Root elevation (elevation token). An elevation replaces the resting line (one depth cue).',
    size: 'Inset / header to body / between blocks / body to footer: xs 12 / 12 / 8 / 8, sm 16 / 12 / 12 / 8, md 24 / 20 / 16 / 12, lg 32 / 28 / 24 / 16. A divided footer has equal space above and below its line: 12, 16, 24, 24.',
    headerAlign: 'CardHeader alignment.',
    footer: 'CardFooter layout.',
    children: 'Parts: header, body, footer, or any other section.',
  },
  variants: {
    variant:
      'Emphasis: surface (default on the page) is a borderless matte bg-surface container separated by luminance; ghost (default inside a Dialog, Sheet, Popover, SidePanel, FloatingPanel, SettingsList or WellCard panel) has no fill, edge or inset, so its content lines up with the surface around it (add p-card where it lines up with a surface card beside it instead); outline is a transparent schematic container with a crisp 1px border (hover:border-strong).',
    radius:
      'Root corner radius by radius token. md (14) is the card default. Cards take no full corner.',
    shadow: 'Root elevation for a floating card. none keeps the flat matte surface.',
  },
  docs: {
    pointer: [
      'Card is static: it takes no pointer action and no focus',
      'outline: the edge strengthens to border-strong on hover',
    ],
    a11yNotes: [
      'Card is a static container, not a landmark. Give it a heading (title as="h3") only when it should appear in the outline.',
      'Do not put an onClick on Card. A card that is one target is an AppTile; one option of a set is a ChoiceGroup card item.',
      'The tile glyph is aria-hidden; state is never carried by colour alone.',
    ],
  },
});

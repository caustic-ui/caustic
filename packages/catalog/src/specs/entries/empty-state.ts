import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'empty-state',
  intent:
    'What a region shows when it has nothing yet or no results: why it is empty and what to do next.',
  keywords: ['blank slate', 'zero state', 'no results', 'placeholder', 'first run', 'onboarding'],
  pairs: ['button', 'card', 'list', 'table'],
  consider: [
    { id: 'skeleton', when: 'the content is on its way and only needs a loading shape' },
    { id: 'alert', when: 'the region has content but something about it needs a notice' },
  ],
  guidance: [
    'Say why it is empty, then give the next step; keep to one primary action.',
    'In an empty workspace, pair the icon mark with a short prompt that asks what to make.',
  ],
  category: 'structure',
  jobs: ['show-nothing-yet'],
  props: {
    tone: 'Colour of the icon glyph (text-secondary when neutral, the tone text otherwise).',
    variant: 'Outline of the region: plain (default, none) or dashed.',
    radius: 'Corner radius of the region (the dashed outline, when set, follows it).',
    size: 'xs: padding 16, gaps 12 / 4, tile 32 with a 14 glyph, body medium title; sm: padding 24, gaps 12 / 4, tile 40 with a 16 glyph, title-sm; md: padding 32, gaps 16 / 4, tile 48 with a 20 glyph, title-sm; lg: padding 32 / 48 (inline / block), gaps 24 / 8, tile 56 with a 24 glyph, title-lg. Gaps are group / text. Action objects take Button xs, xs, sm, md.',
    mark: "What sits above the title: 'icon' (the glyph of icon, in its tile), an element (drawn in the media row, like media) or null (nothing).",
    icon: 'The glyph above the title, in a quiet matte tile (1px subtle edge, muted fill) that steps with size; tone colours the glyph.',
    media:
      'Replaces the icon: icons or images (one or several, a fragment) drawn bare. Wins over mark and icon. Decorative images take alt="". A Caustic icon takes the size icon step; any other inline svg is an illustration and keeps its own size.',
    title: 'Short statement of what is missing.',
    description: 'One or two sentences.',
    actions:
      "One to three actions. Button elements, or 1–3 action objects { label: ReactNode; icon?: ReactNode } plus any Button prop: by position ink (neutral solid), secondary (neutral soft), quiet (neutral ghost), at the size's button step. An object's own tone, variant or size wins.",
  },
  variants: {
    tone: 'Colour of the icon glyph: neutral is text-secondary; a status tone takes its -text colour.',
    variant:
      'Outline of the region. plain (default) = no outline and no fill; dashed = a 1px dashed border outline drawn inside the edge. The empty region has no emphasis scale, so the emphasis values (solid, subtle, soft, outline, ghost) do not apply.',
    radius:
      'Corner radius of the region (the dashed outline, when set, follows it). A container takes a block radius; full is not offered. Unset = md.',
  },
  docs: {
    a11yNotes: [
      'The glyph is decorative (aria-hidden); the title carries the meaning.',
      'Not a live region; when results change after typing, announce the count elsewhere.',
      'The primary action is the first ink button; the quiet ghost action is never the only path forward.',
    ],
  },
});

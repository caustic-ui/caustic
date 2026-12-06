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
  props: {
    tone: 'Colour of the icon glyph (text-secondary when neutral, the tone text otherwise).',
    variant: 'Outline of the region: plain (default, none) or dashed.',
    radius: 'Corner radius of the region (the dashed outline, when set, follows it).',
    size: 'xs: 12px padding, 8px group gap, 2px text gap, 16px glyph, body medium title; sm: 20px block padding, 12 / 4 gaps, 20px glyph, title-sm; md: 28px block padding, 16 / 4 gaps, 24px glyph, title-sm; lg: 40px block padding, 20 / 6 gaps, 24px glyph, title-lg. Action objects take Button xs, xs, sm, md.',
    mark: "What sits above the title: 'icon' (the bare glyph of icon), an element (drawn in the media row, like media) or null (nothing).",
    icon: 'The glyph above the title, drawn bare (no tile or fill).',
    media:
      'Replaces the icon: icons or images (one or several, a fragment) drawn bare. Wins over mark and icon. Decorative images take alt="".',
    title: 'Short statement of what is missing.',
    description: 'One or two sentences.',
    actions:
      "One to three actions. Button elements, or 1–3 action objects { label: ReactNode; icon?: ReactNode } plus any Button prop: by position ink (neutral solid), secondary (neutral outline), quiet (neutral ghost), at the size's button step. An object's own tone, variant or size wins.",
  },
  variants: {
    tone: 'Colour of the icon glyph: neutral is text-secondary; a status tone takes its -text colour.',
    variant:
      'Outline of the region. plain (default) = no outline and no fill; dashed = a 1px dashed border-strong outline drawn inside the edge. The empty region has no emphasis scale, so the emphasis values (solid, subtle, soft, outline, ghost) do not apply.',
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

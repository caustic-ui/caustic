import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'accordion',
  intent: 'Fold a long page, FAQ or settings group into titled sections that open in place.',
  keywords: ['collapse', 'collapsible', 'expander', 'disclosure', 'faq', 'details'],
  pairs: ['badge', 'section-header'],
  consider: [{ id: 'tabs', when: 'the sections are peers and people look at one view at a time' }],
  guidance: [
    'Fold only what saves reading time: five items or fewer, or a text of a line or two, stay open on the page.',
    'revealOn on AccordionItem or Disclosure opens it when a link leads inside or something in it needs the person. It never closes; the person does.',
    'type="single" suits FAQ-style reading; type="multiple" suits settings groups people compare.',
  ],
  category: 'structure',
  parts: {
    AccordionItem: 'One section: wraps a trigger and its content, keyed by the item value.',
    AccordionTrigger:
      'Header button with a trailing chevron; toggles the section and its aria-expanded state.',
  },
  props: {
    chevron:
      'AccordionTrigger prop. end = trailing chevron-down that turns 180 degrees; start = a chevron-right before the label that turns 90 degrees (the Disclosure look). Chevrons align optically in a 1lh box beside the label.',
    title:
      'Disclosure prop. The header text. Disclosure is one bare folding section: a ghost Accordion with a single item, the chevron before the title and a count after it.',
    count:
      'Disclosure prop. A count or short value after the title, tertiary plain text (not a badge).',
    open: 'Disclosure prop. Controlled open state; defaultOpen is the uncontrolled start and onOpenChange(open) the change. Disclosure also takes icon, size (xs sm md lg, default sm), tone, radius (default sm), disabled and children (the folded content, with the Collapse motion).',
    type: 'single keeps at most one item open; multiple allows any number.',
    variant: 'Visual form: flush hairline rows (default) or separated matte surface cards.',
    radius: 'Item corner radius. Unset keeps the own radius (none on flush rows, md on cards).',
    shadow: 'Item elevation. Unset keeps none.',
    size: 'Header row: xs 28 / small medium, sm 32 / body, md 48 / body medium, lg 56 / prose (16), with 4, 8, 12 and 16px block padding; leading icons and chevrons scale with the row and align in a 1lh box.',
    gap: 'Space between items: auto (8 on cards, none on flush rows) or a gap token.',
    value: 'Controlled open item value(s): string for single, string[] for multiple.',
    defaultValue: 'Uncontrolled initially open item value(s).',
    collapsible: 'In single mode, lets the open item be closed again.',
    disabled: 'Disables every item.',
    children: 'Items (item value, trigger, content).',
  },
  events: {
    onValueChange: 'an item is opened or closed',
    onOpenChange: 'Disclosure event: open state changes (boolean)',
  },
  variants: {
    variant:
      'flush = hairline rows (default); separated = one borderless matte surface card per item.',
    radius:
      'Item corner radius (BlockRadius: items are containers, so no full). Separated cards default to md; flush rows are none unless set.',
    shadow: 'Item elevation. Defaults to none (inline surfaces rest flat without a drop shadow).',
    gap: 'Space between items. auto gives 8 between separated cards and none between flush rows. A token sets it: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
  },
  docs: {
    keyboard: {
      Enter: 'toggle the focused item',
      Space: 'toggle the focused item',
      ArrowDown: 'focus next trigger',
      ArrowUp: 'focus previous trigger',
      Home: 'focus first trigger',
      End: 'focus last trigger',
    },
    pointer: [
      'click anywhere on the header row toggles the item',
      'chevron rotates with duration-base ease-out',
      'the body opens and closes by height (motion Collapse preset); reduced motion switches at once',
    ],
    a11yNotes: [
      'Each trigger sits in a heading (h3) so the sections are navigable; give the heading level that fits the page.',
      'Content is a region labelled by its trigger.',
    ],
  },
});

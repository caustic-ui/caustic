import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'breadcrumb',
  intent: 'Show where the current page sits in a hierarchy, with links back up to its ancestors.',
  keywords: ['breadcrumbs', 'path', 'trail', 'location', 'crumbs', 'hierarchy'],
  pairs: ['tabs', 'section-header', 'icon-button'],
  consider: [
    { id: 'tabs', when: 'the user moves between siblings rather than up the hierarchy' },
    { id: 'nav-list', when: 'a side column lists the places to go' },
  ],
  guidance: [
    'Compose the trail from items, an ellipsis and the current page; the separators are added for you.',
    'Collapse a long middle path into the ellipsis control rather than truncating labels.',
  ],
  category: 'navigation',
  jobs: ['show-path'],
  labelRequired: true,
  props: {
    'aria-label': 'Landmark label (e.g. "Breadcrumb"). Required; no built-in English default.',
    children: 'The trail: BreadcrumbItem, BreadcrumbEllipsis and one BreadcrumbCurrent.',
    variant: 'Row face (ghost = none).',
    radius:
      'Item, current-page and row radius. Defaults to sm on ghost and md (squircle) on soft; pass full for a pill.',
    size: 'Type, gap and padding: xs caption (4px 4px), sm small (4px 8px), md body (4px 8px, default), lg body (4px 12px).',
  },
  variants: {
    variant:
      'The face of the whole row (the nav): ghost (default) = bare trail with no face; soft = subtle squircle trail on bg-surface.',
    radius:
      'Item and current-page corner radius; default sm on ghost, md (squircle) on soft (full is opt-in).',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the links and the ellipsis control',
      Enter: 'follows the focused link',
    },
    pointer: [
      'hover on an ancestor link fills it with bg-fill-hover and raises the text to primary',
    ],
    a11yNotes: [
      'The current page carries aria-current="page" and is not a link.',
      'Separators are aria-hidden; the list semantics convey the order.',
      'The ellipsis control needs an accessible name that says how many entries it hides.',
    ],
  },
});

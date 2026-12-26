import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'property-stack',
  scope: 'studio',
  intent:
    'A stack of fills or effects on a layer: paints with opacity and visibility, or effects to pick for editing.',
  keywords: [
    'fills',
    'multiple fills',
    'effects list',
    'shadows',
    'appearance',
    'paint layers',
    'styles',
  ],
  pairs: ['stack-row', 'color-picker', 'paint-well', 'side-panel'],
  consider: [
    { id: 'stroke-editor', when: 'the stroke weight, dash and caps are edited too' },
    { id: 'paint-well', when: 'there is only one solid paint to edit' },
  ],
  guidance: [
    'For a multi-selection with differing paints, show the mixed summary with Replace all instead of rows.',
    'Pressing a swatch or effect row asks your code to open its editor. The editor can open inline under the row.',
  ],
  category: 'inspector',
  labelRequired: true,
  props: {
    kind: 'The row form. paint: a swatch at the start (or items[].icon in an IconButton), an opacity field, actions shown on hover, an 8px row gap, and the detail in a popover or inline. effect: an icon tile at the start, no field, actions always shown, a 4px row gap, the detail inline under the row, and pressing the row selects it.',
    variant:
      'Titled: the section emphasis. ghost is bare, soft is muted, outline has a border edge. Untitled: passed to every StackRow.',
    radius: 'Corner radius of the root. Default none.',
    shadow: 'Elevation of the root. Default none.',
    size: 'Titled: section padding / gap. xs 8 / 6, sm 10 / 8, md 12 / 8 (the panel rhythm in an md panel), lg 16 / 12. The title keeps the caption role. Untitled: passed to every StackRow, which sets its row height and label type. For kind effect it also sets the row gap: xs 0, sm 2, md 4, lg 8.',
    title:
      'Section title, for example "Fill", "Fill (3 selected)" or "Effects". There is no default. Omit it for a bare list with no section, header or add button.',
    items:
      'The items, top first. name is the plain text used in the action labels when label is not a string. effect: icon is the tile glyph. paint: color is any CSS color or gradient, mono draws the label as a token or hex name, checker draws a checkerboard under translucent colors, and opacity (0 to 100, null means mixed) draws the opacity field. In paint rows, icon replaces the swatch content, for example an upload glyph for an image fill. detail is the editor shown in the popover or inline panel. detailLabel is its accessible name, and it is required with detail.',
    detail:
      'The editor for each item that has no items[].detail, for example item => a grid of NumberFields. Returning null leaves that item without a detail.',
    selected:
      'Id of the item being edited, shown in an editor below the list. That row gets aria-current="true" and the selected style: an ink fill with paper text, and its name, meta and actions invert with it. Unset: no row is marked, except that an open effect detail marks its row.',
    mixed: 'Show the mixed summary instead of the rows (multi-selection with differing paints).',
    disabled:
      'true disables every control. A record keyed by item id disables the actions of those items.',
    commitMode:
      'live (default): typed values are clamped on commit, and a scrub commits at every step. release: a typed value stays a reported draft and is never clamped or dropped, and a scrub commits once, on release. The opacity field of a paint layer is the only numeric field, and its commit is onItemChange.',
    readOnly:
      'true makes the whole stack read-only. A record keyed by item id makes those rows read-only.',
    labels:
      'All accessible names and text come from here. Only controls that would have no name keep an English default: color ("Linear color"), styles, replaceAll, opacity and detailClose. color names the swatch of a paint row. list names the row list ("Fill layers", "Effects"). The row action labels are a stem that the row name is appended to ("Hide" gives "Hide Linear"), or a builder (n => "Hide " + n). styles and add name the header buttons ("Styles", "Add fill"), and add is drawn only while it is set. mixedPaints is the mixed summary text, and replaceAll names its Replace all button. opacity is the aria-label of the paint opacity field, and mixed is its placeholder while the value is mixed. detailClose names the popover close button.',
    invalid:
      'A record keyed by item id. Set an item to true to mark its opacity field invalid (aria-invalid, data-invalid, danger edge). Your code sets it.',
    describedBy:
      'A record keyed by item id, giving the id of the error text for the opacity input of that item (aria-describedby on that input).',
    limits: 'Range and step of the opacity field. Default 0 to 100, step 1.',
    addDisabled:
      'Disables the add button, for example when the layer limit is reached or the selection is locked.',
    detailMode:
      'How a paint detail opens. popover opens the editor from the layer well (a Popover on the left side, an aria-labelled dialog with a close button). inline expands it under the row, inside the stack. For example, use popover for fills and inline for strokes. An effect always opens inline, because its icon tile is not a control.',
    openItem:
      'Controlled id of the item whose detail is open. null closes all. Your code can block a close by not updating this value, for example while the editor holds an invalid draft.',
    defaultOpenItem: 'Initial open item, when uncontrolled.',
    summaryNote: 'Explanatory text under the mixed summary, for example what Replace all will do.',
  },
  events: {
    onFieldFocus:
      'Focus enters the opacity field of a layer, or a scrub starts on it. Your code should mark that item readOnly here, so outside writes wait.',
    onFieldBlur:
      'Focus leaves the field. dirty is true while an invalid or uncommitted draft stays in it. Keep the item read-only, and block a selection change, while dirty is true.',
    onFieldCommit:
      'One item field commits, before onItemChange. Returning false rejects the commit: the draft stays, the opacity field is marked invalid, and onItemChange does not run.',
    onOpenItemChange:
      'Fires with the item id when a paint layer well, or an effect row with a detail, is pressed. Fires with null when the detail popover is dismissed or its close button is pressed. With openItem set, your code decides whether the detail opens or closes.',
    onMove:
      'A row move-up or move-down action is pressed. The move actions appear only when onMove is passed. The first row cannot move up, and the last row cannot move down. Those actions are disabled, not removed.',
    onDraftChange:
      'Fires when the text of a numeric field changes. The payload has error (empty, syntax or range) and dirty (true while the text differs from the committed value). field names the field, and the payload also carries the item id as { id }.',
    onPreviewChange:
      'commitMode release only: a scrub or drag is in progress, with the value being previewed. It is not a commit. The value is null when the gesture ends or Escape cancels it. onItemChange follows once on release.',
    onAdd: 'The add button is pressed.',
    onStylesClick: 'The styles button is pressed.',
    onItemChange:
      'An item opacity is committed (a valid Enter or blur, the release of a scrub, or an arrow step), or its visibility is toggled. This is the commit event of this part. onItemOpen and onSelect do not commit.',
    onRemove: 'An item remove button is pressed. The payload is its id.',
    onItemOpen: 'A paint swatch is pressed, to open the picker.',
    onSelect:
      'A row is pressed outside its controls, or Enter or Space is pressed on a focused row. Your code shows that item in the editor.',
    onReplaceAll: 'Replace all is pressed on the mixed summary.',
  },
  variants: {
    variant:
      'Titled: ghost (default) is the bare section, soft sits on bg-surface, and outline has a 1px border edge. Untitled: passed to every StackRow. ghost has no fill until hover, soft is the muted row, and outline has a 1px border edge.',
    radius:
      'Corner radius of the root, by radius token: the section, or the bare list root. Rows keep their own md radius. Default none.',
    shadow: 'Elevation of the root. Default none.',
  },
  docs: {
    keyboard: {
      Tab: 'paint: styles, add, then each row (swatch, opacity, visibility, remove). effect: each row (a tab stop while onSelect is set or it has a detail), then its visibility and remove actions',
      'Enter / Space':
        'on a focused row: select it for editing (onSelect) and, for an effect with a detail, open or close it',
    },
    pointer: [
      'paint: hovering a row reveals its actions; pressing a swatch asks your code to open the picker for that layer',
      'effect: pressing a row selects that effect for editing',
      'the visibility action gives the row the disabled color',
    ],
    a11yNotes: [
      'A titled stack is a group labelled by its title; the rows are a list (role list, named by labels.list) so the count is announced.',
      'Each row exposes its value as text (name and detail), not only through the swatch or icon; the action labels carry the row name ("Hide drop shadow").',
      'With onSelect (or an effect detail) the row itself is focusable (tabIndex 0, focus ring) and Enter or Space selects it, so choosing the item to edit does not need a pointer.',
    ],
  },
});

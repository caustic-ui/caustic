import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'settings-list',
  intent:
    'A settings section: a title over a surface of rows, each pairing a label with its control.',
  keywords: [
    'preferences',
    'preference row',
    'config panel',
    'options group',
    'control row',
    'form rows',
    'switch row',
    'toggle row',
    'prefs',
    'grouped rows',
  ],
  pairs: ['switch', 'select', 'number-field', 'segmented-control', 'button', 'alert'],
  consider: [
    {
      id: 'list-row-button',
      when: 'the rows open a view or select an item rather than set a value',
    },
    {
      id: 'field',
      when: 'one form field with its own label, help text and error, such as in a dialog',
    },
    { id: 'accordion', when: 'the sections should collapse to save room on a long page' },
  ],
  guidance: [
    'Give the section a title or label; set size once on the list, pass labelId per row, and use layout="stacked" for paths, lists, tables, and code.',
    'Inline SettingsRow (layout="inline") steps h-field-* controls down one notch (md 36px to 32px) through one :where() rule in caustic.css; stacked keeps 36px.',
    'SettingsRow.lead renders after the label block (never before the label): inline just before the trailing control, or stacked at the end of the label row.',
  ],
  category: 'list',
  labelRequired: true,
  props: {
    title: 'The section title (title-sm, text). It names the section.',
    headingLevel: 'Heading level of the title: 2 (default), 3 or 4.',
    description:
      'SettingsList: one line under the title (body, text-tertiary). SettingsRow: one line under the label (body, text-tertiary; small at xs).',
    end: 'Right end of the title row: a ghost Button sm or a link. In a list too narrow for both it goes under the description.',
    label:
      'SettingsList: aria-label of the section when it has no title. SettingsRow: the label, required on a row.',
    labelId:
      'Id of the label element. The control names itself with it (aria-labelledby), or the group does when group is set.',
    info: 'Info mark after the label, in an inline-flex box: an info IconButton (xs) in a Tooltip for a short extra hint, or as the anchor of a Popover for help that touch users must be able to read or that holds links. Text that everyone needs goes in description.',
    badges: 'Badges after the label, 6px apart.',
    lead: 'SettingsRow prop (e.g. undo or secondary button): renders after the label block (never before the label), inline just before the trailing control or at the end of the label row when layout="stacked".',
    leadReveal:
      'SettingsRow: when the lead shows. always (default), or hover: hidden until the row is hovered or has focus inside; it stays in the tab order and is always shown on touch devices.',
    notes: 'SettingsNote items below the row, 4px apart.',
    children:
      'SettingsList: SettingsRow, SettingsNote or any node (a list, an empty state). SettingsRow: the control; omit it for a read-only row, which keeps its height and hover band. SettingsNote: the note text.',
    variant: 'SettingsList: surface emphasis, surface by default.',
    radius: 'SettingsList: corner of the surface, md by default.',
    gap: 'SettingsList: space between the rows; auto keeps the dividers.',
    size: 'SettingsList: size of the rows, passed to them by context. SettingsRow: overrides the list size for that row.',
    layout:
      'SettingsRow: inline (label left, control right) or stacked (control full width under the label).',
    disabled:
      'SettingsRow: greys the label and description, removes the hover band and sets aria-disabled. Disable the control too.',
    group: 'SettingsRow: role group named by labelId.',
    actions: 'SettingsNote: actions under the text (Button xs), indented to the text start.',
  },
  variants: {
    variant:
      'Surface emphasis. surface (default): borderless matte bg-surface card with quiet border-subtle row dividers. ghost: bare transparent rows (row dividers stay), the default inside another surface. bare: only the header is drawn and the children render untouched (no face, inset, divider or clip), for a Table or a card grid that draws its own surface.',
    radius:
      'Corner radius of the surface (a container takes no full corner). Unset keeps md, the List corner.',
    gap: 'Space between the rows. auto keeps them flush with a 1px border-subtle divider between them. A token adds that space and drops the dividers: none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    layout:
      'Row layout. inline (default): label block on the left, control on the right, for short controls such as a switch, select or number field. stacked: control full width under the label, for paths, lists, tables and code.',
  },
  docs: {
    pointer: [
      'hovering a row fills its whole width with the fill-hover band (quick duration); a disabled row takes no band',
    ],
    a11yNotes: [
      'The section is named by its title (aria-labelledby) or, when it has no title, by label (aria-label). Give it one of them.',
      'SettingsRow takes its label as a required prop. The control names itself with labelId (aria-labelledby). group makes the row a role="group" named by labelId.',
      'A disabled row sets aria-disabled and greys its text; the control inside must be disabled too, so the keyboard skips it.',
      'SettingsNote is role="note", which is not announced on its own. Use Alert for a notice that must be announced.',
      'The note icon is aria-hidden, so the note text itself must say what the status is.',
    ],
  },
});

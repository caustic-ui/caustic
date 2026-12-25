import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'list-description',
  intent: 'Show facts about one object as label and value pairs, with an optional copy button.',
  keywords: [
    'key value',
    'description list',
    'definition list',
    'metadata',
    'details',
    'properties',
  ],
  pairs: ['badge', 'card', 'section-header'],
  consider: [{ id: 'table', when: 'there are many facts or several objects to compare' }],
  guidance: [
    'Use code for IDs and other machine values; copyValue adds the copy button on hover.',
    'On a page that is not in English, set copyLabel on the list: every copy button is named "Copy <term>" otherwise.',
  ],
  category: 'list',
  jobs: ['list-facts'],
  props: {
    variant: 'Surface emphasis.',
    radius: 'Surface radius; unset keeps md.',
    size: 'Whole-row size. Minimum height 32, 32, 40, 52. Inline padding 12, 16, 16, 24. Padding above and below the separator 8, 8, 12, 16. Type small (medium), body, body, body (medium). The separator spacing grows with the row. Mono values keep mono.',
    copyValue:
      'ListDescriptionRow prop. Text to copy; adds the action column with a copy IconButton xs (aria-label "Copy <term>").',
    copyLabel:
      'Accessible name of the copy buttons: a string or (term) => string; default "Copy <term>" ("Copy" when the term is not a string). Set it once on the list to translate; a ListDescriptionRow can override it.',
    term: 'ListDescriptionRow prop. The label.',
    children: 'ListDescriptionRow prop. The value content.',
    termWidth: 'Width of the term column: auto 140, xs 64, sm 96, md 128, lg 160.',
    valueWrap:
      'Values wrap over several lines instead of truncating to one, and each term shares the baseline of the first line of its value. A row can override it.',
    flush:
      'Settings-page look: variant ghost unless set, radius none and no inline padding on the rows, so terms line up with the page content. Dividers stay.',
    'aria-label': 'Accessible name of the list when it needs one.',
  },
  events: {
    onCopy:
      'the copy button is activated; the argument is copyValue. The component also writes it to the clipboard when the API is available (ListDescriptionRow prop)',
  },
  variants: {
    variant:
      'Surface emphasis. surface (default) = borderless matte bg-surface container; ghost = bare transparent key-value rows (row dividers stay), the default inside another surface. The component has no tone.',
    radius:
      'Corner radius of the surface. A container takes no full corner. Unset keeps md, as List.',
    termWidth:
      'Width of the term column. auto = 140 (size-list-term); xs 64, sm 96, md 128, lg 160, built from space tokens. Below 480px the term still sits on its own line.',
  },
  docs: {
    keyboard: {
      Tab: 'moves to the copy buttons; focusing one shows it (focus within the row reveals the action)',
      'Enter / Space': 'activates the focused copy button',
    },
    pointer: [
      'hovering a row fills it with the fill-hover band and reveals its copy button (quick duration)',
      'pressing the copy button copies the value and reports onCopy',
    ],
    a11yNotes: [
      'Native dl with term and value in div groups; assistive technology reads term then value. Do not replace dt and dd with spans.',
      'The copy button is an IconButton xs with aria-label "Copy <term>"; reveal on hover must also work on focus-within and be visible on touch devices.',
      'Meta text on the surface is text-tertiary at 4.5:1; the value is text.',
      'A truncated value keeps its full text in the DOM; offer a Tooltip or title for long ones.',
    ],
  },
});

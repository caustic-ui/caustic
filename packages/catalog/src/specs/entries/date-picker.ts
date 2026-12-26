import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'date-picker',
  intent: 'Choose a date or a date range in a form, from a field that opens a calendar panel.',
  keywords: ['datepicker', 'date field', 'date range', 'date input', 'publish date', 'schedule'],
  pairs: ['field', 'button'],
  consider: [{ id: 'calendar', when: 'the month grid should stay open on the page or in a panel' }],
  guidance: [
    'Values are ISO date strings; the trigger formats them for locale, as in Oct 8 – Oct 14, 2026 for en-US.',
    'In range mode the panel stays open between the start and the end; a shortcut sets both at once.',
  ],
  category: 'form',
  jobs: ['pick-date', 'filter'],
  labelRequired: true,
  props: {
    variant:
      'Common prop. Forwarded to the PickerTrigger: soft (default, recessed fill), outline (matte field with a quiet edge), or ghost (bare inline trigger).',
    shadow:
      'Elevation of the calendar panel (elevation token). Standalone Calendar defaults to none; the DatePicker popup passes lg by default.',
    radius:
      'Common prop. Forwarded to the PickerTrigger: corner radius of the trigger. Unset = md.',
    size: 'Common prop. Forwarded to the PickerTrigger (sm 32, md 36 default, lg 40); it also steps the gap between the trigger and the inline panel: sm 12, md and lg 16.',
    mode: 'One date or a start–end range.',
    value: 'Controlled value: ISO date (single) or { from, to } (range).',
    defaultValue: 'Uncontrolled initial value.',
    open: 'Controlled panel visibility.',
    defaultOpen: 'Uncontrolled initial panel visibility.',
    placeholder:
      'Shown in the trigger until a value exists. Default: none, the calendar icon alone; screen readers then get panelLabel.',
    locale:
      'Language of the dates in the trigger and of the Calendar, as a BCP 47 tag ("ko-KR"). Default "en-US".',
    panelLabel:
      'Accessible name of the calendar panel, and hidden text of an empty trigger without a placeholder. Defaults to "Choose dates", or "Choose a date" in single mode.',
    labels:
      'Texts of the Calendar: its accessible names, and today, next7Days and thisMonth for the footer presets, which have no default text.',
    shortcuts:
      'Passed to the Calendar footer: true (default) shows the presets with a text in labels.',
    today: 'Override of today (ISO date).',
    disabled: 'Disables the trigger.',
    invalid: 'Danger trigger edge; also taken from an enclosing Field with an error.',
    name: 'Form field name (ISO value; range as from/to pair of hidden inputs name-from / name-to).',
    formatRangeLength:
      'Formats the range length shown at the right end of the trigger after a complete range (“7 days”). Receives the day count, both ends included. Default: none, as with false.',
    inline:
      'Render the Calendar in place under the trigger, open, without portal or positioning. For docs and examples.',
  },
  events: {
    onValueChange:
      'the selection changes (range: after each of the two presses; the panel closes after the end is chosen)',
    onOpenChange: 'the trigger opens it; Escape, a completed choice or an outside press closes it',
  },
  docs: {
    keyboard: {
      Enter: 'on the trigger: open the panel and focus the selected day (else today)',
      Space: 'on the trigger: open the panel',
      ArrowDown: 'on the trigger: open the panel',
      Escape: 'close the panel and return focus to the trigger',
      Tab: 'moves out of the panel and closes it (the panel is not a focus trap)',
    },
    pointer: [
      'pressing the trigger toggles the panel',
      'choosing a single date, or the end of a range, closes the panel',
      'pressing a shortcut sets the value and closes the panel',
      'pressing outside closes it',
    ],
    a11yNotes: [
      'Trigger aria-haspopup="dialog"; the panel is role="dialog" aria-label “Choose dates” (“Choose a date” in single mode; panelLabel) and returns focus to the trigger on close.',
      'Wrap in Field for the visible label. The trigger’s accessible name is label + current value.',
      'The calendar icon is aria-hidden.',
      'Typing a date into the trigger is not supported; a keyboard user uses the calendar grid.',
    ],
  },
});

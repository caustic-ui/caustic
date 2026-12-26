import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'calendar',
  intent:
    'Pick a date or a date range on a month grid that is shown open, with quick-pick shortcuts.',
  keywords: [
    'month view',
    'day picker',
    'date grid',
    'range picker',
    'datepicker panel',
    'schedule',
  ],
  pairs: ['date-picker', 'popover', 'chip'],
  consider: [
    {
      id: 'date-picker',
      when: 'the date belongs in a form field that opens the calendar on demand',
    },
  ],
  guidance: [
    'Dates and months are ISO strings (YYYY-MM-DD, YYYY-MM); convert Date objects before passing them in.',
    'Set locale for month names, weekdays and dates, and labels for the other names. The grid is Gregorian and the week starts on Sunday in every locale.',
    'Rests inline with shadow="none" by default; DatePicker passes shadow="lg" when rendering Calendar inside a popup.',
  ],
  category: 'form',
  jobs: ['pick-date'],
  props: {
    mode: 'One date or a start–end range.',
    value:
      'Controlled selection: an ISO date in single mode, { from, to } in range mode (to is missing while the end is not yet chosen).',
    defaultValue: 'Uncontrolled initial selection.',
    month: 'Controlled shown month, YYYY-MM.',
    defaultMonth: 'Initial shown month; defaults to the month of the selection, else of today.',
    today: 'Override of “today” (ISO date). Defaults to the current date.',
    yearRange:
      'First and last year in the month/year picker. Default: today’s year − 100 to today’s year + 20; the shown year is always included.',
    defaultMonthPickerOpen: 'Open the month/year picker on mount, for docs and tests.',
    locale:
      'Language of the month title, month list, weekdays, day names and digits, as a BCP 47 tag ("ko-KR"). Default "en-US", on the server and in the browser.',
    labels:
      'Texts that are not dates; keys that are left out keep their default. previousMonth, nextMonth, chooseMonthYear, month and year are accessible names with an English default. today, next7Days and thisMonth are the footer presets and have no default: a preset without a text is not shown.',
    shortcuts:
      'true (default) = the presets with a text in labels: today, next7Days (today through today + 6), thisMonth (first to last day); single mode has today only. An array of { label, value } replaces them. false hides the footer.',
    radius: 'Panel radius. Unset keeps md.',
    shadow:
      'Panel elevation. Defaults to none for standalone inline use; DatePicker passes shadow="lg" for its popup.',
    size: 'Day cell height and type: xs 28 / text-caption, sm 32 / text-small, md 36 / text-body, lg 40 / text-prose.',
    inline:
      'Render in place, without portal or positioning (the calendar is itself the panel, so this only matters inside DatePicker).',
  },
  events: {
    onValueChange:
      'a day or shortcut changes the selection (range mode: after each of the two presses)',
    onMonthChange:
      'previous, next, a month key or the month/year picker changes the shown month (YYYY-MM)',
  },
  variants: {
    radius: 'Panel radius; default md.',
    shadow:
      'Panel elevation; defaults to none at rest (DatePicker passes shadow="lg" when opened inside a popup).',
  },
  docs: {
    keyboard: {
      ArrowLeft: 'focus the previous day',
      ArrowRight: 'focus the next day',
      ArrowUp: 'focus the same weekday in the previous week',
      ArrowDown: 'focus the same weekday in the next week',
      Home: 'focus the first day of the week',
      End: 'focus the last day of the week',
      PageUp: 'previous month (same day, clamped)',
      PageDown: 'next month (same day, clamped)',
      'Shift+PageUp': 'previous year',
      'Shift+PageDown': 'next year',
      Enter: 'select the focused day',
      Space: 'select the focused day',
      'Enter / Space on the title': 'open the month/year picker with focus on the shown month',
      'ArrowUp / ArrowDown in the picker':
        'previous / next month or year, applied at once (the grid follows)',
      'Home / End in the picker': 'first / last month or year',
      'PageUp / PageDown in the picker': 'five months or years back / forward',
      'Tab in the picker': 'move between the month and year columns',
      'Enter / Space / Escape in the picker': 'close it and return focus to the title',
    },
    pointer: [
      'pressing a day selects it (range: first press = start, second = end, swapped if earlier)',
      'pressing a day after a complete range starts a new range at that day',
      'hovering a day with only a start chosen previews the range (in-range fill up to the hovered day)',
      'pressing a shortcut sets the selection and the shown month',
      'pressing previous or next changes the month; the grid redraws without moving the panel',
      'pressing the title opens the month/year picker; scrolling a column and pressing a year changes the year, pressing a month changes the month and closes the picker',
    ],
    a11yNotes: [
      'role="grid" labelled by the title; one tab stop (roving tabindex) on the selected day, else today, else the first day. Arrow keys move focus; the grid scrolls nothing.',
      'The title is aria-live="polite" so month changes are announced. It sits in a button that opens the month/year picker (Popover: role="dialog", aria-label “Choose month and year”, labels.chooseMonthYear); the two columns are listboxes with roving tabindex and aria-selected options.',
      'Each day has an accessible name with the full date (“Thursday, October 8, 2026”, in the language of locale) and aria-selected; today also has aria-current="date". The visible number alone is not the name.',
      'Selected endpoints use text-inverse on surface-inverse; in-range days use text-text on fill-selected; the state is also in aria-selected. Today uses a muted fill and aria-current="date".',
      'Inside a DatePicker the panel is role="dialog" with aria-label “Choose dates”; the calendar itself adds no role to its root.',
    ],
  },
});

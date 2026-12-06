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
    'The panel floats: it reads best over the stage or inside a popover, not flat on a page.',
  ],
  category: 'form',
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
    shortcuts:
      'true = Today, Next 7 days (today through today + 6), This month (first to last day). false hides the footer.',
    variant: 'Panel emphasis: solid (default, matte raised surface) or ghost (bare inline grid).',
    radius: 'Panel radius. Unset keeps 2xl.',
    shadow: 'Panel elevation. Unset keeps 4.',
    size: 'Day cell height and type: xs 28 / ui-sm, sm 32 / ui-sm, md 36 / ui, lg 40 / ui-lg.',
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
    variant:
      'The panel: solid (default) = matte bg-surface-raised floating panel with quiet border-subtle hairline; ghost = bare inline grid with no panel or elevation.',
    radius: 'Panel radius; default 2xl.',
    shadow: 'Panel elevation; default 4 (the floating glass).',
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
      'The title is aria-live="polite" so month changes are announced. It sits in a button that opens the month/year picker (Popover: role="dialog", aria-label “Choose month and year”); the two columns are listboxes with roving tabindex and aria-selected options.',
      'Each day has an accessible name with the full date (“Thursday, October 8, 2026”) and aria-selected; today also has aria-current="date". The visible number alone is not the name.',
      'Selected endpoints use accent.on on accent.solid; in-range days are selection.on on selection.fill (the inverted selection); the state is also in aria-selected. Today is the grey fill and aria-current="date".',
      'Inside a DatePicker the panel is role="dialog" with aria-label “Choose dates”; the calendar itself adds no role to its root.',
    ],
  },
});

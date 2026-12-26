import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Calendar } from './calendar.tsx';

// Pinned so the first day cell is Oct 1 (a Thursday) and today is Oct 1.
export const fixture: Fixture = defineFixture({
  id: 'calendar',
  render: (props) => <Calendar today="2026-10-01" defaultMonth="2026-10" {...props} />,
  examples: {
    // Not a gated specimen example: shows the month/year picker opened from the title, and a range across two weeks.
    'month-year-picker': () => (
      <Calendar
        today="2026-10-01"
        defaultMonth="2026-10"
        defaultValue={{ from: '2026-10-08', to: '2026-10-14' }}
        defaultMonthPickerOpen
      />
    ),
    // The footer presets appear with the texts the app gives.
    presets: () => (
      <Calendar
        today="2026-10-01"
        defaultMonth="2026-10"
        labels={{ today: 'Today', next7Days: 'Next 7 days', thisMonth: 'This month' }}
      />
    ),
    // Month, weekdays and dates follow the locale; the names come from labels.
    locale: () => (
      <Calendar
        today="2026-10-01"
        defaultMonth="2026-10"
        locale="de-DE"
        labels={{
          previousMonth: 'Voriger Monat',
          nextMonth: 'Nächster Monat',
          chooseMonthYear: 'Monat und Jahr wählen',
          month: 'Monat',
          year: 'Jahr',
          today: 'Heute',
          next7Days: 'Nächste 7 Tage',
        }}
      />
    ),
  },
});

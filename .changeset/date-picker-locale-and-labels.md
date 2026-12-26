---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

**Breaking: the calendar panel of `DatePicker` shows no footer presets until your code gives their text**, like `Calendar`.

**What to change in your code.** To bring "Today", "Next 7 days" and "This month" back:

```tsx
<DatePicker labels={{ today: 'Today', next7Days: 'Next 7 days', thisMonth: 'This month' }} />
```

New props for a page in another language: `locale` (default `"en-US"`) formats the date in the trigger and goes to the calendar, `labels` goes to the calendar, and `panelLabel` names the panel (default "Choose dates", or "Choose a date" in single mode). A range within one year writes the year once, on the side where the language puts it.

`placeholder` keeps its default "Select a date", because an empty trigger has no other text. `formatRangeLength` keeps its default "7 days". Set both in another language:

```tsx
<DatePicker
  locale="de-DE"
  placeholder="Datum wählen"
  panelLabel="Zeitraum wählen"
  formatRangeLength={(days) => (days === 1 ? '1 Tag' : `${days} Tage`)}
/>
```

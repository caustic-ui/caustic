---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

**Breaking: the footer presets of `Calendar` have no built-in text.** "Today", "Next 7 days" and "This month" appear only when your code gives their text, each on its own. Without one there is no footer.

**What to change in your code.** To bring the three presets back, give their texts:

```tsx
<Calendar labels={{ today: 'Today', next7Days: 'Next 7 days', thisMonth: 'This month' }} />
```

`shortcuts` works as before: an array of your own shortcuts replaces the presets, and `false` hides the footer.

New props for a page in another language:

- **`locale`** (default `"en-US"`) sets the language of the month title, the month list, the weekdays, the day names and the digits. The title keeps the order of the language, for example the year first in Korean. The grid stays Gregorian and the week still starts on Sunday.
- **`labels`** (type `CalendarLabels`) also takes the accessible names `previousMonth`, `nextMonth`, `chooseMonthYear`, `month` and `year`. A key that is left out keeps its English default.

In a right-to-left page a selected range is rounded at its ends; it was rounded on the wrong sides.

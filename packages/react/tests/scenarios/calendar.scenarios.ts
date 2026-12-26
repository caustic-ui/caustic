import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'next month',
    steps: [
      {
        do: 'click',
        slot: 'next',
      },
    ],
    expect: [
      {
        event: 'onMonthChange',
        args: ['2026-11'],
      },
    ],
  },
  {
    name: 'previous month',
    steps: [
      {
        do: 'click',
        slot: 'prev',
      },
    ],
    expect: [
      {
        event: 'onMonthChange',
        args: ['2026-09'],
      },
    ],
  },
  {
    name: 'PageDown changes the month',
    steps: [
      {
        do: 'focus',
        slot: 'day',
      },
      {
        do: 'press',
        key: 'PageDown',
      },
    ],
    expect: [
      {
        event: 'onMonthChange',
        args: ['2026-11'],
      },
    ],
  },
  {
    name: 'single mode: clicking a day selects it',
    props: {
      mode: 'single',
    },
    steps: [
      {
        do: 'click',
        slot: 'day',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['2026-10-01'],
      },
    ],
  },
  {
    name: 'Today shortcut selects today',
    props: {
      mode: 'single',
      labels: { today: 'Heute' },
    },
    steps: [
      {
        do: 'click',
        slot: 'shortcut',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: ['2026-10-01'],
      },
      { slot: 'footer', text: 'Heute' },
    ],
  },
  {
    name: 'without preset texts there is no footer',
    steps: [],
    expect: [
      { hidden: 'footer' },
      { slot: 'title', text: 'October 2026' },
      { slot: 'weekday', text: 'S' },
      { slot: 'day', text: '1', attr: { 'aria-label': 'Thursday, October 1, 2026' } },
      { slot: 'prev', attr: { 'aria-label': 'Previous month' } },
      { slot: 'next', attr: { 'aria-label': 'Next month' } },
    ],
  },
  {
    name: 'only the presets with a text are shown',
    props: { labels: { today: 'Heute', thisMonth: 'Dieser Monat', nextMonth: 'Weiter' } },
    steps: [],
    expect: [
      { slot: 'footer', text: 'HeuteDieser Monat' },
      { slot: 'next', attr: { 'aria-label': 'Weiter' } },
      { slot: 'prev', attr: { 'aria-label': 'Previous month' } },
    ],
  },
  {
    name: 'locale ko-KR writes the year first',
    props: { locale: 'ko-KR', defaultMonthPickerOpen: true },
    steps: [],
    expect: [
      { slot: 'title', text: '2026년 10월' },
      { slot: 'weekday', text: '일' },
      { slot: 'day', text: '1', attr: { 'aria-label': '2026년 10월 1일 목요일' } },
      { slot: 'picker-option', text: '1월' },
    ],
  },
  {
    name: 'locale ar-EG uses its digits in every cell',
    props: { locale: 'ar-EG' },
    steps: [],
    expect: [
      { slot: 'title', text: 'أكتوبر ٢٠٢٦' },
      { slot: 'day', text: '١' },
    ],
  },
  // The Thai default calendar counts Buddhist years; the grid and the year list are Gregorian.
  {
    name: 'the year is Gregorian in every locale',
    props: { locale: 'th-TH' },
    steps: [],
    expect: [{ slot: 'title', text: 'ตุลาคม 2026' }],
  },
] satisfies Scenario[];

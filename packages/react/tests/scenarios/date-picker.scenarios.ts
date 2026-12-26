import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'trigger opens the panel',
    steps: [
      {
        do: 'click',
        slot: 'trigger',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [true],
      },
    ],
  },
  {
    name: 'Escape closes',
    props: {
      inline: true,
      defaultOpen: true,
    },
    steps: [
      {
        do: 'focus',
        slot: 'trigger',
      },
      {
        do: 'press',
        key: 'Escape',
      },
    ],
    expect: [
      {
        event: 'onOpenChange',
        args: [false],
      },
    ],
  },
  {
    name: 'an empty trigger has a hidden name',
    props: { defaultValue: null },
    steps: [],
    expect: [{ slot: 'trigger', text: 'Choose dates' }],
  },
  {
    name: 'panelLabel is the hidden name of an empty trigger',
    props: { defaultValue: null, panelLabel: 'Zeitraum wählen' },
    steps: [],
    expect: [{ slot: 'trigger', text: 'Zeitraum wählen' }],
  },
  {
    name: 'a given placeholder is written',
    props: { defaultValue: null, placeholder: 'Datum wählen' },
    steps: [],
    expect: [{ slot: 'trigger', text: 'Datum wählen' }],
  },
  {
    name: 'the range in the default locale',
    props: {},
    steps: [],
    expect: [{ slot: 'trigger', text: 'Oct 8 – Oct 14, 2026' }],
  },
  {
    name: 'locale ko-KR writes a shared year once, first',
    props: { formatRangeLength: false, locale: 'ko-KR' },
    steps: [],
    expect: [{ slot: 'trigger', text: '2026년 10월 8일 – 10월 14일' }],
  },
  {
    name: 'locale ko-KR writes both years when they differ',
    props: {
      formatRangeLength: false,
      locale: 'ko-KR',
      defaultValue: { from: '2026-12-30', to: '2027-01-02' },
    },
    steps: [],
    expect: [{ slot: 'trigger', text: '2026년 12월 30일 – 2027년 1월 2일' }],
  },
] satisfies Scenario[];

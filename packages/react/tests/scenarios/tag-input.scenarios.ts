import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'Enter adds a tag',
    props: {
      defaultValue: ['pricing'],
    },
    steps: [
      {
        do: 'click',
        slot: 'root',
      },
      {
        do: 'type',
        text: 'checkout',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [['pricing', 'checkout']],
      },
      {
        focused: 'control',
      },
    ],
  },
  {
    name: 'comma adds a tag',
    steps: [
      {
        do: 'click',
        slot: 'root',
      },
      {
        do: 'type',
        text: 'dark mode,',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [['dark mode']],
      },
    ],
  },
  {
    name: 'Backspace on empty removes the last tag',
    props: {
      defaultValue: ['pricing', 'checkout'],
    },
    steps: [
      {
        do: 'click',
        slot: 'root',
      },
      {
        do: 'press',
        key: 'Backspace',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        args: [['pricing']],
      },
    ],
  },
  {
    name: 'duplicates are ignored',
    props: {
      defaultValue: ['pricing'],
    },
    steps: [
      {
        do: 'click',
        slot: 'root',
      },
      {
        do: 'type',
        text: 'pricing',
      },
      {
        do: 'press',
        key: 'Enter',
      },
    ],
    expect: [
      {
        event: 'onValueChange',
        calls: 0,
      },
    ],
  },
  {
    name: 'an added tag is announced',
    steps: [
      { do: 'click', slot: 'root' },
      { do: 'type', text: 'checkout,' },
    ],
    expect: [{ slot: 'status', text: 'checkout added' }, { named: 'Remove checkout' }],
  },
  {
    name: 'a removed tag is announced',
    props: { defaultValue: ['pricing'] },
    steps: [
      { do: 'click', slot: 'root' },
      { do: 'press', key: 'Backspace' },
    ],
    expect: [{ slot: 'status', text: 'pricing removed' }],
  },
  {
    name: 'given texts name the remove button and announce an added tag',
    props: { translated: true },
    steps: [
      { do: 'click', slot: 'root' },
      { do: 'type', text: 'checkout,' },
    ],
    expect: [{ slot: 'status', text: 'Hinzugefügt: checkout' }, { named: 'Entfernen: checkout' }],
  },
  {
    name: 'a given text announces a removed tag',
    props: { translated: true, defaultValue: ['pricing'] },
    steps: [
      { do: 'click', slot: 'root' },
      { do: 'press', key: 'Backspace' },
    ],
    expect: [{ slot: 'status', text: 'Entfernt: pricing' }],
  },
] satisfies Scenario[];

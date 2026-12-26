import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'invalid gap is marked',
    props: {
      invalid: {
        gap: true,
      },
    },
    steps: [],
    expect: [
      {
        slot: 'gap',
        attr: {
          'data-invalid': 'true',
        },
      },
    ],
  },
  {
    name: 'focus reports the field',
    steps: [
      {
        do: 'focus',
        slot: 'gap',
      },
    ],
    expect: [
      {
        event: 'onFieldFocus',
        args: [
          {
            field: 'gap',
          },
        ],
        calls: 1,
      },
    ],
  },
  {
    name: 'readOnly gap is busy',
    props: {
      readOnly: {
        gap: true,
      },
    },
    steps: [],
    expect: [
      {
        slot: 'gap',
        attr: {
          'aria-busy': 'true',
        },
      },
    ],
  },
  {
    name: 'the side fields show T, R, B and L by default',
    props: {
      defaultValue: {
        flow: 'row',
        align: 'middle-left',
        gap: 8,
        distribution: 'packed',
        wrap: false,
        paddingMode: 'sides',
        padding: { top: 12, right: 16, bottom: 12, left: 16 },
        clip: true,
        tracks: [],
      },
    },
    steps: [],
    expect: [{ slot: 'padding-fields', text: 'TRBL' }],
  },
  {
    name: 'given letters replace them',
    props: {
      translated: true,
      defaultValue: {
        flow: 'row',
        align: 'middle-left',
        gap: 8,
        distribution: 'packed',
        wrap: false,
        paddingMode: 'sides',
        padding: { top: 12, right: 16, bottom: 12, left: 16 },
        clip: true,
        tracks: [],
      },
    },
    steps: [],
    expect: [{ slot: 'padding-fields', text: 'ORUL' }],
  },
] satisfies Scenario[];

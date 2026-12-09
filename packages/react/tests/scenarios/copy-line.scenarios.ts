import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'copy reports the text',
    props: {
      text: 'npm run dev -- --host 192.168.0.12',
    },
    steps: [
      {
        do: 'click',
        slot: 'button',
      },
    ],
    expect: [
      {
        event: 'onCopy',
        args: ['npm run dev -- --host 192.168.0.12'],
      },
      {
        slot: 'button',
        attr: {
          'aria-label': 'Copied',
        },
      },
    ],
  },
  {
    name: 'streaming marks the code region busy',
    props: { streaming: true },
    steps: [],
    expect: [{ slot: 'code-block-text', attr: { 'aria-busy': 'true' } }],
  },
  {
    name: 'language shows the header with the name',
    props: { language: 'json' },
    steps: [],
    expect: [
      { slot: 'code-block-language', attr: { 'data-slot': 'copy-line-code-block-language' } },
    ],
  },
] satisfies Scenario[];

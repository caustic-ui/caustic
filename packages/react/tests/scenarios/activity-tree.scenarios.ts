import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'a collapsible step folds its calls',
    props: {
      nodes: [
        {
          id: 's',
          kind: 'step',
          status: 'done',
          label: 'Read tokens',
          collapsible: true,
        },
        {
          id: 'c',
          kind: 'call',
          label: 'read_tokens · lagoon',
        },
      ],
    },
    steps: [
      {
        do: 'click',
        slot: 'toggle',
      },
    ],
    expect: [
      {
        slot: 'toggle',
        attr: {
          'aria-expanded': 'false',
        },
      },
      {
        hidden: 'call',
      },
    ],
  },
  {
    name: 'defaultOpen false starts folded',
    props: {
      nodes: [
        {
          id: 's',
          kind: 'step',
          status: 'done',
          label: 'Read tokens',
          collapsible: true,
          defaultOpen: false,
        },
        {
          id: 'c',
          kind: 'call',
          label: 'read_tokens · lagoon',
        },
      ],
    },
    steps: [
      {
        do: 'click',
        slot: 'toggle',
      },
    ],
    expect: [
      {
        slot: 'toggle',
        attr: {
          'aria-expanded': 'true',
        },
      },
      {
        visible: 'call',
      },
    ],
  },
  {
    name: 'running to done keeps an open step open, in the same place',
    props: {
      nodes: [
        { id: 's', kind: 'step', status: 'active', label: 'Read tokens', collapsible: true },
        { id: 'c', kind: 'call', label: 'read_tokens: lagoon', running: true, meta: 'running' },
      ],
    },
    steps: [
      {
        do: 'update',
        props: {
          nodes: [
            { id: 's', kind: 'step', status: 'done', label: 'Read tokens', collapsible: true },
            { id: 'c', kind: 'call', label: 'read_tokens: lagoon', meta: '2s' },
          ],
        },
      },
    ],
    expect: [
      { slot: 'toggle', attr: { 'aria-expanded': 'true' }, visible: 'call' },
      { steady: 'step' },
      { steady: 'call' },
    ],
  },
  {
    name: 'running to failed keeps a folded step folded, in the same place',
    props: {
      nodes: [
        {
          id: 's',
          kind: 'step',
          status: 'active',
          label: 'Read tokens',
          collapsible: true,
          defaultOpen: false,
        },
        { id: 'c', kind: 'call', label: 'read_tokens: lagoon', running: true },
      ],
    },
    steps: [
      {
        do: 'update',
        props: {
          nodes: [
            {
              id: 's',
              kind: 'step',
              status: 'failed',
              label: 'Read tokens',
              collapsible: true,
              defaultOpen: false,
            },
            { id: 'c', kind: 'call', label: 'read_tokens: lagoon', failed: true },
          ],
        },
      },
    ],
    expect: [{ slot: 'toggle', attr: { 'aria-expanded': 'false' }, steady: 'step' }],
  },
  {
    name: 'revealOn opens a folded step and nothing closes it again',
    props: {
      nodes: [
        {
          id: 's',
          kind: 'step',
          status: 'active',
          label: 'Read tokens',
          collapsible: true,
          defaultOpen: false,
        },
        { id: 'c', kind: 'call', label: 'read_tokens: lagoon', running: true },
      ],
    },
    steps: [
      {
        do: 'update',
        props: {
          nodes: [
            {
              id: 's',
              kind: 'step',
              status: 'failed',
              label: 'Read tokens',
              collapsible: true,
              defaultOpen: false,
              revealOn: 'attention',
            },
            { id: 'c', kind: 'call', label: 'read_tokens: lagoon', failed: true },
          ],
        },
      },
      {
        do: 'update',
        props: {
          nodes: [
            {
              id: 's',
              kind: 'step',
              status: 'done',
              label: 'Read tokens',
              collapsible: true,
              defaultOpen: false,
            },
            { id: 'c', kind: 'call', label: 'read_tokens: lagoon', failed: true },
          ],
        },
      },
    ],
    expect: [{ slot: 'toggle', attr: { 'aria-expanded': 'true' }, visible: 'call' }],
  },
  {
    name: 'a call is named as a tool call',
    props: { nodes: [{ id: 'c', kind: 'call', label: 'read_tokens', failed: false }] },
    steps: [],
    expect: [{ slot: 'name', text: 'Tool call: read_tokens' }],
  },
  {
    name: 'a failed call says so',
    props: { nodes: [{ id: 'c', kind: 'call', label: 'read_tokens', failed: true }] },
    steps: [],
    expect: [{ slot: 'name', text: 'Tool call failed: read_tokens' }],
  },
  {
    name: 'given words name a call',
    props: {
      nodes: [{ id: 'c', kind: 'call', label: 'read_tokens', failed: false }],
      callLabel: 'Aufruf',
    },
    steps: [],
    expect: [{ slot: 'name', text: 'Aufruf: read_tokens' }],
  },
  {
    name: 'given words name a failed call',
    props: {
      nodes: [{ id: 'c', kind: 'call', label: 'read_tokens', failed: true }],
      callLabel: 'Aufruf',
      failedCallLabel: 'Aufruf fehlgeschlagen',
    },
    steps: [],
    expect: [{ slot: 'name', text: 'Aufruf fehlgeschlagen: read_tokens' }],
  },
] satisfies Scenario[];

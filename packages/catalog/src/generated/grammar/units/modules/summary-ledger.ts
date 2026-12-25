// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'summary-ledger',
  name: 'Summary Ledger',
  family: 'ledger',
  secondaryFamilies: ['conversion'],
  summary:
    'What the choices add up to: named lines, a total below a hairline, the action that accepts it, and the terms.',
  bestFor: 'An order, an upgrade, an invoice or a usage bill that has to be accepted or paid.',
  avoid: [
    'A total that can only be seen after the action',
    'Fees that appear in the total and not in the lines',
  ],
  keywords: [
    'order summary',
    'total',
    'invoice',
    'receipt',
    'cart',
    'bill',
    'cost',
    'payment',
    'checkout',
  ],
  sampleQueries: [
    'order summary',
    'what the upgrade costs today and each month, with tax, and a button to pay',
    'bill of a restaurant table with the tip',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2', 'TL3-3'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'divider',
    align: 'stretch',
    rung: 'ghost',
    measure: 'measure-narrow',
    children: [
      {
        kind: 'stack',
        gap: 'blocks',
        align: 'stretch',
        typography: 'TL3-2',
        children: [
          {
            kind: 'slot',
            id: 'ledger-title',
            role: 'Says what is being added up.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'title' }],
          },
          {
            kind: 'slot',
            id: 'ledger-lines',
            role: 'One line per item, discount and tax, with its amount on the end edge.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'list-facts' }],
            whenEmpty: 'message',
          },
        ],
      },
      {
        kind: 'stack',
        gap: 'blocks',
        align: 'stretch',
        border: 'divider-top',
        children: [
          {
            kind: 'row',
            gap: 'label-value',
            spread: 'between',
            align: 'baseline',
            children: [
              {
                kind: 'slot',
                id: 'total-name',
                role: 'Says what the total covers and when it is due.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'label' }],
                typography: 'TL3-2',
                grow: true,
              },
              {
                kind: 'slot',
                id: 'total',
                role: 'The amount with its currency.',
                emphasis: 'focal',
                takes: [{ take: 'text', job: 'figure' }],
                typography: 'TL3-3',
              },
            ],
          },
          {
            kind: 'slot',
            id: 'accept',
            role: 'Accepts the total: pay, confirm or upgrade.',
            emphasis: 'primary',
            takes: [{ take: 'component', job: 'main-action' }],
          },
          {
            kind: 'slot',
            id: 'terms',
            role: 'What happens next: renewal, refund or cancellation.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'note' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'People accept a total they can check, so the lines come first, then the sum, and the action stands right under it.',
    keep: [
      'The lines add up to the total, with every fee among them',
      'The total stands directly above the action',
      'Amounts share the end edge in tabular numerals',
      'The action spans the width of the summary',
      'No surface of its own; the place it stands in gives it one',
    ],
    vary: [
      {
        what: 'action',
        options: ['shown', 'left out'],
        when: 'Left out when the page is a receipt, or when the action stands at the end of the form',
      },
      {
        what: 'lines',
        options: ['items', 'items and a comparison with the plan before'],
        when: 'The comparison when the person changes something they already pay for',
      },
    ],
    cases: {
      few: 'One item still shows its line, so the total has a source.',
      many: 'Past five lines, equal items join into one line with a count and the rest may fold; the total never does.',
      'long-text': 'Item names wrap under themselves, and amounts stay on the first line.',
      empty: 'Without items a sentence says so, and the action is off with the reason beside it.',
      narrow:
        'Full width at the end of the page. The total and the action may stay at the bottom edge while the page scrolls.',
    },
  },
};

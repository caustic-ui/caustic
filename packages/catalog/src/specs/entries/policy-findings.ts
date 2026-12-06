import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'policy-findings',
  scope: 'studio',
  intent:
    'The result of a policy or lint check: counts of errors, warnings and passes, then one row per finding with its action.',
  keywords: [
    'lint',
    'audit',
    'design linter',
    'violations',
    'rule check',
    'issues',
    'problems',
    'validation report',
  ],
  pairs: ['alert', 'chip'],
  consider: [{ id: 'alert', when: 'there is a single message rather than a list of findings' }],
  guidance: [
    'Give the Fix action only to findings an agent can repair; the rest get a quiet Show or Migrate.',
    'List violations first and passes last.',
    'PolicyFindingsSummary and PolicyFindingsList are separate parts: render only the counts, only the list, or both inside PolicyFindings.',
  ],
  category: 'inspector',
  props: {
    size: 'PolicyFindingsList prop. Finding rows: block padding and type are 6 and ui-xs (xs), 8 and ui-sm (sm), 10 and ui-dense (md), 12 and ui (lg). The title type steps ui-xs, ui-strong, ui-md, ui-lg; the location type is ui-xs, ui-xs, footnote, footnote.',
    counts: 'PolicyFindingsSummary prop. Counts shown in the summary chips.',
    'aria-label': 'PolicyFindingsList prop. Accessible name of the findings list.',
    severity: 'PolicyFindingsItem prop. Severity.',
    title: 'PolicyFindingsItem prop. Finding title.',
    location: 'PolicyFindingsItem prop. Where it applies.',
    action: 'PolicyFindingsItem prop. A small soft Button (xs) at the end, centred.',
  },
  variants: {
    severity:
      'Row prop (PolicyFindingsItem). Finding severity: the colour of the severity line (danger, warning, success solid) and the hidden word.',
  },
  docs: {
    keyboard: {
      Tab: 'moves through the action buttons in row order (rows are not focusable)',
      'Enter / Space': 'activates the action',
    },
    pointer: [
      'Fix asks the agent to repair the finding. Show selects and reveals it. Migrate replaces a deprecated token. Your code handles the click on each action button',
    ],
    a11yNotes: [
      'A list of findings; the severity is a visually hidden word before the title, so the line colour is redundant ("Error: Literal color in a component").',
      'The summary chips state the number in text ("1 error"); their tint is redundant.',
      'Each action button needs a name that includes its target when several look alike: aria-label "Fix: Literal color in a component".',
      'The chip text keeps 4.5:1 on its soft fill in both themes. The severity line is decorative (the hidden word carries it).',
    ],
  },
});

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
    size: 'PolicyFindingsList prop. Finding rows scale block padding and typography cleanly from xs (text-caption) through sm (text-small), md (text-body), and lg (text-prose) with muted caption locations.',
    counts: 'PolicyFindingsSummary prop. Counts shown in the summary chips.',
    countLabel:
      'PolicyFindingsSummary prop. Visible text of a chip from the severity and the count, count included ("2 warnings"). Unset, a chip shows the mark of its severity and the number.',
    labels:
      'PolicyFindingsList and PolicyFindingsSummary prop. The hidden severity words error, warning and pass; a key left out keeps its English default. The summary reads them while countLabel is unset.',
    'aria-label':
      'Accessible name of the findings list, or of the summary. A summary without one is no group.',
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
      'A list of findings; the severity is a visually hidden word (labels) before the title, so the line colour is redundant ("Error: Literal color in a component").',
      'A summary chip shows a mark and the number, with a hidden severity word before it ("Error: 1"), or your countLabel text ("1 error"); its tint is redundant.',
      'Each action button needs a name that includes its target when several look alike: aria-label "Fix: Literal color in a component".',
      'The chip text keeps 4.5:1 on its soft fill in both themes. The severity line is decorative (the hidden word carries it).',
    ],
  },
});

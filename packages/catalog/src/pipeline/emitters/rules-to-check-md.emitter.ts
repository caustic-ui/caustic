// Renders packages/catalog/skills/caustic/reference/check.md from src/rules/check-rules.ts and audit-rules.ts.
// Preserves <a id="<id>"></a>, ## <id>, <!-- rule:<id> --> markers, severity, catches, why, and fix for every rule.
import type { AuditRule } from '../../generated/rules/audit-rules.ts';
import type { CheckRule } from '../../generated/rules/check-rules.ts';

const HEADER: readonly string[] = [
  '# `caustic check`: rules and fixes',
  '',
  'Load this in step 5 (Check), or when a finding links here. Each rule has a section below with what it catches, why,',
  'and how to fix it. `npx @caustic-ui/cli check --list-rules` prints the live list. The rules of `npx @caustic-ui/cli audit`,',
  'which measures the running app, are [at the end](#audit).',
  '',
  '## Running it',
  '',
  '```sh',
  'npx @caustic-ui/cli check src/screens/editor.tsx src/components/*.tsx',
  'npx @caustic-ui/cli check src --json              # machine-readable findings on stdout',
  'npx @caustic-ui/cli check src --rules token-literal,prop-unknown',
  'npx @caustic-ui/cli check src --github            # ::error annotations for CI',
  '```',
  '',
  'Human output goes to stderr: a header per file, then one line per finding and its fix, then a summary:',
  '',
  '```',
  'src/screens/editor.tsx',
  '  line 42: [token-literal] className="bg-[#0a84ff]"',
  '    → Use a token utility (bg-surface, text-small font-medium, rounded-md, shadow-md …) or var(--cs-*) inside the brackets',
  '  line 57: [prop-invalid-value] <Button size="huge">',
  '    → Values: "xs", "sm", "md", "lg"',
  '2 errors, 0 warnings',
  '```',
  '',
  '`--json` prints `{ findings: [{ rule, severity, file, line, column, snippet, message, fix, docs }], summary }`. The',
  '`docs` field links to the section of this file for that rule.',
  '',
  '**Severity.** `error` fails the run. `warning` is reported and never fails. `advisory` is hidden unless you pass',
  '`--advisory`.',
  '',
  '**Exit codes.**',
  '',
  '| Code | Meaning | What to do |',
  '|---|---|---|',
  '| 0 | No errors | Done (read any warnings) |',
  '| 1 | Errors found | Fix the code and run again |',
  '| 2 | The input or the catalog could not be read | An environment problem: report it; do not change the code to make it pass |',
  '',
  '**Suppression.** Use it when a finding is wrong for this line, not to make the run pass. A reason is required:',
  '',
  '```tsx',
  '// caustic-disable-next-line token-literal: the brand mark colour is customer data',
  "<span style={{ background: '#e4002b' }} />",
  '```',
  '',
  'Project-wide, `.caustic/config.json` takes `{ "ignoreRules": ["rule-id"], "ignoreFiles": ["glob"] }`. Prefer the',
  'line comment; it keeps the reason next to the code.',
  '',
  '---',
];

const AUDIT_HEADER: readonly string[] = [
  '---',
  '',
  '<a id="audit"></a>',
  '# `caustic audit`: the running app',
  '',
  '`check` reads code. `audit` opens the running app in a browser and measures what only the rendered page shows. Run it',
  'after `check` is clean, on the address of the dev server (for an Electron app, the dev server of its renderer).',
  '',
  '```sh',
  'npx @caustic-ui/cli audit http://localhost:5173',
  'npx @caustic-ui/cli audit http://localhost:5173 --route /inbox --route /settings --theme dark',
  'npx @caustic-ui/cli audit http://localhost:5173 --rules audit-axis-drift,audit-region-focus --json',
  '```',
  '',
  '**It only reads.** It opens the pages you name, measures them and presses Tab to follow the focus. It never clicks,',
  'types, submits or deletes, and it does not open menus or dialogs, so it sees each page as it first loads. The page still',
  'runs its own code and requests, as it does in any browser.',
  '',
  '**Setup.** It needs Playwright, which is not installed with the CLI: `npm i -D playwright && npx playwright install chromium`.',
  '',
  '**Options.** `--route` (repeatable) names paths to measure instead of the address itself. `--theme light|dark|both` sets',
  'the theme, both by default. `--rules` limits the rules. `--advisory` shows advisory findings. Severities and exit codes',
  'are those of `check`; 2 also means that Playwright is missing or the page did not open.',
  '',
  '**Findings.** Each one names the element, a selector for the dev tools, the measured values and the fix. `--json` prints',
  '`{ findings: [{ rule, severity, url, themes, selector, element, measured, message, fix, docs }], summary }`.',
  'A rule that cannot tell a fault from an intended difference says nothing, so a clean run is not a full review.',
  '',
];

function auditSection(r: AuditRule): string[] {
  return [
    `<a id="${r.id}"></a>`,
    `## ${r.id}`,
    `<!-- audit-rule:${r.id} -->`,
    '',
    `Severity: \`${r.severity}\`.`,
    '',
    `**Measures** ${r.measures}`,
    '',
    `**Stays silent on** ${r.silent}`,
    '',
    `**Why.** ${r.why}`,
    '',
    `**Fix.** ${r.fix}`,
    '',
  ];
}

export function renderCheckMarkdown(
  rules: readonly CheckRule[],
  auditRules: readonly AuditRule[] = [],
): string {
  const L: string[] = [...HEADER, ''];
  for (const r of rules) {
    const sevText = r.severityNote ?? `\`${r.severity}\``;
    const sevLine = `Severity: ${sevText.endsWith('.') ? sevText : `${sevText}.`}`;
    L.push(
      `<a id="${r.id}"></a>`,
      `## ${r.id}`,
      `<!-- rule:${r.id} -->`,
      '',
      sevLine,
      '',
      `**Catches** ${r.catches}`,
      '',
    );
    if (r.extra) L.push(r.extra, '');
    L.push(`**Why.** ${r.why}`, '', `**Fix.** ${r.fix}`, '');
  }
  if (auditRules.length) L.push(...AUDIT_HEADER, ...auditRules.flatMap(auditSection));
  return `${L.join('\n').trimEnd()}\n`;
}

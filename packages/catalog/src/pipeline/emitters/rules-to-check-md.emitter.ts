// Renders packages/catalog/skills/caustic/reference/check.md from src/rules/check-rules.ts.
// Preserves <a id="<id>"></a>, ## <id>, <!-- rule:<id> --> markers, severity, catches, why, and fix for every rule.
import type { CheckRule } from '../../generated/rules/check-rules.ts';

const HEADER: readonly string[] = [
  '# `caustic check`: rules and fixes',
  '',
  'Load this in step 5 (Check), or when a finding links here. Each rule has a section below with what it catches, why,',
  'and how to fix it. `npx @caustic-ui/cli check --list-rules` prints the live list.',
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

export function renderCheckMarkdown(rules: readonly CheckRule[]): string {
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
  return `${L.join('\n').trimEnd()}\n`;
}

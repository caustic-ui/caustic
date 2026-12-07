// Generated from @caustic-ui/ir — do not edit by hand.
// Wording rules for the text authors write into entries, guide, and grammar, and for the descriptions the build
// takes from component TSDoc. Everything written there reaches catalog.json and `npx @caustic-ui/cli show`, so it has to
// read to a stranger who uses the library: no process notes, no internal codes, no product names, no non-English text.
// `pnpm catalog:check` fails on a match.
const wordingRules: { pattern: RegExp; message: string }[] = [
  { pattern: /\bK\d+[a-z]?\b/, message: 'internal step code such as "K2e"' },
  // Old decision codes D1 to D12 as standalone tokens (D65 and D50 are illuminants), and the phrase "decision D<n>".
  { pattern: /\bD(?:1[0-2]|[1-9])\b/, message: 'internal decision number such as "D8"' },
  { pattern: /\bdecision D\d+\b/i, message: 'internal decision number such as "decision D8"' },
  { pattern: /·/, message: 'middle dot (use a comma, a colon or two sentences)' },
  { pattern: /[ᄀ-ᇿ㄰-㆏가-힣]/, message: 'Korean text (write English only)' },
  { pattern: /\b(fresnel|axiom)\b/i, message: 'product name (write for any library user)' },
  {
    pattern: /\b(as before|formerly)\b/i,
    message: 'process or history wording (describe what the component does now, in present tense)',
  },
  {
    pattern: /\b(foundation|principles)\b/i,
    message: 'internal document or rule name (state the rule, not where it was written)',
  },
  // A policy code is an uppercase P and one or two digits. "Display P3" is a colour space, not a code.
  {
    pattern: /(?<!Display[ -])\bP\d{1,2}\b/,
    message: 'internal document or rule name (state the rule, not where it was written)',
  },
  {
    pattern: /\bspecs?\b/i,
    message: 'the word "spec" (describe the component, not the document it came from)',
  },
];

/** Sentences the rules must accept (true) or block (false). A rule change that blocks ordinary wording, or lets an internal
 *  code through, fails the check run before any catalog text is read. */
const selfCases: [string, boolean][] = [
  ['Display P3 is a wide-gamut colour space.', true],
  ['Clear the error once the value is no longer invalid.', true],
  ['Keep the previously selected item focused.', true],
  ['Show a type specimen in the preview.', true],
  ['The D65 white point is the default.', true],
  ['Unicode range U+AC00-D7A3 covers Hangul syllables.', true],
  ['K2e: one field commits', false],
  ['the D6 default look', false],
  ['decision D8 applies', false],
  ['24 · 28', false],
  ['Fresnel', false],
  ['formerly CommentBubble', false],
  ['as before the merge', false],
  ["today's year", true],
  ['Policy P12 applies.', false],
];

/** Problems with the rules themselves: an accepted sentence that is blocked, or a blocked one that passes. */
export function wordingSelfCheck(): string[] {
  return selfCases.flatMap(([text, accepted]) => {
    const blocked = wordingRules.some((rule) => rule.pattern.test(text));
    return blocked === accepted
      ? [`wording self-check: "${text}" should ${accepted ? 'pass' : 'be blocked'}`]
      : [];
  });
}

/** Every string in an authored value (record keys included), with a path for the message. */
function* strings(value: unknown, path: string): Generator<[string, string]> {
  if (typeof value === 'string') yield [path, value];
  else if (Array.isArray(value))
    for (const [i, v] of value.entries()) yield* strings(v, `${path}[${i}]`);
  else if (typeof value === 'object' && value !== null) {
    for (const [k, v] of Object.entries(value)) {
      yield [`${path}.${k}`, k];
      yield* strings(v, `${path}.${k}`);
    }
  }
}

/** One message per authored string that breaks a wording rule. */
export function wordingProblems(label: string, value: unknown): string[] {
  const out: string[] = [];
  for (const [path, text] of strings(value, '')) {
    for (const rule of wordingRules) {
      const m = rule.pattern.exec(text);
      if (m)
        out.push(
          `${label}${path}: ${rule.message}, found "${m[0]}" in "${text.length > 70 ? `${text.slice(0, 70)}...` : text}"`,
        );
    }
  }
  return out;
}

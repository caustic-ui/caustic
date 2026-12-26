import type { ReactNode } from 'react';
import { defined } from '../../lib/defined.ts';
import { defineFixture, withParts, type Fixture } from '../../lib/fixture.ts';
import {
  CodeDiff,
  CodeDiffComment,
  CodeDiffHunk,
  CodeDiffLine,
  CodeDiffToken as T,
  type CodeDiffDecision,
  type CodeDiffKind,
  type CodeDiffSyntax,
} from './code-diff.tsx';

const lines = (kind?: CodeDiffKind, syntax?: CodeDiffSyntax) => (
  <>
    <CodeDiffLine oldNumber={12} number={12} {...defined({ kind })}>
      <T {...defined({ syntax })}>export function</T> PricingCard({'{ plan }'}) {'{'}
    </CodeDiffLine>
    <CodeDiffLine number={13} kind="remove">
      {'  '}
      <T syntax="keyword">return</T> &lt;Card <T syntax="property">radius</T>=
      <T syntax="string">"lg"</T> <T syntax="property">padding</T>=<T syntax="string">"6"</T>&gt;
    </CodeDiffLine>
    <CodeDiffLine number={14} kind="remove">
      {'    '}&lt;Price <T syntax="property">size</T>=<T syntax="string">"md"</T> /&gt;
    </CodeDiffLine>
    <CodeDiffLine number={13} kind="add">
      {'  '}
      <T syntax="keyword">return</T> &lt;Card <T syntax="property">radius</T>=
      <T syntax="string">"card"</T> <T syntax="property">padding</T>=<T syntax="string">"card"</T>
      &gt;
    </CodeDiffLine>
    <CodeDiffLine number={14} kind="add">
      {'    '}&lt;Price <T syntax="property">size</T>=<T syntax="string">"lg"</T>{' '}
      <T syntax="property">badge</T>={'{plan.badge}'} /&gt;
    </CodeDiffLine>
    <CodeDiffLine number={15} kind="add">
      {'    '}
      <T syntax="comment">{'{/* agent: tokens bound, no literals */}'}</T>
    </CodeDiffLine>
    <CodeDiffLine oldNumber={15} number={16}>
      {'    '}&lt;Features <T syntax="property">items</T>={'{plan.features}'} /&gt;
    </CodeDiffLine>
  </>
);

/** Widths on both sides of the point where a split diff draws two columns. */
const ROOM = { wide: 'w-[960px]', narrow: 'w-[480px]' };

export const fixture: Fixture = defineFixture({
  id: 'code-diff',
  // Line and token props (kind, syntax) apply to the first line / token.
  // Hunk review: a decision (or a hunk header) renders the lines as one hunk with a comment after the first added line; onComment and onDecide go to the first line and the hunk.
  // room gives the diff a width, for the split layout.
  render: withParts(
    ({
      kind,
      syntax,
      number: _n,
      decision,
      header,
      onDecide,
      onComment,
      room,
      ...props
    }: {
      kind?: CodeDiffKind;
      syntax?: CodeDiffSyntax;
      decision?: CodeDiffDecision;
      header?: ReactNode;
      onDecide?: (decision: 'accepted' | 'rejected') => void;
      onComment?: () => void;
      room?: 'wide' | 'narrow';
    } & Record<string, unknown>) => (
      <CodeDiff
        aria-label="Changes to PricingCard.tsx"
        filename="PricingCard.tsx"
        added={3}
        removed={2}
        className={room && ROOM[room]}
        {...props}
      >
        {decision !== undefined || header !== undefined ? (
          <CodeDiffHunk
            header={typeof header === 'string' ? header : '@@ -12,5 +12,6 @@ PricingCard'}
            decision={decision ?? 'pending'}
            {...defined({ onDecide })}
          >
            <CodeDiffLine
              oldNumber={12}
              number={12}
              commentLabel="Comment on line 12"
              {...defined({ onComment })}
            >
              <T syntax="keyword">export function</T> PricingCard({'{ plan }'}) {'{'}
            </CodeDiffLine>
            <CodeDiffComment author="Mina">Bind the radius to the card token.</CodeDiffComment>
            <CodeDiffLine number={13} kind="add">
              {'  '}
              <T syntax="keyword">return</T> &lt;Card <T syntax="property">radius</T>=
              <T syntax="string">"card"</T>&gt;
            </CodeDiffLine>
          </CodeDiffHunk>
        ) : (
          lines(kind, syntax)
        )}
      </CodeDiff>
    ),
  ),
  examples: {
    wrap: () => (
      <div className="w-[320px]">
        <CodeDiff aria-label="Changes to parser.ts" filename="parser.ts" wrap>
          <CodeDiffLine number={1}>{'const a = 1;'}</CodeDiffLine>
          <CodeDiffLine kind="add" number={2}>
            {
              'const veryLongIdentifierName = someFunction(argumentNumberOne, argumentNumberTwo, argumentNumberThree);'
            }
          </CodeDiffLine>
        </CodeDiff>
      </div>
    ),
    split: () => (
      <div className="w-[960px]">
        <CodeDiff
          aria-label="Changes to parser.ts"
          filename="parser.ts"
          layout="split"
          labels={{ before: 'Version 3', after: 'Version 4' }}
        >
          <CodeDiffHunk header="@@ -12,5 +12,4 @@ parse">
            <CodeDiffLine oldNumber={12} number={12}>
              {'export function parse(input: string) {'}
            </CodeDiffLine>
            <CodeDiffLine kind="remove" number={13}>
              {'  const parts = input.split(",");'}
            </CodeDiffLine>
            <CodeDiffLine kind="remove" number={14}>
              {'  const trimmed = parts.map((part) => part.trim());'}
            </CodeDiffLine>
            <CodeDiffLine kind="remove" number={15}>
              {'  return trimmed.filter(Boolean);'}
            </CodeDiffLine>
            <CodeDiffLine kind="add" number={13}>
              {'  return tokenize(input, { separator: ",", trim: true });'}
            </CodeDiffLine>
            <CodeDiffLine oldNumber={16} number={14}>
              {'}'}
            </CodeDiffLine>
          </CodeDiffHunk>
        </CodeDiff>
      </div>
    ),
    'split-comments': () => (
      <div className="w-[960px]">
        <CodeDiff aria-label="Changes to parser.ts" filename="parser.ts" layout="split">
          <CodeDiffHunk header="@@ -12,2 +12,2 @@ parse">
            <CodeDiffLine
              oldNumber={12}
              number={12}
              onComment={() => {}}
              commentLabel="Comment on line 12"
            >
              {'export function parse(input: string) {'}
            </CodeDiffLine>
            <CodeDiffLine kind="remove" number={13}>
              {'  return input.split(",");'}
            </CodeDiffLine>
            <CodeDiffComment author="Mina">This kept empty parts.</CodeDiffComment>
            <CodeDiffLine kind="add" number={13}>
              {'  return tokenize(input);'}
            </CodeDiffLine>
            <CodeDiffComment author="Joon">Does the tokenizer trim each part?</CodeDiffComment>
          </CodeDiffHunk>
        </CodeDiff>
      </div>
    ),
    'split-scroll': () => (
      <div className="w-[960px]">
        <CodeDiff
          aria-label="Changes to parser.ts"
          filename="parser.ts"
          layout="split"
          wrap={false}
        >
          <CodeDiffHunk header="@@ -4,2 +4,2 @@">
            <CodeDiffLine oldNumber={4} number={4}>
              {'const separator = ",";'}
            </CodeDiffLine>
            <CodeDiffLine kind="remove" number={5}>
              {'const parts = input.split(separator).map((part) => part.trim()).filter(Boolean);'}
            </CodeDiffLine>
            <CodeDiffLine kind="add" number={5}>
              {
                'const parts = tokenize(input, { separator, trim: true, skipEmpty: true, onError: reportTokenError });'
              }
            </CodeDiffLine>
          </CodeDiffHunk>
        </CodeDiff>
      </div>
    ),
    'realization-review': () => (
      <CodeDiff aria-label="Changes to PricingCard.tsx" filename="PricingCard.tsx">
        {lines()}
      </CodeDiff>
    ),
  },
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from '../src/components/button/button.tsx';
import { CodeDiff, CodeDiffHunk, CodeDiffLine } from '../src/components/code-diff/code-diff.tsx';
import {
  ResizableSplit,
  ResizableSplitPrimary,
  ResizableSplitSecondary,
} from '../src/components/resizable-split/resizable-split.tsx';

void test('CodeDiff localizes file/hunk decision buttons, sr-only sign labels, and hunk extraActions (#138, #139)', () => {
  const html = renderToStaticMarkup(
    <CodeDiff
      aria-label="변경 내역"
      filename="src/app.ts"
      labels={{ accept: '적용', reject: '되돌리기', added: '추가됨', removed: '삭제됨' }}
    >
      <CodeDiffHunk
        header="@@ -1,2 +1,2 @@"
        extraActions={
          <Button size="xs" variant="ghost" data-slot="custom-comment">
            코멘트
          </Button>
        }
      >
        <CodeDiffLine kind="remove" number={1}>
          old line
        </CodeDiffLine>
        <CodeDiffLine kind="add" number={1}>
          new line
        </CodeDiffLine>
        <CodeDiffLine kind="add" number={2} signLabel="직접 라벨">
          override line
        </CodeDiffLine>
      </CodeDiffHunk>
    </CodeDiff>,
  );

  assert.match(html, /data-slot="code-diff-reject"[^>]*>되돌리기</);
  assert.match(html, /data-slot="code-diff-accept"[^>]*>적용</);
  assert.match(html, /data-slot="code-diff-hunk-reject"[^>]*>되돌리기</);
  assert.match(html, /data-slot="code-diff-hunk-accept"[^>]*>적용</);
  assert.match(html, /data-slot="custom-comment"[^>]*>코멘트</);
  assert.match(html, /class="sr-only">삭제됨</);
  assert.match(html, /class="sr-only">추가됨</);
  assert.match(html, /class="sr-only">직접 라벨</);
  assert.doesNotMatch(html, />Reject</);
  assert.doesNotMatch(html, />Accept</);
});

void test('CodeDiffHunk renders extraActions even when actions={false} and supports per-hunk labels', () => {
  const html = renderToStaticMarkup(
    <CodeDiff aria-label="Diff" filename="a.ts" actions={false}>
      <CodeDiffHunk
        header="@@ -1 +1 @@"
        actions={false}
        extraActions={<Button size="xs">Comment</Button>}
      >
        <CodeDiffLine kind="context" number={1}>
          same
        </CodeDiffLine>
      </CodeDiffHunk>
      <CodeDiffHunk header="@@ -5 +5 @@" acceptLabel="Keep" rejectLabel="Drop">
        <CodeDiffLine kind="add" number={5}>
          added
        </CodeDiffLine>
      </CodeDiffHunk>
    </CodeDiff>,
  );
  assert.match(html, /data-slot="code-diff-hunk-actions".*>Comment</);
  assert.match(html, /data-slot="code-diff-hunk-accept"[^>]*>Keep</);
  assert.match(html, /data-slot="code-diff-hunk-reject"[^>]*>Drop</);
});

void test('ResizableSplit uses chrome-subtracted ratio calc, px mode, single-pane grid, and secondary collapse (#136)', () => {
  const ratioHtml = renderToStaticMarkup(
    <ResizableSplit defaultRatio={0.4} gap="sm">
      <ResizableSplitPrimary>P1</ResizableSplitPrimary>
      <ResizableSplitSecondary>P2</ResizableSplitSecondary>
    </ResizableSplit>,
  );
  // gap="sm" => chromePx = 8 + 16 = 24px
  assert.match(ratioHtml, /--split-size:calc\(\(100% - 24px\) \* 0\.4\)/);

  const singleHtml = renderToStaticMarkup(
    <ResizableSplit defaultRatio={0.4}>
      <ResizableSplitPrimary>Only</ResizableSplitPrimary>
    </ResizableSplit>,
  );
  assert.match(singleHtml, /data-single-pane=""/);
  assert.doesNotMatch(singleHtml, /role="separator"/);

  const secondaryCollapsedHtml = renderToStaticMarkup(
    <ResizableSplit
      sizedPane="secondary"
      defaultSizePx={360}
      minSecondaryPx={280}
      maxSecondaryPx={600}
      collapsible
      collapsed
    >
      <ResizableSplitPrimary>Main</ResizableSplitPrimary>
      <ResizableSplitSecondary>Inspector</ResizableSplitSecondary>
    </ResizableSplit>,
  );
  assert.match(secondaryCollapsedHtml, /data-sized-pane="secondary"/);
  assert.match(secondaryCollapsedHtml, /--split-size:0px/);
  assert.match(
    secondaryCollapsedHtml,
    /data-slot="resizable-split-secondary"[^>]*data-collapsed=""/,
  );
  assert.doesNotMatch(
    secondaryCollapsedHtml,
    /data-slot="resizable-split-primary"[^>]*data-collapsed=""/,
  );
});

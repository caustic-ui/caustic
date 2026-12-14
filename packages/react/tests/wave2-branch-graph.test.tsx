import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  BranchGraph,
  BranchGraphCommit,
  BranchGraphFold,
  BranchGraphLane,
  BranchGraphTrunk,
} from '../src/components/branch-graph/branch-graph.tsx';

void test('BranchGraph renders grouped tree with fork/merge curves, working dot, fold, and localized labels (#143)', () => {
  const html = renderToStaticMarkup(
    <BranchGraph aria-label="브랜치 그래프" defaultValue="a1">
      <BranchGraphTrunk name="main">
        <BranchGraphCommit id="c2" title="Merge feat" hash="9f2a1c0" time="10m" />
        <BranchGraphCommit id="c1" title="Initial" hash="3c9e1f2" time="1h" />
      </BranchGraphTrunk>
      <BranchGraphLane
        id="feat/a"
        name="feat/a"
        current
        forkFrom="c1"
        forkLabel="main 3c9e1f2에서 분기"
        mergedInto="c2"
        mergeLabel="main 9f2a1c0에 병합됨"
      >
        <BranchGraphCommit id="wip" kind="working" title="작업 중" end="2 files" />
        <BranchGraphCommit id="a1" title="Add graph" hash="a1b2c3d" time="5m" />
        <BranchGraphFold count={12} label="커밋 12개 접힘" />
      </BranchGraphLane>
    </BranchGraph>,
  );
  assert.match(html, /role="tree"/);
  assert.match(html, /data-layout="grouped"/);
  assert.match(html, /data-slot="branch-graph-fork"[^>]*>.*main 3c9e1f2에서 분기/);
  assert.match(html, /data-slot="branch-graph-merge"[^>]*>.*main 9f2a1c0에 병합됨/);
  assert.match(html, /data-slot="branch-graph-fold"[^>]*>.*커밋 12개 접힘/);
  assert.match(html, /data-kind="working"/);
  assert.match(html, /aria-selected="true"/);
  assert.match(html, /--branch-graph-lane-color:var\(--cs-color-category-blue-text\)/);
});

void test('BranchGraph supports interleaved listbox layout with parent connectors', () => {
  const html = renderToStaticMarkup(
    <BranchGraph aria-label="Interleaved graph" layout="interleaved" size="sm" defaultValue="a1">
      <BranchGraphTrunk name="main">
        <BranchGraphCommit id="c1" title="Base" hash="1111111" />
      </BranchGraphTrunk>
      <BranchGraphLane id="feat/b" name="feat/b" color="purple">
        <BranchGraphCommit id="a1" title="Child" hash="2222222" parents={['c1']} />
      </BranchGraphLane>
    </BranchGraph>,
  );
  assert.match(html, /role="listbox"/);
  assert.match(html, /data-layout="interleaved"/);
  assert.match(html, /role="option"/);
  assert.match(html, /<path d="M /);
});

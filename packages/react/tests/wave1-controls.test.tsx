import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InfoTip } from '../src/components/info-tip/info-tip.tsx';
import { PageIndicator } from '../src/components/page-indicator/page-indicator.tsx';
import { suggestionInputProps } from '../src/components/suggestion-list/suggestion-list.tsx';

void test('PageIndicator supports disabled, per-bar titles, and localizable countLabel (#128)', () => {
  const html = renderToStaticMarkup(
    <PageIndicator
      count={3}
      value={1}
      disabled
      labels={['First', 'Second', 'Third']}
      titles={['Step one', 'Step two', 'Step three']}
      showControls
      previousLabel="이전"
      nextLabel="다음"
      showCount
      countLabel={(cur, total) => `${cur} / ${total} 단계`}
    />,
  );
  assert.match(html, /data-slot="page-indicator"[^>]*data-disabled="true"/);
  assert.match(html, /title="Step one"/);
  assert.match(html, /title="Step two"/);
  assert.match(html, /title="Step three"/);
  assert.match(html, /data-slot="page-indicator-count"[^>]*>2 \/ 3 단계</);
  assert.match(html, /disabled=""/);
});

void test('InfoTip supports triggerProps and buttonSize="inline" without altering IconButton scale (#129)', () => {
  const html = renderToStaticMarkup(
    <InfoTip
      label="About quota"
      buttonSize="inline"
      triggerProps={{ id: 'quota-tip', disabled: true, 'data-testid': 'tip-btn' }}
    >
      Monthly limit resets on the first day.
    </InfoTip>,
  );
  assert.match(html, /data-slot="info-tip"/);
  assert.match(html, /data-button-size="inline"/);
  assert.match(html, /id="quota-tip"/);
  assert.match(html, /data-testid="tip-btn"/);
  assert.match(html, /disabled=""/);
});

void test('suggestionInputProps maps flattened indices cleanly (#130)', () => {
  const props = suggestionInputProps({ listId: 'cmd', open: true, activeIndex: 3, field: 'input' });
  assert.equal(props.role, 'combobox');
  assert.equal(props['aria-controls'], 'cmd');
  assert.equal(props['aria-activedescendant'], 'cmd-option-3');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Dialog } from '../src/components/dialog/dialog.tsx';
import { Sheet } from '../src/components/sheet/sheet.tsx';
import { FloatingPanel } from '../src/components/floating-panel/floating-panel.tsx';

void test('Sheet inline width follows size tokens instead of hardcoded percentage (#107)', () => {
  const smHtml = renderToStaticMarkup(
    <Sheet inline size="sm" title="Filters">
      <p>Body</p>
    </Sheet>,
  );
  assert.match(smHtml, /w-dialog-sm/);
  assert.doesNotMatch(smHtml, /w-\[56%\]/);

  const lgHtml = renderToStaticMarkup(
    <Sheet inline size="lg" title="Inspector">
      <p>Body</p>
    </Sheet>,
  );
  assert.match(lgHtml, /w-dialog-md/);
  assert.doesNotMatch(lgHtml, /w-\[56%\]/);
});

void test('Dialog inline and standard props render without regression (#107)', () => {
  const html = renderToStaticMarkup(
    <Dialog
      inline
      title="Scoped confirmation"
      description="Only blocks this pane."
      showClose
      closeLabel="Close"
    >
      <p>Content</p>
    </Dialog>,
  );
  assert.match(html, /data-slot="dialog"/);
  assert.match(html, /Scoped confirmation/);
  assert.match(html, /aria-label="Close"/);
});

void test('FloatingPanel renders non-modal dialog with docking, collapse, and custom position (#102)', () => {
  const openHtml = renderToStaticMarkup(
    <FloatingPanel
      title="Properties"
      description="Canvas layer settings"
      dock="bottom-left"
      size="lg"
      collapsible
      footer={<button type="button">Reset</button>}
    >
      <p>Width: 240</p>
    </FloatingPanel>,
  );
  assert.match(openHtml, /role="dialog"/);
  assert.match(openHtml, /aria-modal="false"/);
  assert.match(openHtml, /data-slot="floating-panel"/);
  assert.match(openHtml, /data-dock="bottom-left"/);
  assert.match(openHtml, /w-sheet-md/);
  assert.match(openHtml, /data-slot="floating-panel-body"/);
  assert.match(openHtml, /data-slot="floating-panel-footer"/);
  assert.match(openHtml, /aria-label="Collapse"/);
  assert.match(openHtml, /aria-label="Close"/);

  const collapsedHtml = renderToStaticMarkup(
    <FloatingPanel
      title="Palette"
      collapsible
      defaultCollapsed
      position={{ x: 40, y: 80 }}
      expandLabel="Show palette"
    >
      <p>Hidden body</p>
    </FloatingPanel>,
  );
  assert.match(collapsedHtml, /data-collapsed="true"/);
  assert.match(collapsedHtml, /data-dock="none"/);
  assert.match(collapsedHtml, /left:40px;top:80px/);
  assert.match(collapsedHtml, /aria-label="Show palette"/);
  assert.doesNotMatch(collapsedHtml, /Hidden body/);

  const closedHtml = renderToStaticMarkup(
    <FloatingPanel title="Hidden" open={false}>
      <p>Should not mount</p>
    </FloatingPanel>,
  );
  assert.equal(closedHtml, '');
});

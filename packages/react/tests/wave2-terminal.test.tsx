import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Terminal,
  TerminalHeader,
  TerminalStatus,
  TerminalViewport,
  readTerminalTheme,
} from '../src/components/terminal/terminal.tsx';

void test('Terminal renders frame, header, viewport releaseKey/rows, and live status with separate end (#142)', () => {
  const html = renderToStaticMarkup(
    <Terminal aria-label="zsh terminal" size="sm" state="disconnected" readOnly>
      <TerminalHeader actions={<button type="button">New</button>}>zsh</TerminalHeader>
      <TerminalViewport fill={false} rows={8} releaseKey="F7">
        output
      </TerminalViewport>
      <TerminalStatus end="80×24">Disconnected</TerminalStatus>
    </Terminal>,
  );
  assert.match(html, /data-slot="terminal"/);
  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="zsh terminal"/);
  assert.match(html, /data-size="sm"/);
  assert.match(html, /data-state="disconnected"/);
  assert.match(html, /data-readonly="true"/);
  assert.match(html, /data-release-key="F7"/);
  assert.match(html, /height:160px/); // 8 * 18 + 16(sm pad)
  assert.match(html, /role="status"[^>]*aria-live="polite"[^>]*>Disconnected</);
  assert.match(html, /data-slot="terminal-status-end"[^>]*>80×24</);
});

void test('Terminal connecting state renders spinner and skeleton fallback', () => {
  const html = renderToStaticMarkup(
    <Terminal aria-label="Starting shell" state="connecting">
      <TerminalViewport />
      <TerminalStatus>Connecting…</TerminalStatus>
    </Terminal>,
  );
  assert.match(html, /data-slot="skeleton"/);
  assert.match(html, /data-slot="terminal-status-dot"/);
});

void test('tokens CSS exports all 17 --cs-color-terminal-* tokens and --cs-font-terminal', () => {
  const css = readFileSync(
    join(import.meta.dirname, '../../tokens/dist/caustic.tokens.css'),
    'utf8',
  );
  for (const name of [
    '--cs-font-terminal:',
    '--cs-color-terminal-black:',
    '--cs-color-terminal-red:',
    '--cs-color-terminal-green:',
    '--cs-color-terminal-yellow:',
    '--cs-color-terminal-blue:',
    '--cs-color-terminal-magenta:',
    '--cs-color-terminal-cyan:',
    '--cs-color-terminal-white:',
    '--cs-color-terminal-bright-black:',
    '--cs-color-terminal-bright-red:',
    '--cs-color-terminal-bright-green:',
    '--cs-color-terminal-bright-yellow:',
    '--cs-color-terminal-bright-blue:',
    '--cs-color-terminal-bright-magenta:',
    '--cs-color-terminal-bright-cyan:',
    '--cs-color-terminal-bright-white:',
    '--cs-color-terminal-selection:',
  ]) {
    assert.ok(css.includes(name), `missing ${name} in caustic.tokens.css`);
  }
  const emptyTheme = readTerminalTheme(null);
  assert.equal(Object.keys(emptyTheme).length, 21);
});

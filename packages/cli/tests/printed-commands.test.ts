import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../src/bin.ts', import.meta.url));
const SUBCOMMANDS =
  'discover|archetypes|compose|list|find|icons|show|tokens|grammar|fonts|prompt|plan|mcp|info|docs|check|audit|init|add|diff|update|help';
// A bare `caustic <subcommand>` that is not preceded by `@` or `/` (as in `@caustic-ui/cli`) nor part of `caustic.json`.
const BARE = new RegExp(`(^|[^@/\\w-])caustic (${SUBCOMMANDS})\\b`, 'm');

function printed(args: string[]): string {
  const r = spawnSync(process.execPath, ['--import', 'tsx', bin, ...args], { encoding: 'utf8' });
  return `${r.stdout}${r.stderr}`;
}

void test('printed hints never start a command with the bare bin name', () => {
  const runs = [
    [],
    ['help'],
    ['list'],
    ['find', 'pick one of a few modes'],
    ['icons'],
    ['icons', 'search'],
    ['icons', 'logout', 'copy'],
    ['show', 'button'],
    ['show', 'nope-component'],
    ['discover'],
    ['archetypes'],
    ['compose', 'asymmetric-narrative-chapter'],
    ['tokens'],
    ['grammar'],
    ['fonts'],
    ['fonts', 'cdn'],
    ['fonts', 'next'],
    ['fonts', 'system'],
    ['plan', 'a settings screen'],
    ['check'],
    ['audit'],
  ];
  for (const args of runs) {
    const text = printed(args);
    assert.ok(text.length > 0, `no output for ${args.join(' ')}`);
    assert.doesNotMatch(text, BARE, `bare command in the output of "${args.join(' ')}"`);
  }
});

void test('the shipped guide and grammar files never give a bare command', () => {
  // Headings name a command (`#### \`caustic check\``) and the MCP line runs the bin through npx -p; both are fine.
  const contexts = new URL('../../catalog/generated/contexts/', import.meta.url);
  for (const name of ['guide.md', 'grammar.md']) {
    const lines = readFileSync(new URL(name, contexts), 'utf8').split('\n');
    const bare = lines.filter(
      (line) => !line.startsWith('#') && !line.includes('npx -y -p') && BARE.test(line),
    );
    assert.deepEqual(bare, [], `bare command in catalog/generated/contexts/${name}`);
  }
});

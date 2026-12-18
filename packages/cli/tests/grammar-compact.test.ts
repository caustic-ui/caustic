// Compact grammar contract: ensures `grammar.md`, CLI `grammar`, and MCP `grammar`
// omit inline archetype specs while preserving Domains A-G, Mood Invariants, and Anti-Patterns.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { compactGrammar, grammarDomainNames, readGrammarJson } from '../src/info.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(repo, 'packages/cli/src/bin.ts');
const grammarMdPath = join(repo, 'packages/catalog/generated/contexts/grammar.md');

type JsonRecord = Record<string, unknown>;
const isRecord = (v: unknown): v is JsonRecord =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function asRecord(v: unknown, label: string): JsonRecord {
  if (!isRecord(v)) throw new Error(`${label}: expected object, got ${typeof v}`);
  return v;
}

function asArray(v: unknown, label: string): unknown[] {
  if (!Array.isArray(v)) throw new Error(`${label}: expected array, got ${typeof v}`);
  return v;
}

function runCli(...args: string[]): string {
  const res = spawnSync(process.execPath, ['--no-deprecation', '--import', 'tsx', bin, ...args], {
    encoding: 'utf8',
    cwd: repo,
  });
  assert.equal(res.status, 0, `caustic ${args.join(' ')} failed: ${res.stderr}`);
  return res.stdout;
}

function normalizeLookup(grammar: unknown): unknown {
  if (!isRecord(grammar)) return grammar;
  const domains = grammar.domains;
  if (isRecord(domains) && isRecord(domains.composition)) {
    return {
      ...grammar,
      domains: {
        ...domains,
        composition: {
          ...domains.composition,
          archetypeLookup: '<lookup>',
        },
      },
    };
  }
  if ('archetypeLookup' in grammar) {
    return { ...grammar, archetypeLookup: '<lookup>' };
  }
  return grammar;
}

void describe('compact grammar across Markdown, CLI, and MCP', () => {
  let client: Client;

  before(async () => {
    client = new Client({ name: 'grammar-compact-test', version: '0.0.0' });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ['--no-deprecation', '--import', 'tsx', bin, 'mcp'],
        cwd: repo,
        stderr: 'ignore',
      }),
    );
  });

  after(async () => {
    await client.close();
  });

  async function callMcp(name: string, args: JsonRecord): Promise<unknown> {
    const res = await client.callTool({ name, arguments: args });
    assert.equal(res.isError === true, false, `MCP ${name} failed: ${JSON.stringify(res.content)}`);
    const first = Array.isArray(res.content) ? res.content[0] : undefined;
    const body = first && first.type === 'text' ? first.text : '';
    return JSON.parse(body);
  }

  void it('keeps grammar.md compact (~24-26 KB) with Domains A-G, Mood Invariants (5), 3-Hop pointers, and Creative Anti-Patterns (9)', () => {
    const md = readFileSync(grammarMdPath, 'utf8');
    const bytes = Buffer.byteLength(md, 'utf8');
    assert.ok(
      bytes >= 20_000 && bytes <= 28_000,
      `expected compact grammar.md (20-28 KB), got ${bytes} bytes`,
    );

    const rawComp = asRecord(readGrammarJson().domains.composition, 'domains.composition');
    const archetypeCount = asArray(rawComp.archetypes, 'rawComp.archetypes').length;
    for (const heading of [
      '## Domain A: Boundary & Surface Law (BL1-BL3)',
      '## Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4)',
      '## Domain C: Sizing & Density Law (SZ1-SZ2)',
      '## Domain D: Typography & Pairing Grammar (TL1-TL4)',
      '## Domain E: Geometry & Concentricity Law (GL1-GL3)',
      '## Domain F: Creative Composition Grammar (CG)',
      '## Domain G: Page Layout & Shell Policies (PL1-PL6)',
      '### Mood Invariants (5)',
      `### Generative Composition Archetypes (${archetypeCount})`,
      '### Creative Anti-Patterns (9)',
    ]) {
      assert.ok(md.includes(heading), `grammar.md missing heading: ${heading}`);
    }

    assert.match(md, /Hop 0 \(Super-Graph\)/);
    assert.match(md, /Hop 1 \(Filter & Graph Walk\)/);
    assert.match(md, /Hop 2 \(Compose & Slot Tree\)/);
    assert.match(md, /\| Family \| Count \| Primary Tiers \| Archetype IDs \(sample\) \|/);
    assert.match(md, /\*\*Monochrome ink first\.\*\*/);
    assert.match(md, /\*\*Decorative Chromaticity\*\* \(`decorative-chromaticity`\)/);

    assert.doesNotMatch(
      md,
      /^#### /m,
      'grammar.md must not emit full inline archetype subsections',
    );
    assert.doesNotMatch(
      md,
      /\| Archetype \| Tier \| Family \| Mode \| Width \| Topology \| Pairings \|/,
    );
    assert.doesNotMatch(md, /- \*\*Spatial signature:\*\*/);
    assert.doesNotMatch(md, /- \*\*Zones:\*\*/);
    assert.doesNotMatch(md, /- \*\*Mixes:\*\*/);
  });

  void it('compacts composition archetypes in CLI --json while preserving moodInvariants and antiPatterns', () => {
    const raw = readGrammarJson();
    const rawComp = asRecord(raw.domains.composition, 'raw.domains.composition');
    const rawArchetypes = asArray(rawComp.archetypes, 'rawComp.archetypes');
    const expectedFamilies: Record<string, number> = {};
    for (const item of rawArchetypes) {
      const fam = asRecord(item, 'archetype').family;
      if (typeof fam === 'string') expectedFamilies[fam] = (expectedFamilies[fam] ?? 0) + 1;
    }

    const fullJson: unknown = JSON.parse(runCli('grammar', '--json'));
    const fullRec = asRecord(fullJson, 'cli grammar --json');
    const fullComp = asRecord(asRecord(fullRec.domains, 'domains').composition, 'composition');
    assert.equal('archetypes' in fullComp, false);
    assert.equal(fullComp.archetypeCount, rawArchetypes.length);
    assert.deepEqual(fullComp.archetypeFamilyCounts, expectedFamilies);
    assert.equal(fullComp.archetypeLookup, 'npx @caustic-ui/cli archetypes --family <f>');
    assert.deepEqual(fullComp.moodInvariants, rawComp.moodInvariants);
    assert.deepEqual(fullComp.antiPatterns, rawComp.antiPatterns);
    assert.equal(asArray(fullComp.moodInvariants, 'moodInvariants').length, 5);
    assert.equal(asArray(fullComp.antiPatterns, 'antiPatterns').length, 9);

    const compOnly: unknown = JSON.parse(runCli('grammar', 'composition', '--json'));
    assert.deepEqual(compOnly, fullComp);
  });

  void it('keeps CLI and MCP grammar in 100% parity across JSON, Markdown, domains, docs, and resources', async () => {
    const raw = readGrammarJson();
    const domains = grammarDomainNames(raw);

    // Full Markdown parity: CLI `caustic grammar` === MCP `grammar({ format: 'markdown' })` === `docs({ name: 'grammar' })` === `caustic://grammar.md`
    const cliFullMd = runCli('grammar');
    const mcpFullMd = asRecord(await callMcp('grammar', { format: 'markdown' }), 'mcp grammar md');
    assert.equal(mcpFullMd.format, 'markdown');
    assert.equal(mcpFullMd.text, cliFullMd);

    const mcpDocsGrammar = asRecord(await callMcp('docs', { name: 'grammar' }), 'mcp docs grammar');
    assert.equal(mcpDocsGrammar.text, cliFullMd);

    const resMd = await client.readResource({ uri: 'caustic://grammar.md' });
    const firstMd = resMd.contents[0];
    assert.ok(firstMd && 'text' in firstMd);
    assert.equal(firstMd.text, cliFullMd);

    // Full JSON parity: CLI `caustic grammar --json` === MCP `grammar({})` === `caustic://grammar` (modulo mode-specific lookup pointer)
    const cliFullJson: unknown = JSON.parse(runCli('grammar', '--json'));
    const mcpFullJson = await callMcp('grammar', {});
    const resJson = await client.readResource({ uri: 'caustic://grammar' });
    const firstJson = resJson.contents[0];
    assert.ok(firstJson && 'text' in firstJson);
    const mcpResourceGrammar: unknown = JSON.parse(firstJson.text);

    assert.deepEqual(mcpFullJson, mcpResourceGrammar);
    assert.equal(
      asRecord(
        asRecord(asRecord(mcpFullJson, 'mcpFullJson').domains, 'domains').composition,
        'comp',
      ).archetypeLookup,
      'list_archetypes / compose_archetypes',
    );
    assert.deepEqual(normalizeLookup(cliFullJson), normalizeLookup(mcpFullJson));

    // Per-domain parity across every grammar domain in both Markdown and JSON
    const domainChecks = await Promise.all(
      domains.map(async (domain) => {
        const cliDomainJson: unknown = JSON.parse(runCli('grammar', domain, '--json'));
        return {
          domain,
          cliDomainMd: runCli('grammar', domain),
          mcpDomainMd: asRecord(
            await callMcp('grammar', { domain, format: 'markdown' }),
            `mcp ${domain} md`,
          ),
          cliDomainJson,
          mcpDomainJson: await callMcp('grammar', { domain }),
        };
      }),
    );
    for (const { domain, cliDomainMd, mcpDomainMd, cliDomainJson, mcpDomainJson } of domainChecks) {
      assert.equal(mcpDomainMd.format, 'markdown');
      assert.equal(mcpDomainMd.domain, domain);
      assert.equal(mcpDomainMd.text, cliDomainMd, `markdown mismatch on domain ${domain}`);

      if (domain === 'composition') {
        const mcpComp = asRecord(mcpDomainJson, 'mcp composition');
        assert.equal(
          'archetypes' in mcpComp,
          false,
          'MCP grammar(composition) must omit archetypes',
        );
        assert.equal(mcpComp.archetypeLookup, 'list_archetypes / compose_archetypes');
        assert.equal(asArray(mcpComp.moodInvariants, 'moodInvariants').length, 5);
        assert.equal(asArray(mcpComp.antiPatterns, 'antiPatterns').length, 9);
      }
      assert.deepEqual(
        normalizeLookup(cliDomainJson),
        normalizeLookup(mcpDomainJson),
        `JSON mismatch on domain ${domain}`,
      );
    }
  });

  void it('compactGrammar helper omits archetypes key in-memory and is idempotent', () => {
    const raw = readGrammarJson();
    const cliCompact = compactGrammar(raw, 'cli');
    const mcpCompact = compactGrammar(raw, 'mcp');
    const cliComp = asRecord(cliCompact.domains.composition, 'cliComp');
    const mcpComp = asRecord(mcpCompact.domains.composition, 'mcpComp');

    assert.equal('archetypes' in cliComp, false);
    assert.equal('archetypes' in mcpComp, false);
    assert.equal(cliComp.archetypeLookup, 'npx @caustic-ui/cli archetypes --family <f>');
    assert.equal(mcpComp.archetypeLookup, 'list_archetypes / compose_archetypes');
    assert.deepEqual(compactGrammar(cliCompact, 'cli'), cliCompact);
    assert.deepEqual(compactGrammar(mcpCompact, 'mcp'), mcpCompact);
  });
});

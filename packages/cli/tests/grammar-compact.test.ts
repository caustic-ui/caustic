// Compact grammar contract: ensures `grammar.md`, CLI `grammar`, and MCP `grammar`
// omit inline archetype specs while preserving Domains A-K, Mood Invariants, and Anti-Patterns.
// grammar.md is complete rather than small: every fact in the grammar data must reach it. The only size bound is a guard
// against accidental duplication, computed from the data.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  PAGE_WIDTH_PX,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  THEME_TOKEN_COMPACT,
  THEME_TOKEN_DEFAULT,
  THEME_TOKENS,
  designGrammar,
  grammarClauseIds,
  type ThemeToken,
} from '@caustic-ui/catalog';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import {
  compactGrammar,
  grammarDomainMarkdown,
  grammarDomainNames,
  readGrammarJson,
  resolveGrammarDomain,
} from '../src/info.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(repo, 'packages/cli/src/bin.ts');
const grammarMdPath = join(repo, 'packages/catalog/generated/contexts/grammar.md');
const grammarJsonPath = join(repo, 'packages/catalog/generated/bundles/grammar.json');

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

/** Internal row keys the Markdown does not print: archetypes name pairings by code (TL3-1), never by these ids. */
const UNPRINTED_KEYS = [
  /^domains\.spatial\.SL3\.matrix\[\d+\]\.id$/,
  /^domains\.typography\.TL3\.pairings\[\d+\]\.id$/,
  /^domains\.sizing\.SZ1\.families\[\d+\]\.id$/,
];

/** Every string and number leaf of a value, with its path. */
function* leaves(value: unknown, path: string): Generator<[string, string | number]> {
  if (typeof value === 'string' || typeof value === 'number') yield [path, value];
  else if (Array.isArray(value))
    for (const [i, v] of value.entries()) yield* leaves(v, `${path}[${i}]`);
  else if (isRecord(value))
    for (const [k, v] of Object.entries(value)) yield* leaves(v, path === '' ? k : `${path}.${k}`);
}

/** Every object in a value that carries a string `reason`: an invariant or the raw spacing ladder. */
function* invariants(value: unknown): Generator<JsonRecord> {
  if (Array.isArray(value)) for (const v of value) yield* invariants(v);
  else if (isRecord(value)) {
    if (typeof value.reason === 'string') yield value;
    else for (const v of Object.values(value)) yield* invariants(v);
  }
}

const isThemeToken = (s: string): s is ThemeToken => THEME_TOKENS.some((t) => t === s);

/** The line that carries a clause's check text: the line under its heading, its policy bullet, or its row. */
function clauseCheckLine(lines: readonly string[], id: string): string {
  const heading = lines.findIndex((l) => l.startsWith(`### ${id}: `));
  if (heading >= 0) return lines[heading + 2] ?? '';
  const mood = /^mood:(.+)$/.exec(id)?.[1];
  const anti = /^anti:(.+)$/.exec(id)?.[1];
  const line = lines.find((l) =>
    mood !== undefined
      ? /^\d+\. /.test(l) && l.includes(`(\`${mood}\`). `)
      : anti !== undefined
        ? l.startsWith('| **') && l.includes(`(\`${anti}\`)`)
        : l.startsWith(`- **${id} `),
  );
  assert.ok(line, `grammar.md has no line for clause ${id}`);
  return line;
}

/** The TypeScript loader by its full path, so the CLI also starts in a folder without node_modules. */
const tsx = import.meta.resolve('tsx');
const runCli = (...args: string[]): string => runCliIn(repo, ...args);

function runCliIn(cwd: string, ...args: string[]): string {
  const res = spawnSync(process.execPath, ['--no-deprecation', '--import', tsx, bin, ...args], {
    encoding: 'utf8',
    cwd,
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

  void it('keeps grammar.md complete with Domains A-K, Mood Invariants (6), pointers to the archetype commands, and Creative Anti-Patterns (25)', () => {
    const md = readFileSync(grammarMdPath, 'utf8');
    const bytes = Buffer.byteLength(md, 'utf8');
    const data = asRecord(JSON.parse(readFileSync(grammarJsonPath, 'utf8')), 'grammar.json');
    const domainsRec = asRecord(data.domains, 'grammar.json domains');
    const comp = asRecord(domainsRec.composition, 'grammar.json composition');
    const archetypes = asArray(comp.archetypes, 'composition.archetypes');
    // The grammar data without the archetype roster, which grammar.md only points to.
    const facts = {
      ...data,
      domains: { ...domainsRec, composition: { ...comp, archetypes: [] } },
    };
    // Duplication guard only: the Markdown prints each fact once, so it stays near the size of the minified data it
    // renders. Twice that size means something is printed twice. The lower bound catches a truncated file.
    const dataBytes = Buffer.byteLength(JSON.stringify(facts), 'utf8');
    assert.ok(bytes >= 20_000, `grammar.md looks truncated: ${bytes} bytes`);
    assert.ok(
      bytes <= 2 * dataBytes,
      `grammar.md is ${bytes} bytes, more than twice the ${dataBytes} bytes of grammar data it renders; look for a section printed twice`,
    );
    const seen = new Set<string>();
    for (const line of md.split('\n')) {
      if (line.trim() === '' || /^\|[-:|]+\|$/.test(line)) continue;
      assert.ok(!seen.has(line), `grammar.md repeats a line: ${line.slice(0, 120)}`);
      seen.add(line);
    }

    const archetypeCount = archetypes.length;
    for (const heading of [
      '## Domain A: Boundary & Surface Law (BL1-BL3)',
      '## Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4)',
      '## Domain C: Sizing & Density Law (SZ1-SZ3)',
      '## Domain D: Typography & Pairing Grammar (TL1-TL5)',
      '## Domain E: Geometry & Concentricity Law (GL1-GL3)',
      '## Domain F: Creative Composition Grammar (CG)',
      '## Domain G: Emphasis Law (EL1-EL3)',
      '## Domain H: Alignment Law (AL1-AL3)',
      '## Domain I: Focus Law (IL1)',
      '## Domain J: Disclosure Law (DL1-DL3)',
      '## Domain K: Page Layout & Shell Policies (PL1-PL9)',
      '### Mood Invariants (6)',
      `### Archetypes (${archetypeCount})`,
      '### Creative Anti-Patterns (25)',
    ]) {
      assert.ok(md.includes(heading), `grammar.md missing heading: ${heading}`);
    }

    for (const command of ['plan', 'archetypes', 'show', 'compose'])
      assert.ok(md.includes(`npx @caustic-ui/cli ${command} `), command);
    assert.match(md, /\| Family \| Frames \| Sections \| Modules \|/);
    assert.doesNotMatch(md, /\bHop \d|app-frame|solo-screen/);
    assert.match(md, /\*\*Monochrome ink first\*\* \(`monochrome-ink-first`\)\./);
    assert.match(md, /\*\*Decorative Chromaticity\*\* \(`decorative-chromaticity`\)/);

    assert.doesNotMatch(
      md,
      /^#### /m,
      'grammar.md must not emit full inline archetype subsections',
    );
    assert.doesNotMatch(md, /- \*\*Mixes:\*\*/);

    // Completeness. Table cells escape `|`, so compare against the unescaped text.
    const text = md.replaceAll('\\|', '|');
    const lines = text.split('\n');
    const missing: string[] = [];
    const need = (needle: string, what: string) => {
      if (!text.includes(needle)) missing.push(`${what}: ${needle}`);
    };

    // Every string and number in the grammar data, verbatim.
    for (const [path, leaf] of leaves(facts, '')) {
      if (path.startsWith('clauseChecks.') || UNPRINTED_KEYS.some((k) => k.test(path))) continue;
      need(String(leaf), path);
    }
    // Every archetype and its family (the roster itself stays behind the commands).
    for (const item of archetypes) {
      const a = asRecord(item, 'archetype');
      need(`\`${String(a.id)}\``, 'archetype id');
      need(`\`${String(a.family)}\``, 'archetype family');
    }
    // Every theme token the data names, with its default value (and its compact value where density changes it).
    for (const [path, leaf] of leaves(facts, '')) {
      if (typeof leaf !== 'string' || !isThemeToken(leaf)) continue;
      const compact = THEME_TOKEN_COMPACT[leaf];
      need(
        `\`${leaf}\` (${THEME_TOKEN_DEFAULT[leaf]}${compact === undefined ? '' : ` by default, ${compact} compact`}`,
        `theme token at ${path}`,
      );
    }
    // Every space role with its kind, its size in all three densities, and what makes it an alias, a ratio of the
    // surface inset or a two-axis role.
    for (const r of SPACE_ROLES) {
      const s = SPACE_ROLE_SCALE[r];
      const row = lines.find((l) => l.startsWith(`| \`${r}\` | ${s.kind}`));
      const sizes = `| ${s.compact}px | ${s.default}px | ${s.spacious}px |`;
      if (row === undefined || !row.endsWith(sizes))
        missing.push(`space role: ${r} ${s.kind} ${sizes}`);
      if (s.alias !== undefined)
        need(`| \`${r}\` | ${s.kind}, alias of \`${s.alias}\``, 'space role alias');
      if (s.ratio !== undefined && row?.includes('inset') !== true)
        missing.push(`space role ratio: ${r}`);
      if (s.y !== undefined) {
        need(
          `\`py-${r}\` is ${s.y.compact}px / ${s.y.default}px / ${s.y.spacious}px`,
          'space role y axis',
        );
        for (const side of ['pt', 'pb', 'ps', 'pe'])
          if (row?.includes(`\`${side}-${r}\``) !== true)
            missing.push(`space role one side: ${side}-${r}`);
      }
    }
    // Every invariant with its value and reason, and every raw ladder step.
    for (const inv of invariants(facts)) {
      need(String(inv.reason), 'invariant reason');
      if (typeof inv.value === 'number')
        need(
          inv.unit === 'px' ? `${inv.value}px` : `${inv.value} ${String(inv.unit)}`,
          'invariant',
        );
      for (const key of ['steps', 'offLadder'])
        if (Array.isArray(inv[key]))
          for (const n of inv[key]) need(`\`${String(n)}\``, `ladder ${key}`);
    }
    // Rows keep their cells together: a value printed somewhere else does not count.
    const row = (start: string, cells: readonly string[], what: string) => {
      const found = lines.find((l) => l.startsWith(start));
      if (found === undefined) missing.push(`${what}: no row ${start}`);
      else for (const c of cells) if (!found.includes(c)) missing.push(`${what} ${start}: ${c}`);
    };
    const { spatial, typography } = designGrammar.domains;
    for (const m of spatial.SL3.matrix) {
      const s = m.role === 'none' ? undefined : SPACE_ROLE_SCALE[m.role];
      row(
        `| ${m.relationship} | \`${m.tier}\` |`,
        [s ? `| ${s.compact}px | ${s.default}px | ${s.spacious}px |` : '| 0px | 0px | 0px |'],
        'SL3',
      );
    }
    for (const step of [...typography.TL1.uiScale, ...typography.TL1.codeScale])
      row(
        `| \`${step.token}\` (`,
        [
          `| \`${step.family}\` | ${step.weight} | ${step.trackingEm}em |`,
          step.stepsDownTo === undefined
            ? '| same |'
            : `steps down to \`${step.stepsDownTo}\` (${THEME_TOKEN_DEFAULT[step.stepsDownTo]}`,
        ],
        'TL1',
      );
    for (const p of designGrammar.domains.sizing.SZ3.pairs)
      row(
        `| \`${p.icon}\` (`,
        [`\`${p.text}\``, p.iconOnly === undefined ? 'same' : `\`${p.iconOnly}\``],
        'SZ3',
      );
    for (const w of designGrammar.pagePolicies.pageWidths)
      if (w.token !== 'full')
        row(
          `| \`${w.token}\` (`,
          [`${THEME_TOKEN_DEFAULT[w.token]} = ${PAGE_WIDTH_PX[w.token]}px`, w.useCase],
          'page width',
        );
    for (const d of designGrammar.pagePolicies.shellDimensions)
      row(
        `| \`${d.token}\` (`,
        [`${THEME_TOKEN_DEFAULT[d.token]} by default`, `\`${d.cssVar}\``, d.role],
        'shell',
      );
    // Every clause, and on its own line every check and audit rule (live severity), component gate, gap note and review reason.
    const checks = asRecord(data.clauseChecks, 'grammar.json clauseChecks');
    for (const id of grammarClauseIds(designGrammar)) {
      const line = clauseCheckLine(lines, id);
      const check = asRecord(checks[id], `clauseChecks.${id}`);
      const parts: string[] = [];
      if (typeof check.review === 'string') parts.push(`Review: ${check.review}`);
      for (const rule of [check.rules, check.audits].flatMap((r) => (Array.isArray(r) ? r : []))) {
        const r = asRecord(rule, `${id} rule`);
        parts.push(`\`${String(r.id)}\` ${String(r.severity)}`);
      }
      for (const gate of Array.isArray(check.gates) ? check.gates : [])
        parts.push(`\`${String(gate)}\``);
      if (typeof check.gap === 'string') parts.push(`Not caught, review by eye: ${check.gap}`);
      for (const part of parts) if (!line.includes(part)) missing.push(`${id} checks: ${part}`);
    }
    assert.deepEqual(missing, [], 'grammar.md must print every fact of the grammar data');

    // `caustic grammar <domain>` slices: together they are the whole file after the preamble, so nothing is cut off.
    const raw = readGrammarJson();
    const slices = grammarDomainNames(raw).map((domain) => {
      const resolved = resolveGrammarDomain(raw, domain);
      assert.ok(resolved, `domain ${domain}`);
      const title = resolved.section.title;
      assert.equal(typeof title, 'string', `${domain} title`);
      return grammarDomainMarkdown(md, String(title));
    });
    assert.equal(slices.join('\n'), md.slice(md.indexOf('\n## ') + 1));
  });

  void it('leaves the archetypes out of CLI --json while preserving moodInvariants and antiPatterns', () => {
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
    assert.equal(
      fullComp.archetypeLookup,
      'npx @caustic-ui/cli archetypes --unit frame|section|module',
    );
    assert.deepEqual(fullComp.moodInvariants, rawComp.moodInvariants);
    assert.deepEqual(fullComp.antiPatterns, rawComp.antiPatterns);
    assert.equal(asArray(fullComp.moodInvariants, 'moodInvariants').length, 6);
    assert.equal(asArray(fullComp.antiPatterns, 'antiPatterns').length, 25);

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
      'plan / list_archetypes / component_info',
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
        assert.equal(mcpComp.archetypeLookup, 'plan / list_archetypes / component_info');
        assert.equal(asArray(mcpComp.moodInvariants, 'moodInvariants').length, 6);
        assert.equal(asArray(mcpComp.antiPatterns, 'antiPatterns').length, 25);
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
    assert.equal(
      cliComp.archetypeLookup,
      'npx @caustic-ui/cli archetypes --unit frame|section|module',
    );
    assert.equal(mcpComp.archetypeLookup, 'plan / list_archetypes / component_info');
    assert.deepEqual(compactGrammar(cliCompact, 'cli'), cliCompact);
    assert.deepEqual(compactGrammar(mcpCompact, 'mcp'), mcpCompact);
  });
});

void describe('the theme of the app in `grammar` and `tokens --values`', () => {
  const app = mkdtempSync(join(tmpdir(), 'caustic-app-theme-'));

  before(() => {
    mkdirSync(join(app, 'src'));
    writeFileSync(
      join(app, 'caustic.json'),
      JSON.stringify({
        formatVersion: 1,
        registry: 'x',
        dir: 'src/caustic',
        alias: '',
        css: 'src/index.css',
        installed: {},
      }),
    );
    writeFileSync(
      join(app, 'src/index.css'),
      [
        '@import "@caustic-ui/react/styles.css";',
        '@import "./theme.css";',
        '.promo { --cs-gap-lg: 99px; }',
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(app, 'src/theme.css'),
      [
        '/* :root { --cs-gap-sm: 99px } */',
        ':root { --cs-gap-xl: 28px; --cs-paper-hue: 90; --cs-paper-chroma: 0.008; }',
        ':root[data-density="compact"] { --cs-space-cards: 10px; }',
        '[data-theme="dark"] { --cs-color-success: #6fb07d; }',
        '',
      ].join('\n'),
    );
  });

  after(() => {
    rmSync(app, { recursive: true, force: true });
  });

  void it('prints both values where a role, a step or a density differs, and only there', () => {
    const md = runCliIn(app, 'grammar', 'spatial');
    // The step itself, a role built on it, and one density of a role.
    assert.match(md, /`gap-xl` \(this app: 28px, default: 24px\)/);
    assert.match(md, /`gap-lg` \(16px by default\)/);
    assert.match(
      md,
      /\| `dialog` \| inset \| 16px \| this app: 28px, default: 24px \| this app: 28px, default: 24px \|/,
    );
    assert.match(md, /\| `cards` \| gap \| this app: 10px, default: 12px \| 16px \| 32px \|/);
    assert.match(md, /`surface-inset-24`: default \(this app: 28px, default: 24px\)/);

    const scales = runCliIn(app, 'tokens', '--values', 'scales');
    assert.match(scales, /cards +\(this app: 10 \/ 16 \/ 32, default: 12 \/ 16 \/ 32\)/);
    assert.match(scales, /surface-inset-24 +\(this app: 16 \/ 28 \/ 28, default: 16 \/ 24 \/ 24\)/);
    assert.match(scales, /surface-inset-16 +12 \/ 16 \/ 16/);
    const colors = runCliIn(app, 'tokens', '--values', 'color');
    assert.match(colors, /\n {2}bg +\(this app: #f9f7f1, default: #f7f7f7\)/);
    assert.match(colors, /\n {2}success +#3f9557 +\(this app: #6fb07d, default: #65c27c\)/);
  });

  void it('lists the same changes in JSON, and nothing in a project without a theme', () => {
    const data = asRecord(
      JSON.parse(runCliIn(app, 'grammar', 'spatial', '--json')),
      'grammar spatial',
    );
    const theme = asRecord(data.appTheme, 'appTheme');
    assert.deepEqual(theme.files, ['src/index.css', 'src/theme.css']);
    assert.ok(
      asArray(theme.values, 'appTheme.values').some(
        (v) =>
          JSON.stringify(v) ===
          JSON.stringify({ name: 'cards', density: 'compact', app: '10px', default: '12px' }),
      ),
    );
    assert.equal(runCli('grammar'), readFileSync(grammarMdPath, 'utf8'));
    assert.ok(!runCli('tokens', '--values', '--json').includes('"appTheme"'));
  });
});

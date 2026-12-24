// `caustic init --client claude|agents|cursor|vscode`: writes a Caustic block into the file a coding agent reads first
// (CLAUDE.md, AGENTS.md or .cursor/rules/caustic.mdc). The block sits between two marker comments, so running the command
// again replaces only that block and never touches anything the user wrote outside it. claude, cursor and vscode also get the
// `caustic mcp` server in their MCP config (.mcp.json, .cursor/mcp.json, .vscode/mcp.json): only `mcpServers.caustic` (or `servers.caustic`) is replaced there.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AGENT_HEADER, grammarDomainsLine } from '@caustic-ui/catalog';
import { UsageError } from './args.ts';
import { unifiedDiff } from './registry/rewrite.ts';
import { run } from './run.ts';

const CLIENTS = ['claude', 'agents', 'cursor', 'vscode'] as const;
export type Client = (typeof CLIENTS)[number];

const BEGIN =
  '<!-- caustic:begin (managed by `caustic init --client`; edit outside this block only) -->';
export const END = '<!-- caustic:end -->';

const FILES: Record<Client, string> = {
  claude: 'CLAUDE.md',
  agents: 'AGENTS.md',
  cursor: '.cursor/rules/caustic.mdc',
  vscode: 'AGENTS.md',
};
const CURSOR_FRONT =
  '---\ndescription: Build UI with the Caustic component library\nalwaysApply: true\n---\n';
const DOCS = 'node_modules/@caustic-ui/catalog/generated/contexts';
/** The MCP SDK version @caustic-ui/cli declares as its optional peer (a test keeps the two equal). */
export const MCP_SDK_VERSION = '1.32.2';
function readOwnCliPackageSpec(): string {
  try {
    const pkgPath = join(dirname(fileURLToPath(import.meta.url)), '../package.json');
    const parsed: unknown = JSON.parse(readFileSync(pkgPath, 'utf8'));
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      typeof parsed.version === 'string' &&
      parsed.version.includes('-')
    ) {
      return '@caustic-ui/cli@next';
    }
  } catch {
    /* fallback to unpinned package name */
  }
  return '@caustic-ui/cli';
}
/** Package specifier for `@caustic-ui/cli` in generated MCP configs (`@next` during prereleases, unpinned on stable). */
export const MCP_CLI_PACKAGE: string = readOwnCliPackageSpec();
/** The arguments that run `caustic mcp`. The MCP SDK is an optional peer of @caustic-ui/cli, so both packages are named, the SDK at the peer version. */
export const MCP_ARGS: readonly string[] = [
  '-y',
  '-p',
  MCP_CLI_PACKAGE,
  '-p',
  `@modelcontextprotocol/sdk@${MCP_SDK_VERSION}`,
  'caustic',
  'mcp',
];
export const MCP_RUN: string = `npx ${MCP_ARGS.join(' ')}`;
/** The `caustic mcp` stdio server as an MCP config entry. */
const MCP_SERVER: { command: string; args: readonly string[] } = { command: 'npx', args: MCP_ARGS };
/** Where a client reads its MCP servers. AGENTS.md has no standard MCP config, so `agents` gets none. */
const MCP_FILES: Partial<Record<Client, string>> = {
  claude: '.mcp.json',
  cursor: '.cursor/mcp.json',
  vscode: '.vscode/mcp.json',
};

/** Detects coding agent client configs already present in a project directory. */
export function detectClients(cwd: string): Client[] {
  const found: Client[] = [];
  if (existsSync(join(cwd, 'CLAUDE.md')) || existsSync(join(cwd, '.mcp.json')))
    found.push('claude');
  if (existsSync(join(cwd, '.cursor'))) found.push('cursor');
  if (existsSync(join(cwd, '.vscode'))) found.push('vscode');
  if (existsSync(join(cwd, 'AGENTS.md')) && !found.includes('vscode')) found.push('agents');
  return found;
}

export function parseClient(value: string): Client {
  const hit = CLIENTS.find((c) => c === value);
  if (!hit)
    throw new UsageError(`unknown client "${value}"; use one of ${CLIENTS.join(', ')}`, [
      ...CLIENTS,
    ]);
  return hit;
}

/**
 * `files`: the app has @caustic-ui/catalog, so the block links the bundled docs under node_modules.
 * `commands`: it does not, so the block names the CLI commands that print the same text instead of linking.
 */
export type BlockLinks = 'files' | 'commands';

/** The header with its links to the bundled docs and component files resolved for the chosen mode. */
function headerFor(links: BlockLinks): string[] {
  const header = AGENT_HEADER.map((l) => l.replace(/`caustic (?=[a-z])/g, '`npx @caustic-ui/cli '));
  if (links === 'files') {
    return header.map((l) =>
      l.replace(/\]\((guide|grammar)\.md/g, (_m, name: string) => `](${DOCS}/${name}.md`),
    );
  }
  return header.map((l) =>
    l.replace(/\[([^\]]+)\]\((guide|grammar)\.md[^)]*\)/g, (_m, label: string, name: string) =>
      name === 'grammar'
        ? `${label} (\`${run('grammar')}\`)`
        : `${label} (\`${run(`docs ${name.toLowerCase()}`)}\`)`,
    ),
  );
}

/** The text between the markers (markers included). */
export function causticBlock(links: BlockLinks = 'files', hasMcp = false): string {
  const mcpNote = hasMcp
    ? [
        '',
        '### MCP server (preferred when connected)',
        '',
        'When the `caustic` MCP server is connected, prefer calling MCP tools (`info`, `discover_components`, `list_archetypes`, `compose_archetypes`, `find_components`, `find_icons`, `component_info`, `tokens`, `grammar`, `fonts`, `plan`, `prompt`, `check`, `audit`, `docs`) and reading `caustic://*` resources directly over shelling out to the CLI.',
      ]
    : [];
  return [
    BEGIN,
    ...headerFor(links),
    ...mcpNote,
    '',
    '### Icons (`@caustic-ui/react/icons`)',
    '',
    `Import UI icons from \`@caustic-ui/react/icons\` (330 MIT icons with Lucide-compatible props + \`emphasis\`) — never hand-code inline \`<svg>\`. Search exports with \`${run('icons <query>')}\`${hasMcp ? ' or MCP `find_icons`' : ''}.`,
    '',
    '### Commands',
    '',
    `- \`${run('plan "<requirement>"')}\`: what to build for a requirement: a frame when it needs one, the sections, and a pick for every slot with the reason.`,
    `- \`${run('discover [--scope core|studio|all]')}\`: every frame, section, module and component in one line each.`,
    `- \`${run('archetypes [--unit frame|section|module] [--place page|pane|overlay] [--family f] [--after id] [--inside id]')}\`: find archetypes by what they are, what they follow, or the slot they can stand in.`,
    `- \`${run('compose [--root id] <id1> <id2…> [--slot name=id1,id2 | --slot host.name=id]')}\`: your own choice of archetypes and components put together, and what does not fit.`,
    `- \`${run('list [--tree] [--scope core|studio|all]')}\`: list components alphabetically or grouped by category.`,
    `- \`${run('find "<need>" [--scope core|studio|all]')}\`: route a need in words to fitting components.`,
    `- \`${run('icons [query] [--category c] [--domain d] [--solid]')}\`: search 330 MIT icons in \`@caustic-ui/react/icons\` (never hand-code inline \`<svg>\`).`,
    `- \`${run('show <id...> --depth api')}\`: full Root and Compound Sub-part props, variants, defaults, and guidance; for an archetype, its layout and method.`,
    `- \`${run('tokens [group] [--values [--theme light|dark]]')}\`: token utilities, semantic values, and IR numeric scales (\`--values scales\`).`,
    `- \`${run('prompt <id>')}\`: one prompt that installs and fits a component with its source.`,
    `- \`${run('info')}\`: installed versions, catalog digest, IR fingerprint, tokens and skill. Run it first.`,
    `- \`${run('grammar [domain]')}\`: ${grammarDomainsLine()}.`,
    `- \`${run('fonts [cdn|local|next|system]')}\`: configure Geist and SUIT Variable fonts for web, Next.js, Electron/offline, or system fallback.`,
    `- \`${run('add <id…> --install')}\` / \`${run('diff')}\` / \`${run('update')}\`: copy and maintain editable registry source files.`,
    `- \`${MCP_RUN}\`: the same lookups as a local MCP server on stdio.`,
    `- \`${run('check <files>')}\`: check code against tokens, component APIs, layout/typography/geometry rules, and CSS.`,
    `- \`${run('audit <url> [--route path]')}\`: open the running app in a browser and measure row alignment, handles, focus rings, nested outlines and hidden navigation. Only reads and presses Tab; needs Playwright.`,
    `- \`${run('docs guide')}\`: the bundled guide as plain text.`,
    '',
    links === 'files'
      ? `Grammar \`${DOCS}/grammar.md\`, guide \`${DOCS}/guide.md\`; token values \`${run('tokens --values')}\`; \`${run('show <id> --depth api')}\` prints full component API.`
      : `Grammar \`${run('grammar')}\`, guide \`${run('docs guide')}\`; token values \`${run('tokens --values')}\`; \`${run('show <id> --depth api')}\` prints full API.`,
    END,
  ].join('\n');
}

/** Replaces the marked block in `existing`, or appends it. Throws when the markers are damaged. */
export function applyBlock(existing: string | undefined, block: string, client: Client): string {
  if (existing === undefined || existing.trim() === '')
    return `${client === 'cursor' ? CURSOR_FRONT : ''}${block}\n`.replace(
      /^(---\n[\s\S]*?\n---\n)/,
      '$1\n',
    );
  const b = existing.indexOf('<!-- caustic:begin');
  const e = existing.indexOf(END);
  if (b === -1 && e === -1) return `${existing.replace(/\s*$/, '')}\n\n${block}\n`;
  if (b === -1 || e === -1 || e < b)
    throw new UsageError(
      'the caustic markers in the file are incomplete; fix or remove them, then run the command again',
    );
  return `${existing.slice(0, b)}${block}${existing.slice(e + END.length)}`;
}

/** One file a client write touches: its text before (undefined when it does not exist) and after. */
type Edit = { file: string; existing: string | undefined; next: string };
type FileChange = { file: string; changed: boolean; created: boolean; diff: string };
export type ClientResult = FileChange & { client: Client; mcp?: FileChange };

const readOptional = (abs: string): string | undefined =>
  existsSync(abs) ? readFileSync(abs, 'utf8') : undefined;

function describeEdit(e: Edit): FileChange {
  return {
    file: e.file,
    changed: e.existing !== e.next,
    created: e.existing === undefined,
    diff: unifiedDiff(
      e.existing ?? '',
      e.next,
      e.existing === undefined ? '/dev/null' : e.file,
      e.file,
    ),
  };
}

function saveEdit(cwd: string, e: Edit): void {
  if (e.existing === e.next) return;
  const abs = join(cwd, e.file);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, e.next);
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** The MCP config with `mcpServers.caustic` (or VS Code `servers.caustic`) set; every other key and server is kept. Throws when the file is not a JSON object. */
function mergeMcpServer(existing: string | undefined, file: string): string {
  const key = file === '.vscode/mcp.json' ? 'servers' : 'mcpServers';
  let root: Record<string, unknown> = {};
  if (existing !== undefined && existing.trim() !== '') {
    let parsed: unknown;
    try {
      parsed = JSON.parse(existing);
    } catch {
      throw new UsageError(
        `${file} is not valid JSON; it was left untouched. Fix or remove it, then run the command again`,
      );
    }
    if (!isRecord(parsed))
      throw new UsageError(`${file} must hold a JSON object; it was left untouched`);
    root = parsed;
  }
  const servers = root[key] ?? {};
  if (!isRecord(servers))
    throw new UsageError(`${key} in ${file} must be a JSON object; it was left untouched`);
  return `${JSON.stringify({ ...root, [key]: { ...servers, caustic: MCP_SERVER } }, null, 2)}\n`;
}

function mcpEdit(cwd: string, file: string): Edit {
  const existing = readOptional(join(cwd, file));
  return { file, existing, next: mergeMcpServer(existing, file) };
}

/** Writes (or with `dryRun` only describes) the block for one client and, where the client has one, its MCP entry. Idempotent. */
export function writeClient(
  cwd: string,
  client: Client,
  opts: { dryRun?: boolean } = {},
): ClientResult {
  const file = FILES[client];
  const existing = readOptional(join(cwd, file));
  const installed = existsSync(join(cwd, DOCS, 'guide.md'));
  const mcpFile = MCP_FILES[client];
  const instruction: Edit = {
    file,
    existing,
    next: applyBlock(
      existing,
      causticBlock(installed ? 'files' : 'commands', mcpFile !== undefined),
      client,
    ),
  };
  // Both files are planned before either is written, so a damaged MCP file leaves the instruction file untouched too.
  const mcp = mcpFile === undefined ? undefined : mcpEdit(cwd, mcpFile);
  if (!opts.dryRun) {
    saveEdit(cwd, instruction);
    if (mcp) saveEdit(cwd, mcp);
  }
  return { client, ...describeEdit(instruction), ...(mcp ? { mcp: describeEdit(mcp) } : {}) };
}

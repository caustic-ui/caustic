/*
 * What `caustic init --client <id>` wrote in an empty project, captured from the
 * real CLI (2.0.0-alpha.0). `reads` is the short description shown on the tile.
 */
export interface AgentClient {
  readonly id: string;
  readonly name: string;
  readonly logo: string;
  readonly client: 'claude' | 'agents' | 'cursor' | 'vscode';
  readonly reads: string;
  readonly wrote: readonly string[];
  /** True when init also registers the caustic MCP server for this client. */
  readonly mcp: string | null;
}

export const AGENT_CLIENTS: readonly AgentClient[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    logo: 'claude',
    client: 'claude',
    reads: 'CLAUDE.md, skill and MCP',
    wrote: ['created CLAUDE.md', 'created .mcp.json', 'installed the caustic skill in .claude/skills/caustic'],
    mcp: '.mcp.json',
  },
  {
    id: 'codex',
    name: 'Codex',
    logo: 'openai',
    client: 'agents',
    reads: 'AGENTS.md and skill',
    wrote: ['created AGENTS.md', 'installed the caustic skill in .agents/skills/caustic'],
    mcp: null,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    logo: 'antigravity',
    client: 'agents',
    reads: 'AGENTS.md and skill',
    wrote: ['created AGENTS.md', 'installed the caustic skill in .agents/skills/caustic'],
    mcp: null,
  },
  {
    id: 'cursor',
    name: 'Cursor',
    logo: 'cursor',
    client: 'cursor',
    reads: 'Rules, skill and MCP',
    wrote: [
      'created .cursor/rules/caustic.mdc',
      'created .cursor/mcp.json',
      'installed the caustic skill in .cursor/skills/caustic',
    ],
    mcp: '.cursor/mcp.json',
  },
  {
    id: 'vscode',
    name: 'VS Code Copilot',
    logo: 'githubcopilot',
    client: 'vscode',
    reads: 'AGENTS.md, skill and MCP',
    wrote: ['created AGENTS.md', 'created .vscode/mcp.json', 'installed the caustic skill in .agents/skills/caustic'],
    mcp: '.vscode/mcp.json',
  },
] as const;

/** The server entry init writes, as it appears in .mcp.json. */
export const MCP_ENTRY: string = `{
  "mcpServers": {
    "caustic": {
      "command": "npx",
      "args": ["-y", "-p", "@caustic-ui/cli@next",
               "-p", "@modelcontextprotocol/sdk@1.32.2",
               "caustic", "mcp"]
    }
  }
}`;

export const MCP_TOOLS: readonly string[] = [
  'discover_components',
  'list_archetypes',
  'compose_archetypes',
  'list_components',
  'find_components',
  'component_info',
  'docs',
  'prompt',
  'tokens',
  'fonts',
  'grammar',
  'check',
  'plan',
  'info',
] as const;
